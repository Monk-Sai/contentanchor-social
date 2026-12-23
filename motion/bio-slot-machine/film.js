// New year, new bio: 3 bio formulas on a slot machine. Pure function of time.
// Plan: docs/shotlist.md. Real assets only: header crops (name + bio line) of three demo pages for
// made-up businesses. The slot machine is a prop drawn in code, not product UI.
import * as M from './lib/motion.js';

const { W, H, E, prog, lerp, clamp, springU, SPRING, font, layout, glyph, text, fill, rrect } = M;

const C = { navy: '#14132B', orange: '#FF6B2C', cream: '#FFF6EE', muted: '#A9A8C0', grey: '#5B5A72', deep: '#0C0B1E' };
const D = 'Display', UI = 'UI';

const R1 = ['What you make', 'What you do', 'Who you are'];
const R2 = ['+ where', '+ when', '+ what they get'];
const ROUNDS = [
  { u: 3, who: 'For shops and makers', img: 'linden', box: [70, 100, 1050, 500], cap: 'Linden & Lather: demo page for a made-up barbershop' },
  { u: 10, who: 'For creators who go live', img: 'comet', box: [0, 860, 1290, 580], cap: 'CometCozy: demo page for a made-up streamer' },
  { u: 17, who: 'For coaches and services', img: 'wren', box: [60, 890, 1170, 330], cap: 'Wren Halvorsen: demo page for a made-up coach' },
];
const RECAP_U = 24, END_U = 27.5;
const MACH = { x: 72, y: 560, w: 800, h: 250 };
const WIN1 = { x: 100, y: 600, w: 365, h: 170 }, WIN2 = { x: 479, y: 600, w: 365, h: 170 };
const ROW = 150;

const HITS = [[0, 'hook', 'impact']];
ROUNDS.forEach((r, i) => {
  HITS.push([r.u, `pull ${i + 1}`, 'whoosh', { len: 0.35, from: 2600, to: 400 }]);
  HITS.push([r.u + 1.7, `reel 1 lands ${i + 1}`, 'click']);
  HITS.push([r.u + 2.3, `reel 2 lands ${i + 1}`, 'click']);
  HITS.push([r.u + 2.6, `formula ${i + 1}`, 'bell', { pitch: ['C6', 'E6', 'G6'][i] }]);
  HITS.push([r.u + 3.4, `bio ${i + 1}`, 'thud']);
});
[0, 1, 2].forEach((i) => HITS.push([RECAP_U + 0.3 + i * 0.4, `recap ${i + 1}`, 'pop', { pitch: ['C5', 'E5', 'G5'][i] }]));
HITS.push([END_U, 'end card', 'impact'], [END_U + 0.6, 'url', 'bell', { pitch: 'C7' }]);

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
function badge(ctx, x, y, s, label) {
  if (s <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.fillStyle = C.orange; ctx.fill();
  text(ctx, label, 0, 15, font(42, 700, D), '#fff', 'center');
  ctx.restore();
}
function cropCard(ctx, img, box, x, y, w) {
  const [sx, sy, sw, sh] = box; const h = w * sh / sw;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16;
  rrect(ctx, x, y, w, h, 24); ctx.fillStyle = '#fff'; ctx.fill(); ctx.shadowColor = 'transparent';
  rrect(ctx, x, y, w, h, 24); ctx.clip();
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  ctx.restore();
  return h;
}

// reel position in rows, continuous across rounds
function landing(prev, target, minSpin) { let t = target; while (t < prev + minSpin) t += 3; return t; }
const LAND = { r1: [], r2: [] };
{
  let p1 = 3 * 3, p2 = 3 * 2.6;          // idle spin reaches these by the first pull
  ROUNDS.forEach((r, i) => { p1 = landing(p1, i, 9); p2 = landing(p2, i, 12); LAND.r1.push(p1); LAND.r2.push(p2); });
}
function reelPos(u, which) {
  const lands = which === 1 ? LAND.r1 : LAND.r2;
  const delay = which === 1 ? 0 : 0.6;
  let pos = u * (which === 1 ? 3 : 2.6);       // idle spin before the first pull
  if (u < ROUNDS[0].u + 0.3) return pos;
  let from = ROUNDS[0].u * (which === 1 ? 3 : 2.6);
  for (let i = 0; i < ROUNDS.length; i++) {
    const r0 = ROUNDS[i].u + 0.3;
    if (u < r0) return from;
    const k = springU(u, r0 + delay * 0.3, { stiffness: 60, damping: 11 });
    pos = lerp(from, lands[i], k);
    if (i + 1 < ROUNDS.length && u >= ROUNDS[i + 1].u + 0.3) { from = lands[i]; continue; }
    return pos;
  }
  return pos;
}

function reel(ctx, win, words, pos, lit) {
  ctx.save();
  rrect(ctx, win.x, win.y, win.w, win.h, 22); ctx.fillStyle = C.cream; ctx.fill();
  rrect(ctx, win.x, win.y, win.w, win.h, 22); ctx.clip();
  const mid = win.y + win.h / 2;
  const base = Math.floor(pos);
  for (let i = base - 1; i <= base + 2; i++) {
    const y = mid + (i - pos) * ROW;
    const w = words[((i % 3) + 3) % 3];
    const f = font(w.length > 13 ? 36 : 42, 700, D);
    text(ctx, w, win.x + win.w / 2, y + 16, f, lit && Math.abs(i - pos) < 0.05 ? C.orange : C.navy, 'center');
  }
  // drum shading top and bottom
  const g = ctx.createLinearGradient(0, win.y, 0, win.y + win.h);
  g.addColorStop(0, 'rgba(20,19,43,0.55)'); g.addColorStop(0.28, 'rgba(20,19,43,0)'); g.addColorStop(0.72, 'rgba(20,19,43,0)'); g.addColorStop(1, 'rgba(20,19,43,0.55)');
  ctx.fillStyle = g; ctx.fillRect(win.x, win.y, win.w, win.h);
  ctx.restore();
}

function machine(ctx, u) {
  ctx.save();
  rrect(ctx, MACH.x, MACH.y, MACH.w, MACH.h, 36); ctx.fillStyle = C.deep; ctx.fill();
  ctx.lineWidth = 8; ctx.strokeStyle = C.orange; ctx.stroke();
  const lit = ROUNDS.some((r) => u > r.u + 2.5 && u < r.u + 7);
  reel(ctx, WIN1, R1, reelPos(u, 1), lit);
  reel(ctx, WIN2, R2, reelPos(u, 2), lit);
  // payline
  ctx.strokeStyle = 'rgba(255,107,44,0.7)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(MACH.x + 14, MACH.y + MACH.h / 2 + 5); ctx.lineTo(WIN1.x, MACH.y + MACH.h / 2 + 5); ctx.moveTo(WIN2.x + WIN2.w, MACH.y + MACH.h / 2 + 5); ctx.lineTo(MACH.x + MACH.w - 14, MACH.y + MACH.h / 2 + 5); ctx.stroke();
  // lever (front view: the knob travels down and springs back)
  let pull = 0;
  ROUNDS.forEach((r) => {
    if (u < r.u - 0.3 || u > r.u + 3) return;
    const down = E.inCubic(prog(u, r.u - 0.3, r.u));
    const back = u > r.u ? clamp(springU(u, r.u, SPRING.bouncy), 0, 1.25) : 0;
    pull = down * (1 - back);
  });
  const px = MACH.x + MACH.w + 30, py = MACH.y + MACH.h / 2, L = 150;
  const ey = py - L * (1 - 2 * pull);
  ctx.fillStyle = C.deep; rrect(ctx, px - 18, py - 34, 36, 68, 12); ctx.fill();
  ctx.strokeStyle = C.muted; ctx.lineWidth = 12; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, ey); ctx.stroke();
  ctx.beginPath(); ctx.arc(px, ey, 26, 0, Math.PI * 2); ctx.fillStyle = C.orange; ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------- pulls (u 0..24)
function scenePulls(ctx, u, IMG) {
  const out = E.inOutCubic(prog(u, RECAP_U - 0.4, RECAP_U + 0.3));
  if (out >= 1) return;
  ctx.save(); ctx.translate(0, -out * 900); ctx.globalAlpha = 1 - out;
  machine(ctx, u);
  const ga = 1 - E.outCubic(prog(u, ROUNDS[0].u + 2.8, ROUNDS[0].u + 3.3));
  if (ga > 0) {
    ctx.save(); ctx.globalAlpha *= ga;
    ctx.setLineDash([18, 14]); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,246,238,0.35)';
    rrect(ctx, 72, 900, 858, 380, 28); ctx.stroke(); ctx.setLineDash([]);
    text(ctx, 'Your new bio lands here', W / 2 - 75, 1105, font(44, 600, UI), C.muted, 'center');
    ctx.restore();
  }
  ROUNDS.forEach((r, i) => {
    const a = r.u + 3.1, b = i + 1 < ROUNDS.length ? ROUNDS[i + 1].u + 0.2 : RECAP_U;
    if (u < a - 0.2 || u > b + 0.6) return;
    const k = springU(u, a, SPRING.gentle), o = E.inCubic(prog(u, b - 0.3, b + 0.4));
    const y = lerp(H + 40, 900, k) + o * 1100;
    const h = cropCard(ctx, IMG[r.img], r.box, 72, y, 858);
    const ca = E.outCubic(prog(u, a + 0.5, a + 1.0)) * (1 - o);
    ctx.save(); ctx.globalAlpha = ca;
    text(ctx, r.cap, 72, y + h + 52, font(30, 500, UI), C.muted);
    ctx.restore();
  });
  ctx.restore();
  // headline
  const o0 = E.inBack(prog(u, ROUNDS[0].u + 2.2, ROUNDS[0].u + 2.6), 1.4);
  if (o0 < 1) {
    riseLine(ctx, 'NEW YEAR, NEW BIO', 72, 292, font(34, 700, UI), C.orange, -1.2, u, o0);
    riseLine(ctx, 'Pull for a bio formula.', 72, 392, font(70, 700, D), C.cream, -1.6, u, o0);
    riseLine(ctx, '3 to copy for 2027.', 72, 466, font(52, 700, D), C.orange, -1.3, u, o0);
  }
  ROUNDS.forEach((r, i) => {
    const a = r.u + 2.6, b = i + 1 < ROUNDS.length ? ROUNDS[i + 1].u + 2.2 : RECAP_U;
    const out2 = E.inBack(prog(u, b - 0.35, b + 0.05), 1.4);
    if (u < a - 0.3 || out2 >= 1) return;
    riseLine(ctx, `BIO FORMULA ${i + 1} OF 3`, 72, 292, font(34, 700, UI), C.orange, a, u, out2);
    riseLine(ctx, `${R1[i]} ${R2[i]}`, 72, 392, font(R1[i].length + R2[i].length > 24 ? 56 : 64, 700, D), C.cream, a + 0.1, u, out2);
    riseLine(ctx, r.who, 72, 466, font(46, 600, D), C.muted, a + 0.25, u, out2);
  });
}

// ---------------------------------------------------------------- recap (u 24..27.5)  pin frame
function sceneRecap(ctx, u, IMG) {
  if (u < RECAP_U - 0.2) return;
  riseLine(ctx, '3 bio formulas', 72, 392, font(76, 700, D), C.cream, RECAP_U, u);
  riseLine(ctx, 'to copy for 2027.', 72, 470, font(56, 700, D), C.orange, RECAP_U + 0.15, u);
  ROUNDS.forEach((r, i) => {
    const u0 = RECAP_U + 0.3 + i * 0.4;
    const k = springU(u, u0, SPRING.gentle);
    if (k <= 0) return;
    const y = 570 + i * 290;
    ctx.save(); ctx.translate((1 - clamp(k)) * 300, 0); ctx.globalAlpha = clamp(k * 1.5);
    badge(ctx, 106, y + 30, 1, String(i + 1));
    text(ctx, R1[i], 72, y + 116, font(40, 700, D), C.cream);
    text(ctx, R2[i], 72, y + 166, font(40, 700, D), C.orange);
    const [sx, sy, sw, sh] = r.box;
    const w = Math.min(470, 240 * sw / sh);
    cropCard(ctx, IMG[r.img], r.box, 930 - w, y, w);
    ctx.restore();
  });
  const ca = E.outCubic(prog(u, RECAP_U + 1.6, RECAP_U + 2.2));
  ctx.save(); ctx.globalAlpha = ca;
  text(ctx, 'Demo pages for made-up businesses, built with ContentLinks', 72, 1462, font(28, 500, UI), C.muted);
  ctx.restore();
}

// ---------------------------------------------------------------- end card (u 27.5..)
function sceneEnd(ctx, u) {
  const rise = E.outCubic(prog(u, END_U - 0.5, END_U));
  if (rise <= 0) return;
  ctx.fillStyle = C.cream; ctx.fillRect(0, H * (1 - rise), W, H);
  ctx.save(); ctx.translate(0, (1 - rise) * H);
  riseLine(ctx, 'Write your 2027 bio.', W / 2, 720, font(76, 700, D), C.navy, END_U - 0.3, u, 0, 'center');
  riseLine(ctx, 'Then build the page free at', W / 2, 860, font(48, 500, UI), C.grey, END_U - 0.1, u, 0, 'center');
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
  fonts: [font(100, 700, D), font(40, 600, UI), font(40, 500, UI), font(40, 700, UI), font(40, 600, D)],
  images: { linden: 'assets/linden.png', comet: 'assets/comet.png', wren: 'assets/wren.png' },
  hits: HITS,
  draw(ctx, u, t, IMG) {
    fill(ctx, C.navy);
    if (u < END_U + 0.2) {
      ctx.save();
      ctx.translate(0, -E.inBack(prog(u, END_U - 0.5, END_U), 1.2) * (H + 300));
      scenePulls(ctx, u, IMG);
      sceneRecap(ctx, u, IMG);
      ctx.restore();
    }
    sceneEnd(ctx, u);
  },
});
