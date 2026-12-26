// Guess the business, 6 looks: pure function of time. window.seek(t) paints frame t.
// Plan: docs/shotlist.md. Real assets only: phone screenshots of 6 ContentLinks demo pages (made-up businesses).
// Each round: a close-up of one detail with 3 answers to pick from, then the pull back reveals the page.
import * as M from './lib/motion.js';

const { W, H, E, prog, lerp, clamp, springU, SPRING, wobble, font, layout, glyph, text, fill, rrect } = M;

const C = { navy: '#14132B', orange: '#FF6B2C', cream: '#FFF6EE', muted: '#8F8EA8', deep: '#0C0B1E' };
const D = 'Display', UI = 'UI';

// Rounds: asset, focus point in source px (1290 x 2796), close-up zoom, options, answer index, who it is.
const ROUNDS = [
  { img: 'author', f: [645, 760], z: 3.4, opts: ['Florist', 'Author', 'Hotel'], a: 1, who: 'Odessa Vane, a made-up novelist' },
  { img: 'streamer', f: [880, 300], z: 3.3, opts: ['Toy shop', 'Space club', 'Streamer'], a: 2, who: 'CometCozy, a made-up streamer' },
  { img: 'bakery', f: [560, 420], z: 3.4, opts: ['Bakery', 'Bookshop', 'Gym'], a: 0, who: 'Morning Fold, a made-up bakery' },
  { img: 'barber', f: [645, 1300], z: 3.2, opts: ['Dentist', 'Barber', 'Hotel'], a: 1, who: 'Linden & Lather, a made-up barbershop' },
];
const RB = 4.5;                       // beats per round
const GRID_U = 18, END_U = 26, PULL = 2.0, ANS = 2.3;
const ALL = ['author', 'streamer', 'bakery', 'barber', 'dentist', 'realtor'];
const TAGS = ['Author', 'Streamer', 'Bakery', 'Barber', 'Dentist', 'Realtor'];
const TAG_U = GRID_U + 2.2;

const HITS = [[0, 'round 1 lands', 'impact']];
ROUNDS.forEach((r, i) => {
  const b = i * RB;
  HITS.push([b + PULL, `pull back ${i + 1}`, 'whoosh', { len: 0.45, from: 2600, to: 500 }]);
  HITS.push([b + ANS, `answer ${i + 1}`, 'pop', { pitch: ['A5', 'B5', 'D6', 'E6'][i] }]);
  if (i > 0) HITS.push([b, `whip into round ${i + 1}`, 'whoosh', { len: 0.35, from: 700, to: 2800, pan: 0.4 }]);
});
HITS.push([GRID_U, 'grid', 'impact']);
for (let k = 1; k < 6; k++) HITS.push([GRID_U - 0.1 + k * 0.25, `card ${k + 1}`, 'tick']);
for (let k = 0; k < 6; k++) HITS.push([TAG_U + k * 0.4, `tag ${k + 1}`, 'pop', { pitch: ['C6', 'D6', 'E6', 'G6', 'A6', 'C7'][k] }]);
HITS.push([END_U, 'end card', 'impact'], [END_U + 0.5, 'url', 'bell', { pitch: 'E6' }]);

// ---------------------------------------------------------------- helpers
const CARD = { x: 200, y: 380, w: 680, h: 880, r: 40 };
const SRC_W = 1290, SRC_H = SRC_W * CARD.h / CARD.w;

function pageCard(ctx, img, f, z, zmax, dx = 0, rot = 0) {
  const sw = SRC_W / z, sh = SRC_H / z;
  const p = clamp((z - 1) / (zmax - 1));
  let cx = lerp(SRC_W / 2, f[0], p), cy = lerp(SRC_H / 2, f[1], p);
  cx = clamp(cx, sw / 2, img.width - sw / 2); cy = clamp(cy, sh / 2, img.height - sh / 2);
  const { x, y, w, h, r } = CARD;
  ctx.save();
  ctx.translate(x + w / 2 + dx, y + h / 2); ctx.rotate(rot); ctx.translate(-(x + w / 2), -(y + h / 2));
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 60; ctx.shadowOffsetY = 24;
  rrect(ctx, x, y, w, h, r); ctx.fillStyle = C.deep; ctx.fill();
  ctx.shadowColor = 'transparent';
  rrect(ctx, x, y, w, h, r); ctx.clip();
  ctx.drawImage(img, cx - sw / 2, cy - sh / 2, sw, sh, x, y, w, h);
  ctx.restore();
}

function header(ctx, u, round) {
  const f = font(70, 700, D);
  const L = layout(ctx, 'Guess the business', f, -1.5);
  const x0 = 72, base = 300;
  const out = E.inBack(prog(u, GRID_U - 0.75, GRID_U - 0.4), 1.3);
  L.glyphs.forEach((g, j) => {
    const k = springU(u, -1.2 + j * 0.03, SPRING.bouncy);
    if (k <= 0) return;
    glyph(ctx, g.ch, x0 + g.cx, base + (1 - k) * 70 - out * 400, f, j >= 10 ? C.orange : C.cream, k, k);
  });
  if (u < GRID_U - 0.45) {
    const local = u - round * RB;
    const k = round === 0 ? 1 : clamp(springU(local, 0, SPRING.snappy));
    ctx.save(); ctx.globalAlpha = k;
    text(ctx, `${round + 1}/${ROUNDS.length}`, 930, base - (1 - k) * 30, font(44, 600, UI), C.muted, 'right');
    ctx.restore();
  }
}

// three answer pills under the card; the right one lights up on the reveal
function options(ctx, u, b, r, dx) {
  const flip = springU(u, b + ANS, SPRING.bouncy);
  const f = font(46, 700, D);
  const pw = 276, ph = 100, gap = 24, y = CARD.y + CARD.h + 40;
  const x0 = (W - (3 * pw + 2 * gap)) / 2 + dx;
  r.opts.forEach((o, i) => {
    const right = i === r.a;
    const on = right && flip > 0.02;
    const dim = !right && flip > 0.02 ? clamp(flip) : 0;
    const enter = b === 0 ? springU(u, -1 + i * 0.12, SPRING.snappy) : 1;
    const sc = on ? lerp(1.25, 1, clamp(flip)) * (1 + 0.04 * wobble(u - b - ANS, 2, 4)) : 1;
    ctx.save();
    ctx.translate(x0 + i * (pw + gap) + pw / 2, y + ph / 2 + (1 - clamp(enter)) * 60);
    ctx.scale(sc, sc);
    ctx.globalAlpha = clamp(enter) * (1 - 0.65 * dim);
    rrect(ctx, -pw / 2, -ph / 2, pw, ph, ph / 2);
    ctx.fillStyle = on ? C.orange : 'rgba(255,255,255,0.1)'; ctx.fill();
    if (!on) { ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.stroke(); }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = f; ctx.fillStyle = C.cream;
    ctx.fillText(o, 0, 4);
    ctx.restore();
  });
  // who it really is (a made-up business), after the reveal
  const k = E.outQuint(prog(u, b + ANS + 0.2, b + ANS + 0.7));
  if (k > 0) {
    ctx.save(); ctx.globalAlpha = k;
    text(ctx, `Demo page: ${r.who}`, W / 2 + dx, y + ph + 66 + (1 - k) * 16, font(36, 500, UI), C.muted, 'center');
    ctx.restore();
  }
}

// ---------------------------------------------------------------- rounds (u 0..18)
function sceneRounds(ctx, u, IMG) {
  fill(ctx, C.navy);
  const round = clamp(Math.floor(u / RB), 0, ROUNDS.length - 1);
  const nextB = (round + 1) * RB;
  const wp = E.inOutCubic(prog(u, nextB - 0.4, nextB));
  const drawRound = (i, dx) => {
    const r = ROUNDS[i], b = i * RB, img = IMG[r.img];
    if (!img) return;
    const pull = clamp(springU(u, b + PULL, SPRING.gentle), 0, 1.04);
    const drift = 1 + 0.1 * prog(u, b - 0.4, b + PULL);
    const zmax = r.z * 1.08;
    const z = Math.max(1, r.z ** (1 - Math.min(1, pull)) * (pull < 0.01 ? drift : 1));
    const tilt = 0.03 * wobble(u - (b + PULL + 0.65), 1.8, 4) * (i % 2 ? -1 : 1);
    pageCard(ctx, img, r.f, z, zmax, dx, tilt);
    options(ctx, u, b, r, dx);
  };
  if (wp > 0 && round + 1 < ROUNDS.length) {
    drawRound(round, -W * 1.05 * wp);
    drawRound(round + 1, W * 1.05 * (1 - wp));
  } else drawRound(round, -W * 1.05 * wp);
  header(ctx, u, round);
}

// ---------------------------------------------------------------- grid pay-off (u 18..26)
const GRID_LINES = [['6 businesses.', C.cream], ['One builder.', C.orange]];
function gridTitle(ctx, u, leave) {
  GRID_LINES.forEach(([s, col], li) => {
    const f = font(80, 700, D);
    const L = layout(ctx, s, f, -1.2);
    const base = 320 + li * 96;
    L.glyphs.forEach((g, j) => {
      const k = springU(u, GRID_U - 0.45 + li * 0.3 + j * 0.02, SPRING.snappy);
      if (k <= 0) return;
      glyph(ctx, g.ch, 72 + g.cx, base + (1 - k) * 60 - leave * 700, f, col, 1, clamp(k * 1.1));
    });
  });
}

function sceneGrid(ctx, u, IMG) {
  fill(ctx, C.navy);
  const leave = E.inBack(prog(u, END_U - 0.5, END_U), 1.2);
  gridTitle(ctx, u, leave);
  const dp = E.outQuint(prog(u, GRID_U + 3, GRID_U + 3.6));
  if (dp > 0) { ctx.save(); ctx.globalAlpha = dp * (1 - leave);
    text(ctx, 'Demo pages for made-up businesses, built in ContentLinks', W / 2, 1480 + (1 - dp) * 20, font(32, 500, UI), C.muted, 'center'); ctx.restore(); }
  const cw = 268, ch = 452, gap = 28;
  const x0 = (W - (3 * cw + 2 * gap)) / 2, y0 = 500;
  ALL.forEach((key, k) => {
    const img = IMG[key]; if (!img) return;
    const col = k % 3, row = Math.floor(k / 3);
    const s = springU(u, GRID_U - 0.1 + k * 0.25, SPRING.bouncy);
    if (s <= 0) return;
    const x = x0 + col * (cw + gap), y = y0 + row * (ch + gap);
    const fly = leave * (H + 400) * (1 + row * 0.15 + col * 0.05);
    const rot = (1 - s) * (col % 2 ? 0.25 : -0.25);
    const sc = lerp(0.6, 1, s);
    ctx.save();
    ctx.translate(x + cw / 2, y + ch / 2 + (1 - s) * 260 - fly); ctx.rotate(rot); ctx.scale(sc, sc);
    ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    rrect(ctx, -cw / 2, -ch / 2, cw, ch, 22); ctx.fillStyle = C.deep; ctx.fill();
    ctx.shadowColor = 'transparent'; ctx.clip();
    const sh = img.width * ch / cw;
    ctx.drawImage(img, 0, 0, img.width, sh, -cw / 2, -ch / 2, cw, ch);
    ctx.restore();
    const tk = springU(u, TAG_U + k * 0.4, SPRING.bouncy);
    if (tk > 0) {
      const f = font(36, 700, D);
      ctx.save();
      ctx.font = f;
      const tw = ctx.measureText(TAGS[k]).width + 44;
      ctx.translate(x + cw / 2, y + ch - 40 - fly); ctx.scale(clamp(tk, 0, 1.2), clamp(tk, 0, 1.2));
      ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
      rrect(ctx, -tw / 2, -32, tw, 64, 32); ctx.fillStyle = C.orange; ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = C.cream; ctx.fillText(TAGS[k], 0, 3);
      ctx.restore();
    }
  });
}

// ---------------------------------------------------------------- end card (u 26..31)
function sceneEnd(ctx, u) {
  const rise = E.outCubic(prog(u, END_U - 0.5, END_U));
  if (rise <= 0) return;
  ctx.fillStyle = C.cream;
  ctx.fillRect(0, H * (1 - rise), W, H);
  const p1 = E.outQuint(prog(u, END_U - 0.35, END_U + 0.15));
  ctx.save(); ctx.translate(0, (1 - rise) * H);
  ctx.save(); ctx.globalAlpha = p1;
  text(ctx, 'Pick a look. Build yours free at', W / 2, 860 + (1 - p1) * 40, font(52, 600, UI), C.navy, 'center');
  ctx.restore();
  const f = font(104, 700, D);
  const L = layout(ctx, 'contentanchor.com', f, -2);
  const x0 = (W - L.width) / 2, base = 1010;
  L.glyphs.forEach((g, j) => {
    const p = E.outBack(prog(u, END_U - 0.2 + j * 0.025, END_U + 0.2 + j * 0.025), 1.6);
    if (p <= 0) return;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, base + 30); ctx.clip();
    glyph(ctx, g.ch, x0 + g.cx, base + (1 - p) * 130, f, j >= 13 ? C.orange : C.navy);
    ctx.restore();
  });
  const p3 = E.outQuint(prog(u, END_U + 0.6, END_U + 1.1));
  ctx.save(); ctx.globalAlpha = p3;
  text(ctx, 'ContentLinks by ContentAnchor', W / 2, 1110 + (1 - p3) * 30, font(42, 500, UI), '#5B5A72', 'center');
  ctx.restore();
  ctx.restore();
}

M.film({
  fonts: [font(100, 700, D), font(40, 500, UI), font(40, 600, UI)],
  images: {
    author: 'assets/author-journal.png', streamer: 'assets/streamer-arcade.png', bakery: 'assets/shop-pro-linen.png',
    barber: 'assets/salon-mono.png', dentist: 'assets/business-card-mint.png', realtor: 'assets/real-estate-paper.png',
  },
  hits: HITS,
  draw(ctx, u, t, IMG) {
    if (u < GRID_U - 0.45) sceneRounds(ctx, u, IMG);
    else if (u < GRID_U) { sceneRounds(ctx, u, IMG); gridTitle(ctx, u, 0); }
    else { sceneGrid(ctx, u, IMG); sceneEnd(ctx, u); }
  },
});
