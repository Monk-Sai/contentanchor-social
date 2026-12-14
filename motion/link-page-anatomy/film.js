// Anatomy of a link page: pure function of time. window.seek(t) paints frame t.
// Plan: docs/shotlist.md. Real asset only: the full-page screenshot of the Sorrel & Plum demo page.
import * as M from './lib/motion.js';

const { W, H, E, prog, lerp, clamp, springU, springKeys, SPRING, wobble, font, layout, glyph, text, fill, rrect } = M;

const C = { navy: '#14132B', orange: '#FF6B2C', cream: '#FFF6EE', muted: '#A9A8C0', deep: '#0C0B1E' };
const D = 'Display', UI = 'UI';
const PW = 1290, PH = 7158;          // source page size

// Blocks on the page (source px) and the steps that explain them.
const STEPS = [
  { u: 4, n: '01', title: 'Photo and name up top', sub: 'You know whose page it is at once.', box: [60, 900, 1090, 310], cam: [645, 820, 1.0] },
  { u: 9, n: '02', title: 'A reason to tap now', sub: 'First-order code, right on the page.', box: [250, 1320, 790, 260], cam: [645, 1450, 1.55] },
  { u: 14, n: '03', title: 'Prices on every card', sub: "Buy buttons. No 'DM for price'.", box: [70, 1650, 1150, 985], cam: [645, 2140, 1.1] },
  { u: 19, n: '04', title: 'Answer questions early', sub: 'Delivery days and cut-off, up front.', box: [70, 4425, 1150, 385], cam: [645, 4610, 1.0] },
];
const HOOK_CAM = [560, 520, 2.2];
const ANAT_U = 24, END_U = 31;

const HITS = [[0, 'hook', 'impact']];
STEPS.forEach((s, i) => {
  HITS.push([s.u, `step ${s.n}`, 'whoosh', { len: 0.4, from: 600, to: 2600 }]);
  HITS.push([s.u + 0.75, `highlight ${s.n}`, 'pop', { pitch: ['D5', 'F5', 'A5', 'C6'][i] }]);
});
HITS.push([ANAT_U, 'pull back to the whole page', 'impact']);
STEPS.forEach((s, i) => HITS.push([ANAT_U + 1.5 + i * 0.6, `label ${s.n}`, 'tick']));
HITS.push([END_U, 'end card', 'impact'], [END_U + 0.5, 'url', 'bell', { pitch: 'F6' }]);

// ---------------------------------------------------------------- camera
// The card: a window onto the page. Its rect and the page region it shows both move.
const CARD = { x: 160, y: 470, w: 760, h: 1000 };
const THIN = { x: 790, y: 450, w: 1000 * PW / PH, h: 1000 };

function camAt(u) {
  const keys = [[-1, HOOK_CAM]];
  STEPS.forEach((s) => keys.push([s.u - 0.3, s.cam]));
  return springKeys(u, keys, SPRING.gentle);
}

// view: { dst rect, src rect }. pull = 0 card view, 1 whole page thin on the right.
function view(u) {
  const [cx, cy0, zc] = camAt(u);
  const z0 = zc * (1 + 0.14 * E.inOutSine(prog(u, -1, 3.7)) * (u < 4.5 ? 1 : 0));
  const pull = clamp(springU(u, ANAT_U, SPRING.gentle), 0, 1.02);
  const dx = lerp(CARD.x, THIN.x, pull), dy = lerp(CARD.y, THIN.y, pull);
  const dw = lerp(CARD.w, THIN.w, pull), dh = lerp(CARD.h, THIN.h, pull);
  // source: width shrinks 1/z, height follows the dest aspect
  const z = z0 ** (1 - Math.min(1, pull));
  const sw = PW / z, sh = sw * dh / dw;
  let sx = clamp(cx - sw / 2, 0, PW - sw), sy = clamp(cy0 - sh / 2, 0, Math.max(0, PH - sh));
  sy = lerp(sy, 0, Math.min(1, pull));
  return { dx, dy, dw, dh, sx, sy, sw, sh, pull };
}
const toDst = (v, x, y) => [v.dx + (x - v.sx) * v.dw / v.sw, v.dy + (y - v.sy) * v.dh / v.sh];

function drawPage(ctx, v, img) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 60; ctx.shadowOffsetY = 24;
  const r = lerp(40, 18, Math.min(1, v.pull));
  rrect(ctx, v.dx, v.dy, v.dw, v.dh, r); ctx.fillStyle = C.deep; ctx.fill();
  ctx.shadowColor = 'transparent';
  rrect(ctx, v.dx, v.dy, v.dw, v.dh, r); ctx.clip();
  const sh = Math.min(v.sh, PH - v.sy);
  ctx.drawImage(img, v.sx, v.sy, v.sw, sh, v.dx, v.dy, v.dw, v.dh * sh / v.sh);
  ctx.restore();
}

// ---------------------------------------------------------------- type
function riseLine(ctx, s, x, base, f, col, u0, u, out = 0, align = 'left') {
  const L = layout(ctx, s, f, -1);
  const x0 = align === 'center' ? x - L.width / 2 : x;
  L.glyphs.forEach((g, j) => {
    const k = springU(u, u0 + j * 0.015, SPRING.snappy);
    if (k <= 0) return;
    ctx.save(); ctx.beginPath(); ctx.rect(0, base - L.asc - 20 - out * 200, W, L.asc + L.desc + 40); ctx.clip();
    glyph(ctx, g.ch, x0 + g.cx, base + (1 - k) * (L.asc + 30) - out * 200, f, col);
    ctx.restore();
  });
}

function hookText(ctx, u) {
  const out = E.inBack(prog(u, 3.4, 4), 1.4);
  if (out >= 1) return;
  riseLine(ctx, 'Steal this', 72, 330, font(92, 700, D), C.cream, -0.7, u, out);
  riseLine(ctx, 'link page layout', 72, 430, font(92, 700, D), C.orange, -0.45, u, out);
}

function stepText(ctx, u, i) {
  const s = STEPS[i];
  const next = STEPS[i + 1] ? STEPS[i + 1].u : ANAT_U;
  const out = E.inBack(prog(u, next - 0.4, next), 1.3);
  if (u < s.u - 0.35 || out >= 1) return;
  // the number: a big orange counter that ticks up
  const nk = springU(u, s.u - 0.35, SPRING.bouncy);
  ctx.save();
  ctx.globalAlpha = 1 - out; ctx.translate(0, -out * 120);
  ctx.save(); ctx.translate(72, 400); ctx.scale(nk, nk);
  text(ctx, s.n, 0, 0, font(150, 700, D), C.orange);
  ctx.restore();
  riseLine(ctx, s.title, 300, 320, font(56, 700, D), C.cream, s.u - 0.3, u, 0);
  riseLine(ctx, s.sub, 300, 390, font(38, 500, UI), C.muted, s.u + 0.1, u, 0);
  ctx.restore();
}

function highlight(ctx, u, v, i) {
  const s = STEPS[i];
  const next = STEPS[i + 1] ? STEPS[i + 1].u : ANAT_U;
  const k = springU(u, s.u + 0.75, SPRING.bouncy);
  const gone = E.inCubic(prog(u, next - 0.5, next - 0.2));
  if (k <= 0 || gone >= 1) return;
  const [bx, by, bw, bh] = s.box;
  const [x1, y1] = toDst(v, bx, by), [x2, y2] = toDst(v, bx + bw, by + bh);
  const pad = 14 * (1 - gone), grow = 1 + 0.08 * (1 - Math.min(1, k));
  const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2, w = (x2 - x1 + pad * 2) * grow, h = (y2 - y1 + pad * 2) * grow;
  ctx.save();
  ctx.beginPath(); ctx.rect(v.dx - 18, v.dy - 18, v.dw + 36, v.dh + 36); ctx.clip();
  ctx.globalAlpha = clamp(k) * (1 - gone);
  ctx.lineWidth = 9; ctx.strokeStyle = C.orange;
  ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 18;
  rrect(ctx, cx - w / 2, cy - h / 2, w, h, 26); ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------- anatomy (u 24..31)
function anatomy(ctx, u, v) {
  const leave = E.inBack(prog(u, END_U - 0.5, END_U), 1.2);
  riseLine(ctx, 'Anatomy of a', 72, 300, font(70, 700, D), C.cream, ANAT_U + 0.2, u, leave * 4);
  riseLine(ctx, "florist's link page", 72, 385, font(70, 700, D), C.orange, ANAT_U + 0.45, u, leave * 4);
  STEPS.forEach((s, i) => {
    const u0 = ANAT_U + 1.5 + i * 0.6;
    const k = springU(u, u0, SPRING.snappy);
    if (k <= 0) return;
    const ly = 560 + i * 215;
    const [bx, by, , bh] = s.box;
    const [, py] = toDst(v, bx, by + bh / 2);
    const px = v.dx - 8;
    ctx.save();
    ctx.translate(0, -leave * (H + 300));
    ctx.globalAlpha = clamp(k);
    // leader line from the label to its block on the page
    const lx = 600 + (1 - k) * -60;
    ctx.strokeStyle = C.orange; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(lx, ly - 22); ctx.lineTo(lerp(lx, px, clamp(k)), lerp(ly - 22, py, clamp(k))); ctx.stroke();
    ctx.beginPath(); ctx.arc(lerp(lx, px, clamp(k)), lerp(ly - 22, py, clamp(k)), 10, 0, Math.PI * 2); ctx.fillStyle = C.orange; ctx.fill();
    text(ctx, s.n, 72 - (1 - k) * 40, ly, font(64, 700, D), C.orange);
    const words = s.title.split(' ');
    const l1 = words.slice(0, Math.ceil(words.length / 2)).join(' '), l2 = words.slice(Math.ceil(words.length / 2)).join(' ');
    text(ctx, l1, 180 - (1 - k) * 40, ly - 22, font(42, 700, D), C.cream);
    text(ctx, l2, 180 - (1 - k) * 40, ly + 30, font(42, 700, D), C.cream);
    ctx.restore();
  });
  const dp = E.outQuint(prog(u, ANAT_U + 4.2, ANAT_U + 4.8));
  if (dp > 0) {
    ctx.save(); ctx.globalAlpha = dp * (1 - leave);
    text(ctx, 'Demo page for a made-up florist, built in ContentLinks', W / 2, 1530, font(32, 500, UI), C.muted, 'center');
    ctx.restore();
  }
}

// ---------------------------------------------------------------- end card (u 31..)
function sceneEnd(ctx, u) {
  const rise = E.outCubic(prog(u, END_U - 0.5, END_U));
  if (rise <= 0) return;
  ctx.fillStyle = C.cream;
  ctx.fillRect(0, H * (1 - rise), W, H);
  ctx.save(); ctx.translate(0, (1 - rise) * H);
  riseLine(ctx, 'Build your own link page', W / 2, 760, font(64, 700, D), C.navy, END_U - 0.3, u, 0, 'center');
  riseLine(ctx, 'free at', W / 2, 850, font(52, 500, UI), '#5B5A72', END_U - 0.1, u, 0, 'center');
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
  fonts: [font(100, 700, D), font(40, 500, UI)],
  images: { page: 'assets/florist-full.png' },
  hits: HITS,
  draw(ctx, u, t, IMG) {
    fill(ctx, C.navy);
    if (u < END_U + 0.2) {
      const v = view(u);
      const tilt = 0.012 * wobble(u - ANAT_U - 0.9, 1.6, 3);
      ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(tilt); ctx.translate(-W / 2, -H / 2);
      ctx.translate(0, -E.inBack(prog(u, END_U - 0.5, END_U), 1.2) * (H + 300));
      if (IMG.page) drawPage(ctx, v, IMG.page);
      STEPS.forEach((_, i) => highlight(ctx, u, v, i));
      ctx.restore();
      if (u < 4) hookText(ctx, u);
      STEPS.forEach((_, i) => stepText(ctx, u, i));
      if (u >= ANAT_U) anatomy(ctx, u, v);
    }
    sceneEnd(ctx, u);
  },
});
