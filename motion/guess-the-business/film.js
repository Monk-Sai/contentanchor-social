// Guess the business: pure function of time. window.seek(t) paints frame t.
// Plan: docs/shotlist.md. Real assets only: phone screenshots of ContentLinks demo pages.
import * as M from './lib/motion.js';

const { W, H, E, prog, lerp, clamp, springU, SPRING, wobble, font, layout, glyph, text, fill, rrect } = M;

const C = { navy: '#14132B', orange: '#FF6B2C', cream: '#FFF6EE', muted: '#8F8EA8', deep: '#0C0B1E' };
const D = 'Display', UI = 'UI';

// Rounds: asset, focus point in source px (1290 x 2796), close-up zoom, answer.
const ROUNDS = [
  { img: 'restaurant', f: [645, 1180], z: 4.2, answer: 'Restaurant' },
  { img: 'florist', f: [560, 520], z: 3.6, answer: 'Florist' },
  { img: 'neon', f: [345, 1960], z: 4.0, answer: 'Musician' },
  { img: 'salon', f: [640, 1400], z: 3.8, answer: 'Nail salon' },
];
const RB = 5;                       // beats per round
const GRID_U = 20, END_U = 28, PULL = 2.25, ANS = 2.75;
const ALL = ['hotel', 'grid', 'neon', 'fitness', 'florist', 'midnight', 'restaurant', 'salon'];

const HITS = [[0, 'round 1 lands', 'impact']];
ROUNDS.forEach((r, i) => {
  const b = i * RB;
  HITS.push([b + PULL, `pull back ${i + 1}`, 'whoosh', { len: 0.45, from: 2600, to: 500 }]);
  HITS.push([b + ANS, `answer ${i + 1}`, 'pop', { pitch: ['A5', 'B5', 'D6', 'F#6'][i] }]);
  if (i > 0) HITS.push([b, `whip into round ${i + 1}`, 'whoosh', { len: 0.35, from: 700, to: 2800, pan: 0.4 }]);
});
HITS.push([GRID_U, 'grid', 'impact']);
for (let k = 1; k < 8; k++) HITS.push([GRID_U - 0.1 + k * 0.2, `card ${k + 1}`, 'tick']);
HITS.push([END_U, 'end card', 'impact'], [END_U + 0.5, 'url', 'bell', { pitch: 'D6' }]);

// ---------------------------------------------------------------- helpers
const CARD = { x: 180, y: 360, w: 720, h: 1110, r: 40 };
const SRC_W = 1290, SRC_H = SRC_W * CARD.h / CARD.w;   // full view: top of the page, card aspect

// Draw the card showing the page at zoom z (1 = full view) around focus f.
function pageCard(ctx, img, f, z, zmax, dx = 0, rot = 0) {
  const sw = SRC_W / z, sh = SRC_H / z;
  const p = clamp((z - 1) / (zmax - 1));              // 1 at the close-up, 0 at full view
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
  const f = font(66, 700, D);
  const L = layout(ctx, 'Guess the business', f, -1.5);
  const x0 = 72, base = 300;
  const out = E.inBack(prog(u, GRID_U - 0.75, GRID_U - 0.4), 1.3);
  L.glyphs.forEach((g, j) => {
    const k = springU(u, -0.6 + j * 0.03, SPRING.bouncy);
    if (k <= 0) return;
    glyph(ctx, g.ch, x0 + g.cx, base + (1 - k) * 70 - out * 400, f, j >= 10 ? C.orange : C.cream, k, k);
  });
  if (u < GRID_U - 0.45) {
    const local = u - round * RB;
    const k = round === 0 ? 1 : clamp(springU(local, 0, SPRING.snappy));
    ctx.save(); ctx.globalAlpha = k;
    text(ctx, `${round + 1}/${ROUNDS.length}`, W - 72, base - (1 - k) * 30, font(44, 600, UI), C.muted, 'right');
    ctx.restore();
  }
}

function chip(ctx, u, b, answer, dx) {
  const flip = springU(u, b + ANS, SPRING.bouncy);
  const on = flip > 0.02;
  const label = on ? answer : '?';
  const f = font(on ? 64 : 76, 700, D);
  ctx.font = f;
  const tw = ctx.measureText(label).width;
  const w = Math.max(150, tw + 96), h = 124;
  const cx = W / 2 + dx, cy = CARD.y + CARD.h - 10;
  const pulse = on ? 0 : 0.07 * wobble(((u - b) % 1 + 1) % 1, 2.4, 5);
  const sx = on ? lerp(0.6, 1, flip) : 1 + pulse;
  const sy = on ? lerp(1.3, 1, flip) : 1 - pulse;
  ctx.save();
  ctx.translate(cx, cy); ctx.scale(sx, sy);
  ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
  rrect(ctx, -w / 2, -h / 2, w, h, h / 2);
  ctx.fillStyle = on ? C.orange : C.cream; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = f;
  ctx.fillStyle = on ? C.cream : C.navy;
  ctx.fillText(label, 0, 6);
  ctx.restore();
}

// ---------------------------------------------------------------- rounds  (u 0..20)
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
    chip(ctx, u, b, r.answer, dx);
  };
  if (wp > 0 && round + 1 < ROUNDS.length) {
    drawRound(round, -W * 1.05 * wp);
    drawRound(round + 1, W * 1.05 * (1 - wp));
  } else drawRound(round, -W * 1.05 * wp);
  header(ctx, u, round);
}

// ---------------------------------------------------------------- grid pay-off  (u 20..28)
function sceneGrid(ctx, u, IMG) {
  fill(ctx, C.navy);
  const leave = E.inBack(prog(u, END_U - 0.5, END_U), 1.2);
  const lines = [['8 small businesses.', C.cream], ['One link page builder.', C.orange]];
  lines.forEach(([s, col], li) => {
    const f = font(68, 700, D);
    const L = layout(ctx, s, f, -1.2);
    const base = 320 + li * 86;
    L.glyphs.forEach((g, j) => {
      const k = springU(u, GRID_U - 0.45 + li * 0.3 + j * 0.02, SPRING.snappy);
      if (k <= 0) return;
      glyph(ctx, g.ch, 72 + g.cx, base + (1 - k) * 60 - leave * 700, f, col, 1, clamp(k * 1.1));
    });
  });
  const dp = E.outQuint(prog(u, GRID_U + 3.2, GRID_U + 3.8));
  if (dp > 0) { ctx.save(); ctx.globalAlpha = dp * (1 - leave);
    text(ctx, 'Demo pages for made-up businesses, all built in ContentLinks', W / 2, 1450 + (1 - dp) * 20, font(34, 500, UI), C.muted, 'center'); ctx.restore(); }
  const cw = 222, ch = 431, gap = 22;
  const x0 = (W - (4 * cw + 3 * gap)) / 2, y0 = 510;
  ALL.forEach((key, k) => {
    const img = IMG[key]; if (!img) return;
    const col = k % 4, row = Math.floor(k / 4);
    const s = springU(u, GRID_U - 0.1 + k * 0.2, SPRING.bouncy);
    if (s <= 0) return;
    const x = x0 + col * (cw + gap), y = y0 + row * (ch + gap);
    const fly = leave * (H + 400) * (1 + row * 0.15 + col * 0.05);
    const rot = (1 - s) * (col % 2 ? 0.25 : -0.25);
    const sc = lerp(0.6, 1, s);
    ctx.save();
    ctx.translate(x + cw / 2, y + ch / 2 + (1 - s) * 260 - fly); ctx.rotate(rot); ctx.scale(sc, sc);
    ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    rrect(ctx, -cw / 2, -ch / 2, cw, ch, 20); ctx.fillStyle = C.deep; ctx.fill();
    ctx.shadowColor = 'transparent'; ctx.clip();
    const sh = img.width * ch / cw;
    ctx.drawImage(img, 0, 0, img.width, sh, -cw / 2, -ch / 2, cw, ch);
    ctx.restore();
  });
}

// the grid's headline arrives while the last card whips out (both on screen)
function sceneGridOver(ctx, u, IMG) {
  const lines = [['8 small businesses.', C.cream], ['One link page builder.', C.orange]];
  lines.forEach(([s, col], li) => {
    const f = font(68, 700, D);
    const L = layout(ctx, s, f, -1.2);
    const base = 320 + li * 86;
    L.glyphs.forEach((g, j) => {
      const k = springU(u, GRID_U - 0.45 + li * 0.3 + j * 0.02, SPRING.snappy);
      if (k <= 0) return;
      glyph(ctx, g.ch, 72 + g.cx, base + (1 - k) * 60, f, col, 1, clamp(k * 1.1));
    });
  });
}

// ---------------------------------------------------------------- end card  (u 28..32)
function sceneEnd(ctx, u) {
  const rise = E.outCubic(prog(u, END_U - 0.5, END_U));
  if (rise <= 0) return;
  ctx.fillStyle = C.cream;
  ctx.fillRect(0, H * (1 - rise), W, H);
  const p1 = E.outQuint(prog(u, END_U - 0.35, END_U + 0.15));
  const lift = (1 - rise) * H;
  ctx.save(); ctx.translate(0, lift);
  ctx.save(); ctx.globalAlpha = p1;
  text(ctx, 'Build your link page free at', W / 2, 860 + (1 - p1) * 40, font(56, 600, UI), C.navy, 'center');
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
    hotel: 'assets/boutique-hotel-atelier.png', grid: 'assets/creative-grid-poster.png', neon: 'assets/creator-pro-neon.png',
    fitness: 'assets/fitness-coach-lavender.png', florist: 'assets/florist-peach-sky.png', midnight: 'assets/link-hub-midnight.png',
    restaurant: 'assets/restaurant-gazette.png', salon: 'assets/salon-candy.png',
  },
  hits: HITS,
  draw(ctx, u, t, IMG) {
    if (u < GRID_U - 0.45) sceneRounds(ctx, u, IMG);
    else if (u < GRID_U) { sceneRounds(ctx, u, IMG); sceneGridOver(ctx, u, IMG); }
    else { sceneGrid(ctx, u, IMG); sceneEnd(ctx, u); }
  },
});
