// A bakery link page that works like a vending machine. Pure function of time.
// Real assets only: 5 block close-ups and the full page of Morning Fold, a demo page for a made-up bakery.
// The vending machine is a prop drawn in code; every item in it is a real crop.
import * as M from './lib/motion.js';
const { W, H, E, prog, lerp, clamp, springU, SPRING, wobble, font, layout, glyph, text, fill, rrect } = M;

const C = { navy: '#14132B', orange: '#FF6B2C', cream: '#FFF6EE', muted: '#A9A8C0', grey: '#5B5A72', glass: '#231F3F' };
const D = 'Display', UI = 'UI';

const WX = 110, WY = 600, WW = 650, WH = 700;   // machine window
const ITEMS = [
  { code: 'A1', img: 'preorder', name: 'Pre-order button', does: ['Opens the pre-order page', 'in one tap.'], slot: [WX + 20, WY + 20, WW - 40, 120], pageY: 1350, short: 'Pre-order button', sdo: 'One tap to order' },
  { code: 'B1', img: 'product', name: 'Product card', does: ['Photo, name, price and', 'an order button.'], slot: [WX + 20, WY + 160, (WW - 60) / 2, 250], pageY: 1940, short: 'Product cards', sdo: 'Photo, price, order' },
  { code: 'B2', img: 'discount', name: 'Discount code', does: ['A code visitors copy', 'with one tap.'], slot: [WX + 40 + (WW - 60) / 2, WY + 160, (WW - 60) / 2, 250], pageY: 2630, short: 'Discount code', sdo: 'Copied in one tap' },
  { code: 'C1', img: 'hours', name: 'Opening hours', does: ["Shows if you're open", 'right now.'], slot: [WX + 20, WY + 430, (WW - 60) / 2, 250], pageY: 3220, short: 'Opening hours', sdo: 'Open now, at a glance' },
  { code: 'C2', img: 'carousel', name: 'Carousel', does: ['Swipeable photos, each', 'with its own link.'], slot: [WX + 40 + (WW - 60) / 2, WY + 430, (WW - 60) / 2, 250], pageY: 4120, short: 'Carousel', sdo: 'Swipe, then tap' },
];
const S = (i) => 4 + i * 4;   // selection i starts at beat S(i)
const PAGE = 24, PULL = 28, END = 32;
const HITS = [[0, 'hook', 'impact'], [2, 'coin', 'coins']];
ITEMS.forEach((it, i) => {
  HITS.push([S(i), `type ${it.code}a`, 'tick'], [S(i) + 0.25, `type ${it.code}b`, 'tick']);
  HITS.push([S(i) + 0.9, `drop ${it.code}`, 'thud'], [S(i) + 1.2, `rise ${it.code}`, 'whoosh', { len: 0.35 }]);
});
HITS.push([PAGE, 'page', 'whoosh', { len: 0.4 }]);
[0, 1, 2, 3, 4].forEach((i) => HITS.push([PAGE + 0.5 + i * 0.7, `badge ${i + 1}`, 'pop', { pitch: ['C5', 'D5', 'E5', 'G5', 'A5'][i] }]));
HITS.push([PULL, 'pull back', 'whoosh', { len: 0.4 }]);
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
const fitIn = (img, w, h) => { const s = Math.min(w / img.width, h / img.height); return [img.width * s, img.height * s]; };

// ------------------------------------------------------------ the machine
function machine(ctx, u, IMG) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 60; ctx.shadowOffsetY = 24;
  rrect(ctx, 80, 560, 920, 940, 48); ctx.fillStyle = C.cream; ctx.fill();
  ctx.restore();
  rrect(ctx, 80, 560, 920, 940, 48); ctx.lineWidth = 8; ctx.strokeStyle = C.orange; ctx.stroke();
  rrect(ctx, WX, WY, WW, WH, 26); ctx.fillStyle = C.glass; ctx.fill();
  ctx.fillStyle = '#3A3560';
  [WY + 148, WY + 418, WY + 688].forEach((y) => ctx.fillRect(WX + 10, y, WW - 20, 6));
  ITEMS.forEach((it, i) => {
    const [x, y, w, h] = it.slot;
    const out = u > S(i) + 0.55 && u < S(i) + 3.6;        // dispensed, not yet restocked
    const img = IMG[it.img];
    const [iw, ih] = fitIn(img, w - 8, h - 40);
    const push = u < S(i) + 0.55 ? E.outCubic(prog(u, S(i) + 0.3, S(i) + 0.55)) : 0;
    const rk = u > S(i) + 3.6 && u < PAGE ? clamp(springU(u, S(i) + 3.6, SPRING.bouncy)) : 1;
    if (!out) {
      const sc = (1 + 0.12 * push) * lerp(0.6, 1, rk);
      ctx.save(); ctx.globalAlpha = rk;
      ctx.translate(x + w / 2, y + (h - 44) / 2 + 6); ctx.scale(sc, sc);
      rrect(ctx, -iw / 2, -ih / 2, iw, ih, 10); ctx.clip(); ctx.drawImage(img, -iw / 2, -ih / 2, iw, ih);
      ctx.restore();
    }
    const active = u > S(i) - 0.1 && u < S(i) + 1;
    rrect(ctx, x + w / 2 - 44, y + h - 36, 88, 34, 10); ctx.fillStyle = active ? C.orange : '#F2E6DA'; ctx.fill();
    text(ctx, it.code, x + w / 2, y + h - 11, font(26, 700, UI), active ? '#fff' : C.navy, 'center', 2);
  });
  const g = ctx.createLinearGradient(WX, WY, WX + WW, WY + WH);
  g.addColorStop(0, 'rgba(255,255,255,0.10)'); g.addColorStop(0.45, 'rgba(255,255,255,0.0)'); g.addColorStop(1, 'rgba(255,255,255,0.05)');
  rrect(ctx, WX, WY, WW, WH, 26); ctx.fillStyle = g; ctx.fill();
  // keypad panel
  const PX = 790, PY = 600;
  rrect(ctx, PX, PY, 180, 110, 16); ctx.fillStyle = C.navy; ctx.fill();
  let disp = 'PICK', disp2 = 'A BLOCK';
  ITEMS.forEach((it, i) => {
    if (u >= S(i) && u < S(i) + 3.6) { disp = u < S(i) + 0.25 ? it.code[0] : it.code; disp2 = u < S(i) + 0.9 ? '...' : 'ENJOY'; }
  });
  text(ctx, disp, PX + 90, PY + 52, font(40, 700, UI), C.orange, 'center', 3);
  text(ctx, disp2, PX + 90, PY + 90, font(24, 700, UI), '#FFB48F', 'center', 2);
  ['A', 'B', 'C', '1', '2', '3'].forEach((k, j) => {
    const kx = PX + 12 + (j % 3) * 56, ky = PY + 140 + Math.floor(j / 3) * 66;
    let press = 0;
    ITEMS.forEach((it, i) => {
      if (k === it.code[0] && u >= S(i) && u < S(i) + 0.22) press = 1;
      if (k === it.code[1] && u >= S(i) + 0.25 && u < S(i) + 0.47) press = 1;
    });
    rrect(ctx, kx, ky + press * 4, 46, 52, 10); ctx.fillStyle = press ? C.orange : '#EBDDD0'; ctx.fill();
    text(ctx, k, kx + 23, ky + 36 + press * 4, font(28, 700, UI), press ? '#fff' : C.navy, 'center');
  });
  rrect(ctx, PX + 60, PY + 300, 60, 90, 12); ctx.fillStyle = '#EBDDD0'; ctx.fill();
  ctx.fillStyle = C.navy; ctx.fillRect(PX + 86, PY + 316, 8, 58);
  const ck = prog(u, 1.3, 2.0);
  if (ck > 0 && ck < 1) {
    const cy = lerp(PY + 190, PY + 345, E.inCubic(ck));
    ctx.save(); ctx.beginPath(); ctx.rect(PX, PY + 150, 180, 195); ctx.clip();
    ctx.beginPath(); ctx.ellipse(PX + 90, cy, 6 + 20 * (1 - ck), 28, 0, 0, Math.PI * 2); ctx.fillStyle = C.orange; ctx.fill();
    ctx.restore();
  }
  text(ctx, 'INSERT', PX + 90, PY + 430, font(22, 700, UI), C.grey, 'center', 2);
  text(ctx, 'A TAP', PX + 90, PY + 458, font(22, 700, UI), C.grey, 'center', 2);
  rrect(ctx, WX, 1340, WW, 120, 20); ctx.fillStyle = C.navy; ctx.fill();
  text(ctx, 'PUSH', WX + WW / 2, 1416, font(30, 700, UI), '#3A3560', 'center', 6);
  // dropping item
  ITEMS.forEach((it, i) => {
    const a = S(i) + 0.55, b = S(i) + 0.9;
    if (u < a || u > S(i) + 1.3) return;
    const [x, y, w, h] = it.slot;
    const img = IMG[it.img];
    const [iw, ih] = fitIn(img, w - 8, h - 40);
    const f = E.inCubic(prog(u, a, b));
    const yy = lerp(y + (h - 44) / 2 + 6, 1400, f);
    const sq = u > b ? 1 - 0.15 * Math.abs(wobble((u - b) * 0.5, 4, 8)) : 1;
    ctx.save(); ctx.beginPath(); ctx.rect(WX, WY, WW, 860); ctx.clip();
    ctx.translate(x + w / 2, yy); ctx.rotate(0.15 * f * (i % 2 ? -1 : 1)); ctx.scale(1.12, 1.12 * sq);
    ctx.drawImage(img, -iw / 2, -ih / 2, iw, ih);
    ctx.restore();
  });
}

function bigCard(ctx, u, i, IMG) {
  const it = ITEMS[i], a = S(i) + 1.2;
  const k = springU(u, a, SPRING.gentle);
  const out = E.inCubic(prog(u, S(i) + 3.55, S(i) + 4.0));
  if (u < a || out >= 1) return;
  const img = IMG[it.img];
  const [iw, ih] = fitIn(img, 780, 520);
  const cw = 880, chh = ih + 320;
  const cy = lerp(1540, 1080 - chh / 2, clamp(k)) + out * 1300;
  const sc = lerp(0.4, 1, clamp(k));
  ctx.save();
  ctx.translate(W / 2, cy); ctx.scale(sc, sc); ctx.rotate(((1 - clamp(k)) * 0.08 + out * 0.1) * (i % 2 ? -1 : 1));
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 60; ctx.shadowOffsetY = 20;
  rrect(ctx, -cw / 2, 0, cw, chh, 40); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.shadowColor = 'transparent';
  rrect(ctx, -iw / 2, 50, iw, ih, 18); ctx.save(); ctx.clip(); ctx.drawImage(img, -iw / 2, 50, iw, ih); ctx.restore();
  rrect(ctx, -cw / 2 + 50, ih + 88, 92, 44, 12); ctx.fillStyle = C.orange; ctx.fill();
  text(ctx, it.code, -cw / 2 + 96, ih + 120, font(28, 700, UI), '#fff', 'center', 2);
  text(ctx, it.name, -cw / 2 + 166, ih + 126, font(54, 700, D), C.navy);
  text(ctx, it.does[0], -cw / 2 + 50, ih + 206, font(48, 600, UI), '#3D3C55');
  text(ctx, it.does[1], -cw / 2 + 50, ih + 268, font(48, 600, UI), '#3D3C55');
  ctx.restore();
}

function head(ctx, u) {
  const out = E.inBack(prog(u, PAGE - 0.6, PAGE - 0.2), 1.4);
  if (out >= 1) return;
  riseLine(ctx, 'SMALL BUSINESS: DEMO BAKERY', 80, 300, font(32, 700, UI), C.orange, -1.2, u, out);
  riseLine(ctx, 'A link page that works', 80, 392, font(70, 700, D), C.cream, -1.5, u, out);
  riseLine(ctx, 'like a vending machine.', 80, 474, font(70, 700, D), C.orange, -1.4, u, out);
}

// ------------------------------------------------------------ the real page
const PGW = 1290;
function scenePage(ctx, u, IMG) {
  if (u < PAGE - 0.6 || u > END + 0.2) return;
  const page = IMG.page;
  const inK = springU(u, PAGE - 0.5, SPRING.gentle);
  const pull = E.inOutCubic(prog(u, PULL, PULL + 1.6));
  const bigW = 660, bigX = (W - bigW) / 2, bigY = 540, bigH = 940;
  const s1 = bigW / PGW;
  const smH = 1180, s2 = smH / page.height, smW = PGW * s2, smX = 90, smY = 440;
  const scroll = E.inOutCubic(prog(u, PAGE + 0.2, PULL)) * 2750;
  const fx = lerp(bigX, smX, pull), fy = lerp(bigY, smY, pull) + (1 - clamp(inK)) * 1400;
  const fw = lerp(bigW, smW, pull), fh = lerp(bigH, smH, pull);
  const sc = lerp(s1, s2, pull), top = lerp(scroll, 0, pull);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 20;
  rrect(ctx, fx - 10, fy - 10, fw + 20, fh + 20, lerp(50, 24, pull)); ctx.fillStyle = '#0B0A1C'; ctx.fill();
  ctx.restore();
  ctx.save(); rrect(ctx, fx, fy, fw, fh, lerp(42, 16, pull)); ctx.clip();
  ctx.drawImage(page, fx, fy - top * sc, PGW * sc, page.height * sc);
  ctx.restore();
  ITEMS.forEach((it, i) => {
    const by = fy + (it.pageY - top) * sc;
    const bx = fx + fw - lerp(70, 18, pull);
    const bk = springU(u, PAGE + 0.5 + i * 0.7, SPRING.bouncy);
    if (bk <= 0) return;
    if (by < fy + 20 || by > fy + fh - 20) return;
    const r = lerp(34, 24, pull) * clamp(bk);
    ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.fillStyle = C.orange; ctx.fill();
    text(ctx, String(i + 1), bx, by + r * 0.38, font(r * 1.1, 700, D), '#fff', 'center');
    if (pull > 0) {
      const lx = smX + smW + 70, ly = 560 + i * 220;
      const lk = E.outCubic(prog(u, PULL + 1.1 + i * 0.18, PULL + 1.7 + i * 0.18));
      ctx.save(); ctx.globalAlpha = lk;
      ctx.strokeStyle = C.orange; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(bx + r, by); ctx.lineTo(lerp(bx + r, lx - 20, lk), lerp(by, ly - 14, lk)); ctx.stroke();
      text(ctx, it.short, lx, ly, font(50, 700, D), C.cream);
      text(ctx, it.sdo, lx, ly + 54, font(38, 600, UI), C.muted);
      ctx.restore();
    }
  });
  const fade = 1 - prog(u, PULL, PULL + 0.35);
  ctx.save(); ctx.globalAlpha = fade;
  riseLine(ctx, 'All 5, on one real page.', 80, 370, font(66, 700, D), C.cream, PAGE - 0.2, u);
  const ck = E.outCubic(prog(u, PAGE + 0.3, PAGE + 1.0));
  ctx.globalAlpha = ck * fade;
  text(ctx, 'Morning Fold: a demo page for a made-up bakery.', 80, 440, font(32, 600, UI), C.muted);
  ctx.restore();
  if (pull > 0) {
    riseLine(ctx, '5 blocks.', 80, 340, font(76, 700, D), C.cream, PULL + 0.6, u);
    riseLine(ctx, 'One link page.', 440, 340, font(76, 700, D), C.orange, PULL + 0.75, u);
    const ak = E.outCubic(prog(u, PULL + 2.2, PULL + 2.8));
    ctx.save(); ctx.globalAlpha = ak;
    text(ctx, 'Demo page for a made-up bakery,', smX + smW + 70, 1640, font(28, 600, UI), C.muted);
    text(ctx, 'built with ContentLinks.', smX + smW + 70, 1680, font(28, 600, UI), C.muted);
    ctx.restore();
  }
}

function sceneEnd(ctx, u) {
  const rise = E.outCubic(prog(u, END - 0.5, END));
  if (rise <= 0) return;
  ctx.fillStyle = C.cream; ctx.fillRect(0, H * (1 - rise), W, H);
  ctx.save(); ctx.translate(0, (1 - rise) * H);
  riseLine(ctx, 'Stock your link page', W / 2, 700, font(80, 700, D), C.navy, END - 0.3, u, 0, 'center');
  riseLine(ctx, 'free at', W / 2, 840, font(50, 500, UI), C.grey, END - 0.1, u, 0, 'center');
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
  images: { preorder: 'assets/preorder-button.png', product: 'assets/product.png', discount: 'assets/discount.png', hours: 'assets/hours.png', carousel: 'assets/carousel.png', page: 'assets/page.png' },
  hits: HITS,
  draw(ctx, u, t, IMG) {
    fill(ctx, C.navy);
    if (u < END + 0.2) {
      ctx.save();
      ctx.translate(0, -E.inBack(prog(u, END - 0.5, END), 1.2) * (H + 300));
      head(ctx, u);
      if (u < PAGE + 0.3) {
        const mo = E.inBack(prog(u, PAGE - 0.6, PAGE + 0.2), 1.3);
        ctx.save(); ctx.translate(0, 40 + mo * 1500);
        machine(ctx, u, IMG);
        ITEMS.forEach((it, i) => {
          const d = clamp(prog(u, S(i) + 1.2, S(i) + 1.6)) * (1 - prog(u, S(i) + 3.5, S(i) + 3.9));
          if (d > 0) { ctx.fillStyle = `rgba(20,19,43,${0.6 * d})`; ctx.fillRect(0, 540, W, 1000); }
        });
        ctx.restore();
        for (let i = 0; i < 5; i++) bigCard(ctx, u, i, IMG);
      }
      scenePage(ctx, u, IMG);
      ctx.restore();
    }
    sceneEnd(ctx, u);
  },
});
