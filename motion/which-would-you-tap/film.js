// Which would you tap? Pure function of time: window.seek(t) paints frame t.
// Plan: docs/shotlist.md. Real assets only: the Hattie Rook demo page (a made-up illustrator) in four
// themes, and 2.5 s of the real ContentLinks editor recording switching Paper to Peach Sky.
import * as M from './lib/motion.js';

const { W, H, E, prog, lerp, clamp, springU, SPRING, font, layout, glyph, text, fill, rrect } = M;

const C = { navy: '#14132B', orange: '#FF6B2C', cream: '#FFF6EE', muted: '#A9A8C0', grey: '#5B5A72' };
const D = 'Display', UI = 'UI';

const V = [
  { img: 'paper', letter: 'A', name: 'Paper', tier: 'Free theme' },
  { img: 'candy', letter: 'B', name: 'Candy', tier: 'Free theme' },
  { img: 'midnight', letter: 'C', name: 'Midnight', tier: 'Free theme' },
  { img: 'peach', letter: 'D', name: 'Peach Sky', tier: 'Premium theme' },
];
const SRC_H = 1680;                         // top of each page shown
const CWD = 430, CHT = CWD * SRC_H / 1290;  // 560
const SLOTS = [[100, 440], [550, 440], [100, 1020], [550, 1020]];
const SPOT_U = 3, STACK_U = 11, EDIT_U = 14, BACK_U = 23, END_U = 27;
const NFR = 75, CLIP_U0 = 15.2, CLIP_S = 2.5;   // editor frames, start beat, seconds
const PHW = 560, PHH = PHW * 1920 / 1080, PHX = (W - PHW) / 2, PHY = 450;

const HITS = [[0, 'hook', 'impact']];
V.forEach((_, i) => HITS.push([0.4 + i * 0.3, `letter ${V[i].letter}`, 'tick']));
V.forEach((_, i) => HITS.push([SPOT_U + i * 2, `spot ${V[i].letter}`, 'pop', { pitch: ['D5', 'F#5', 'A5', 'D6'][i] }]));
HITS.push([STACK_U, 'stack', 'whoosh', { len: 0.4 }], [STACK_U + 1, 'stacked', 'thud']);
HITS.push([EDIT_U, 'into editor', 'whoosh', { len: 0.4, from: 600, to: 2400 }]);
HITS.push([CLIP_U0 + 2.25, 'theme switches', 'blip', { pitch: 'A6' }]);
HITS.push([BACK_U, 'back to grid', 'whoosh', { len: 0.4 }], [BACK_U + 1, 'grid lands', 'thud']);
HITS.push([END_U, 'end card', 'impact'], [END_U + 0.5, 'url', 'bell', { pitch: 'D6' }]);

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

function pageCard(ctx, img, x, y, w, dim = 0, rot = 0) {
  const h = w * SRC_H / 1290;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2); ctx.rotate(rot); ctx.translate(-w / 2, -h / 2);
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
  rrect(ctx, 0, 0, w, h, 30 * w / CWD); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.shadowColor = 'transparent';
  rrect(ctx, 0, 0, w, h, 30 * w / CWD); ctx.clip();
  ctx.drawImage(img, 0, 0, 1290, SRC_H, 0, 0, w, h);
  if (dim > 0) { ctx.fillStyle = `rgba(12,11,30,${0.62 * dim})`; ctx.fillRect(0, 0, w, h); }
  ctx.restore();
}

function letterBadge(ctx, l, x, y, k, on = false) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.beginPath(); ctx.arc(0, 0, 38, 0, Math.PI * 2); ctx.fillStyle = on ? C.orange : C.navy; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = C.orange; ctx.stroke();
  text(ctx, l, 0, 15, font(42, 700, D), '#fff', 'center');
  ctx.restore();
}

// ---------------------------------------------------------------- grid (u 0..14, 23..27)
function gridScene(ctx, u, IMG) {
  // positions: grid -> stack (11..12) -> leave into phone (14) ; back (23)
  const st = clamp(springU(u, STACK_U, SPRING.gentle), 0, 1.04);
  const back = clamp(springU(u, BACK_U, SPRING.gentle), 0, 1.04);
  const toPhone = E.inOutCubic(prog(u, EDIT_U - 0.3, EDIT_U + 0.5));
  const inGrid = u < EDIT_U + 0.6 ? 1 - st : back;
  const stackX = (W - CWD) / 2, stackY = 700;
  const spotI = u >= SPOT_U && u < STACK_U ? Math.floor((u - SPOT_U) / 2) : -1;
  V.forEach((v, i) => {
    const [gx, gy] = SLOTS[i];
    let w = CWD * (1.3 / 1) ** (1 - Math.min(1, inGrid));
    let x = lerp((W - CWD * 1.3) / 2 + (i - 1.5) * 16, gx, inGrid), y = lerp(560 + (i - 1.5) * 16, gy, inGrid);
    let rot = (1 - inGrid) * (i - 1.5) * 0.04;
    if (u >= EDIT_U - 0.3 && u < BACK_U) {
      // the stack drops out of frame as the phone rises
      y -= toPhone * (H + 200);
    }
    // spotlight
    let dim = 0, sc = 1;
    if (spotI >= 0) {
      const a = SPOT_U + spotI * 2;
      const k = clamp(springU(u, a, SPRING.snappy), 0, 1.1);
      if (i === spotI) sc = 1 + 0.07 * k; else dim = clamp(k);
    }
    const lift = E.outCubic(prog(u, STACK_U - 0.5, STACK_U)); // spotlight off before stacking
    if (u > STACK_U - 0.5) { dim *= 1 - lift; sc = lerp(sc, 1, lift); }
    const ww = w * sc, hh = ww * SRC_H / 1290;
    pageCard(ctx, IMG[v.img], x - (ww - w) / 2, y - (hh - w * SRC_H / 1290) / 2, ww, dim, rot);
    const lk = u < EDIT_U ? springU(u, 0.4 + i * 0.3 - 0.1, SPRING.bouncy) * (1 - st) : clamp(springU(u, BACK_U + 0.7 + i * 0.15, SPRING.bouncy));
    letterBadge(ctx, v.letter, x + 46 - (ww - w) / 2, y + 46 - (hh - CHT) / 2, lk, i === spotI);
  });
}

function gridText(ctx, u) {
  const hout = E.inBack(prog(u, SPOT_U - 0.4, SPOT_U), 1.4);
  if (hout < 1) {
    riseLine(ctx, 'Which one', 72, 300, font(88, 700, D), C.cream, -1.6, u, hout);
    riseLine(ctx, 'would you tap?', 72, 396, font(88, 700, D), C.orange, -1.4, u, hout);
  }
  V.forEach((v, i) => {
    const a = SPOT_U + i * 2, out = E.inBack(prog(u, a + 1.6, a + 2), 1.4);
    if (u < a - 0.2 || out >= 1) return;
    riseLine(ctx, `${v.letter}: ${v.name}`, 72, 318, font(80, 700, D), C.cream, a - 0.1, u, out);
    riseLine(ctx, v.tier, 72, 392, font(44, 600, UI), i === 3 ? C.orange : C.muted, a + 0.15, u, out);
  });
  const tout = E.inBack(prog(u, EDIT_U - 0.4, EDIT_U), 1.4);
  if (u >= STACK_U - 0.2 && tout < 1) {
    riseLine(ctx, 'Plot twist:', 72, 300, font(72, 700, D), C.orange, STACK_U - 0.1, u, tout);
    riseLine(ctx, "it's the same page.", 72, 390, font(72, 700, D), C.cream, STACK_U + 0.2, u, tout);
  }
}

// ---------------------------------------------------------------- editor (u 14..23)
function editorScene(ctx, u, IMG) {
  const kin = springU(u, EDIT_U - 0.2, SPRING.gentle);
  const kout = E.inBack(prog(u, BACK_U - 0.3, BACK_U + 0.4), 1.1);
  if (kin <= 0 || kout >= 1) return;
  const y = lerp(H + 100, PHY, clamp(kin, 0, 1.04)) - kout * (H + 200);
  const ts = (u - CLIP_U0) * 0.5;                    // beats -> seconds (period 0.5)
  const fi = Math.max(0, Math.min(NFR - 1, Math.floor(ts * 30)));
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 60; ctx.shadowOffsetY = 24;
  rrect(ctx, PHX - 12, y - 12, PHW + 24, PHH + 24, 52); ctx.fillStyle = '#0B0A18'; ctx.fill();
  ctx.shadowColor = 'transparent';
  rrect(ctx, PHX, y, PHW, PHH, 42); ctx.clip();
  const im = IMG['e' + fi];
  if (im) ctx.drawImage(im, PHX, y, PHW, PHH);
  ctx.restore();
  const out = E.inBack(prog(u, BACK_U - 0.4, BACK_U), 1.4);
  riseLine(ctx, 'One tap in the editor', 72, 300, font(66, 700, D), C.cream, EDIT_U + 0.3, u, out);
  riseLine(ctx, 'switches the whole theme.', 72, 382, font(56, 700, D), C.orange, EDIT_U + 0.6, u, out);
  const sub = prog(u, CLIP_U0 + 3.2, CLIP_U0 + 3.6);
  if (sub > 0 && out < 1) {
    ctx.save(); ctx.globalAlpha = sub * (1 - out);
    text(ctx, 'Text, links and photos stay put.', W / 2, 1488, font(40, 600, UI), C.cream, 'center');
    ctx.restore();
  }
}

function backText(ctx, u) {
  if (u < BACK_U) return;
  const out = E.inBack(prog(u, END_U - 0.5, END_U), 1.2);
  riseLine(ctx, 'So: A, B, C or D?', 72, 318, font(80, 700, D), C.cream, BACK_U + 0.3, u, out);
  const dp = E.outQuint(prog(u, BACK_U + 1.2, BACK_U + 1.7));
  if (dp > 0) {
    ctx.save(); ctx.globalAlpha = dp;
    text(ctx, 'Demo page for a made-up illustrator, built with ContentLinks', 72, 392, font(30, 500, UI), C.muted);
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
  riseLine(ctx, 'Pick your look', W / 2, 760, font(80, 700, D), C.navy, END_U - 0.3, u, 0, 'center');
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

const images = { paper: 'assets/paper.png', candy: 'assets/candy.png', midnight: 'assets/midnight.png', peach: 'assets/peach-sky.png' };
for (let i = 0; i < NFR; i++) images['e' + i] = `assets/editor/e${String(i + 1).padStart(3, '0')}.jpg`;

M.film({
  fonts: [font(100, 700, D), font(40, 500, UI)],
  images,
  hits: HITS,
  draw(ctx, u, t, IMG) {
    fill(ctx, C.navy);
    if (u < END_U + 0.2) {
      ctx.save();
      ctx.translate(0, -E.inBack(prog(u, END_U - 0.5, END_U), 1.2) * (H + 300));
      if (u < EDIT_U + 0.6 || u >= BACK_U - 0.1) gridScene(ctx, u, IMG);
      editorScene(ctx, u, IMG);
      ctx.restore();
      gridText(ctx, u); backText(ctx, u);
    }
    sceneEnd(ctx, u);
  },
});
