// Mascot: drowning in 14 links, saved by one page. Pure function of time: window.seek(t) paints frame t.
// Plan: docs/shotlist.md. The mascot is an original placeholder drawn in code. The only product screen is
// the real Kettle Hour demo page (a made-up podcast); the grey buttons are plain labelled rectangles.
import * as M from './lib/motion.js';

const { W, H, E, prog, lerp, clamp, springU, SPRING, wobble, font, layout, glyph, text, fill, rrect, hash01 } = M;

const C = { navy: '#14132B', orange: '#FF6B2C', cream: '#FFF6EE', muted: '#A9A8C0', grey: '#5B5A72', btn: '#E4E3EC', btnText: '#4A4960', body: '#FF6B2C', bodyDark: '#E0551C' };
const D = 'Display', UI = 'UI';

const LABELS = ['Click here', 'Link', 'Shop', 'NEW!!!', 'Link 2', 'My website', 'Freebie', 'Shop (old)', 'Promo', 'Merch', 'Old video', 'Link 3', 'Click here', 'More links'];
const N = LABELS.length;
const DROP = (i) => -0.3 + 0.75 * i;      // fall starts
const FALL = 0.7;                          // beats to land
const LAND = (i) => DROP(i) + FALL;
const GROUND = 1480, ROWH = 104, BW = 420, BH = 96;
const HELP_U = 11, SAVE_U = 13, BLOW_U = 15.5, CALL1 = 17, CALL2 = 20, OUTRO_U = 23, END_U = 27;
const PW = 1290, PH = 2796;
const CARD_R = { x: 590, y: 520, w: 420 };     // pin composition: page on the right
const CARD_C = { x: (W - 520) / 2, y: 455, w: 520 };

const HITS = [[0, 'hook', 'impact']];
LABELS.forEach((_, i) => { if (LAND(i) > 0) HITS.push([LAND(i), `button ${i + 1} lands`, 'thud', { pitch: i % 2 ? 'G2' : 'D2' }]); });
HITS.push([HELP_U, 'help bubble', 'boing', { pitch: 'C5', to: 'G5' }]);
HITS.push([SAVE_U, 'page swoops in', 'whoosh', { len: 0.5, from: 500, to: 2600 }], [SAVE_U + 0.6, 'page lands', 'impact']);
HITS.push([BLOW_U, 'buttons blow away', 'whoosh', { len: 0.4, from: 2600, to: 600 }], [BLOW_U + 1, 'mascot lands', 'pop', { pitch: 'G5' }]);
HITS.push([CALL1 + 0.4, 'callout 1', 'pop', { pitch: 'B5' }], [CALL2 + 0.4, 'callout 2', 'pop', { pitch: 'D6' }]);
HITS.push([OUTRO_U + 0.5, 'bounce', 'tok', { pitch: 'G5' }], [OUTRO_U + 1.5, 'bounce', 'tok', { pitch: 'D6' }]);
HITS.push([END_U, 'end card', 'impact'], [END_U + 0.5, 'url', 'bell', { pitch: 'G5' }]);

function riseLine(ctx, s, x, base, f, col, u0, u, out = 0, align = 'left') {
  const L = layout(ctx, s, f, -1);
  const x0 = align === 'center' ? x - L.width / 2 : x;
  L.glyphs.forEach((g, j) => {
    const k = springU(u, u0 + j * 0.012, SPRING.snappy);
    if (k <= 0) return;
    ctx.save(); ctx.beginPath(); ctx.rect(0, base - L.asc - 20 - out * 220, W, L.asc + L.desc + 40); ctx.clip();
    glyph(ctx, g.ch, x0 + g.cx, base + (1 - k) * (L.asc + 30) - out * 220, f, col);
    ctx.restore();
  });
}

// ---------------------------------------------------------------- mascot
// mood: -1 worried, 0 neutral, 1 happy. flail: 0..1 arm waving.
function mascot(ctx, x, y, s, mood, flail, u) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const sq = 1 + 0.04 * Math.sin(u * Math.PI);           // breathing
  // arms
  ctx.lineCap = 'round'; ctx.lineWidth = 18; ctx.strokeStyle = C.bodyDark;
  [-1, 1].forEach((side) => {
    const a = flail > 0 ? -1.2 + 0.6 * Math.sin(u * 7 + side) * flail : (mood > 0 ? -1.9 : 0.5);
    ctx.save(); ctx.translate(side * 82, 10); ctx.scale(side, 1); ctx.rotate(a);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(60, 0); ctx.stroke();
    ctx.restore();
  });
  // body
  ctx.save(); ctx.scale(1 / sq, sq);
  const g = ctx.createRadialGradient(-30, -40, 10, 0, 0, 100);
  g.addColorStop(0, '#FF8A55'); g.addColorStop(1, C.bodyDark);
  ctx.beginPath(); ctx.arc(0, 0, 90, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
  ctx.restore();
  // eyes
  const look = mood < 0 ? -6 : 0;
  [-32, 32].forEach((ex) => {
    ctx.beginPath(); ctx.ellipse(ex, -18, 22, 27, 0, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.beginPath(); ctx.arc(ex + (mood < 0 ? 0 : 3), -14 + look, 11, 0, Math.PI * 2); ctx.fillStyle = C.navy; ctx.fill();
  });
  // brows
  if (mood < 0) {
    ctx.lineWidth = 8; ctx.strokeStyle = C.navy;
    ctx.beginPath(); ctx.moveTo(-50, -60); ctx.lineTo(-16, -52); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(50, -60); ctx.lineTo(16, -52); ctx.stroke();
  }
  // mouth
  ctx.fillStyle = C.navy; ctx.strokeStyle = C.navy; ctx.lineWidth = 8;
  if (mood < 0) { ctx.beginPath(); ctx.ellipse(0, 36, 12, 15, 0, 0, Math.PI * 2); ctx.fill(); }
  else if (mood > 0) { ctx.beginPath(); ctx.arc(0, 22, 28, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); }
  else { ctx.beginPath(); ctx.moveTo(-14, 34); ctx.lineTo(14, 34); ctx.stroke(); }
  ctx.restore();
}

// ---------------------------------------------------------------- buttons
function slot(i) {
  const row = Math.floor(i / 2), col = i % 2;
  const jx = (hash01(i, 7) - 0.5) * 60, rot = (hash01(i, 11) - 0.5) * 0.16;
  return { x: 100 + col * 440 + jx, y: GROUND - ROWH * (row + 1), rot };
}
function landedCount(u) {
  let n = 0; for (let i = 0; i < N; i++) n += clamp(prog(u, LAND(i) - 0.05, LAND(i) + 0.25)); return n;
}
function pileTop(u) { return GROUND - ROWH * Math.ceil(landedCount(u) / 2 - 0.001); }
function pileTopSmooth(u) { return GROUND - ROWH * (landedCount(u) / 2); }

function button(ctx, label, x, y, rot) {
  ctx.save(); ctx.translate(x + BW / 2, y + BH / 2); ctx.rotate(rot);
  ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
  rrect(ctx, -BW / 2, -BH / 2, BW, BH, 22); ctx.fillStyle = C.btn; ctx.fill();
  ctx.shadowColor = 'transparent';
  text(ctx, label, 0, 14, font(40, 600, UI), C.btnText, 'center');
  ctx.restore();
}

function pileScene(ctx, u) {
  const blow = prog(u, BLOW_U - 0.1, BLOW_U + 1.2);
  // the pile + mascot group shrinks to the left while the page arrives
  const shift = clamp(springU(u, SAVE_U, SPRING.gentle), 0, 1.04);
  const gs = 1 * (0.6 / 1) ** Math.min(1, shift);
  ctx.save();
  ctx.translate(lerp(0, 20, shift), lerp(0, 492, shift));
  ctx.scale(gs, gs);
  // mascot: pushed up by the pile, half buried
  const top = pileTopSmooth(u);
  const my = Math.min(GROUND - 135, top - 15);
  const worried = u > 2 ? -1 : 0;
  if (blow <= 0) mascot(ctx, 540, my, 1.5, worried, u > 3 ? 1 : 0, u);
  // buttons
  LABELS.forEach((lab, i) => {
    const sl = slot(i);
    if (u < DROP(i)) return;
    const p = prog(u, DROP(i), LAND(i));
    let y = lerp(-200, sl.y, p * p);
    let rot = lerp(sl.rot * 4, sl.rot, p);
    if (p >= 1) y += -14 * wobble((u - LAND(i)) * 0.5, 3, 7);
    let x = sl.x;
    if (blow > 0) {
      const a = hash01(i, 3) * Math.PI * 2, d = E.inCubic(blow) * 1600;
      x += Math.cos(a) * d; y += Math.sin(a) * d - 300 * E.outCubic(blow); rot += blow * (hash01(i, 5) - 0.5) * 8;
    }
    button(ctx, lab, x, y, rot);
  });
  // help bubble
  const hk = springU(u, HELP_U, SPRING.bouncy), hout = prog(u, SAVE_U + 1.5, SAVE_U + 2);
  if (hk > 0 && hout < 1 && blow <= 0) {
    ctx.save(); ctx.translate(720, my - 230); ctx.scale(hk * (1 - hout), hk * (1 - hout));
    rrect(ctx, -10, -70, 220, 100, 50); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(10, 10); ctx.lineTo(-40, 60); ctx.lineTo(50, 20); ctx.fill();
    text(ctx, 'help', 100, 2, font(56, 700, D), C.navy, 'center');
    ctx.restore();
  }
  ctx.restore();
}

// ---------------------------------------------------------------- the page
function pageRect(u) {
  const kin = clamp(springU(u, SAVE_U, SPRING.gentle), 0, 1.04);
  const kc = clamp(springU(u, BLOW_U + 0.3, SPRING.gentle), 0, 1.04);
  let x = lerp(W + 60, CARD_R.x, kin), y = CARD_R.y, w = CARD_R.w;
  x = lerp(x, CARD_C.x, kc); y = lerp(y, CARD_C.y, kc); w = CARD_R.w * (CARD_C.w / CARD_R.w) ** Math.min(1, kc);
  return { x, y, w, h: w * PH / PW, s: w / PW };
}
function pageScene(ctx, u, IMG) {
  if (u < SAVE_U - 0.3) return;
  const r = pageRect(u);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 60; ctx.shadowOffsetY = 24;
  rrect(ctx, r.x - 10, r.y - 10, r.w + 20, r.h + 20, 44 * r.w / 520); ctx.fillStyle = '#0B0A18'; ctx.fill();
  ctx.shadowColor = 'transparent';
  rrect(ctx, r.x, r.y, r.w, r.h, 36 * r.w / 520); ctx.clip();
  ctx.drawImage(IMG.page, r.x, r.y, r.w, r.h);
  // callout boxes
  [[CALL1, [84, 678, 1122, 952]], [CALL2, [84, 1668, 1122, 754]]].forEach(([cu, [bx, by, bw, bh]], i) => {
    const next = i === 0 ? CALL2 : OUTRO_U;
    const k = springU(u, cu + 0.4, SPRING.bouncy), gone = E.inCubic(prog(u, next - 0.4, next - 0.1));
    if (k <= 0 || gone >= 1) return;
    const cx = r.x + (bx + bw / 2) * r.s, cy = r.y + (by + bh / 2) * r.s;
    const grow = 1 + 0.1 * (1 - clamp(k)), w = (bw * r.s + 16) * grow, h = (bh * r.s + 16) * grow;
    ctx.globalAlpha = clamp(k) * (1 - gone);
    ctx.fillStyle = 'rgba(12,11,30,0.45)';
    ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.roundRect(cx - w / 2, cy - h / 2, w, h, 18); ctx.fill('evenodd');
    ctx.lineWidth = 8; ctx.strokeStyle = C.orange; rrect(ctx, cx - w / 2, cy - h / 2, w, h, 18); ctx.stroke();
    ctx.globalAlpha = 1;
  });
  ctx.restore();
  // the mascot, saved, sits on the page's bottom-left corner
  const hop = springU(u, BLOW_U + 0.3, SPRING.bouncy);
  if (u >= BLOW_U) {
    const sx = lerp(300, r.x + 30, clamp(hop)), sy = lerp(1300, r.y + r.h - 40, clamp(hop)) - 120 * Math.sin(Math.PI * clamp(prog(u, BLOW_U, BLOW_U + 1)));
    const bounce = 1 + 0.08 * wobble(u - OUTRO_U - 0.5, 2, 4) + 0.08 * wobble(u - OUTRO_U - 1.5, 2, 4);
    mascot(ctx, sx, sy, 1.0 * bounce, 1, 0, u);
  }
}

// ---------------------------------------------------------------- type
function textScene(ctx, u) {
  const hout = E.inBack(prog(u, SAVE_U - 0.4, SAVE_U), 1.4);
  if (hout < 1) {
    riseLine(ctx, 'POV: your link in bio', 72, 300, font(66, 700, D), C.cream, -1.6, u, hout);
    const n = Math.max(1, Math.round(landedCount(u)));
    const f = font(110, 700, D);
    const pop = 1 + 0.12 * wobble(u - LAND(n - 1), 3, 8);
    ctx.save(); ctx.translate(72, 420 - hout * 220); ctx.scale(pop, pop);
    text(ctx, `${n} link${n === 1 ? '' : 's'}`, 0, 0, f, C.orange);
    ctx.restore();
  }
  const sout = E.inBack(prog(u, CALL1 - 0.4, CALL1), 1.4);
  if (u >= SAVE_U - 0.2 && sout < 1) {
    riseLine(ctx, 'Drowning in links?', 72, 310, font(76, 700, D), C.cream, SAVE_U - 0.1, u, sout);
    riseLine(ctx, 'Try one page.', 72, 404, font(76, 700, D), C.orange, SAVE_U + 0.3, u, sout);
  }
  [[CALL1, '1', 'Newest episode on top', 'The one thing to tap this week.'], [CALL2, '2', '4 clear places to listen', 'Each label says where it goes.']].forEach(([cu, n, t1, t2], i) => {
    const next = i === 0 ? CALL2 : OUTRO_U;
    const out = E.inBack(prog(u, next - 0.4, next), 1.4);
    if (u < cu - 0.3 || out >= 1) return;
    const nk = springU(u, cu - 0.2, SPRING.bouncy);
    ctx.save(); ctx.translate(112, 302 - out * 220); ctx.scale(nk, nk);
    ctx.beginPath(); ctx.arc(0, 0, 40, 0, Math.PI * 2); ctx.fillStyle = C.orange; ctx.fill();
    text(ctx, n, 0, 16, font(46, 700, D), '#fff', 'center');
    ctx.restore();
    riseLine(ctx, t1, 180, 322, font(60, 700, D), C.cream, cu - 0.1, u, out);
    riseLine(ctx, t2, 180, 394, font(42, 500, UI), C.muted, cu + 0.2, u, out);
  });
  if (u >= OUTRO_U - 0.2) {
    const out = E.inBack(prog(u, END_U - 0.5, END_U), 1.2);
    riseLine(ctx, 'Fewer links.', 72, 285, font(70, 700, D), C.cream, OUTRO_U, u, out);
    riseLine(ctx, 'Clear labels.', 72, 368, font(70, 700, D), C.orange, OUTRO_U + 0.3, u, out);
    const dp = E.outQuint(prog(u, OUTRO_U + 1, OUTRO_U + 1.5));
    if (dp > 0 && out < 1) {
      ctx.save(); ctx.globalAlpha = dp;
      text(ctx, 'Demo page for a made-up podcast, built with ContentLinks', 72, 425, font(30, 500, UI), C.muted);
      ctx.restore();
    }
  }
}

// ---------------------------------------------------------------- end card (u 27..)
function sceneEnd(ctx, u) {
  const rise = E.outCubic(prog(u, END_U - 0.5, END_U));
  if (rise <= 0) return;
  ctx.fillStyle = C.cream;
  ctx.fillRect(0, H * (1 - rise), W, H);
  ctx.save(); ctx.translate(0, (1 - rise) * H);
  riseLine(ctx, 'Make one page', W / 2, 760, font(80, 700, D), C.navy, END_U - 0.3, u, 0, 'center');
  riseLine(ctx, 'free at', W / 2, 850, font(52, 500, UI), C.grey, END_U - 0.1, u, 0, 'center');
  const f = font(104, 700, D);
  const L = layout(ctx, 'contentanchor.com', f, -2);
  const x0 = (W - L.width) / 2, base = 1010;
  L.glyphs.forEach((g, j) => {
    const p = E.outBack(prog(u, END_U + 0.1 + j * 0.025, END_U + 0.5 + j * 0.025), 1.6);
    if (p <= 0) return;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, base + 30); ctx.clip();
    glyph(ctx, g.ch, x0 + g.cx, base + (1 - p) * 130, f, j >= 13 ? C.orange : C.navy);
    ctx.restore();
  });
  ctx.restore();
}

M.film({
  fonts: [font(100, 700, D), font(40, 500, UI), font(36, 600, UI)],
  images: { page: 'assets/podcast.png' },
  hits: HITS,
  draw(ctx, u, t, IMG) {
    fill(ctx, C.navy);
    if (u < END_U + 0.2) {
      ctx.save();
      ctx.translate(0, -E.inBack(prog(u, END_U - 0.5, END_U), 1.2) * (H + 300));
      if (u < BLOW_U + 1.3) pileScene(ctx, u);
      pageScene(ctx, u, IMG);
      ctx.restore();
      textScene(ctx, u);
    }
    sceneEnd(ctx, u);
  },
});
