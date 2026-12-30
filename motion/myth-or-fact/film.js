// Link in bio myths: myth or fact? Pure function of time.
// Real assets only: crops of 4 demo pages for made-up businesses (assets/salon|neon|photo|florist.png).
import * as M from './lib/motion.js';
const { W, H, E, prog, lerp, clamp, springU, SPRING, wobble, font, layout, glyph, text, fill, rrect } = M;

const C = { navy: '#14132B', orange: '#FF6B2C', cream: '#FFF6EE', muted: '#A9A8C0', grey: '#5B5A72', ink: '#14132B' };
const D = 'Display', UI = 'UI';
const MYTHS = [
  { claim: ['More links get', 'more clicks.'], fix: ['Lead with one link.', 'This salon puts Book first.'], img: 'salon', who: 'Demo page for a made-up salon', short: 'Lead with one link' },
  { claim: ['Set it up once,', 'then forget it.'], fix: ['Newest thing on top.', 'The new single leads here.'], img: 'neon', who: 'Demo page for a made-up musician', short: 'Newest thing on top' },
  { claim: ['"Click here" is', 'a fine label.'], fix: ["Say what's behind it.", 'Book a shoot. Prints.'], img: 'photo', who: 'Demo page for a made-up photographer', short: 'Say what it opens' },
  { claim: ['Link pages are for', 'big creators.'], fix: ['Small shops use one too.', 'Bouquets, prices, a code.'], img: 'florist', who: 'Demo page for a made-up florist', short: 'Small shops use one' },
];
const A = (i) => i * 5;                 // card i: in at A, stamp at A+2, flip at A+2.6, out at A+5
const RECAP = 20, END = 28;
const HITS = [[0, 'hook', 'impact']];
MYTHS.forEach((m, i) => {
  if (i > 0) HITS.push([A(i), `card ${i + 1} in`, 'whoosh', { len: 0.4 }]);
  HITS.push([A(i) + 1, `timer ${i + 1}`, 'tick'], [A(i) + 1.5, `timer ${i + 1}b`, 'tick']);
  HITS.push([A(i) + 2, `stamp ${i + 1}`, 'thud'], [A(i) + 2.6, `flip ${i + 1}`, 'click']);
});
HITS.push([RECAP, 'recap', 'whoosh', { len: 0.4 }]);
[0, 1, 2, 3].forEach((i) => HITS.push([RECAP + 0.6 + i * 0.3, `recap ${i + 1}`, 'pop', { pitch: ['C5', 'E5', 'G5', 'C6'][i] }]));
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
function stamp(ctx, x, y, s, rot, alpha = 1) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.strokeStyle = C.orange; ctx.lineWidth = 10; rrect(ctx, -170, -70, 340, 140, 22); ctx.stroke();
  text(ctx, 'MYTH', 0, 34, font(96, 700, D), C.orange, 'center', 4);
  ctx.restore();
}

// ------------------------------------------------------------ the card
const CX = 90, CY = 570, CWD = 900, CHT = 880;
function card(ctx, u, i, IMG) {
  const m = MYTHS[i], a = A(i);
  const inK = i === 0 ? 1 : springU(u, a - 0.35, SPRING.gentle);
  const outK = E.inOutCubic(prog(u, a + 4.6, a + 5.25));
  if (outK >= 1 || u < a - 0.5) return;
  const x = CX + (1 - inK) * (W + 100) - outK * (W + 200);
  const rot = (1 - clamp(inK)) * 0.08 - outK * 0.12;
  const flip = E.inOutCubic(prog(u, a + 2.6, a + 3.1));
  const sx = Math.abs(Math.cos(flip * Math.PI));
  const back = flip > 0.5;
  ctx.save();
  ctx.translate(x + CWD / 2, CY + CHT / 2); ctx.rotate(rot); ctx.scale(sx, 1); ctx.translate(-CWD / 2, -CHT / 2);
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 20;
  rrect(ctx, 0, 0, CWD, CHT, 44); ctx.fillStyle = C.cream; ctx.fill(); ctx.shadowColor = 'transparent';
  if (!back) {
    text(ctx, `MYTH OR FACT? ${i + 1}/4`, 70, 110, font(32, 700, UI), C.orange, 'left', 3);
    m.claim.forEach((l, j) => text(ctx, l, 70, 290 + j * 104, font(84, 700, D), C.ink));
    // buttons
    const pick = E.outCubic(prog(u, a + 1.85, a + 2.0));
    [['MYTH', 70], ['FACT', 470]].forEach(([s, bx], j) => {
      const on = j === 0 && pick > 0;
      rrect(ctx, bx, 640, 360, 130, 65);
      if (on) { ctx.fillStyle = C.orange; ctx.fill(); } else { ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); }
      text(ctx, s, bx + 180, 726, font(54, 700, D), on ? '#fff' : C.ink, 'center', 3);
    });
    // ring timer (2 beats)
    const tk = clamp(prog(u, a, a + 2));
    if (u < a + 2.1) {
      ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(20,19,43,0.12)';
      ctx.beginPath(); ctx.arc(CWD - 110, 100, 40, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = C.orange; ctx.beginPath(); ctx.arc(CWD - 110, 100, 40, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - tk)); ctx.stroke();
    }
    // stamp
    const sk = prog(u, a + 2, a + 2.25);
    if (sk > 0) stamp(ctx, 600, 470, lerp(2.2, 1, E.outCubic(sk)) * (1 + 0.04 * wobble((u - a - 2.25) * 0.5, 3, 7)), -0.16, clamp(sk * 3));
  } else {
    // small myth tag
    rrect(ctx, 70, 64, 150, 62, 14); ctx.lineWidth = 5; ctx.strokeStyle = C.orange; ctx.stroke();
    text(ctx, 'MYTH', 145, 108, font(38, 700, D), C.orange, 'center', 2);
    text(ctx, 'Instead:', 250, 108, font(36, 700, UI), C.grey);
    text(ctx, m.fix[0], 70, 220, font(M.fitSize(ctx, m.fix[0], 700, D, CWD - 140, 60), 700, D), C.ink);
    text(ctx, m.fix[1], 70, 292, font(46, 600, UI), C.orange);
    const img = IMG[m.img], iw = CWD - 140, ih = iw * img.height / img.width;
    const ihc = Math.min(ih, 470);
    ctx.save(); rrect(ctx, 70, 340, iw, ihc, 26); ctx.clip();
    const z = 1 + 0.05 * prog(u, a + 3, a + 5);
    ctx.translate(70 + iw / 2, 340 + ihc / 2); ctx.scale(z, z); ctx.translate(-(70 + iw / 2), -(340 + ihc / 2));
    ctx.drawImage(img, 70, 340, iw, ih);
    ctx.restore();
    text(ctx, m.who, CWD / 2, CHT - 36, font(26, 600, UI), C.grey, 'center');
  }
  ctx.restore();
}
function head(ctx, u) {
  const outAll = E.inBack(prog(u, RECAP - 0.7, RECAP - 0.35), 1.4);
  if (outAll >= 1) return;
  riseLine(ctx, 'LINK IN BIO MYTHS: PLAY ALONG', 72, 290, font(34, 700, UI), C.orange, -1.2, u, outAll);
  riseLine(ctx, 'Myth or fact?', 72, 398, font(92, 700, D), C.cream, -1.6, u, outAll);
  riseLine(ctx, 'Pick before the stamp.', 72, 480, font(46, 600, UI), C.muted, -1.3, u, outAll);
}

// ------------------------------------------------------------ recap (u 20..28)
function sceneRecap(ctx, u, IMG) {
  if (u < RECAP - 0.5) return;
  riseLine(ctx, '4 link in bio myths,', 72, 380, font(78, 700, D), C.cream, RECAP - 0.3, u);
  riseLine(ctx, 'busted.', 72, 468, font(78, 700, D), C.orange, RECAP - 0.2, u);
  const tw = 450, th = 530, gx = 60, gy = 590, gap = 30;
  MYTHS.forEach((m, i) => {
    const k = springU(u, RECAP - 0.2 + i * 0.25, SPRING.gentle);
    const x = gx + (i % 2) * (tw + gap), y = lerp(H + 80, gy + Math.floor(i / 2) * (th + gap), k);
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    rrect(ctx, x, y, tw, th, 28); ctx.fillStyle = C.cream; ctx.fill(); ctx.shadowColor = 'transparent';
    rrect(ctx, x, y, tw, th, 28); ctx.clip();
    const img = IMG[m.img];
    ctx.drawImage(img, x, y, tw, tw * img.height / img.width);
    ctx.fillStyle = C.cream; ctx.fillRect(x, y + 360, tw, th - 360);
    const claim = m.claim.join(' ').replace(/"/g, '');
    const cf = font(M.fitSize(ctx, claim, 600, UI, tw - 48, 26), 600, UI);
    text(ctx, claim, x + 24, y + 408, cf, C.grey);
    ctx.font = cf; ctx.fillStyle = C.orange; ctx.fillRect(x + 22, y + 399, ctx.measureText(claim).width + 4, 3);
    text(ctx, m.short, x + 24, y + 470, font(M.fitSize(ctx, m.short, 700, D, tw - 48, 38), 700, D), C.ink);
    ctx.restore();
    stamp(ctx, x + tw - 110, y + 70, 0.42 * clamp(k), -0.16);
  });
  const ca = E.outCubic(prog(u, RECAP + 1.8, RECAP + 2.4));
  ctx.save(); ctx.globalAlpha = ca;
  text(ctx, 'All demo pages for made-up businesses, built with ContentLinks.', 72, 535, font(27, 500, UI), C.muted);
  ctx.restore();
}

function sceneEnd(ctx, u) {
  const rise = E.outCubic(prog(u, END - 0.5, END));
  if (rise <= 0) return;
  ctx.fillStyle = C.cream; ctx.fillRect(0, H * (1 - rise), W, H);
  ctx.save(); ctx.translate(0, (1 - rise) * H);
  riseLine(ctx, 'Myths busted.', W / 2, 720, font(84, 700, D), C.navy, END - 0.3, u, 0, 'center');
  riseLine(ctx, 'Fix your link page free at', W / 2, 860, font(50, 500, UI), C.grey, END - 0.1, u, 0, 'center');
  const f = font(104, 700, D);
  const L = layout(ctx, 'contentanchor.com', f, -2);
  const x0 = (W - L.width) / 2, base = 1010;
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
  images: { salon: 'assets/salon.png', neon: 'assets/neon.png', photo: 'assets/photo.png', florist: 'assets/florist.png' },
  hits: HITS,
  draw(ctx, u, t, IMG) {
    fill(ctx, C.navy);
    if (u < END + 0.2) {
      ctx.save();
      ctx.translate(0, -E.inBack(prog(u, END - 0.5, END), 1.2) * (H + 300));
      head(ctx, u);
      for (let i = 3; i >= 0; i--) card(ctx, u, i, IMG);
      sceneRecap(ctx, u, IMG);
      ctx.restore();
    }
    sceneEnd(ctx, u);
  },
});
