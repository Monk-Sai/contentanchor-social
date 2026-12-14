// The 3-second test: pure function of time. window.seek(t) paints frame t.
// Plan: docs/shotlist.md. Real assets only: phone screenshots of two ContentLinks demo pages.
import * as M from './lib/motion.js';

const { W, H, E, prog, lerp, clamp, springU, SPRING, wobble, font, layout, glyph, text, fill, rrect, GRID } = M;

const C = { navy: '#14132B', orange: '#FF6B2C', cream: '#FFF6EE', muted: '#A9A8C0', deep: '#0C0B1E' };
const D = 'Display', UI = 'UI';

const SEC = () => 1 / GRID.period;           // beats per second
const ROUNDS = [
  { img: 'restaurant', u: 4, box: [70, 1662, 1150, 176], found: 'Reserve a table' },
  { img: 'hotel', u: 12.8, box: [96, 2474, 1098, 104], found: 'Book this room' },
];
const LESSON_U = 21, END_U = 28.4;
const CARD = { x: 270, y: 380, w: 540, h: 540 * 2796 / 1290 };

const HITS = [[0, 'hook', 'impact']];
// tick on every second of each countdown (3 s = 6.4 beats at 128 bpm), bell on the reveal
ROUNDS.forEach((r, i) => {
  for (let s = 0; s < 3; s++) HITS.push([r.u + s * 2.1333, `round ${i + 1} tick ${3 - s}`, 'click']);
  HITS.push([r.u + 6.4, `round ${i + 1} found`, 'bell', { pitch: i ? 'B5' : 'E6' }]);
  if (i) HITS.push([r.u - 0.4, `swap to round ${i + 1}`, 'whoosh', { len: 0.4, from: 700, to: 2600 }]);
});
HITS.push([LESSON_U, 'lesson', 'impact'], [END_U, 'end card', 'impact'], [END_U + 0.5, 'url', 'bell', { pitch: 'E6' }]);

function riseLine(ctx, s, x, base, f, col, u0, u, align = 'left') {
  const L = layout(ctx, s, f, -1);
  const x0 = align === 'center' ? x - L.width / 2 : x;
  L.glyphs.forEach((g, j) => {
    const k = springU(u, u0 + j * 0.015, SPRING.snappy);
    if (k <= 0) return;
    ctx.save(); ctx.beginPath(); ctx.rect(0, base - L.asc - 20, W, L.asc + L.desc + 40); ctx.clip();
    glyph(ctx, g.ch, x0 + g.cx, base + (1 - k) * (L.asc + 30), f, col);
    ctx.restore();
  });
}

function phone(ctx, img, x, y, w, h, blur = 0, rot = 0) {
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2); ctx.rotate(rot); ctx.translate(-(x + w / 2), -(y + h / 2));
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 20;
  rrect(ctx, x, y, w, h, 34); ctx.fillStyle = C.deep; ctx.fill();
  ctx.shadowColor = 'transparent';
  rrect(ctx, x, y, w, h, 34); ctx.clip();
  if (blur > 0.5) ctx.filter = `blur(${blur.toFixed(1)}px)`;
  ctx.drawImage(img, x, y, w, h);
  ctx.filter = 'none';
  ctx.restore();
}

function boxOn(ctx, x, y, w, h, box, k, label) {
  const s = w / 1290;
  const bx = x + box[0] * s, by = y + box[1] * s, bw = box[2] * s, bh = box[3] * s;
  const g = 1 + 0.25 * (1 - clamp(k));
  const cx = bx + bw / 2, cy = by + bh / 2;
  ctx.save();
  ctx.globalAlpha = clamp(k * 1.5);
  ctx.lineWidth = 8; ctx.strokeStyle = C.orange;
  rrect(ctx, cx - (bw / 2 + 12) * g, cy - (bh / 2 + 12) * g, (bw + 24) * g, (bh + 24) * g, 22); ctx.stroke();
  ctx.restore();
  return [cx, by + bh + 12, by - 12];
}

// ---------------------------------------------------------------- hook (u 0..4)
function hook(ctx, u, IMG) {
  const k = springU(u, -0.5, SPRING.gentle);
  phone(ctx, IMG.restaurant, CARD.x, CARD.y + (1 - k) * 200, CARD.w, CARD.h, 22, -0.03 * (1 - k));
  // veil so the type reads
  ctx.fillStyle = 'rgba(20,19,43,0.55)'; ctx.fillRect(0, 0, W, H);
  riseLine(ctx, 'The 3-second test', W / 2, 760, font(104, 700, D), C.cream, -0.6, u, 'center');
  riseLine(ctx, 'Can you find the booking', W / 2, 870, font(52, 600, UI), C.cream, 0.2, u, 'center');
  riseLine(ctx, 'button before time runs out?', W / 2, 940, font(52, 600, UI), C.cream, 0.35, u, 'center');
  const g = springU(u, 1.5, SPRING.bouncy);
  if (g > 0) {
    ctx.save(); ctx.translate(W / 2, 1140); ctx.scale(g, g);
    rrect(ctx, -150, -62, 300, 124, 62); ctx.fillStyle = C.orange; ctx.fill();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = font(60, 700, D); ctx.fillStyle = C.cream;
    ctx.fillText('Ready?', 0, 6);
    ctx.restore();
  }
}

// ---------------------------------------------------------------- rounds (u 4..20)
function round(ctx, u, IMG, i) {
  const r = ROUNDS[i];
  const enter = i === 0 ? E.outCubic(prog(u, 3.6, 4)) : springU(u, r.u - 0.4, SPRING.snappy);
  const leave = i === 0 ? E.inOutCubic(prog(u, ROUNDS[1].u - 0.4, ROUNDS[1].u)) : E.inBack(prog(u, LESSON_U - 0.4, LESSON_U), 1.2);
  const dx = (1 - clamp(enter)) * W * (i === 0 ? 0 : 1) - leave * W * 1.05;
  const blur = i === 0 ? 22 * (1 - enter) : 0;
  phone(ctx, IMG[r.img], CARD.x + dx, CARD.y, CARD.w, CARD.h, blur, 0);
  const t = (u - r.u) / (6.4);                              // 0..1 over three seconds
  // header
  ctx.save(); ctx.translate(dx, 0);
  riseLine(ctx, 'Find the booking button', 72, 300, font(58, 700, D), C.cream, r.u - 0.4, u);
  text(ctx, `${i + 1}/2`, W - 72, 300, font(44, 600, UI), C.muted, 'right');
  // timer bar
  const left = clamp(1 - t);
  rrect(ctx, 72, 328, W - 144, 16, 8); ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fill();
  if (left > 0) { rrect(ctx, 72, 328, (W - 144) * left, 16, 8); ctx.fillStyle = C.orange; ctx.fill(); }
  ctx.restore();
  // countdown numeral in the left margin, pops each second
  if (t >= 0 && t < 1) {
    const sIdx = Math.floor(t * 3), n = 3 - sIdx;
    const p = springU(u, r.u + sIdx * 2.1333, SPRING.bouncy);
    ctx.save(); ctx.translate(170 + dx, 860); ctx.scale(lerp(1.6, 1, clamp(p)), lerp(1.6, 1, clamp(p)));
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = font(170, 700, D); ctx.fillStyle = C.orange;
    ctx.globalAlpha = clamp(p * 2);
    ctx.fillText(String(n), 0, 0);
    ctx.restore();
  }
  // reveal
  const k = springU(u, r.u + 6.4, SPRING.bouncy);
  if (k > 0) {
    const [cx, by, top] = boxOn(ctx, CARD.x + dx, CARD.y, CARD.w, CARD.h, r.box, k);
    const chipY = by + 70 > 1440 ? top - 70 : by + 70;
    ctx.save(); ctx.translate(cx, chipY); ctx.scale(clamp(k), clamp(k));
    ctx.font = font(46, 700, D);
    const label = `Found: ${r.found}`;
    const tw = ctx.measureText(label).width + 70;
    rrect(ctx, -tw / 2, -46, tw, 92, 46); ctx.fillStyle = C.orange; ctx.fill();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = C.cream; ctx.fillText(label, 0, 4);
    ctx.restore();
  }
}

// ---------------------------------------------------------------- lesson (u 20..28)
function lesson(ctx, u, IMG) {
  const leave = E.inBack(prog(u, END_U - 0.5, END_U), 1.2);
  ctx.save(); ctx.translate(0, -leave * (H + 300));
  riseLine(ctx, 'Both pass.', 72, 330, font(84, 700, D), C.cream, LESSON_U - 0.4, u);
  riseLine(ctx, 'The booking button is on', 72, 410, font(50, 600, UI), C.muted, LESSON_U + 0.3, u);
  riseLine(ctx, 'the first screen. Is yours?', 72, 475, font(50, 600, UI), C.orange, LESSON_U + 0.5, u);
  const w = 380, h = w * 2796 / 1290, y = 560;
  ROUNDS.forEach((r, i) => {
    const s = springU(u, LESSON_U - 0.35 + i * 0.25, SPRING.bouncy);
    if (s <= 0) return;
    const x = i ? W - 90 - w : 90;
    const rot = (i ? 0.04 : -0.04) + 0.02 * wobble(u - LESSON_U - 0.6 - i * 0.35, 1.6, 3);
    ctx.save(); ctx.translate(x + w / 2, y + h / 2 + (1 - s) * 400); ctx.rotate(rot); ctx.translate(-(x + w / 2), -(y + h / 2));
    phone(ctx, IMG[r.img], x, y, w, h);
    boxOn(ctx, x, y, w, h, r.box, springU(u, LESSON_U + 1 + i * 0.35, SPRING.bouncy));
    ctx.restore();
  });
  ctx.restore();
}

// ---------------------------------------------------------------- end card (u 28..32)
function sceneEnd(ctx, u) {
  const rise = E.outCubic(prog(u, END_U - 0.5, END_U));
  if (rise <= 0) return;
  ctx.fillStyle = C.cream;
  ctx.fillRect(0, H * (1 - rise), W, H);
  ctx.save(); ctx.translate(0, (1 - rise) * H);
  riseLine(ctx, 'Make your one button obvious.', W / 2, 760, font(58, 700, D), C.navy, END_U - 0.3, u, 'center');
  riseLine(ctx, 'Build your link page free at', W / 2, 850, font(48, 500, UI), '#5B5A72', END_U - 0.1, u, 'center');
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
  text(ctx, 'Pages shown are demo pages for made-up businesses', W / 2, 1110, font(34, 500, UI), '#5B5A72', 'center');
  ctx.restore();
  ctx.restore();
}

M.film({
  fonts: [font(100, 700, D), font(40, 500, UI), font(40, 600, UI)],
  images: { restaurant: 'assets/restaurant-gazette.png', hotel: 'assets/boutique-hotel-atelier.png' },
  hits: HITS,
  draw(ctx, u, t, IMG) {
    fill(ctx, C.navy);
    if (!IMG.restaurant || !IMG.hotel) return;
    if (u < 4) {
      hook(ctx, u, IMG);
      if (u >= 3.6) round(ctx, u, IMG, 0);
    } else if (u < LESSON_U) {
      if (u < ROUNDS[1].u) round(ctx, u, IMG, 0);
      if (u >= ROUNDS[1].u - 0.4) round(ctx, u, IMG, 1);
    } else lesson(ctx, u, IMG);
    if (u >= LESSON_U - 0.4 && u < LESSON_U) lesson(ctx, u, IMG);
    sceneEnd(ctx, u);
  },
});
