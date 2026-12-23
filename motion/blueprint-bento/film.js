// Bento layout of the week: from blueprint to built. Pure function of time.
// Plan: docs/shotlist.md. Real assets only: assets/full.png is the Wren Halvorsen demo page (a made-up
// coach). The blueprint is a wireframe of that page's own block rectangles, drawn as annotation.
import * as M from './lib/motion.js';

const { W, H, E, prog, lerp, clamp, springU, SPRING, font, layout, glyph, text, fill, rrect } = M;

const C = { navy: '#14132B', orange: '#FF6B2C', cream: '#FFF6EE', muted: '#A9A8C0', grey: '#5B5A72', bp: '#1D1C3D' };
const D = 'Display', UI = 'UI';
const PW = 1290, PH = 6366;

// block rectangles in source px: [x, y, w, h, label, cross (photo placeholder)]
const BLOCKS = [
  [0, 0, 1290, 1226, 'HEADER: NAME + ONE LINE', true],
  [88, 1270, 1112, 360, 'PROMISE'],
  [88, 1668, 536, 952, 'PLAN + PRICE', true],
  [660, 1668, 540, 952, 'PLAN + PRICE', true],
  [88, 2660, 1112, 352, 'DISCOUNT CODE'],
  [88, 3040, 1112, 560, 'ABOUT'],
  [88, 3640, 1112, 150, 'TAGS'],
  [88, 3840, 1112, 560, 'FORM CHECK + PRICE'],
  [88, 4430, 540, 770, 'FREEBIE', true],
  [663, 4430, 537, 370, 'FREEBIE'],
  [663, 4830, 537, 370, 'FREEBIE'],
  [88, 5225, 1112, 380, 'BIG LAST BUTTON'],
];
// headline beats: the build line passing each block's bottom
const STEPS = [
  [1630, 'One big promise.'], [2620, 'Two plans, priced.'], [3012, 'A first-month code.'],
  [3790, 'About, in her words.'], [4400, 'A paid form check.'], [5200, 'A grid of freebies.'], [5605, 'One last big button.'],
];

// camera: page window on screen
const S = 0.62, X0 = (W - PW * S) / 2, Y0 = 540, WIN = H - Y0;
const LINE_SCREEN = 1130, LINE_OFF = (LINE_SCREEN - Y0) / S;
const SCROLL_MAX = 5605 + 260 - LINE_OFF;
const SPLIT_U = 20.5, END_U = 26;
const scrollAt = (u) => SCROLL_MAX * E.inOutSine(prog(u, 2.6, 19.6));
function lineAt(u) {
  if (u < 2.6) return LINE_OFF * E.inOutCubic(prog(u, 0.8, 2.6));
  return scrollAt(u) + LINE_OFF;
}
// beat at which the line passes source y (search; pure and deterministic)
function uAt(y) { let lo = 0, hi = 20; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (lineAt(m) < y) lo = m; else hi = m; } return hi; }
const STEP_U = STEPS.map(([y]) => uAt(y));

const HITS = [[0, 'hook', 'impact'], [0.8, 'build line starts', 'riser', { len: 0.8 }]];
STEP_U.forEach((u, i) => HITS.push([Math.round(u * 4) / 4, `block ${i + 1}`, 'pop', { pitch: ['G4', 'A4', 'B4', 'D5', 'E5', 'G5', 'A5'][i] }]));
HITS.push([SPLIT_U, 'split', 'whoosh', { len: 0.45 }], [SPLIT_U + 0.8, 'split lands', 'thud']);
HITS.push([END_U, 'end card', 'impact'], [END_U + 0.6, 'url', 'bell', { pitch: 'G6' }]);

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

// blueprint of source rows [a, b] drawn at screen (x, y) for source row `top`, scale s
function blueprint(ctx, x, y, s, top, a, b, u, drawK = 1) {
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y + (a - top) * s, PW * s, (b - a) * s); ctx.clip();
  ctx.fillStyle = C.bp; ctx.fillRect(x, y + (a - top) * s, PW * s, (b - a) * s);
  ctx.translate(x, y - top * s); ctx.scale(s, s);
  ctx.strokeStyle = 'rgba(255,246,238,0.06)'; ctx.lineWidth = 2;
  for (let gx = 0; gx <= PW; gx += 64) { ctx.beginPath(); ctx.moveTo(gx, a); ctx.lineTo(gx, b); ctx.stroke(); }
  for (let gy = Math.floor(a / 64) * 64; gy <= b; gy += 64) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(PW, gy); ctx.stroke(); }
  BLOCKS.forEach(([bx, by, bw, bh, label, cross], i) => {
    if (by > b || by + bh < a) return;
    const k = clamp(drawK * 1.4 - i * 0.03);
    if (k <= 0) return;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,246,238,0.75)'; ctx.lineWidth = 4 / Math.max(s, 0.3);
    const per = 2 * (bw + bh);
    ctx.setLineDash([per * k, per]);
    rrect(ctx, bx + 6, by + 6, bw - 12, bh - 12, 40); ctx.stroke();
    ctx.setLineDash([]);
    if (cross && k > 0.9) {
      ctx.strokeStyle = 'rgba(255,246,238,0.18)'; ctx.lineWidth = 3 / Math.max(s, 0.3);
      ctx.beginPath(); ctx.moveTo(bx + 30, by + 30); ctx.lineTo(bx + bw - 30, by + bh - 30); ctx.moveTo(bx + bw - 30, by + 30); ctx.lineTo(bx + 30, by + bh - 30); ctx.stroke();
    }
    const fs = Math.min(Math.min(46, bw / 9) / Math.max(s / 0.62, 0.55), (bw - 60) / (label.length * 0.62));
    ctx.globalAlpha = clamp((k - 0.5) * 2);
    const f = font(fs, 700, UI);
    ctx.font = f; const tw = ctx.measureText(label).width;
    ctx.fillStyle = C.bp; ctx.fillRect(bx + bw / 2 - tw / 2 - 18, by + bh / 2 - fs * 0.9, tw + 36, fs * 1.5);
    text(ctx, label, bx + bw / 2, by + bh / 2 + fs * 0.33, f, C.orange, 'center', 2);
    ctx.restore();
  });
  ctx.restore();
}
function real(ctx, img, x, y, s, top, a, b) {
  if (b <= a) return;
  ctx.drawImage(img, 0, a, PW, b - a, x, y + (a - top) * s, PW * s, (b - a) * s);
}

// ---------------------------------------------------------------- build + scroll (u 0..20.5)
function sceneBuild(ctx, u, IMG) {
  const out = E.inOutCubic(prog(u, SPLIT_U - 0.4, SPLIT_U + 0.4));
  if (out >= 1) return;
  const top = scrollAt(u), line = lineAt(u);
  const visB = Math.min(PH, top + WIN / S);
  ctx.save();
  ctx.globalAlpha = 1 - out;
  M.zoomAbout(ctx, 1 - 0.25 * out, W / 2, 1000);
  ctx.save();
  rrect(ctx, X0, Y0, PW * S, WIN + 60, 34); ctx.clip();
  real(ctx, IMG.full, X0, Y0, S, top, top, Math.min(line, visB));
  blueprint(ctx, X0, Y0, S, top, Math.max(line, top), visB, u, E.outCubic(prog(u, -1.2, 1.2)));
  ctx.restore();
  // the build line
  const ly = Y0 + (line - top) * S;
  if (line > 2 && line < PH - 2) {
    ctx.fillStyle = C.orange; rrect(ctx, X0 - 26, ly - 4, PW * S + 52, 8, 4); ctx.fill();
    ctx.beginPath(); ctx.arc(X0 - 26, ly, 12, 0, Math.PI * 2); ctx.arc(X0 + PW * S + 26, ly, 12, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function headText(ctx, u) {
  const ko = E.inBack(prog(u, SPLIT_U - 0.4, SPLIT_U + 0.1), 1.4);
  if (ko < 1) riseLine(ctx, 'BENTO LAYOUT OF THE WEEK', 72, 292, font(34, 700, UI), C.orange, -1.2, u, ko);
  const o0 = E.inBack(prog(u, STEP_U[0] - 0.35, STEP_U[0] + 0.05), 1.4);
  if (o0 < 1) {
    riseLine(ctx, 'Steal this layout.', 72, 392, font(84, 700, D), C.cream, -1.6, u, o0);
    riseLine(ctx, 'Blueprint first.', 72, 470, font(56, 700, D), C.muted, -1.3, u, o0);
  }
  STEPS.forEach(([, title], i) => {
    const a = STEP_U[i], b = i + 1 < STEPS.length ? STEP_U[i + 1] : SPLIT_U;
    const out = E.inBack(prog(u, b - 0.35, b + 0.05), 1.4);
    if (u < a - 0.3 || out >= 1) return;
    const k = springU(u, a - 0.1, SPRING.bouncy);
    ctx.save(); ctx.translate(108, 372 - out * 240); ctx.scale(clamp(k, 0, 1.3), clamp(k, 0, 1.3));
    ctx.beginPath(); ctx.arc(0, 0, 36, 0, Math.PI * 2); ctx.fillStyle = C.orange; ctx.fill();
    text(ctx, String(i + 1), 0, 15, font(44, 700, D), '#fff', 'center');
    ctx.restore();
    riseLine(ctx, title, 166, 392, font(64, 700, D), C.cream, a, u, out);
    riseLine(ctx, `Block ${i + 1} of 7`, 72, 470, font(40, 600, UI), C.muted, a + 0.15, u, out);
  });
}

// ---------------------------------------------------------------- blueprint vs built (u 20.5..26)  pin frame
const SS = 0.33, SH = 2600, SY = 636, LX = 96, RX = W - 96 - PW * SS;
function sceneSplit(ctx, u, IMG) {
  if (u < SPLIT_U - 0.3) return;
  const k = springU(u, SPLIT_U, SPRING.gentle), k2 = springU(u, SPLIT_U + 0.25, SPRING.gentle);
  const draw = (x, isReal, kk) => {
    const y = lerp(H + 50, SY, kk);
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16;
    rrect(ctx, x, y, PW * SS, SH * SS, 22); ctx.fillStyle = C.bp; ctx.fill(); ctx.shadowColor = 'transparent';
    rrect(ctx, x, y, PW * SS, SH * SS, 22); ctx.clip();
    if (isReal) real(ctx, IMG.full, x, y, SS, 0, 0, SH);
    else blueprint(ctx, x, y, SS, 0, 0, SH, u, 1);
    ctx.restore();
  };
  draw(LX, false, k); draw(RX, true, k2);
  riseLine(ctx, 'Blueprint', LX + PW * SS / 2, SY - 26, font(40, 700, UI), C.muted, SPLIT_U + 0.5, u, 0, 'center');
  riseLine(ctx, 'Built', RX + PW * SS / 2, SY - 26, font(40, 700, UI), C.orange, SPLIT_U + 0.65, u, 0, 'center');
  riseLine(ctx, 'Steal the blueprint.', 72, 392, font(80, 700, D), C.cream, SPLIT_U + 0.2, u);
  riseLine(ctx, 'Swap in your own blocks.', 72, 470, font(52, 700, D), C.orange, SPLIT_U + 0.35, u);
  const ca = E.outCubic(prog(u, SPLIT_U + 1.2, SPLIT_U + 1.8));
  ctx.save(); ctx.globalAlpha = ca;
  text(ctx, 'Demo page for a made-up coach. Premium template and theme.', 72, 532, font(28, 500, UI), C.muted);
  ctx.restore();
}

// ---------------------------------------------------------------- end card (u 26..)
function sceneEnd(ctx, u) {
  const rise = E.outCubic(prog(u, END_U - 0.5, END_U));
  if (rise <= 0) return;
  ctx.fillStyle = C.cream; ctx.fillRect(0, H * (1 - rise), W, H);
  ctx.save(); ctx.translate(0, (1 - rise) * H);
  riseLine(ctx, 'Steal this layout.', W / 2, 720, font(80, 700, D), C.navy, END_U - 0.3, u, 0, 'center');
  riseLine(ctx, 'Build yours free at', W / 2, 860, font(50, 500, UI), C.grey, END_U - 0.1, u, 0, 'center');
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
      sceneBuild(ctx, u, IMG);
      sceneSplit(ctx, u, IMG);
      headText(ctx, u);
      ctx.restore();
    }
    sceneEnd(ctx, u);
  },
});
