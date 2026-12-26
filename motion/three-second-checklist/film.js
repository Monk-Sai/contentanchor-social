// The 3-second checklist: play along, find 4 things on a link page in 3 seconds, then save the checklist.
// Pure function of time: window.seek(t) paints frame t. Plan: docs/shotlist.md.
// Real asset only: the full-page screenshot of the Porch & Pine Homes demo page (made-up real estate team).
import * as M from './lib/motion.js';

const { W, H, E, prog, lerp, clamp, springU, springKeys, SPRING, wobble, font, layout, glyph, text, fill, rrect } = M;

const C = { navy: '#14132B', orange: '#FF6B2C', cream: '#FFF6EE', muted: '#A9A8C0', deep: '#0C0B1E', white: '#FFFFFF' };
const D = 'Display', UI = 'UI';
const PW = 1290, TOP = 3100;          // the page region shown: its first 3100 px

const ITEMS = [
  { label: 'What they do', box: [100, 425, 1090, 210], cam: [645, 560, 1.12], proof: 'Buying and selling homes' },
  { label: "What's new", box: [80, 1400, 1120, 230], cam: [645, 1250, 1.05], proof: 'Just listed: 4 bed farmhouse' },
  { label: 'How to book', box: [80, 1667, 1120, 162], cam: [645, 1750, 1.3], proof: 'Book a showing' },
  { label: 'How to reach them', box: [80, 2862, 1120, 158], cam: [645, 2850, 1.3], proof: 'Call us or Text us' },
];
const TIMER_U = 3, MARK_U = 9, PROOF_U = 11.5, RECAP_U = 20, END_U = 26.5;
const proofU = (i) => PROOF_U + i * 2;

const HITS = [[0, 'hook', 'impact']];
ITEMS.forEach((_, i) => HITS.push([0.6 + i * 0.35, `list ${i + 1}`, 'tick']));
for (let s = 0; s < 3; s++) HITS.push([TIMER_U + s * 2, `tick ${3 - s}`, 'click']);
HITS.push([MARK_U, 'time up', 'bell', { pitch: 'E6' }]);
ITEMS.forEach((_, i) => HITS.push([MARK_U + 0.3 + i * 0.4, `marker ${i + 1}`, 'pop', { pitch: ['C5', 'E5', 'G5', 'C6'][i] }]));
ITEMS.forEach((_, i) => HITS.push([proofU(i), `proof ${i + 1}`, 'whoosh', { len: 0.35, from: 500, to: 2300 }]));
HITS.push([RECAP_U, 'recap', 'impact']);
ITEMS.forEach((_, i) => HITS.push([RECAP_U + 1 + i * 0.5, `check ${i + 1}`, 'pop', { pitch: ['E5', 'G5', 'B5', 'E6'][i] }]));
HITS.push([END_U, 'end card', 'impact'], [END_U + 0.5, 'url', 'bell', { pitch: 'A6' }]);

// ---------------------------------------------------------------- card + camera
const SMALL = { x: 560, y: 470, w: 370, h: 370 * TOP / PW };
const BIG = { x: 150, y: 470, w: 780, h: 960 };

function camAt(u) {
  const keys = [[-1, [645, TOP / 2, 1]], [proofU(0) - 0.4, [645, TOP / 2, 1]]];
  ITEMS.forEach((it, i) => keys.push([proofU(i), it.cam]));
  keys.push([RECAP_U - 0.6, [645, TOP / 2, 1]]);
  return springKeys(u, keys, SPRING.gentle);
}

function view(u) {
  const big = clamp(springU(u, proofU(0) - 0.4, SPRING.gentle), 0, 1.03) * (1 - clamp(springU(u, RECAP_U - 0.6, SPRING.gentle)));
  const dx = lerp(SMALL.x, BIG.x, big), dy = lerp(SMALL.y, BIG.y, big);
  const dw = lerp(SMALL.w, BIG.w, big), dh = lerp(SMALL.h, BIG.h, big);
  const [cx, cy, z0] = camAt(u);
  const z = Math.max(1, z0);
  let sw = PW / z, sh = sw * dh / dw;
  if (sh > TOP) { sh = TOP; sw = sh * dw / dh; }
  const sx = clamp(cx - sw / 2, 0, PW - sw), sy = clamp(cy - sh / 2, 0, TOP - sh);
  return { dx, dy, dw, dh, sx, sy, sw, sh, big };
}
const toDst = (v, x, y) => [v.dx + (x - v.sx) * v.dw / v.sw, v.dy + (y - v.sy) * v.dh / v.sh];

function drawPage(ctx, v, img) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 60; ctx.shadowOffsetY = 24;
  rrect(ctx, v.dx, v.dy, v.dw, v.dh, 30); ctx.fillStyle = C.deep; ctx.fill();
  ctx.shadowColor = 'transparent';
  rrect(ctx, v.dx, v.dy, v.dw, v.dh, 30); ctx.clip();
  ctx.drawImage(img, v.sx, v.sy, v.sw, v.sh, v.dx, v.dy, v.dw, v.dh);
  ctx.restore();
}

// ---------------------------------------------------------------- type helpers
function riseLine(ctx, s, x, base, f, col, u0, u, out = 0, align = 'left') {
  const L = layout(ctx, s, f, -1);
  const x0 = align === 'center' ? x - L.width / 2 : x;
  L.glyphs.forEach((g, j) => {
    const k = springU(u, u0 + j * 0.012, SPRING.snappy);
    if (k <= 0) return;
    ctx.save(); ctx.beginPath(); ctx.rect(0, base - L.asc - 20 - out * 200, W, L.asc + L.desc + 40); ctx.clip();
    glyph(ctx, g.ch, x0 + g.cx, base + (1 - k) * (L.asc + 30) - out * 200, f, col);
    ctx.restore();
  });
}

function checkbox(ctx, x, y, s, on, col = C.orange) {
  ctx.save();
  ctx.lineWidth = 5; ctx.strokeStyle = on > 0 ? col : 'rgba(255,255,255,0.55)';
  rrect(ctx, x, y, s, s, 12);
  if (on > 0) { ctx.fillStyle = col; ctx.globalAlpha = clamp(on); ctx.fill(); ctx.globalAlpha = 1; }
  ctx.stroke();
  if (on > 0) {
    // the tick draws itself
    const p = clamp(on);
    const pts = [[x + s * 0.24, y + s * 0.52], [x + s * 0.43, y + s * 0.7], [x + s * 0.78, y + s * 0.3]];
    ctx.strokeStyle = C.white; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(...pts[0]);
    if (p < 0.4) ctx.lineTo(lerp(pts[0][0], pts[1][0], p / 0.4), lerp(pts[0][1], pts[1][1], p / 0.4));
    else { ctx.lineTo(...pts[1]); const q = (p - 0.4) / 0.6; ctx.lineTo(lerp(pts[1][0], pts[2][0], q), lerp(pts[1][1], pts[2][1], q)); }
    ctx.stroke();
  }
  ctx.restore();
}

// ---------------------------------------------------------------- find phase (u 0..13.5)
function header(ctx, u) {
  const out = E.inBack(prog(u, proofU(0) - 0.8, proofU(0) - 0.3), 1.3);
  if (out >= 0.999) return;
  ctx.save(); ctx.globalAlpha = 1 - clamp(out);
  riseLine(ctx, 'Find these 4', 72, 300, font(88, 700, D), C.cream, -1.2, u, out);
  riseLine(ctx, 'in 3 seconds', 72, 395, font(88, 700, D), C.orange, -1.05, u, out);
  ctx.restore();
}

function list(ctx, u) {
  const out = E.inBack(prog(u, proofU(0) - 0.8, proofU(0) - 0.3), 1.3);
  if (out >= 0.999) return;
  ITEMS.forEach((it, i) => {
    const k = springU(u, -0.8 + i * 0.35, SPRING.snappy);
    if (k <= 0) return;
    const y = 560 + i * 150;
    ctx.save();
    ctx.globalAlpha = clamp(k) * (1 - out);
    ctx.translate(-(1 - clamp(k)) * 80 - out * 600, 0);
    const on = springU(u, MARK_U + 0.3 + i * 0.4, SPRING.snappy);
    checkbox(ctx, 72, y - 46, 62, on);
    text(ctx, String(i + 1), 156, y, font(48, 700, D), C.orange);
    const words = it.label.split(' ');
    if (it.label.length > 12) {
      text(ctx, words.slice(0, 2).join(' '), 200, y - 20, font(46, 700, UI), C.cream);
      text(ctx, words.slice(2).join(' '), 200, y + 34, font(46, 700, UI), C.cream);
    } else text(ctx, it.label, 200, y, font(46, 700, UI), C.cream);
    ctx.restore();
  });
}

function timer(ctx, u) {
  const t = (u - TIMER_U) / 6;
  const out = E.inCubic(prog(u, MARK_U + 2, MARK_U + 2.4));
  if (u < TIMER_U - 0.3 || out >= 1) return;
  const left = clamp(1 - t);
  ctx.save(); ctx.globalAlpha = 1 - out;
  rrect(ctx, 72, 1400, 440, 18, 9); ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fill();
  if (left > 0) { rrect(ctx, 72, 1400, 440 * left, 18, 9); ctx.fillStyle = C.orange; ctx.fill(); }
  if (t >= 0 && t < 1) {
    const sIdx = Math.floor(t * 3), n = 3 - sIdx;
    const p = springU(u, TIMER_U + sIdx * 2, SPRING.bouncy);
    ctx.save(); ctx.translate(290, 1270); ctx.scale(lerp(1.7, 1, clamp(p)), lerp(1.7, 1, clamp(p)));
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = font(190, 700, D); ctx.fillStyle = C.orange;
    ctx.fillText(String(n), 0, 0);
    ctx.restore();
  } else if (t >= 1) {
    const p = springU(u, MARK_U, SPRING.bouncy);
    ctx.save(); ctx.translate(290, 1275); ctx.scale(clamp(p, 0, 1.2), clamp(p, 0, 1.2));
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = font(84, 700, D); ctx.fillStyle = C.cream;
    ctx.fillText('Time!', 0, 0);
    ctx.restore();
  } else {
    text(ctx, 'Ready?', 290, 1300, font(64, 700, D), C.cream, 'center');
  }
  ctx.restore();
}

function markers(ctx, u, v) {
  const gone = E.inCubic(prog(u, RECAP_U - 0.8, RECAP_U - 0.3));
  if (gone >= 1) return;
  ITEMS.forEach((it, i) => {
    const k = springU(u, MARK_U + 0.3 + i * 0.4, SPRING.bouncy);
    if (k <= 0) return;
    const [bx, by, bw, bh] = it.box;
    const [x1, y1] = toDst(v, bx, by), [x2, y2] = toDst(v, bx + bw, by + bh);
    const focus = u >= proofU(0) - 0.4 ? (u >= proofU(i) - 0.3 && u < proofU(i) + 1.8 ? 1 : 0.0) : 1;
    if (focus <= 0) return;
    ctx.save();
    ctx.beginPath(); ctx.rect(v.dx - 30, v.dy - 30, v.dw + 60, v.dh + 60); ctx.clip();
    ctx.globalAlpha = clamp(k) * (1 - gone);
    ctx.lineWidth = v.big > 0.5 ? 9 : 6; ctx.strokeStyle = C.orange;
    const pad = 8, g = 1 + 0.12 * (1 - Math.min(1, k));
    const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2, w = (x2 - x1 + pad * 2) * g, h = (y2 - y1 + pad * 2) * g;
    rrect(ctx, cx - w / 2, cy - h / 2, w, h, 18); ctx.stroke();
    // numbered dot on the box's left edge
    const r = v.big > 0.5 ? 34 : 24;
    ctx.beginPath(); ctx.arc(cx - w / 2, cy - h / 2, r * clamp(k, 0, 1.2), 0, Math.PI * 2); ctx.fillStyle = C.orange; ctx.fill();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = font(r * 1.2, 700, D); ctx.fillStyle = C.white;
    ctx.fillText(String(i + 1), cx - w / 2, cy - h / 2 + 2);
    ctx.restore();
  });
}

// proof captions while the camera visits each item (u 13.5..21.5)
function proofText(ctx, u) {
  ITEMS.forEach((it, i) => {
    const u0 = proofU(i), u1 = u0 + 2;
    if (u < u0 - 0.3 || u > u1) return;
    const out = E.inBack(prog(u, u1 - 0.35, u1), 1.3);
    riseLine(ctx, `${i + 1}. ${it.label}`, 72, 310, font(70, 700, D), C.cream, u0 - 0.25, u, out);
    riseLine(ctx, it.proof, 72, 390, font(44, 600, UI), C.orange, u0 + 0.1, u, out);
  });
}

function demoTag(ctx, u) {
  const k = 1 - E.inCubic(prog(u, RECAP_U - 0.6, RECAP_U - 0.2));
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha = k;
  const x = u < proofU(0) - 0.4 ? 745 : 540;
  text(ctx, u < proofU(0) - 0.4 ? 'Demo page for a' : 'Demo page for a made-up real estate team', x, 1475, font(32, 500, UI), C.muted, 'center');
  if (u < proofU(0) - 0.4) text(ctx, 'made-up realtor', x, 1514, font(32, 500, UI), C.muted, 'center');
  ctx.restore();
}

// ---------------------------------------------------------------- recap (u 22..28.5)
function recap(ctx, u, IMG) {
  if (u < RECAP_U - 0.4) return;
  const leave = E.inBack(prog(u, END_U - 0.5, END_U), 1.2);
  ctx.save(); ctx.translate(0, -leave * (H + 300));
  riseLine(ctx, 'Save this:', 72, 320, font(64, 700, D), C.muted, RECAP_U - 0.3, u);
  riseLine(ctx, 'the 3-second', 72, 415, font(92, 700, D), C.cream, RECAP_U - 0.1, u);
  riseLine(ctx, 'checklist', 72, 510, font(92, 700, D), C.orange, RECAP_U + 0.05, u);
  const lines = ['What you do', "What's new", 'How to book', 'How to reach you'];
  lines.forEach((s, i) => {
    const u0 = RECAP_U + 1 + i * 0.5;
    const k = springU(u, u0 - 0.2, SPRING.snappy);
    if (k <= 0) return;
    const y = 680 + i * 140;
    ctx.save(); ctx.globalAlpha = clamp(k); ctx.translate(-(1 - clamp(k)) * 60, 0);
    rrect(ctx, 72, y - 62, 860, 112, 28); ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.fill();
    checkbox(ctx, 100, y - 38, 62, springU(u, u0, SPRING.snappy));
    text(ctx, s, 196, y + 10, font(52, 700, D), C.cream);
    ctx.restore();
  });
  const q = springU(u, RECAP_U + 3.6, SPRING.snappy);
  if (q > 0) {
    riseLine(ctx, 'On the first screen of your page?', 72, 1310, font(44, 600, UI), C.cream, RECAP_U + 3.6, u);
    riseLine(ctx, 'If one takes longer, move it up.', 72, 1375, font(44, 700, UI), C.orange, RECAP_U + 3.9, u);
  }
  ctx.restore();
}

// ---------------------------------------------------------------- end card
function sceneEnd(ctx, u) {
  const rise = E.outCubic(prog(u, END_U - 0.5, END_U));
  if (rise <= 0) return;
  ctx.fillStyle = C.cream;
  ctx.fillRect(0, H * (1 - rise), W, H);
  ctx.save(); ctx.translate(0, (1 - rise) * H);
  riseLine(ctx, 'Pass the 3-second test.', W / 2, 760, font(64, 700, D), C.navy, END_U - 0.3, u, 0, 'center');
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
  text(ctx, 'Porch & Pine Homes is a demo page for a made-up business', W / 2, 1110, font(32, 500, UI), '#5B5A72', 'center');
  ctx.restore();
  ctx.restore();
}

M.film({
  fonts: [font(100, 700, D), font(40, 500, UI), font(40, 700, UI)],
  images: { page: 'assets/realtor-full.png' },
  hits: HITS,
  draw(ctx, u, t, IMG) {
    fill(ctx, C.navy);
    if (u < END_U + 0.2) {
      if (u < RECAP_U) {
        const v = view(u);
        const settle = springU(u, -1.5, SPRING.gentle);
        ctx.save();
        ctx.translate(0, (1 - clamp(settle)) * 300 - E.inBack(prog(u, RECAP_U - 0.6, RECAP_U - 0.1), 1.2) * (H + 200));
        if (IMG.page) drawPage(ctx, v, IMG.page);
        markers(ctx, u, v);
        ctx.restore();
        header(ctx, u);
        list(ctx, u);
        timer(ctx, u);
        proofText(ctx, u);
        demoTag(ctx, u);
      }
      recap(ctx, u, IMG);
    }
    sceneEnd(ctx, u);
  },
});
