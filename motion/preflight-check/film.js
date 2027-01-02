// Pre-flight check before you post your link in bio. Pure function of time.
// Real asset only: full.png of The Kettle Hour, a demo page for a made-up podcast. Checklist and stamp are type.
import * as M from './lib/motion.js';
const { W, H, E, prog, lerp, clamp, springU, SPRING, wobble, font, layout, glyph, text, fill, rrect } = M;

const C = { navy: '#14132B', orange: '#FF6B2C', cream: '#FFF6EE', muted: '#A9A8C0', grey: '#5B5A72', green: '#2BB673' };
const D = 'Display', UI = 'UI';
const PGW = 1290;
const CHECKS = [
  { l: ['Says what', 'it is'], r: [60, 300, 1170, 330], top: 0 },
  { l: ['Newest', 'on top'], r: [70, 670, 1150, 960], top: 0 },
  { l: ['Buttons', 'say where'], r: [70, 1650, 1150, 780], top: 0 },
  { l: ['Every link', 'tested'], r: [70, 1650, 1150, 780], top: 0, taps: [[340, 1850], [940, 1850], [340, 2250], [940, 2250]] },
  { l: ['Easy to', 'reach you'], r: [70, 4030, 1150, 180], top: 2500 },
];
const K = (i) => 4 + i * 4;
const DONE = 24, END = 28;
const TICK = (i) => K(i) + (i === 3 ? 2.2 : 1.5);
const HITS = [[0, 'hook', 'impact'], [1.5, 'rows', 'click']];
CHECKS.forEach((c, i) => {
  if (i === 4) HITS.push([K(i), 'scroll', 'whoosh', { len: 0.4 }]);
  if (c.taps) c.taps.forEach((_, j) => HITS.push([K(i) + 0.5 + j * 0.4, `tap ${j + 1}`, 'tick']));
  else HITS.push([K(i) + 0.6, `box ${i + 1}`, 'tick']);
  HITS.push([TICK(i), `check ${i + 1}`, 'pop', { pitch: ['C5', 'D5', 'E5', 'G5', 'A5'][i] }]);
});
HITS.push([DONE + 0.5, 'stamp', 'thud'], [DONE + 0.8, 'cleared', 'bell', { pitch: 'E6' }]);
HITS.push([END, 'end card', 'impact'], [END + 0.6, 'url', 'bell', { pitch: 'C6' }]);

function riseLine(ctx, s, x, base, f, col, u0, u, out = 0, align = 'left') {
  const L = layout(ctx, s, f, -1);
  const x0 = align === 'center' ? x - L.width / 2 : x;
  L.glyphs.forEach((g, j) => {
    const k = springU(u, u0 + j * 0.012, SPRING.snappy);
    if (k <= 0) return;
    ctx.save(); ctx.beginPath(); ctx.rect(0, base - L.asc - 24, W, L.asc + L.desc + 48); ctx.clip();
    glyph(ctx, g.ch, x0 + g.cx, base + (1 - k) * (L.asc + 30) - out * (L.asc + L.desc + 60), f, col);
    ctx.restore();
  });
}
function strokeProgress(ctx, x, y, w, h, r, p) {
  // draws a rounded-rect outline progressively (p 0..1) using a dash offset
  const per = 2 * (w + h);
  ctx.save(); ctx.setLineDash([per * p, per]); rrect(ctx, x, y, w, h, r); ctx.stroke(); ctx.restore();
}
function tickMark(ctx, x, y, s, p, col) {
  if (p <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = col; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const a = clamp(p * 2), b = clamp(p * 2 - 1);
  ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(-16 + 12 * a, 12 * a);
  if (b > 0) ctx.lineTo(-4 + 22 * b, 12 - 30 * b);
  ctx.stroke(); ctx.restore();
}

// ------------------------------------------------------------ page in a frame
const FX = 72, FY = 590, FW = 460, FH = 900, SC = FW / PGW;
function scenePage(ctx, u, IMG) {
  const inK = springU(u, -1.5, SPRING.gentle);
  const y0 = FY + (1 - clamp(inK)) * 900;
  const top = E.inOutCubic(prog(u, K(4), K(4) + 0.8)) * CHECKS[4].top;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 20;
  rrect(ctx, FX - 10, y0 - 10, FW + 20, FH + 20, 46); ctx.fillStyle = '#0B0A1C'; ctx.fill();
  ctx.restore();
  ctx.save(); rrect(ctx, FX, y0, FW, FH, 38); ctx.clip();
  CHECKS.forEach((c, i) => {
    const a = K(i);
    if (u < a || u > a + 4 || u > DONE) return;
    const z = 1 + 0.14 * E.inOutCubic(prog(u, a, a + 0.6)) * (1 - E.inOutCubic(prog(u, a + 3.4, a + 4)));
    M.zoomAbout(ctx, z, FX + FW / 2, y0 + (c.r[1] + c.r[3] / 2 - top) * SC);
  });
  ctx.drawImage(IMG.page, FX, y0 - top * SC, PGW * SC, IMG.page.height * SC);
  // focus box + taps for the active check
  CHECKS.forEach((c, i) => {
    const a = K(i);
    if (u < a || u > a + 4 || u > DONE) return;
    if (i === 2 && u > a + 4 - 0.01) return;
    const [rx, ry, rw, rh] = c.r;
    const x = FX + rx * SC, y = y0 + (ry - top) * SC, w = rw * SC, h = rh * SC;
    ctx.fillStyle = `rgba(20,19,43,${0.45 * E.outCubic(prog(u, a, a + 0.5)) * (1 - prog(u, a + 3.6, a + 4))})`;
    ctx.beginPath(); ctx.rect(FX, y0, FW, FH); ctx.roundRect(x - 8, y - 8, w + 16, h + 16, 18); ctx.fill('evenodd');
    ctx.strokeStyle = C.orange; ctx.lineWidth = 6;
    strokeProgress(ctx, x - 8, y - 8, w + 16, h + 16, 18, E.inOutCubic(prog(u, a + 0.5, a + 1.2)) * (1 - prog(u, a + 3.6, a + 4)));
    if (c.taps) c.taps.forEach(([tx, ty], j) => {
      const t0 = a + 0.5 + j * 0.4, p = prog(u, t0, t0 + 0.55);
      if (p <= 0 || p >= 1) return;
      const cx = FX + tx * SC, cy = y0 + (ty - top) * SC;
      ctx.beginPath(); ctx.arc(cx, cy, 14 + 60 * E.outCubic(p), 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255,107,44,${1 - p})`; ctx.lineWidth = 6; ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, 18 * (1 - p * 0.5), 0, Math.PI * 2); ctx.fillStyle = `rgba(255,107,44,${0.8 * (1 - p)})`; ctx.fill();
    });
  });
  ctx.restore();
  const lk = E.outCubic(prog(u, 0.5, 1.2));
  ctx.save(); ctx.globalAlpha = lk;
  text(ctx, 'The Kettle Hour: demo page', FX, y0 + FH + 60, font(27, 600, UI), C.muted);
  text(ctx, 'for a made-up podcast', FX, y0 + FH + 96, font(27, 600, UI), C.muted);
  ctx.restore();
}

// ------------------------------------------------------------ checklist
const LX = 566, LY = 600, ROW = 176;
function checklist(ctx, u) {
  CHECKS.forEach((c, i) => {
    const k = springU(u, -1.2 + i * 0.1, SPRING.gentle);
    if (k <= 0) return;
    const y = LY + i * ROW, x = LX + (1 - clamp(k)) * 500;
    const active = u >= K(i) && u < K(i) + 4 && u < DONE;
    const done = u >= TICK(i);
    if (active) { rrect(ctx, x - 16, y - 16, 394, 150, 22); ctx.fillStyle = 'rgba(255,107,44,0.14)'; ctx.fill(); }
    rrect(ctx, x, y + 8, 56, 56, 14);
    if (done) { ctx.fillStyle = C.orange; ctx.fill(); } else { ctx.lineWidth = 5; ctx.strokeStyle = active ? C.orange : '#4A4870'; ctx.stroke(); }
    const tp = prog(u, TICK(i), TICK(i) + 0.3);
    const pop = 1 + 0.18 * wobble((u - TICK(i)) * 0.5, 3, 6);
    tickMark(ctx, x + 30, y + 36, done ? pop : 1, tp, '#fff');
    const col = done || active ? C.cream : '#8C8AA8';
    const fs = Math.min(M.fitSize(ctx, c.l[0], 700, D, 930 - (LX + 72), 48), M.fitSize(ctx, c.l[1], 700, D, 930 - (LX + 72), 48));
    text(ctx, c.l[0], x + 72, y + 40, font(fs, 700, D), col);
    text(ctx, c.l[1], x + 72, y + 98, font(fs, 700, D), done ? C.orange : col);
  });
}

function head(ctx, u, out) {
  riseLine(ctx, 'PRE-FLIGHT CHECK', 70, 300, font(34, 700, UI), C.orange, -1.2, u, out);
  riseLine(ctx, '5 checks before you post', 70, 392, font(68, 700, D), C.cream, -1.5, u, out);
  riseLine(ctx, 'your link in bio.', 70, 472, font(68, 700, D), C.orange, -1.4, u, out);
}

function sceneDone(ctx, u) {
  if (u < DONE + 0.3) return;
  const sk = prog(u, DONE + 0.3, DONE + 0.5);
  const s = lerp(2.4, 1, E.outCubic(sk)) * (1 + 0.04 * wobble((u - DONE - 0.5) * 0.5, 3, 7));
  ctx.save(); ctx.globalAlpha = clamp(sk * 3);
  ctx.translate(302, 1250); ctx.rotate(-0.12); ctx.scale(s, s);
  rrect(ctx, -200, -110, 400, 220, 26); ctx.fillStyle = 'rgba(20,19,43,0.82)'; ctx.fill();
  ctx.strokeStyle = C.orange; ctx.lineWidth = 10; rrect(ctx, -200, -110, 400, 220, 26); ctx.stroke();
  text(ctx, 'CLEARED', 0, -8, font(86, 700, D), C.orange, 'center', 4);
  text(ctx, 'TO POST', 0, 76, font(62, 700, D), C.orange, 'center', 8);
  ctx.restore();
  const ck = E.outCubic(prog(u, DONE + 1.2, DONE + 1.8));
  ctx.save(); ctx.globalAlpha = ck;
  text(ctx, 'Save this for your', LX, 1530, font(34, 700, UI), C.cream);
  text(ctx, 'next update.', LX, 1574, font(34, 700, UI), C.cream);
  ctx.restore();
}

function sceneEnd(ctx, u) {
  const rise = E.outCubic(prog(u, END - 0.5, END));
  if (rise <= 0) return;
  ctx.fillStyle = C.cream; ctx.fillRect(0, H * (1 - rise), W, H);
  ctx.save(); ctx.translate(0, (1 - rise) * H);
  riseLine(ctx, 'Build a page that passes.', W / 2, 700, font(74, 700, D), C.navy, END - 0.3, u, 0, 'center');
  riseLine(ctx, 'Free at', W / 2, 840, font(50, 500, UI), C.grey, END - 0.1, u, 0, 'center');
  const f = font(104, 700, D);
  const L = layout(ctx, 'contentanchor.com', f, -2);
  const x0 = (W - L.width) / 2, base = 1000;
  L.glyphs.forEach((g, j) => {
    const p = E.outBack(prog(u, END + 0.2 + j * 0.025, END + 0.6 + j * 0.025), 1.6);
    if (p <= 0) return;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, base + 30); ctx.clip();
    glyph(ctx, g.ch, x0 + g.cx, base + (1 - p) * 130, f, j >= 13 ? C.orange : C.navy);
    ctx.restore();
  });
  ctx.restore();
}

M.film({
  fonts: [font(100, 700, D), font(40, 600, UI), font(40, 500, UI), font(40, 700, UI)],
  images: { page: 'assets/page.png' },
  hits: HITS,
  draw(ctx, u, t, IMG) {
    fill(ctx, C.navy);
    if (u < END + 0.2) {
      ctx.save();
      ctx.translate(0, -E.inBack(prog(u, END - 0.5, END), 1.2) * (H + 300));
      head(ctx, u, 0);
      scenePage(ctx, u, IMG);
      checklist(ctx, u);
      sceneDone(ctx, u);
      ctx.restore();
    }
    sceneEnd(ctx, u);
  },
});
