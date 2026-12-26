// Front desk: 5 questions a dental clinic's link page answers before the phone rings.
// Pure function of time: window.seek(t) paints frame t. Plan: docs/shotlist.md.
// Real asset only: the full-page screenshot of the Clove & Mint Dental demo page (made-up clinic).
import * as M from './lib/motion.js';

const { W, H, E, prog, lerp, clamp, springU, springKeys, SPRING, wobble, font, layout, glyph, text, fill, rrect } = M;

const C = { navy: '#14132B', orange: '#FF6B2C', cream: '#FFF6EE', muted: '#A9A8C0', deep: '#0C0B1E', white: '#FFFFFF' };
const D = 'Display', UI = 'UI';
const PW = 1290, PH = 5772;

// Each question, the block that answers it (source px) and where the camera looks.
const STEPS = [
  { u: 4, q: 'How do I book?', a: 'One tap: Book a cleaning', short: 'How do I book?', box: [112, 1682, 1066, 126], cam: [645, 1560, 1.25] },
  { u: 7.5, q: 'Can I bring my kid?', a: "Kids' visits, from the first tooth", short: 'Can I bring my kid?', box: [656, 1890, 548, 306], cam: [900, 2060, 1.65] },
  { u: 11, q: 'Toothache. Today?', a: 'Same-day slots every weekday', short: 'Toothache. Today?', box: [78, 2248, 566, 766], cam: [380, 2640, 1.3] },
  { u: 14.5, q: 'Are you open right now?', a: 'Open now, closes 19:00', short: 'Open right now?', box: [114, 3149, 478, 70], cam: [500, 3300, 1.5] },
  { u: 18, q: 'Do you take my insurance?', a: 'Answered before you ask', short: 'Insurance?', box: [96, 3948, 1100, 268], cam: [645, 4080, 1.08] },
];
const HOOK_CAM = [645, 900, 1.0];
const OVER_U = 21.5, END_U = 27;
const PILE_U = [0.6, 1.2, 1.8, 2.4];

const HITS = [[0, 'hook', 'impact']];
STEPS.forEach((s, i) => {
  HITS.push([s.u - 0.3, `question ${i + 1}`, 'pop', { pitch: ['C5', 'D5', 'E5', 'G5', 'A5'][i] }]);
  HITS.push([s.u + 0.4, `scroll ${i + 1}`, 'whoosh', { len: 0.35, from: 500, to: 2200 }]);
  HITS.push([s.u + 1.2, `answered ${i + 1}`, 'bell', { pitch: ['E6', 'F6', 'G6', 'A6', 'B6'][i] }]);
});
HITS.push([OVER_U, 'pull back', 'impact']);
STEPS.forEach((s, i) => HITS.push([OVER_U + 1 + i * 0.5, `label ${i + 1}`, 'tick']));
PILE_U.forEach((pu, i) => HITS.push([pu, `pile ${i + 1}`, 'pop', { pitch: ['G5', 'B5', 'D6', 'F6'][i] }]));
HITS.push([END_U, 'end card', 'impact'], [END_U + 0.5, 'url', 'bell', { pitch: 'D6' }]);

// ---------------------------------------------------------------- camera
const CARD = { x: 150, y: 480, w: 780, h: 920 };
const THIN = { x: 680, y: 440, w: 1040 * PW / PH, h: 1040 };

function camAt(u) {
  const keys = [[-1, HOOK_CAM]];
  STEPS.forEach((s) => keys.push([s.u + 0.35, s.cam]));
  return springKeys(u, keys, SPRING.gentle);
}

function view(u) {
  const [cx, cy0, zc] = camAt(u);
  const z0 = zc * (1 + 0.08 * E.inOutSine(prog(u, -1, 3.8)) * (u < 4.4 ? 1 : 0));
  const pull = clamp(springU(u, OVER_U, SPRING.gentle), 0, 1.02);
  const dx = lerp(CARD.x, THIN.x, pull), dy = lerp(CARD.y, THIN.y, pull);
  const dw = lerp(CARD.w, THIN.w, pull), dh = lerp(CARD.h, THIN.h, pull);
  const z = z0 ** (1 - Math.min(1, pull));
  const sw = PW / z, sh = sw * dh / dw;
  let sx = clamp(cx - sw / 2, 0, PW - sw), sy = clamp(cy0 - sh / 2, 0, Math.max(0, PH - sh));
  sx = lerp(sx, 0, Math.min(1, pull)); sy = lerp(sy, 0, Math.min(1, pull));
  return { dx, dy, dw, dh, sx, sy, sw, sh, pull };
}
const toDst = (v, x, y) => [v.dx + (x - v.sx) * v.dw / v.sw, v.dy + (y - v.sy) * v.dh / v.sh];

function drawPage(ctx, v, img) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 60; ctx.shadowOffsetY = 24;
  const r = lerp(40, 16, Math.min(1, v.pull));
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
  const x0 = align === 'center' ? x - L.width / 2 : align === 'right' ? x - L.width : x;
  L.glyphs.forEach((g, j) => {
    const k = springU(u, u0 + j * 0.012, SPRING.snappy);
    if (k <= 0) return;
    ctx.save(); ctx.beginPath(); ctx.rect(0, base - L.asc - 20 - out * 200, W, L.asc + L.desc + 40); ctx.clip();
    glyph(ctx, g.ch, x0 + g.cx, base + (1 - k) * (L.asc + 30) - out * 200, f, col);
    ctx.restore();
  });
}

const PILE = [
  { q: 'Are you open?', x: 470, y: 760, r: 0.05, u: 0.6 },
  { q: 'Insurance?', x: 190, y: 930, r: -0.06, u: 1.2 },
  { q: 'Can I bring my kid?', x: 330, y: 1110, r: 0.03, u: 1.8 },
  { q: 'How do I book?', x: 160, y: 1290, r: -0.04, u: 2.4 },
];
function pile(ctx, u) {
  const out = E.inCubic(prog(u, 3.2, 3.8));
  PILE.forEach((p) => {
    const k = springU(u, p.u, SPRING.bouncy);
    if (k <= 0 || out >= 1) return;
    const f = font(44, 700, D);
    ctx.font = f;
    const bw = ctx.measureText(p.q).width + 64, bh = 96;
    ctx.save();
    ctx.globalAlpha = 1 - out;
    ctx.translate(p.x, p.y + out * 60); ctx.rotate(p.r * (2 - clamp(k))); ctx.scale(clamp(k, 0, 1.25), clamp(k, 0, 1.25));
    ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10;
    ctx.fillStyle = C.white; rrect(ctx, 0, -bh, bw, bh, 34); ctx.fill();
    ctx.beginPath(); ctx.moveTo(16, -26); ctx.lineTo(0, 14); ctx.lineTo(50, -8); ctx.closePath(); ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.textBaseline = 'middle'; ctx.fillStyle = C.navy; ctx.fillText(p.q, 32, -bh / 2 + 4);
    ctx.restore();
  });
}
function hookText(ctx, u) {
  const out = E.inBack(prog(u, 3.3, 3.9), 1.4);
  if (out >= 1) return;
  riseLine(ctx, '5 questions this page', 72, 300, font(76, 700, D), C.cream, -1.2, u, out);
  riseLine(ctx, 'answers before the', 72, 385, font(76, 700, D), C.cream, -1.1, u, out);
  riseLine(ctx, 'phone rings', 72, 470, font(76, 700, D), C.orange, -1.0, u, out);
}

// An incoming question: a white message bubble that pops in from the left.
function bubble(ctx, u, i) {
  const s = STEPS[i];
  const next = STEPS[i + 1] ? STEPS[i + 1].u : OVER_U;
  const k = springU(u, s.u - 0.3, SPRING.bouncy);
  const out = E.inBack(prog(u, next - 0.45, next - 0.05), 1.3);
  if (k <= 0 || out >= 1) return;
  const f = font(52, 700, D);
  ctx.font = f;
  const tw = ctx.measureText(s.q).width;
  const bw = tw + 76, bh = 112, x = 72, y = 262;
  ctx.save();
  ctx.translate(x - out * 900, y + bh);
  ctx.scale(clamp(k, 0, 1.2), clamp(k, 0, 1.2));
  ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
  ctx.fillStyle = C.white;
  rrect(ctx, 0, -bh, bw, bh, 40); ctx.fill();
  ctx.beginPath(); ctx.moveTo(18, -30); ctx.lineTo(0, 16); ctx.lineTo(58, -10); ctx.closePath(); ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.textBaseline = 'middle'; ctx.fillStyle = C.navy; ctx.font = f;
  ctx.fillText(s.q, 38, -bh / 2 + 4);
  ctx.restore();
  ctx.save(); ctx.globalAlpha = clamp(k) * (1 - out);
  text(ctx, `${i + 1}/5`, 930, 340, font(40, 600, UI), C.muted, 'right');
  ctx.restore();
  const a = springU(u, s.u + 1.2, SPRING.snappy);
  if (a > 0 && out < 1) {
    const fa = font(42, 700, UI);
    ctx.save(); ctx.globalAlpha = 1 - clamp(out * 2);
    ctx.font = fa;
    const aw = ctx.measureText(s.a).width + 56;
    ctx.translate(96, 438); ctx.scale(clamp(a, 0, 1.15), clamp(a, 0, 1.15));
    rrect(ctx, 0, -34, aw, 68, 34); ctx.fillStyle = C.orange; ctx.fill();
    ctx.textBaseline = 'middle'; ctx.fillStyle = C.white; ctx.fillText(s.a, 28, 2);
    ctx.restore();
  }
}

function highlight(ctx, u, v, i) {
  const s = STEPS[i];
  const next = STEPS[i + 1] ? STEPS[i + 1].u : OVER_U;
  const k = springU(u, s.u + 1.2, SPRING.bouncy);
  const gone = E.inCubic(prog(u, next - 0.2, next + 0.2));
  if (k <= 0 || gone >= 1) return;
  const [bx, by, bw, bh] = s.box;
  const [x1, y1] = toDst(v, bx, by), [x2, y2] = toDst(v, bx + bw, by + bh);
  const pad = 14, grow = 1 + 0.1 * (1 - Math.min(1, k));
  const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2, w = (x2 - x1 + pad * 2) * grow, h = (y2 - y1 + pad * 2) * grow;
  ctx.save();
  ctx.beginPath(); ctx.rect(v.dx - 20, v.dy - 20, v.dw + 40, v.dh + 40); ctx.clip();
  ctx.globalAlpha = clamp(k) * (1 - gone);
  ctx.lineWidth = 9; ctx.strokeStyle = C.orange;
  ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 18;
  rrect(ctx, cx - w / 2, cy - h / 2, w, h, 26); ctx.stroke();
  ctx.restore();
}

function demoTag(ctx, u) {
  const k = 1 - E.inCubic(prog(u, OVER_U - 0.4, OVER_U));
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha = k;
  text(ctx, 'Demo page for a made-up dental clinic', 540, 1462, font(34, 500, UI), C.muted, 'center');
  ctx.restore();
}

// ---------------------------------------------------------------- overview (u 21.5..27)
function overview(ctx, u, v) {
  const leave = E.inBack(prog(u, END_U - 0.5, END_U), 1.2);
  riseLine(ctx, 'Your link page is', 72, 300, font(70, 700, D), C.cream, OVER_U + 0.2, u, leave * 4);
  riseLine(ctx, 'your front desk.', 72, 385, font(70, 700, D), C.orange, OVER_U + 0.45, u, leave * 4);
  STEPS.forEach((s, i) => {
    const u0 = OVER_U + 1 + i * 0.5;
    const k = springU(u, u0, SPRING.snappy);
    if (k <= 0) return;
    const ly = 560 + i * 190;
    const [bx, by, , bh] = s.box;
    const [, py] = toDst(v, bx, by + bh / 2);
    const px = v.dx - 6;
    ctx.save();
    ctx.translate(0, -leave * (H + 300));
    ctx.globalAlpha = clamp(k);
    const lx = 610;
    ctx.strokeStyle = C.orange; ctx.lineWidth = 4;
    const ex = lerp(lx, px, clamp(k)), ey = lerp(ly - 14, py, clamp(k));
    ctx.beginPath(); ctx.moveTo(lx, ly - 14); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.beginPath(); ctx.arc(ex, ey, 9, 0, Math.PI * 2); ctx.fillStyle = C.orange; ctx.fill();
    text(ctx, String(i + 1), 72 - (1 - k) * 40, ly, font(60, 700, D), C.orange);
    text(ctx, s.short, 130 - (1 - k) * 40, ly - 4, font(40, 700, D), C.cream);
    ctx.restore();
  });
  const dp = E.outQuint(prog(u, OVER_U + 3.6, OVER_U + 4.2));
  if (dp > 0) {
    ctx.save(); ctx.globalAlpha = dp * (1 - leave);
    text(ctx, 'Demo page for a made-up clinic, built in ContentLinks', 520, 1545, font(32, 500, UI), C.muted, 'center');
    ctx.restore();
  }
}

// ---------------------------------------------------------------- end card (u 27..32)
function sceneEnd(ctx, u) {
  const rise = E.outCubic(prog(u, END_U - 0.5, END_U));
  if (rise <= 0) return;
  ctx.fillStyle = C.cream;
  ctx.fillRect(0, H * (1 - rise), W, H);
  ctx.save(); ctx.translate(0, (1 - rise) * H);
  riseLine(ctx, 'Answer it before they ask.', W / 2, 760, font(62, 700, D), C.navy, END_U - 0.3, u, 0, 'center');
  riseLine(ctx, 'Build your link page free at', W / 2, 850, font(48, 500, UI), '#5B5A72', END_U - 0.1, u, 0, 'center');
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
  const dp = E.outQuint(prog(u, END_U + 0.8, END_U + 1.3));
  ctx.save(); ctx.globalAlpha = dp;
  text(ctx, 'Clove & Mint Dental is a demo page for a made-up clinic', W / 2, 1110, font(32, 500, UI), '#5B5A72', 'center');
  ctx.restore();
  ctx.restore();
}

M.film({
  fonts: [font(100, 700, D), font(40, 500, UI), font(40, 700, UI)],
  images: { page: 'assets/dentist-full.png' },
  hits: HITS,
  draw(ctx, u, t, IMG) {
    fill(ctx, C.navy);
    if (u < END_U + 0.2) {
      const v = view(u);
      const tilt = 0.012 * wobble(u - OVER_U - 0.9, 1.6, 3);
      ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(tilt); ctx.translate(-W / 2, -H / 2);
      ctx.translate(0, -E.inBack(prog(u, END_U - 0.5, END_U), 1.2) * (H + 300));
      if (IMG.page) drawPage(ctx, v, IMG.page);
      STEPS.forEach((_, i) => highlight(ctx, u, v, i));
      ctx.restore();
      if (u < 4) {
        ctx.fillStyle = `rgba(20,19,43,${0.5 * (1 - E.inCubic(prog(u, 3.2, 3.9)))})`; ctx.fillRect(0, 0, W, H);
        hookText(ctx, u);
        pile(ctx, u);
      }
      STEPS.forEach((_, i) => bubble(ctx, u, i));
      demoTag(ctx, u);
      if (u >= OVER_U) overview(ctx, u, v);
    }
    sceneEnd(ctx, u);
  },
});
