// 5 link pages, 1 idea to steal from each: an endless zoom. Pure function of time.
// Real assets only: full.png of 5 demo pages for made-up businesses. The next page appears inside a
// 9:16 "portal" on the current page; when the portal fills the screen the next page is exactly full screen.
import * as M from './lib/motion.js';
const { W, H, E, prog, lerp, clamp, springU, SPRING, font, layout, glyph, text, fill, rrect } = M;

const C = { navy: '#14132B', orange: '#FF6B2C', cream: '#FFF6EE', muted: '#A9A8C0', grey: '#5B5A72' };
const D = 'Display', UI = 'UI';
const PGW = 1290, S0 = W / PGW;               // cover scale: page width = frame width
const PAGES = [
  { img: 'salon', who: 'a made-up nail salon', idea: ['Put prices', 'on the photos.'], short: 'Prices on the photos', thumb: [70, 1340, 1150, 520], box: [70, 1590, 1150, 250], portal: [500, 984, 300, 533] },
  { img: 'neon', who: 'a made-up musician', idea: ['Dates people', 'can act on.'], short: 'Dates with a tickets button', thumb: [70, 4040, 1150, 780], box: [70, 4040, 1150, 780], portal: [515, 4189, 260, 462] },
  { img: 'florist', who: 'a made-up florist', idea: ['A first-order', 'code up top.'], short: 'A first-order code up top', thumb: [120, 1260, 1050, 380], box: [300, 1300, 690, 300], portal: [525, 1237, 240, 427] },
  { img: 'poster', who: 'a made-up photographer', idea: ['Mix big and', 'small tiles.'], short: 'Big and small tiles', thumb: [70, 670, 1150, 1170], box: [70, 670, 1150, 1170], portal: [495, 1481, 190, 338] },
  { img: 'resto', who: 'a made-up trattoria', idea: ['One clear button', 'under the photo.'], short: 'One button under the photo', thumb: [70, 1330, 1150, 540], box: [70, 1380, 1150, 480], portal: null },
];
const T = (i) => i * 5;
const LIST = 25, END = 32;
const HITS = [[0, 'hook', 'impact']];
PAGES.forEach((p, i) => {
  HITS.push([T(i) + 1, `scroll ${i + 1}`, 'whoosh', { len: 0.35 }]);
  HITS.push([T(i) + 1.6, `box ${i + 1}`, 'tick']);
  if (p.portal) HITS.push([T(i) + 5, `dive ${i + 1}`, 'riser', { len: 1.0 }], [T(i) + 5, `land ${i + 1}`, 'sub', { len: 0.4 }]);
});
HITS.push([LIST, 'list', 'whoosh', { len: 0.4 }]);
[0, 1, 2, 3, 4].forEach((i) => HITS.push([LIST + 0.6 + i * 0.3, `row ${i + 1}`, 'pop', { pitch: ['D5', 'E5', 'F5', 'A5', 'D6'][i] }]));
HITS.push([END, 'end card', 'impact'], [END + 0.6, 'url', 'bell', { pitch: 'D6' }]);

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

// camera for page i at beat u: returns { s, cx, cy } (page coords of the screen centre)
const VIEW_Y = 1150;   // screen y where the idea box centre sits (below the caption card)
function cam(i, u) {
  const p = PAGES[i], a = T(i);
  const c0 = { s: S0, cx: PGW / 2, cy: (H / 2) / S0 };                       // top of page, full width
  const [bx, by, bw, bh] = p.box;
  const c1 = { s: S0, cx: PGW / 2, cy: Math.max(c0.cy, by + bh / 2 - (VIEW_Y - H / 2) / S0) };
  const k = E.inOutCubic(prog(u, a + 0.9, a + 1.7));
  let c = { s: S0, cx: c0.cx, cy: lerp(c0.cy, c1.cy, k) };
  if (p.portal && u > a + 3) {
    const [px, py, pw, ph] = p.portal;
    const s2 = W / pw, z = E.inCubic(prog(u, a + 3, a + 5));
    const s = S0 * (s2 / S0) ** z;
    const w = (1 / S0 - 1 / s) / (1 / S0 - 1 / s2);
    c = { s, cx: lerp(c.cx, px + pw / 2, w), cy: lerp(c.cy, py + ph / 2, w) };
  }
  return c;
}
function drawPage(ctx, img, c) {
  ctx.save();
  ctx.translate(W / 2, H / 2); ctx.scale(c.s, c.s); ctx.translate(-c.cx, -c.cy);
  ctx.drawImage(img, 0, 0);
  return () => ctx.restore();
}
function scenePages(ctx, u, IMG) {
  const i = Math.min(4, Math.max(0, Math.floor(u / 5)));
  if (u > LIST + 1) return;
  const p = PAGES[i], a = T(i), c = cam(i, u);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const done = drawPage(ctx, IMG[p.img], c);
  // idea box (page coords)
  const bk = E.inOutCubic(prog(u, a + 1.6, a + 2.3)) * (1 - prog(u, a + 3.2, a + 3.6));
  if (bk > 0) {
    const [bx, by, bw, bh] = p.box;
    ctx.save(); ctx.setLineDash([2 * (bw + bh) * bk, 4 * (bw + bh)]);
    ctx.strokeStyle = C.orange; ctx.lineWidth = 10 / c.s; rrect(ctx, bx, by, bw, bh, 30); ctx.stroke(); ctx.restore();
  }
  // portal with the next page inside
  if (p.portal && u > a + 3.2) {
    const [px, py, pw, ph] = p.portal;
    const al = E.inOutCubic(prog(u, a + 3.4, a + 4.5));
    ctx.save(); ctx.globalAlpha = al;
    rrect(ctx, px, py, pw, ph, lerp(18, 0, prog(u, a + 4.3, a + 5))); ctx.clip();
    ctx.drawImage(IMG[PAGES[i + 1].img], px, py, pw, IMG[PAGES[i + 1].img].height * pw / PGW);
    ctx.restore();
    const ring = (1 - prog(u, a + 4.2, a + 4.8)) * clamp(prog(u, a + 3.2, a + 3.5));
    if (ring > 0) { ctx.save(); ctx.globalAlpha = ring; ctx.strokeStyle = C.orange; ctx.lineWidth = 6 / c.s; rrect(ctx, px, py, pw, ph, 18); ctx.stroke(); ctx.restore(); }
  }
  done();
  // list slides the last page away
  // demo label pill
  const lk = E.outCubic(prog(u, a + 1.2, a + 1.7)) * (1 - prog(u, a + 3.0, a + 3.3));
  if (lk > 0) {
    ctx.save(); ctx.globalAlpha = lk;
    const s = `Demo page for ${p.who}`, f = font(30, 600, UI);
    ctx.font = f; const w = ctx.measureText(s).width + 48;
    rrect(ctx, 72, 1420, w, 60, 30); ctx.fillStyle = 'rgba(20,19,43,0.88)'; ctx.fill();
    text(ctx, s, 96, 1461, f, C.cream);
    ctx.restore();
  }
}

function card(ctx, u) {
  // hook card 0..1.1, then idea cards
  let showK = 0, lines = null, kick = '', u0 = 0;
  if (u < 1.1) { showK = 1; }
  PAGES.forEach((p, i) => { if (u >= T(i) + 1.0 && u < T(i) + 3.2 + (p.portal ? 0 : 1.8)) { lines = p.idea; kick = `IDEA ${i + 1}/5`; u0 = T(i) + 1.0; } });
  const y = 250, h = 250;
  if (u < 1.1) {
    const out = prog(u, 0.85, 1.05);
    ctx.save(); ctx.globalAlpha = 1 - out;
    rrect(ctx, 56, y, 968, h + 70, 34); ctx.fillStyle = 'rgba(20,19,43,1)'; ctx.fill();
    text(ctx, '5 link pages.', 96, y + 92, font(70, 700, D), C.cream);
    text(ctx, '1 idea to steal from each.', 96, y + 178, font(58, 700, D), C.orange);
    text(ctx, 'Keep watching.', 96, y + 262, font(38, 600, UI), C.muted);
    ctx.restore();
    return;
  }
  if (!lines) return;
  const i = PAGES.findIndex((p) => p.idea === lines);
  const outK = E.inCubic(prog(u, T(i) + (PAGES[i].portal ? 2.9 : 4.6), T(i) + (PAGES[i].portal ? 3.2 : 5.0)));
  const inK = springU(u, u0 - 0.1, SPRING.snappy);
  ctx.save(); ctx.translate(0, (1 - clamp(inK)) * -40 - outK * 60); ctx.globalAlpha = clamp(inK * 2) * (1 - outK);
  rrect(ctx, 56, y, 968, h, 34); ctx.fillStyle = 'rgba(20,19,43,1)'; ctx.fill();
  text(ctx, kick, 96, y + 62, font(32, 700, UI), C.orange, 'left', 3);
  riseLine(ctx, lines[0], 96, y + 140, font(64, 700, D), C.cream, u0, u);
  riseLine(ctx, lines[1], 96, y + 214, font(64, 700, D), C.orange, u0 + 0.1, u);
  ctx.restore();
}

// ------------------------------------------------------------ list (u 25..32)
function sceneList(ctx, u, IMG) {
  if (u < LIST - 0.4) return;
  const k = E.inOutCubic(prog(u, LIST - 0.4, LIST + 0.4));
  ctx.save(); ctx.translate((1 - k) * W, 0);
  fill(ctx, C.navy);
  riseLine(ctx, '5 ideas to steal.', 72, 360, font(80, 700, D), C.cream, LIST, u);
  const rowH = 214, y0 = 430, tw = 400, th = 190;
  PAGES.forEach((p, i) => {
    const rk = springU(u, LIST + 0.5 + i * 0.3, SPRING.gentle);
    if (rk <= 0) return;
    const y = y0 + i * rowH, x = 72 + (1 - clamp(rk)) * 600;
    const [bx, by, bw, bh] = p.thumb;
    const img = IMG[p.img];
    // crop centred on the box, at the thumb's aspect
    let cw = bw, ch = cw * th / tw;
    if (ch < bh * 0.6) { ch = Math.min(bh, img.height - by); cw = ch * tw / th; }
    const cx = Math.max(0, Math.min(PGW - cw, bx + bw / 2 - cw / 2)), cy = Math.max(0, Math.min(img.height - ch, by + bh / 2 - ch / 2));
    ctx.save(); ctx.globalAlpha = clamp(rk);
    ctx.save(); rrect(ctx, x, y, tw, th, 22); ctx.clip(); ctx.drawImage(img, cx, cy, Math.min(cw, PGW), ch, x, y, tw, th); ctx.restore();
    ctx.beginPath(); ctx.arc(x + tw + 52, y + 56, 30, 0, Math.PI * 2); ctx.fillStyle = C.orange; ctx.fill();
    text(ctx, String(i + 1), x + tw + 52, y + 70, font(36, 700, D), '#fff', 'center');
    const words = p.short.split(' ');
    const half = Math.ceil(words.length / 2);
    const l1 = words.slice(0, half).join(' '), l2 = words.slice(half).join(' ');
    const fs = Math.min(M.fitSize(ctx, l1, 700, D, 930 - (x + tw + 100), 46), M.fitSize(ctx, l2, 700, D, 930 - (x + tw + 100), 46));
    text(ctx, l1, x + tw + 100, y + 72, font(fs, 700, D), C.cream);
    text(ctx, l2, x + tw + 100, y + 72 + fs * 1.15, font(fs, 700, D), C.cream);
    ctx.restore();
  });
  const ck = E.outCubic(prog(u, LIST + 2.4, LIST + 3));
  ctx.save(); ctx.globalAlpha = ck;
  text(ctx, 'All demo pages for made-up businesses,', 72, y0 + 5 * rowH + 20, font(28, 600, UI), C.muted);
  text(ctx, 'built with ContentLinks.', 72, y0 + 5 * rowH + 60, font(28, 600, UI), C.muted);
  ctx.restore();
  ctx.restore();
}

function sceneEnd(ctx, u) {
  const rise = E.outCubic(prog(u, END - 0.5, END));
  if (rise <= 0) return;
  ctx.fillStyle = C.cream; ctx.fillRect(0, H * (1 - rise), W, H);
  ctx.save(); ctx.translate(0, (1 - rise) * H);
  riseLine(ctx, 'Steal an idea.', W / 2, 660, font(84, 700, D), C.navy, END - 0.3, u, 0, 'center');
  riseLine(ctx, 'Build yours free at', W / 2, 840, font(50, 500, UI), C.grey, END - 0.1, u, 0, 'center');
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
  images: { salon: 'assets/salon.png', neon: 'assets/neon.png', florist: 'assets/florist.png', poster: 'assets/poster.png', resto: 'assets/resto.png' },
  hits: HITS,
  draw(ctx, u, t, IMG) {
    fill(ctx, C.navy);
    if (u < END + 0.2) {
      ctx.save();
      ctx.translate(0, -E.inBack(prog(u, END - 0.5, END), 1.2) * (H + 300));
      scenePages(ctx, u, IMG);
      if (u < LIST) card(ctx, u);
      sceneList(ctx, u, IMG);
      ctx.restore();
    }
    sceneEnd(ctx, u);
  },
});
