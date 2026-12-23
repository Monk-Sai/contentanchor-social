// See which link actually gets clicked: one check, 3 moves. Pure function of time.
// Plan: docs/shotlist.md. Real assets only: assets/full.png is the Linden & Lather demo page
// (a made-up barbershop). No analytics screen and no click numbers: every move is "if ... then ...".
import * as M from './lib/motion.js';

const { W, H, E, prog, lerp, clamp, springU, SPRING, font, layout, glyph, text, fill, rrect } = M;

const C = { navy: '#14132B', orange: '#FF6B2C', cream: '#FFF6EE', muted: '#A9A8C0', grey: '#5B5A72' };
const D = 'Display', UI = 'UI';
const PW = 1290, VH = 2796;   // phone viewport in source px

// real blocks on the page (source px)
const B = {
  book: [85, 668, 1115, 170],
  skin: [85, 868, 1115, 965],
  gift: [662, 1866, 540, 365],
  walk: [85, 1866, 560, 755],
};
const MOVES = [
  { u: 7.5, box: B.book, ifs: 'It gets the most taps', then: 'Keep it on top.', act: 'top', w: 900 },
  { u: 12.5, box: B.gift, ifs: 'Nobody taps it', then: 'Rename it or cut it.', act: 'cut', w: 560 },
  { u: 17.5, box: B.walk, ifs: 'It gets taps but sits low', then: 'Move it up.', act: 'up', w: 400 },
];
const MOVE_LEN = 5, OVER_U = 22.5, END_U = 26;
const BADGES = [[B.book, 0.4], [B.skin, 0.8], [B.gift, 1.2], [B.walk, 1.6]];

const HITS = [[0, 'hook', 'impact']];
BADGES.forEach(([, b], i) => HITS.push([b, `badge ${i + 1}`, 'blip', { pitch: ['C6', 'E6', 'G6', 'C7'][i] }]));
HITS.push([4, 'check', 'tick']);
MOVES.forEach((m, i) => {
  HITS.push([m.u, `move ${i + 1} whip`, 'whoosh', { len: 0.45, from: 600, to: 2600 }]);
  HITS.push([m.u + 0.9, `if ${i + 1}`, 'pop', { pitch: 'E5' }]);
  HITS.push([m.u + 2.3, `then ${i + 1}`, 'pop', { pitch: 'A5' }]);
  if (m.act === 'top') HITS.push([m.u + 2.8, 'keep on top', 'bell', { pitch: 'A5' }]);
  if (m.act === 'cut') HITS.push([m.u + 2.8, 'strike', 'thud', { pitch: 'A2', to: 'E2' }]);
  if (m.act === 'up') HITS.push([m.u + 3.2, 'moved up', 'riser', { len: 0.5 }]);
});
HITS.push([OVER_U, 'overview', 'whoosh', { len: 0.45, from: 2600, to: 600 }]);
[0, 1, 2].forEach((i) => HITS.push([OVER_U + 0.8 + i * 0.4, `marker ${i + 1}`, 'pop', { pitch: ['C6', 'E6', 'G6'][i] }]));
HITS.push([END_U, 'end card', 'impact'], [END_U + 0.6, 'url', 'bell', { pitch: 'F6' }]);

// ---------------------------------------------------------------- helpers
function riseLine(ctx, s, x, base, f, col, u0, u, out = 0, align = 'left') {
  const L = layout(ctx, s, f, -1);
  const x0 = align === 'center' ? x - L.width / 2 : x;
  L.glyphs.forEach((g, j) => {
    const k = springU(u, u0 + j * 0.012, SPRING.snappy);
    if (k <= 0) return;
    ctx.save(); ctx.beginPath(); ctx.rect(0, base - L.asc - 24 - out * 240, W, L.asc + L.desc + 48); ctx.clip();
    glyph(ctx, g.ch, x0 + g.cx, base + (1 - k) * (L.asc + 30) - out * 240, f, col);
    ctx.restore();
  });
}
function badge(ctx, x, y, s, label, bg = C.orange, fg = '#fff') {
  if (s <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
  ctx.beginPath(); ctx.arc(0, 0, 36, 0, Math.PI * 2); ctx.fillStyle = bg; ctx.fill();
  ctx.shadowColor = 'transparent';
  text(ctx, label, 0, 15, font(44, 700, D), fg, 'center');
  ctx.restore();
}
// the real page as a phone card: x, y, scale, scroll (source px)
function pageCard(ctx, img, x, y, s, scroll = 0) {
  const w = PW * s, h = VH * s;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 20;
  rrect(ctx, x, y, w, h, 30); ctx.fillStyle = '#fff'; ctx.fill(); ctx.shadowColor = 'transparent';
  rrect(ctx, x, y, w, h, 30); ctx.clip();
  ctx.drawImage(img, 0, scroll, PW, VH, x, y, w, h);
  ctx.restore();
}
function cropCard(ctx, img, box, cx, cy, w, opts = {}) {
  const [sx, sy, sw, sh] = box;
  const h = w * sh / sw;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 18;
  rrect(ctx, cx - w / 2, cy - h / 2, w, h, 26); ctx.fillStyle = '#fff'; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.save(); rrect(ctx, cx - w / 2, cy - h / 2, w, h, 26); ctx.clip();
  ctx.drawImage(img, sx, sy, sw, sh, cx - w / 2, cy - h / 2, w, h);
  if (opts.grey) { ctx.fillStyle = `rgba(20,19,43,${0.55 * opts.grey})`; ctx.fillRect(cx - w / 2, cy - h / 2, w, h); }
  ctx.restore();
  if (opts.ring) { ctx.lineWidth = 9; ctx.strokeStyle = C.orange; ctx.globalAlpha = opts.ring; rrect(ctx, cx - w / 2 - 8, cy - h / 2 - 8, w + 16, h + 16, 32); ctx.stroke(); }
  ctx.restore();
  return h;
}
function tagPill(ctx, lead, body, cx, cy, s, orange) {
  if (s <= 0.01) return;
  const f1 = font(32, 700, UI), f2 = font(54, 700, D);
  ctx.font = f1; const w1 = ctx.measureText(lead).width;
  ctx.font = f2; const w2 = ctx.measureText(body).width;
  const w = w1 + w2 + 100, h = 118;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  rrect(ctx, -w / 2, -h / 2, w, h, h / 2);
  if (orange) { ctx.fillStyle = C.orange; ctx.fill(); }
  else { ctx.fillStyle = 'rgba(255,246,238,0.06)'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.cream; ctx.stroke(); }
  text(ctx, lead, -w / 2 + 40, 11, f1, orange ? C.navy : C.orange);
  text(ctx, body, -w / 2 + 58 + w1, 19, f2, orange ? '#fff' : C.cream);
  ctx.restore();
}

// ---------------------------------------------------------------- hook + check (u 0..8)
const HS = 0.42, HX = (W - PW * HS) / 2, HY = 540;
function sceneHook(ctx, u, IMG) {
  const out = E.inOutCubic(prog(u, 7.3, 8.1));
  if (out >= 1) return;
  const x = HX - out * (W + 200);
  const scroll = 900 * E.inOutSine(prog(u, 4.2, 7.6));
  pageCard(ctx, IMG.full, x, HY, HS, scroll);
  BADGES.forEach(([box, b0]) => {
    const k = springU(u, b0 - 0.15, SPRING.bouncy);
    const gone = E.inCubic(prog(u, 3.6, 4.1));
    const [bx, by, bw, bh] = box;
    const right = bx + bw > 1000;
    const px = x + (right ? bx + bw - 60 : bx + bw - 40) * HS, py = HY + (by + bh / 2 - scroll) * HS;
    badge(ctx, px, py, clamp(k, 0, 1.3) * (1 - gone), '?');
  });
  const o1 = E.inBack(prog(u, 3.6, 4.1), 1.4);
  if (o1 < 1) {
    riseLine(ctx, 'STOP GUESSING', 72, 292, font(34, 700, UI), C.orange, -1.2, u, o1);
    riseLine(ctx, 'Which link actually', 72, 384, font(76, 700, D), C.cream, -1.6, u, o1);
    riseLine(ctx, 'gets clicked?', 72, 468, font(76, 700, D), C.orange, -1.4, u, o1);
  }
  const o2 = E.inBack(prog(u, 7.1, 7.6), 1.4);
  if (u > 3.8 && o2 < 1) {
    riseLine(ctx, 'Check your clicks', 72, 384, font(76, 700, D), C.cream, 4, u, o2);
    riseLine(ctx, 'once a month.', 72, 468, font(76, 700, D), C.orange, 4.15, u, o2);
    riseLine(ctx, 'ContentLinks pages have click analytics.', 72, 292, font(36, 600, UI), C.muted, 4.3, u, o2);
  }
}

// ---------------------------------------------------------------- 3 moves (u 7.5..22.5)
function sceneMove(ctx, u, IMG, m, i) {
  const a = m.u, b = a + MOVE_LEN;
  if (u < a - 0.6 || u > b + 0.8) return;
  const inK = E.inOutCubic(prog(u, a - 0.4, a + 0.4));
  const outK = E.inOutCubic(prog(u, b - 0.4, b + 0.4));
  const dx = (1 - inK) * (W + 100) - outK * (W + 100);
  ctx.save(); ctx.translate(dx, 0);
  // kicker + IF / THEN
  riseLine(ctx, `MOVE ${i + 1} OF 3`, 72, 292, font(34, 700, UI), C.orange, a, u);
  const thenK = springU(u, a + 2.2, SPRING.bouncy);
  // card
  let cy = 780, grey = 0, ring = 0;
  if (m.act === 'top') { ring = clamp(springU(u, a + 2.7, SPRING.gentle)); cy -= 60 * clamp(springU(u, a + 2.7, SPRING.bouncy), 0, 1.2); }
  if (m.act === 'cut') grey = E.outCubic(prog(u, a + 2.6, a + 3.1));
  if (m.act === 'up') cy = lerp(1010, 810, clamp(springU(u, a + 2.9, SPRING.bouncy), 0, 1.15));
  if (m.act === 'up') {
    const dk = E.outCubic(prog(u, a + 0.6, a + 1.2));
    ctx.save(); ctx.globalAlpha = dk * (1 - E.inCubic(prog(u, a + 3.6, a + 4.2)));
    ctx.setLineDash([16, 14]); ctx.lineWidth = 4; ctx.strokeStyle = C.muted;
    ctx.beginPath(); ctx.moveTo(110, 590); ctx.lineTo(970, 590); ctx.stroke(); ctx.setLineDash([]);
    text(ctx, 'first screen', 970, 570, font(28, 600, UI), C.muted, 'right');
    ctx.restore();
  }
  const sh = m.act === 'cut' && u > a + 2.8 ? 1 : 0;
  ctx.save();
  if (sh) M.shake(ctx, u, a + 2.8, 12, i + 5, 0.14);
  const h = cropCard(ctx, IMG.full, m.box, W / 2, cy, m.w, { grey, ring });
  if (m.act === 'cut') {
    const p = E.outCubic(prog(u, a + 2.7, a + 3.1));
    if (p > 0) {
      ctx.strokeStyle = C.orange; ctx.lineWidth = 12; ctx.lineCap = 'round';
      const x0 = W / 2 - m.w / 2 - 20, x1 = W / 2 + m.w / 2 + 20;
      ctx.beginPath(); ctx.moveTo(x0, cy + 40); ctx.lineTo(lerp(x0, x1, p), cy - 40); ctx.stroke();
    }
  }
  ctx.restore();
  // IF as the headline, THEN as the answer under the card
  riseLine(ctx, `If ${m.ifs.charAt(0).toLowerCase() + m.ifs.slice(1)}:`, 72, 388, font(62, 700, D), C.cream, a + 0.7, u);
  const ifY = cy + h / 2 + 40;
  const lp = E.outCubic(prog(u, a + 1.5, a + 2.2));
  if (lp > 0) {
    ctx.strokeStyle = C.orange; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(W / 2, ifY); ctx.lineTo(W / 2, ifY + 90 * lp); ctx.stroke();
    if (lp > 0.95) { ctx.fillStyle = C.orange; ctx.beginPath(); ctx.moveTo(W / 2 - 16, ifY + 86); ctx.lineTo(W / 2 + 16, ifY + 86); ctx.lineTo(W / 2, ifY + 106); ctx.fill(); }
  }
  tagPill(ctx, 'THEN', m.then, W / 2, ifY + 180, clamp(thenK, 0, 1.2), true);
  ctx.restore();
}

// ---------------------------------------------------------------- overview (u 22.5..26)  pin frame
const OS = 0.36, OX = 548, OY = 560;
function sceneOverview(ctx, u, IMG) {
  if (u < OVER_U - 0.6) return;
  const k = E.inOutCubic(prog(u, OVER_U - 0.4, OVER_U + 0.4));
  const x = lerp(W + 100, OX, k);
  pageCard(ctx, IMG.full, x, OY, OS, 0);
  const marks = [[B.book, 'r'], [B.gift, 'r'], [B.walk, 'l']];
  marks.forEach(([box, side], i) => {
    const [bx, by, bw, bh] = box;
    const kk = springU(u, OVER_U + 0.7 + i * 0.4, SPRING.bouncy);
    const mx = x + (side === 'r' ? bx + bw - 30 : bx + 40) * OS, my = OY + (by + bh / 2) * OS;
    if (kk > 0) {
      ctx.save(); ctx.globalAlpha = clamp(kk); ctx.lineWidth = 6; ctx.strokeStyle = C.orange;
      rrect(ctx, x + bx * OS - 5, OY + by * OS - 5, bw * OS + 10, bh * OS + 10, 12); ctx.stroke(); ctx.restore();
    }
    badge(ctx, mx, my, clamp(kk, 0, 1.3) * 0.85, String(i + 1));
  });
  riseLine(ctx, 'One check a month.', 72, 384, font(76, 700, D), C.cream, OVER_U, u);
  riseLine(ctx, '3 moves.', 72, 468, font(76, 700, D), C.orange, OVER_U + 0.15, u);
  const rows = [['Most taps?', 'Keep it on top.'], ['No taps?', 'Rename it or cut it.'], ['Taps, but low?', 'Move it up.']];
  rows.forEach(([a, b], i) => {
    const y = 640 + i * 230, u0 = OVER_U + 0.7 + i * 0.4;
    const kk = springU(u, u0, SPRING.bouncy);
    badge(ctx, 108, y + 2, clamp(kk, 0, 1.3) * 0.85, String(i + 1));
    riseLine(ctx, a, 162, y + 16, font(40, 700, D), C.cream, u0, u);
    riseLine(ctx, b, 72, y + 84, font(34, 600, UI), C.orange, u0 + 0.1, u);
  });
  const ca = E.outCubic(prog(u, OVER_U + 1.6, OVER_U + 2.2));
  ctx.save(); ctx.globalAlpha = ca;
  ['Linden & Lather is a', 'demo page for a', 'made-up barbershop.'].forEach((l, i) => text(ctx, l, 72, 1372 + i * 40, font(29, 500, UI), C.muted));
  ctx.restore();
}

// ---------------------------------------------------------------- end card (u 26..)
function sceneEnd(ctx, u) {
  const rise = E.outCubic(prog(u, END_U - 0.5, END_U));
  if (rise <= 0) return;
  ctx.fillStyle = C.cream; ctx.fillRect(0, H * (1 - rise), W, H);
  ctx.save(); ctx.translate(0, (1 - rise) * H);
  riseLine(ctx, 'Check your clicks.', W / 2, 720, font(76, 700, D), C.navy, END_U - 0.3, u, 0, 'center');
  riseLine(ctx, 'Build your page free at', W / 2, 860, font(50, 500, UI), C.grey, END_U - 0.1, u, 0, 'center');
  const f = font(104, 700, D);
  const L = layout(ctx, 'contentanchor.com', f, -2);
  const x0 = (W - L.width) / 2, base = 1010;
  L.glyphs.forEach((g, j) => {
    const p = E.outBack(prog(u, END_U + 0.2 + j * 0.025, END_U + 0.6 + j * 0.025), 1.6);
    if (p <= 0) return;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, base + 30); ctx.clip();
    glyph(ctx, g.ch, x0 + g.cx, base + (1 - p) * 130, f, j >= 13 ? C.orange : C.navy);
    ctx.restore();
  });
  ctx.restore();
}

M.film({
  fonts: [font(100, 700, D), font(40, 600, UI), font(40, 500, UI), font(40, 700, UI)],
  images: { full: 'assets/full.png' },
  hits: HITS,
  draw(ctx, u, t, IMG) {
    fill(ctx, C.navy);
    if (u < END_U + 0.2) {
      ctx.save();
      ctx.translate(0, -E.inBack(prog(u, END_U - 0.5, END_U), 1.2) * (H + 300));
      sceneHook(ctx, u, IMG);
      MOVES.forEach((m, i) => sceneMove(ctx, u, IMG, m, i));
      sceneOverview(ctx, u, IMG);
      ctx.restore();
    }
    sceneEnd(ctx, u);
  },
});
