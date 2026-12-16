// Fix my bio: 11 buttons to 4. Pure function of time: window.seek(t) paints frame t.
// Plan: docs/shotlist.md. Real assets only: before.png (neutral plain link page mock) and the
// ContentLinks page that fixes it (Thimble Kitchen, a made-up food blog).
import * as M from './lib/motion.js';

const { W, H, E, prog, lerp, clamp, springU, SPRING, font, layout, glyph, text, fill, rrect } = M;

const C = { navy: '#14132B', orange: '#FF6B2C', cream: '#FFF6EE', muted: '#A9A8C0', deep: '#0C0B1E', grey: '#5B5A72' };
const D = 'Display', UI = 'UI';
const PW = 1290, PH = 2796;
const S0 = 0.46, CW = PW * S0, CH = PH * S0;
const CX = (W - CW) / 2, CY = 450;

const LABELS = ['Click here', 'Link', 'Shop', 'NEW!!!', 'Recipes', 'Link 2', 'My website', 'Click here', 'Freebie', 'Shop (old)', 'More links'];
const BTN_Y = (i) => 668 + 180 * i;          // button centre, source px
const STRIKE = [0, 1, 5, 10];               // the vaguest four
const WIPE_U = 9, SIDE_U = 23, END_U = 27;
const CALLS = [
  { u: 11, title: 'Newest recipe on top', sub: "This week's thing gets the big photo.", box: [84, 678, 1122, 955] },
  { u: 15, title: 'One clear button', sub: 'It says exactly what you get.', box: [84, 1668, 1122, 160] },
  { u: 19, title: '4 clear links, not 11', sub: 'Every label says where it goes.', box: [84, 1668, 1122, 558] },
];

const HITS = [[0, 'hook', 'impact']];
LABELS.forEach((_, i) => HITS.push([0.5 + i * 0.25, `count ${i + 1}`, 'tick']));
STRIKE.forEach((b, i) => HITS.push([5 + i * 0.75, `strike ${LABELS[b]}`, 'click']));
HITS.push([WIPE_U - 0.2, 'wipe', 'whoosh', { len: 0.5, from: 500, to: 3000 }], [WIPE_U + 1.6, 'after lands', 'thud']);
CALLS.forEach((c, i) => HITS.push([c.u + 0.4, `callout ${i + 1}`, 'pop', { pitch: ['E5', 'A5', 'C6'][i] }]));
HITS.push([SIDE_U, 'side by side', 'whoosh', { len: 0.4 }], [SIDE_U + 0.9, 'before lands', 'thud']);
HITS.push([END_U, 'end card', 'impact'], [END_U + 0.5, 'url', 'bell', { pitch: 'A5' }]);

// ---------------------------------------------------------------- helpers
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

function card(ctx, img, x, y, s, clipX = null) {
  const w = PW * s, h = PH * s;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 20;
  if (clipX !== null) { ctx.beginPath(); ctx.rect(x - 80, y - 80, clipX - x + 80, h + 200); ctx.clip(); }
  rrect(ctx, x, y, w, h, 34 * s / S0); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.shadowColor = 'transparent';
  rrect(ctx, x, y, w, h, 34 * s / S0); ctx.clip();
  ctx.drawImage(img, x, y, w, h);
  ctx.restore();
}

// ---------------------------------------------------------------- before (u 0..9)
function beforeLayer(ctx, u, x, y, s) {
  LABELS.forEach((_, i) => {
    const k = springU(u, 0.5 + i * 0.25 - 0.1, SPRING.bouncy);
    const gone = E.inCubic(prog(u, WIPE_U - 1, WIPE_U));
    if (k <= 0 || gone >= 1) return;
    const cy = y + BTN_Y(i) * s, cx = x - 44;
    ctx.save(); ctx.globalAlpha = 1 - gone;
    ctx.translate(cx, cy); ctx.scale(k, k);
    ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.fillStyle = C.orange; ctx.fill();
    text(ctx, String(i + 1), 0, 11, font(30, 700, D), '#fff', 'center');
    ctx.restore();
  });
  STRIKE.forEach((b, i) => {
    const p = E.outCubic(prog(u, 5 + i * 0.75 - 0.15, 5 + i * 0.75 + 0.35));
    if (p <= 0) return;
    const cy = y + BTN_Y(b) * s, x0 = x + 70 * s, x1 = x + 1220 * s;
    ctx.save();
    ctx.strokeStyle = C.orange; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x0, cy); ctx.lineTo(lerp(x0, x1, p), cy); ctx.stroke();
    ctx.restore();
  });
}

function hookText(ctx, u) {
  const out = E.inBack(prog(u, 3.6, 4.2), 1.4);
  if (out >= 1) return;
  riseLine(ctx, '11 buttons.', 72, 300, font(88, 700, D), C.cream, -1.6, u, out);
  riseLine(ctx, 'Which one do you tap?', 72, 396, font(70, 700, D), C.orange, -1.4, u, out);
}

function fixText(ctx, u) {
  const out = E.inBack(prog(u, WIPE_U - 0.4, WIPE_U + 0.1), 1.4);
  if (u < 4 || out >= 1) return;
  riseLine(ctx, 'FIX MY BIO', 72, 255, font(34, 700, UI), C.orange, 4.1, u, out);
  riseLine(ctx, 'Vague labels.', 72, 330, font(64, 700, D), C.cream, 4.3, u, out);
  riseLine(ctx, 'Same grey. No order.', 72, 398, font(48, 600, D), C.muted, 4.6, u, out);
}

function afterText(ctx, u) {
  const k0 = prog(u, WIPE_U + 0.4, WIPE_U + 0.8), o0 = prog(u, CALLS[0].u - 0.4, CALLS[0].u);
  if (k0 > 0 && o0 < 1) riseLine(ctx, 'After: one ContentLinks page', 72, 360, font(56, 700, D), C.cream, WIPE_U + 0.4, u, E.inBack(o0, 1.4));
  CALLS.forEach((c, i) => {
    const next = CALLS[i + 1] ? CALLS[i + 1].u : SIDE_U;
    const out = E.inBack(prog(u, next - 0.4, next), 1.4);
    if (u < c.u - 0.3 || out >= 1) return;
    const nk = springU(u, c.u - 0.2, SPRING.bouncy);
    ctx.save(); ctx.translate(112, 302 - out * 220); ctx.scale(nk, nk);
    ctx.beginPath(); ctx.arc(0, 0, 40, 0, Math.PI * 2); ctx.fillStyle = C.orange; ctx.fill();
    text(ctx, String(i + 1), 0, 16, font(46, 700, D), '#fff', 'center');
    ctx.restore();
    riseLine(ctx, c.title, 180, 322, font(64, 700, D), C.cream, c.u - 0.1, u, out);
    riseLine(ctx, c.sub, 180, 394, font(42, 500, UI), C.muted, c.u + 0.2, u, out);
  });
}

function callBox(ctx, u, x, y, s) {
  CALLS.forEach((c, i) => {
    const next = CALLS[i + 1] ? CALLS[i + 1].u : SIDE_U;
    const k = springU(u, c.u + 0.4, SPRING.bouncy);
    const gone = E.inCubic(prog(u, next - 0.4, next - 0.1));
    if (k <= 0 || gone >= 1) return;
    const [bx, by, bw, bh] = c.box;
    const grow = 1 + 0.1 * (1 - clamp(k));
    const cx = x + (bx + bw / 2) * s, cy = y + (by + bh / 2) * s;
    const w = (bw * s + 20) * grow, h = (bh * s + 20) * grow;
    ctx.save();
    ctx.globalAlpha = clamp(k) * (1 - gone);
    ctx.save(); rrect(ctx, x, y, PW * s, PH * s, 34); ctx.clip();
    ctx.fillStyle = 'rgba(12,11,30,0.42)';
    ctx.beginPath(); ctx.rect(x, y, PW * s, PH * s); ctx.roundRect(cx - w / 2, cy - h / 2, w, h, 20); ctx.fill('evenodd');
    ctx.restore();
    ctx.lineWidth = 8; ctx.strokeStyle = C.orange;
    rrect(ctx, cx - w / 2, cy - h / 2, w, h, 20); ctx.stroke();
    ctx.restore();
  });
}

// ---------------------------------------------------------------- side by side (u 23..27)
function sideBySide(ctx, u, IMG) {
  const k = clamp(springU(u, SIDE_U, SPRING.gentle), 0, 1.05);
  const kb = springU(u, SIDE_U + 0.3, SPRING.gentle);
  const s1 = S0 * (0.33 / S0) ** Math.min(1, k);
  const ax = lerp(CX, 564, k), ay = lerp(CY, 500, k);
  const bx = lerp(-520, 90, kb);
  card(ctx, IMG.before, bx, 500, 0.33);
  card(ctx, IMG.after, ax, ay, s1);
  if (u > SIDE_U + 0.7) {
    riseLine(ctx, 'Before', 90 + 213, 470, font(48, 700, D), C.muted, SIDE_U + 0.8, u, 0, 'center');
    riseLine(ctx, 'After', 564 + 213, 470, font(48, 700, D), C.orange, SIDE_U + 1.0, u, 0, 'center');
  }
  riseLine(ctx, '11 vague buttons', 90 + 213, 1476, font(34, 600, UI), C.muted, SIDE_U + 1.3, u, 0, 'center');
  riseLine(ctx, '4 clear links', 564 + 213, 1476, font(34, 600, UI), C.cream, SIDE_U + 1.45, u, 0, 'center');
  riseLine(ctx, 'Same food blog, one clear page', 72, 330, font(56, 700, D), C.cream, SIDE_U + 0.2, u, 0);
  const dp = E.outQuint(prog(u, SIDE_U + 1.8, SIDE_U + 2.3));
  if (dp > 0) {
    ctx.save(); ctx.globalAlpha = dp;
    text(ctx, 'Demo page for a made-up food blog, built with ContentLinks', W / 2, 410, font(30, 500, UI), C.muted, 'center');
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
  riseLine(ctx, 'Fix your bio', W / 2, 760, font(80, 700, D), C.navy, END_U - 0.3, u, 0, 'center');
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
  images: { before: 'assets/before.png', after: 'assets/after.png' },
  hits: HITS,
  draw(ctx, u, t, IMG) {
    fill(ctx, C.navy);
    if (u < END_U + 0.2) {
      ctx.save();
      ctx.translate(0, -E.inBack(prog(u, END_U - 0.5, END_U), 1.2) * (H + 300));
      if (u < SIDE_U) {
        const push = 1 + 0.035 * E.inOutSine(prog(u, 0, WIPE_U));
        ctx.save(); M.zoomAbout(ctx, push * (1 - 0.035 * E.inOutCubic(prog(u, WIPE_U, WIPE_U + 1.5))), W / 2, CY + CH / 2);
        const wp = E.inOutCubic(prog(u, WIPE_U - 0.2, WIPE_U + 1.4));
        const wx = lerp(CX - 30, CX + CW + 30, wp);
        if (wp < 1) card(ctx, IMG.before, CX, CY, S0);
        if (wp > 0) card(ctx, IMG.after, CX, CY, S0, wx);
        if (wp < 1) beforeLayer(ctx, u, CX, CY, S0);
        if (wp > 0 && wp < 1) {
          ctx.fillStyle = C.orange; rrect(ctx, wx - 7, CY - 30, 14, CH + 60, 7); ctx.fill();
        }
        callBox(ctx, u, CX, CY, S0);
        ctx.restore();
        hookText(ctx, u); fixText(ctx, u); afterText(ctx, u);
      } else {
        sideBySide(ctx, u, IMG);
      }
      ctx.restore();
    }
    sceneEnd(ctx, u);
  },
});
