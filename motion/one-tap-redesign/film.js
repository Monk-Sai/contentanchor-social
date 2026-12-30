// How long does a whole new look take? Real ContentLinks editor clip at real speed with a real stopwatch.
// Pure function of time. Assets: assets/clip/cNNN.jpg (editor.mp4 3.2..14.65 s at 20 fps), paper.jpg, peach.jpg.
import * as M from './lib/motion.js';
const { W, H, E, prog, lerp, clamp, springU, SPRING, wobble, font, layout, glyph, text, fill, rrect, TS } = M;

const C = { navy: '#14132B', orange: '#FF6B2C', cream: '#FFF6EE', muted: '#A9A8C0', grey: '#5B5A72', card: '#22213F' };
const D = 'Display', UI = 'UI';
const NFR = 229, CLIP0 = 3.2, FILM0 = 1.5;          // clip time = CLIP0 + (t - FILM0)
const T_START = 3.3, T_STOP = 14.3;                  // stopwatch, in clip seconds
const uOfClip = (c) => (FILM0 + (c - CLIP0)) * 2;    // 120 bpm: 2 beats a second
const STEPS = [[3.3, 'Open Settings.'], [5.8, 'Tap Themes.'], [8.0, 'Pick a look.'], [13.9, 'Tap Peach Sky.']];
const STOP_U = uOfClip(T_STOP), CLIPEND_U = uOfClip(14.6), SPLIT = 27, END = 30;
const HITS = [[0, 'hook', 'impact']];
STEPS.forEach(([c], i) => HITS.push([Math.round(uOfClip(c) * 4) / 4, `step ${i + 1}`, 'tick']));
HITS.push([STOP_U, 'riser into toast', 'riser', { len: 0.8 }], [STOP_U, 'stop', 'bell', { pitch: 'A5' }], [STOP_U + 0.5, 'answer', 'thud']);
HITS.push([SPLIT, 'split', 'whoosh', { len: 0.4 }], [SPLIT + 0.6, 'split lands', 'thud']);
HITS.push([END, 'end card', 'impact'], [END + 0.6, 'url', 'bell', { pitch: 'E6' }]);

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
function card(ctx, img, x, y, w, h, r = 34) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 18;
  rrect(ctx, x, y, w, h, r); ctx.fillStyle = '#fff'; ctx.fill(); ctx.shadowColor = 'transparent';
  rrect(ctx, x, y, w, h, r); ctx.clip();
  ctx.drawImage(img, x, y, w, w * img.height / img.width);
  ctx.restore();
}

// ------------------------------------------------------------ the phone with the clip (u 0..27)
const PW_ = 640, PS = 1.06, PWD = PW_ * PS, PX = (W - PWD) / 2, PY = 640;
function scenePhone(ctx, u, IMG, t) {
  const out = E.inOutCubic(prog(u, SPLIT - 0.5, SPLIT + 0.3));
  if (out >= 1) return;
  const clipT = clamp(CLIP0 + (t - FILM0), CLIP0, CLIP0 + (NFR - 1) / 20);
  const idx = clamp(Math.floor((clipT - CLIP0) * 20), 0, NFR - 1);
  const img = t < FILM0 ? IMG.paper : IMG['c' + idx];
  const pulse = 1 + 0.025 * wobble((u - STOP_U) * 0.5, 2.2, 5);
  // camera: full phone, then into the bottom sheet while it is open, then back out for the result
  const zin = E.inOutCubic(prog(clipT, 3.9, 4.5)), zout = E.inOutCubic(prog(clipT, 14.15, 14.6));
  const z = zin * (1 - zout);
  const s = PS * (1.42 / PS) ** z, srcY = 545 * z;
  const iw = 640 * s, ix = (W - iw) / 2;
  ctx.save();
  ctx.translate(-out * (W + 100), 0);
  M.zoomAbout(ctx, pulse, W / 2, PY + 600);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 18;
  const ch = Math.min(H - PY + 60, iw * img.height / img.width - srcY * s);
  rrect(ctx, ix, PY, iw, ch, 34); ctx.fillStyle = '#fff'; ctx.fill(); ctx.shadowColor = 'transparent';
  rrect(ctx, ix, PY, iw, ch, 34); ctx.clip();
  ctx.drawImage(img, ix, PY - srcY * s, iw, iw * img.height / img.width);
  ctx.restore();
  ctx.restore();
}
// A/B/C chips over the phone in the hook
const OPTS = [['A', '10 seconds?'], ['B', '10 minutes?'], ['C', 'An afternoon?']];
function chips(ctx, u) {
  const flyU = 3.0;
  OPTS.forEach(([l, s], i) => {
    const off = E.inBack(prog(u, flyU + i * 0.12, flyU + 0.5 + i * 0.12), 1.6);
    if (off >= 1) return;
    const wob = u < flyU ? 0.02 * Math.sin(u * 3 + i * 1.7) : 0;
    const y = 760 + i * 150, x = 150 + off * -(W);
    ctx.save(); ctx.translate(x + 390, y + 55); ctx.rotate(wob); ctx.translate(-(x + 390), -(y + 55));
    ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    rrect(ctx, x, y, 780, 116, 58); ctx.fillStyle = C.navy; ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.beginPath(); ctx.arc(x + 62, y + 58, 38, 0, Math.PI * 2); ctx.fillStyle = C.orange; ctx.fill();
    text(ctx, l, x + 62, y + 76, font(46, 700, D), '#fff', 'center');
    text(ctx, s, x + 124, y + 76, font(50, 700, UI), C.cream);
    ctx.restore();
  });
}
function fmt(s) { return s.toFixed(1) + ' s'; }
function head(ctx, u, t) {
  const outAll = E.inBack(prog(u, SPLIT - 0.4, SPLIT), 1.4);
  if (outAll >= 1) return;
  const o0 = E.inBack(prog(u, 2.9, 3.25), 1.4);
  riseLine(ctx, 'TOOL DEMO: GUESS FIRST', 72, 290, font(34, 700, UI), C.orange, -1.2, u, Math.max(o0, 0));
  if (o0 < 1) {
    riseLine(ctx, 'How long does a', 72, 390, font(76, 700, D), C.cream, -1.6, u, o0);
    riseLine(ctx, 'whole new look take?', 72, 478, font(76, 700, D), C.orange, -1.5, u, o0);
  }
  // stopwatch + step line during the clip
  if (u > 3) {
    const clipT = CLIP0 + (t - FILM0);
    const el = clamp(clipT - T_START, 0, T_STOP - T_START);
    const k = clamp(springU(u, 3.1, SPRING.bouncy), 0, 1.2);
    const stopped = clipT >= T_STOP;
    const pulse = stopped ? 1 + 0.12 * wobble((u - STOP_U) * 0.5, 2.4, 6) : 1;
    ctx.save(); ctx.globalAlpha = 1 - outAll;
    ctx.translate(72, 560); ctx.scale(k * pulse, k * pulse);
    text(ctx, fmt(el), 0, 0, font(120, 700, D), stopped ? C.orange : C.cream);
    ctx.restore();
    ctx.save(); ctx.globalAlpha = (1 - outAll) * clamp(k);
    text(ctx, 'stopwatch, real time', 76, 606, font(30, 600, UI), C.muted);
    ctx.restore();
    STEPS.forEach(([c, s], i) => {
      const a = uOfClip(c), b = i < 3 ? uOfClip(STEPS[i + 1][0]) : STOP_U + 0.4;
      const out = Math.max(E.inBack(prog(u, b - 0.3, b + 0.05), 1.4), outAll);
      if (u < a - 0.2 || out >= 1) return;
      riseLine(ctx, `${i + 1}. ${s}`, 72, 300, font(40, 700, UI), C.orange, a, u, out);
      riseLine(ctx, i === 0 ? 'The real editor, on a phone.' : i === 1 ? 'Every look is one tap away.' : i === 2 ? 'Scroll the looks.' : 'One tap.', 72, 384, font(60, 700, D), C.cream, a + 0.1, u, out);
    });
    if (u > STOP_U + 0.3) {
      riseLine(ctx, 'A. About 11 seconds.', 72, 300 + 0, font(40, 700, UI), C.orange, STOP_U + 0.45, u, outAll);
      riseLine(ctx, 'Every block, restyled.', 72, 384, font(60, 700, D), C.cream, STOP_U + 0.55, u, outAll);
    }
  }
}

// ------------------------------------------------------------ before / after (u 27..30)
function sceneSplit(ctx, u, IMG) {
  if (u < SPLIT - 0.5) return;
  const k1 = springU(u, SPLIT - 0.45, SPRING.gentle), k2 = springU(u, SPLIT - 0.25, SPRING.gentle);
  const w = 452, h = 800, top = 700;
  card(ctx, IMG.paper, lerp(-w - 60, 60, k1), top, w, h, 28);
  card(ctx, IMG.peach, lerp(W + 60, W - 60 - w, k2), top, w, h, 28);
  riseLine(ctx, 'Paper', 60 + w / 2, top - 28, font(42, 700, UI), C.muted, SPLIT + 0.5, u, 0, 'center');
  riseLine(ctx, 'Peach Sky', W - 60 - w / 2, top - 28, font(42, 700, UI), C.orange, SPLIT + 0.65, u, 0, 'center');
  riseLine(ctx, 'One tap. New look.', 72, 360, font(82, 700, D), C.cream, SPLIT + 0.15, u);
  riseLine(ctx, 'Text, photos and links stay.', 72, 450, font(52, 700, D), C.orange, SPLIT + 0.3, u);
  const ca = E.outCubic(prog(u, SPLIT + 1, SPLIT + 1.6));
  ctx.save(); ctx.globalAlpha = ca;
  text(ctx, 'Demo page for a made-up illustrator. Both themes are Premium.', 72, 530, font(28, 500, UI), C.muted);
  ctx.restore();
}

function sceneEnd(ctx, u) {
  const rise = E.outCubic(prog(u, END - 0.5, END));
  if (rise <= 0) return;
  ctx.fillStyle = C.cream; ctx.fillRect(0, H * (1 - rise), W, H);
  ctx.save(); ctx.translate(0, (1 - rise) * H);
  riseLine(ctx, 'New look in 11 seconds.', W / 2, 720, font(76, 700, D), C.navy, END - 0.3, u, 0, 'center');
  riseLine(ctx, 'Try the editor free at', W / 2, 860, font(50, 500, UI), C.grey, END - 0.1, u, 0, 'center');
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

const images = { paper: 'assets/paper.jpg', peach: 'assets/peach.jpg' };
for (let i = 0; i < NFR; i++) images['c' + i] = `assets/clip/c${String(i + 1).padStart(3, '0')}.jpg`;
M.film({
  fonts: [font(100, 700, D), font(40, 600, UI), font(40, 500, UI), font(40, 700, UI)],
  images,
  hits: HITS,
  draw(ctx, u, t, IMG) {
    fill(ctx, C.navy);
    if (u < END + 0.2) {
      ctx.save();
      ctx.translate(0, -E.inBack(prog(u, END - 0.5, END), 1.2) * (H + 300));
      scenePhone(ctx, u, IMG, t);
      chips(ctx, u);
      sceneSplit(ctx, u, IMG);
      head(ctx, u, t);
      ctx.restore();
    }
    sceneEnd(ctx, u);
  },
});
