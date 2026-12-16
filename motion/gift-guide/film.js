// Turn your link page into a holiday gift guide. Pure function of time: window.seek(t) paints frame t.
// Plan: docs/shotlist.md. Real assets only: block close-ups and the full page of the Morning Fold
// demo page (a made-up bakery), Shop Pro template, Linen theme.
import * as M from './lib/motion.js';

const { W, H, E, prog, lerp, clamp, springU, SPRING, font, layout, glyph, text, fill, rrect } = M;

const C = { navy: '#14132B', orange: '#FF6B2C', cream: '#FFF6EE', muted: '#A9A8C0', grey: '#5B5A72' };
const D = 'Display', UI = 'UI';

// blocks: image, source size, focus window, label, grid slot [x, y, w, h]
const B = [
  { img: 'product', sw: 616, sh: 1020, a: -2, b: 7, title: 'Gift picks with prices', sub: 'Photo, name, price, order button.', slot: [90, 641, 470, 778] },
  { img: 'preorder', sw: 1202, sh: 228, a: 7, b: 10, tap: [0.62, 0.5], title: 'One pre-order button', sub: 'At the top, in plain words.', slot: [90, 450, 900, 171] },
  { img: 'discount', sw: 1202, sh: 426, a: 10, b: 13, tap: [0.57, 0.58], title: 'A code they copy in one tap', sub: 'A reason to order this week.', slot: [580, 641, 410, 145] },
  { img: 'hours', sw: 1202, sh: 822, a: 13, b: 16, title: 'Holiday hours, with open now', sub: 'Shows if you are open right now.', slot: [580, 802, 410, 280] },
  { img: 'carousel', sw: 1202, sh: 1020, a: 16, b: 19, title: 'Swipeable gift photos', sub: 'Each photo can link somewhere.', slot: [580, 1098, 410, 348] },
];
const GRID_U = 19, PAGE_U = 23, END_U = 27;
const FW = 5574, PGW = 1290;

const HITS = [[0, 'hook', 'impact'], [4.2, 'label 1', 'pop', { pitch: 'F5' }]];
B.slice(1).forEach((b, i) => {
  HITS.push([b.a - 0.1, `whip ${i + 2}`, 'whoosh', { len: 0.35, from: 800, to: 2600 }]);
  HITS.push([b.a + 0.3, `label ${i + 2}`, 'pop', { pitch: ['G5', 'A5', 'C6', 'D6'][i] }]);
});
HITS.push([8.2, 'tap button', 'blip', { pitch: 'C6' }], [11.2, 'tap code', 'blip', { pitch: 'E6' }]);
B.forEach((_, i) => HITS.push([GRID_U + 0.4 + i * 0.35, `grid ${i + 1}`, 'tick']));
HITS.push([GRID_U + 2.2, 'grid done', 'thud']);
HITS.push([PAGE_U, 'real page', 'whoosh', { len: 0.5, from: 400, to: 2200 }]);
HITS.push([END_U, 'end card', 'impact'], [END_U + 0.5, 'url', 'bell', { pitch: 'F5' }]);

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

function blockImg(ctx, img, x, y, w, h, rot = 0) {
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2); ctx.rotate(rot); ctx.translate(-w / 2, -h / 2);
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
  rrect(ctx, 0, 0, w, h, 24); ctx.fillStyle = '#F3ECE2'; ctx.fill();
  ctx.shadowColor = 'transparent';
  rrect(ctx, 0, 0, w, h, 24); ctx.clip();
  ctx.drawImage(img, 0, 0, w, h);
  ctx.restore();
}

function focusRect(b) {
  let w = 1000, h = w * b.sh / b.sw;
  if (h > 1000) { h = 1000; w = h * b.sw / b.sh; }
  return [(W - w) / 2, 1010 - h / 2, w, h];
}

// ---------------------------------------------------------------- focus phases (u 0..19)
function focus(ctx, u, IMG) {
  B.forEach((b, i) => {
    if (u < b.a - 0.6 || u > b.b + 0.6) return;
    const [fx, fy, fw, fh] = focusRect(b);
    const kin = i === 0 ? 1 : springU(u, b.a - 0.35, SPRING.snappy);
    const kout = i === B.length - 1 ? 0 : E.inCubic(prog(u, b.b - 0.35, b.b + 0.05));
    let x = fx + (1 - kin) * (W + 80) - kout * (W + 80);
    if (i === B.length - 1) {
      // the last one stays for the grid
      if (u > GRID_U) return;
    }
    let s = 1, rot = 0;
    if (i === 0) {   // hook: big, tilted, slow push, settles
      s = 1.06 + 0.06 * E.inOutSine(prog(u, -2, 4)) - 0.06 * E.outCubic(prog(u, 3.6, 4.4));
      rot = -0.06 * (1 - E.outCubic(prog(u, 3.4, 4.4)));
    }
    const w = fw * s, h = fh * s;
    blockImg(ctx, IMG[b.img], x - (w - fw) / 2, fy - (h - fh) / 2 + 40, w, h, rot);
    if (b.tap) {   // a tap ring on the thing people press
      const tu = b.a + 1.2, p = prog(u, tu, tu + 1.1);
      if (p > 0 && p < 1) {
        const cx = x + b.tap[0] * fw, cy = fy + 40 + b.tap[1] * fh;
        ctx.save(); ctx.globalAlpha = 1 - p; ctx.strokeStyle = C.orange; ctx.lineWidth = 10;
        ctx.beginPath(); ctx.arc(cx, cy, 30 + 120 * E.outCubic(p), 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(cx, cy, 26 * (1 - p), 0, Math.PI * 2); ctx.fillStyle = C.orange; ctx.fill();
        ctx.restore();
      }
    }
  });
}

function labels(ctx, u) {
  // hook
  const hout = E.inBack(prog(u, 3.4, 4.0), 1.4);
  if (hout < 1) {
    riseLine(ctx, 'Turn your link page into a', 72, 300, font(58, 700, D), C.cream, -1.6, u, hout);
    riseLine(ctx, 'holiday gift guide', 72, 395, font(84, 700, D), C.orange, -1.4, u, hout);
  }
  B.forEach((b, i) => {
    const u0 = i === 0 ? 4.1 : b.a;
    const out = E.inBack(prog(u, b.b - 0.4, b.b), 1.4);
    if (u < u0 - 0.3 || out >= 1) return;
    const nk = springU(u, u0 - 0.2, SPRING.bouncy);
    ctx.save(); ctx.translate(112, 302 - out * 220); ctx.scale(nk, nk);
    ctx.beginPath(); ctx.arc(0, 0, 40, 0, Math.PI * 2); ctx.fillStyle = C.orange; ctx.fill();
    text(ctx, String(i + 1), 0, 16, font(46, 700, D), '#fff', 'center');
    ctx.restore();
    riseLine(ctx, b.title, 180, 322, font(60, 700, D), C.cream, u0 - 0.1, u, out);
    riseLine(ctx, b.sub, 180, 394, font(42, 500, UI), C.muted, u0 + 0.2, u, out);
  });
}

// ---------------------------------------------------------------- grid (u 19..23)
function grid(ctx, u, IMG) {
  const lift = E.inBack(prog(u, PAGE_U - 0.3, PAGE_U + 0.5), 1.1) * (H + 200);
  if (lift > H + 100) return;
  ctx.save(); ctx.translate(0, -lift);
  B.forEach((b, i) => {
    const k = springU(u, GRID_U + 0.1 + i * 0.35, SPRING.gentle);
    const [sx, sy, sw, sh] = b.slot;
    let from;
    if (i === B.length - 1) from = focusRect(b).map((v, j) => (j === 1 ? v + 40 : v));
    else from = [sx + (i % 2 ? W : -W), sy, sw, sh];
    const kk = clamp(k, 0, 1.08);
    if (k <= 0 && i !== B.length - 1) return;
    const x = lerp(from[0], sx, kk), y = lerp(from[1], sy, kk);
    const w = from[2] * (sw / from[2]) ** Math.min(1, kk), h = from[3] * (sh / from[3]) ** Math.min(1, kk);
    blockImg(ctx, IMG[b.img], x, y, w, h);
  });
  riseLine(ctx, '5 blocks.', 72, 300, font(80, 700, D), C.cream, GRID_U + 0.2, u, 0);
  riseLine(ctx, 'One gift guide.', 72, 395, font(80, 700, D), C.orange, GRID_U + 0.5, u, 0);
  ctx.restore();
}

// ---------------------------------------------------------------- the real page (u 23..27)
function realPage(ctx, u, IMG) {
  const k = springU(u, PAGE_U - 0.1, SPRING.gentle);
  if (k <= 0) return;
  const cw = 560, ch = cw * 2796 / 1290;
  const x = (W - cw) / 2, y = lerp(H + 100, 470, clamp(k, 0, 1.05));
  const scroll = E.inOutCubic(prog(u, PAGE_U + 1.2, END_U - 0.6)) * (FW - 2796);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 60; ctx.shadowOffsetY = 24;
  rrect(ctx, x - 12, y - 12, cw + 24, ch + 24, 52); ctx.fillStyle = '#0B0A18'; ctx.fill();
  ctx.shadowColor = 'transparent';
  rrect(ctx, x, y, cw, ch, 42); ctx.clip();
  const s = cw / PGW;
  ctx.drawImage(IMG.full, 0, scroll, PGW, 2796, x, y, cw, ch);
  ctx.restore();
  riseLine(ctx, 'All 5 on one real page', 72, 322, font(64, 700, D), C.cream, PAGE_U + 0.4, u, 0);
  const dp = E.outQuint(prog(u, PAGE_U + 0.9, PAGE_U + 1.4));
  if (dp > 0) {
    ctx.save(); ctx.globalAlpha = dp;
    text(ctx, 'Demo page for a made-up bakery, built with ContentLinks', 72, 395, font(32, 500, UI), C.muted);
    ctx.restore();
  }
}

// ---------------------------------------------------------------- end card (u 27..)
function sceneEnd(ctx, u) {
  const rise = E.outCubic(prog(u, END_U - 0.5, END_U));
  if (rise <= 0) return;
  ctx.fillStyle = C.cream;
  ctx.fillRect(0, H * (1 - rise), W, H);
  ctx.save(); ctx.translate(0, (1 - rise) * H);
  riseLine(ctx, 'Make your gift guide page', W / 2, 760, font(66, 700, D), C.navy, END_U - 0.3, u, 0, 'center');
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
  fonts: [font(100, 700, D), font(40, 500, UI)],
  images: { product: 'assets/product.png', preorder: 'assets/preorder-button.png', discount: 'assets/discount.png', hours: 'assets/hours.png', carousel: 'assets/carousel.png', full: 'assets/full.png' },
  hits: HITS,
  draw(ctx, u, t, IMG) {
    fill(ctx, C.navy);
    if (u < END_U + 0.2) {
      ctx.save();
      ctx.translate(0, -E.inBack(prog(u, END_U - 0.5, END_U), 1.2) * (H + 300));
      if (u < GRID_U + 0.2) { focus(ctx, u, IMG); labels(ctx, u); }
      if (u >= GRID_U) grid(ctx, u, IMG);
      if (u >= PAGE_U - 0.2) realPage(ctx, u, IMG);
      ctx.restore();
    }
    sceneEnd(ctx, u);
  },
});
