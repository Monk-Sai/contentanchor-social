// New year bio cleanup: keep, cut or move up? Pure function of time: window.seek(t) paints frame t.
// Plan: docs/shotlist.md. Real assets only: assets/after.png is the Trattoria Pioggerella demo page
// (a made-up restaurant). The 8 "before" links are neutral grey pills drawn in code, not product UI.
import * as M from './lib/motion.js';

const { W, H, E, prog, lerp, clamp, springU, SPRING, font, layout, glyph, text, fill, rrect } = M;

const C = { navy: '#14132B', orange: '#FF6B2C', cream: '#FFF6EE', muted: '#A9A8C0', grey: '#5B5A72', pill: '#E9E6EF' };
const D = 'Display', UI = 'UI';
const PW = 1290, PH = 2796;

// The pile, top first. kind: cut | keep | up
const CARDS = [
  ['Christmas menu', 'cut'], ['Menu', 'keep'], ['Click here', 'cut'], ['Book a table', 'up'],
  ['Link 2', 'cut'], ['NYE party (sold out)', 'cut'], ['Pasta classes', 'keep'], ['Opening hours', 'keep'],
];
const TS = (i) => 2.5 + 1.5 * i;               // stamp beat of card i
const EXIT0 = 0.5, EXIT1 = 1.1;               // flight window after the stamp
const COL_U = 14.6, PAGE_U = 16.6, END_U = 26;
const BOOK = 3, MENU = 1;

// bins (sorting) and columns (result)
const BIG = { w: 780, h: 140, cx: W / 2, cy: 830 };
const SLOT = { w: 390, h: 72 };
const CUT_BIN = { x: 72, y: 1150, w: 410, h: 340 };
const KEEP_BIN = { x: 520, y: 1150, w: 410, h: 340 };
const COL = { cx: 72 + 190, w: 380, h: 70, cutY: 640, keepY: 1030, pitch: 82 };

const cutIndex = {};
{ let c = 0; CARDS.forEach(([, k], i) => { if (k === 'cut') cutIndex[i] = c++; }); }

const HITS = [[0, 'hook', 'impact']];
CARDS.forEach(([lab, k], i) => {
  const s = TS(i);
  if (k === 'cut') HITS.push([s, `CUT ${lab}`, 'thud', { pitch: 'A2', to: 'E2' }]);
  else if (k === 'keep') HITS.push([s, `KEEP ${lab}`, 'pop', { pitch: 'E5' }]);
  else HITS.push([s, `MOVE UP ${lab}`, 'bell', { pitch: 'A5' }]);
  HITS.push([s + EXIT1 - 0.15, `land ${lab}`, 'tick']);
});
HITS.push([COL_U, 'columns', 'whoosh', { len: 0.45, from: 2400, to: 600 }]);
HITS.push([PAGE_U, 'page whips in', 'whoosh', { len: 0.5, from: 500, to: 2600 }], [PAGE_U + 0.6, 'page lands', 'thud']);
HITS.push([18.4, 'callout 1', 'pop', { pitch: 'A5' }], [21.4, 'callout 2', 'pop', { pitch: 'C6' }]);
HITS.push([END_U, 'end card', 'impact'], [END_U + 0.6, 'url', 'bell', { pitch: 'D6' }]);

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

// a link pill centred at (cx, cy), width w, height h
function pill(ctx, label, cx, cy, w, h, style, a = 1) {
  ctx.save(); ctx.globalAlpha *= a;
  const bg = { grey: C.pill, cut: 'rgba(233,230,239,0.16)', keep: C.cream, up: C.orange }[style];
  const fg = { grey: C.navy, cut: C.muted, keep: C.navy, up: '#fff' }[style];
  ctx.shadowColor = style === 'grey' ? 'rgba(0,0,0,0.35)' : 'transparent'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 10;
  rrect(ctx, cx - w / 2, cy - h / 2, w, h, h / 2); ctx.fillStyle = bg; ctx.fill();
  ctx.shadowColor = 'transparent';
  const fs = h * (h < 100 ? 0.42 : 0.37);
  const f = font(fs, 600, UI);
  ctx.font = f;
  const tw = ctx.measureText(label).width;
  text(ctx, label, cx, cy + fs * 0.36, f, fg, 'center');
  if (style === 'cut') {
    ctx.strokeStyle = C.orange; ctx.lineWidth = Math.max(3, h * 0.05);
    ctx.beginPath(); ctx.moveTo(cx - tw / 2 - 8, cy); ctx.lineTo(cx + tw / 2 + 8, cy); ctx.stroke();
  }
  ctx.restore();
}

function stamp(ctx, kind, x, y, s, a) {
  if (s <= 0.01 || a <= 0) return;
  const word = { cut: 'CUT', keep: 'KEEP', up: 'MOVE UP' }[kind];
  const col = kind === 'keep' ? C.navy : C.orange;
  const f = font(58, 700, D);
  ctx.save(); ctx.globalAlpha *= a;
  ctx.translate(x, y); ctx.rotate(-0.12); ctx.scale(s, s);
  ctx.font = f; const tw = ctx.measureText(word).width;
  const w = tw + 56, h = 96;
  rrect(ctx, -w / 2, -h / 2, w, h, 18);
  if (kind === 'up') { ctx.fillStyle = C.orange; ctx.fill(); }
  else { ctx.fillStyle = kind === 'keep' ? C.cream : 'rgba(20,19,43,0.92)'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = col; ctx.stroke(); }
  text(ctx, word, 0, 21, f, kind === 'up' ? '#fff' : col, 'center');
  ctx.restore();
}

// where card i sits in its bin at beat u (sorting), and in the result column
function keepSlot(i, u) {
  if (i === BOOK) return 0;
  if (i === MENU) return springU(u, TS(BOOK) + EXIT0 + 0.2, SPRING.snappy);   // pushed down by "Book a table"
  return { 6: 2, 7: 3 }[i];
}
function binPos(i, u) {
  const k = CARDS[i][1];
  if (k === 'cut') return { cx: CUT_BIN.x + CUT_BIN.w / 2, cy: CUT_BIN.y + 52 + cutIndex[i] * 80 };
  return { cx: KEEP_BIN.x + KEEP_BIN.w / 2, cy: KEEP_BIN.y + 52 + keepSlot(i, u) * 80 };
}
function colPos(i, u) {
  const k = CARDS[i][1];
  if (k === 'cut') return { cx: COL.cx, cy: COL.cutY + cutIndex[i] * COL.pitch };
  return { cx: COL.cx, cy: COL.keepY + keepSlot(i, u) * COL.pitch };
}

// ---------------------------------------------------------------- sorting + columns (u 0..26)
function depth(i, u) {
  let d = 0;
  for (let j = 0; j < i; j++) d += 1 - E.outCubic(prog(u, TS(j) + EXIT0, TS(j) + EXIT0 + 0.5));
  return d;
}

function bins(ctx, u) {
  const out = E.inOutCubic(prog(u, COL_U, COL_U + 0.6));
  const a = 1 - out;
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  [[CUT_BIN, 'Cut', C.muted], [KEEP_BIN, 'Keep for 2027', C.orange]].forEach(([b, lab, col]) => {
    ctx.setLineDash([14, 12]); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,246,238,0.35)';
    rrect(ctx, b.x, b.y, b.w, b.h, 28); ctx.stroke(); ctx.setLineDash([]);
    text(ctx, lab, b.x + 6, b.y - 22, font(36, 700, UI), col);
  });
  ctx.restore();
}

function cards(ctx, u, colK) {
  const order = CARDS.map((_, i) => i).reverse();
  order.forEach((i) => {
    const [lab, kind] = CARDS[i];
    const s0 = TS(i), e0 = s0 + EXIT0, e1 = s0 + EXIT1;
    if (u < e0) {
      const d = depth(i, u);
      if (d > 4.5) return;
      const lift = d < 0.05 ? springU(u, s0 - 0.9, SPRING.gentle) : 0;
      const sc = (1 - d * 0.04) * (1 + 0.06 * clamp(lift, 0, 1.2));
      const cy = BIG.cy + d * 26 - 14 * clamp(lift, 0, 1.2);
      ctx.save(); ctx.globalAlpha = clamp(1 - (d - 3.5));
      if (d < 0.05 && u > s0) M.shake(ctx, u, s0, 10, i + 3, 0.12);
      pill(ctx, lab, BIG.cx, cy, BIG.w * sc, BIG.h * sc, 'grey');
      ctx.restore();
      if (d < 0.05) {
        const ks = springU(u, s0 - 0.05, SPRING.bouncy);
        stamp(ctx, kind, BIG.cx + 300 * sc, cy - 92, 1.9 - 0.9 * clamp(ks, 0, 1.3), clamp(ks * 3));
      }
      return;
    }
    const p = E.inOutCubic(prog(u, e0, e1));
    const b = binPos(i, u);
    let cx = lerp(BIG.cx, b.cx, p), cy = lerp(BIG.cy - 14, b.cy, p) - Math.sin(Math.PI * p) * 160;
    let w = lerp(BIG.w * 1.06, SLOT.w, p), h = lerp(BIG.h * 1.06, SLOT.h, p);
    const style = p < 0.5 ? 'grey' : kind === 'cut' ? 'cut' : kind === 'up' ? 'up' : 'keep';
    if (colK > 0) {
      const c = colPos(i, u);
      cx = lerp(cx, c.cx, colK); cy = lerp(cy, c.cy, colK); w = lerp(w, COL.w, colK); h = lerp(h, COL.h, colK);
    }
    ctx.save();
    if (kind === 'cut' && p < 1) { ctx.translate(cx, cy); ctx.rotate(-0.25 * Math.sin(Math.PI * p)); ctx.translate(-cx, -cy); }
    pill(ctx, lab, cx, cy, w, h, style);
    ctx.restore();
    if (p < 0.6) stamp(ctx, kind, cx + 300 * (w / BIG.w), cy - 92 * (h / BIG.h), w / BIG.w, 1 - p / 0.6);
  });
}

function headText(ctx, u) {
  const out1 = E.inBack(prog(u, COL_U - 0.4, COL_U + 0.1), 1.4);
  if (out1 < 1) {
    riseLine(ctx, 'FIX MY BIO', 72, 292, font(34, 700, UI), C.orange, -1.2, u, out1);
    riseLine(ctx, '2026 links.', 72, 392, font(92, 700, D), C.cream, -1.6, u, out1);
    riseLine(ctx, 'Keep, cut or move up?', 72, 478, font(64, 700, D), C.orange, -1.3, u, out1);
  }
  const lines = [
    [COL_U + 0.1, 18.1, '8 links in.', '4 out.'],
    [18.1, 21.1, 'Booking on top.', 'First thing people see.'],
    [21.1, END_U, 'Who, what, where.', 'One line under the name.'],
  ];
  lines.forEach(([a, b, l1, l2]) => {
    const out = b === END_U ? 0 : E.inBack(prog(u, b - 0.35, b + 0.05), 1.4);
    if (u < a - 0.3 || out >= 1) return;
    riseLine(ctx, l1, 72, 392, font(84, 700, D), C.cream, a, u, out);
    riseLine(ctx, l2, 72, 466, font(48, 600, D), C.orange, a + 0.2, u, out);
  });
  if (u > COL_U + 0.3) {
    riseLine(ctx, 'Cut', 72, COL.cutY - 58, font(34, 700, UI), C.muted, COL_U + 0.3, u);
    riseLine(ctx, 'Kept', 72, COL.keepY - 58, font(34, 700, UI), C.orange, COL_U + 0.4, u);
  }
  if (u > PAGE_U + 0.8) {
    const a = E.outCubic(prog(u, PAGE_U + 0.8, PAGE_U + 1.4));
    ctx.save(); ctx.globalAlpha = a;
    text(ctx, 'Demo page for a', 72, 1382, font(30, 500, UI), C.muted);
    text(ctx, 'made-up restaurant,', 72, 1422, font(30, 500, UI), C.muted);
    text(ctx, 'built with ContentLinks', 72, 1462, font(30, 500, UI), C.muted);
    ctx.restore();
  }
}

// ---------------------------------------------------------------- the real page (u 18.6..26)
const PS = 0.38, PX = 476, PY = 548;
const CALLS = [
  { u: 18.4, end: 21.1, box: [83, 1660, 1117, 160] },
  { u: 21.4, end: END_U, box: [83, 80, 1117, 560] },
];
function page(ctx, u, IMG) {
  const k = springU(u, PAGE_U, SPRING.gentle);
  if (k <= 0) return;
  const x = lerp(W + 60, PX, k);
  const push = 1 + 0.03 * E.inOutSine(prog(u, PAGE_U + 1, END_U));
  const w = PW * PS, h = PH * PS;
  ctx.save(); M.zoomAbout(ctx, push, x + w / 2, PY + h * 0.4);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 20;
  rrect(ctx, x, PY, w, h, 30); ctx.fillStyle = '#fff'; ctx.fill(); ctx.shadowColor = 'transparent';
  rrect(ctx, x, PY, w, h, 30); ctx.clip();
  ctx.drawImage(IMG.after, x, PY, w, h);
  CALLS.forEach((c) => {
    const kk = springU(u, c.u - 0.1, SPRING.bouncy);
    const gone = c.end === END_U ? 0 : E.inCubic(prog(u, c.end - 0.4, c.end - 0.1));
    if (kk <= 0 || gone >= 1) return;
    const [bx, by, bw, bh] = c.box;
    const grow = 1 + 0.12 * (1 - clamp(kk));
    const cx = x + (bx + bw / 2) * PS, cy = PY + (by + bh / 2) * PS;
    const ww = (bw * PS + 18) * grow, hh = (bh * PS + 18) * grow;
    ctx.save(); ctx.globalAlpha = clamp(kk) * (1 - gone);
    ctx.fillStyle = 'rgba(12,11,30,0.45)';
    ctx.beginPath(); ctx.rect(x, PY, w, h); ctx.roundRect(cx - ww / 2, cy - hh / 2, ww, hh, 16); ctx.fill('evenodd');
    ctx.lineWidth = 7; ctx.strokeStyle = C.orange; rrect(ctx, cx - ww / 2, cy - hh / 2, ww, hh, 16); ctx.stroke();
    ctx.restore();
  });
  ctx.restore();
  ctx.restore();
}

// ---------------------------------------------------------------- end card (u 26..)
function sceneEnd(ctx, u) {
  const rise = E.outCubic(prog(u, END_U - 0.5, END_U));
  if (rise <= 0) return;
  ctx.fillStyle = C.cream; ctx.fillRect(0, H * (1 - rise), W, H);
  ctx.save(); ctx.translate(0, (1 - rise) * H);
  riseLine(ctx, 'Clean up your bio', W / 2, 700, font(76, 700, D), C.navy, END_U - 0.3, u, 0, 'center');
  riseLine(ctx, 'for 2027', W / 2, 790, font(76, 700, D), C.orange, END_U - 0.15, u, 0, 'center');
  riseLine(ctx, 'free at', W / 2, 900, font(50, 500, UI), C.grey, END_U, u, 0, 'center');
  const f = font(104, 700, D);
  const L = layout(ctx, 'contentanchor.com', f, -2);
  const x0 = (W - L.width) / 2, base = 1050;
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
  fonts: [font(100, 700, D), font(40, 600, UI), font(40, 500, UI)],
  images: { after: 'assets/after.png' },
  hits: HITS,
  draw(ctx, u, t, IMG) {
    fill(ctx, C.navy);
    if (u < END_U + 0.2) {
      ctx.save();
      ctx.translate(0, -E.inBack(prog(u, END_U - 0.5, END_U), 1.2) * (H + 300));
      const colK = E.inOutCubic(prog(u, COL_U, COL_U + 0.9));
      bins(ctx, u);
      cards(ctx, u, colK);
      page(ctx, u, IMG);
      headText(ctx, u);
      ctx.restore();
    }
    sceneEnd(ctx, u);
  },
});
