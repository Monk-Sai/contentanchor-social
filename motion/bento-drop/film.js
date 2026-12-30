// Bento layout of the week: Casa Laterita's page assembled tile by tile, then an anatomy infographic.
// Pure function of time. Real assets only: assets/full.png is the Casa Laterita demo page (a made-up hotel).
import * as M from './lib/motion.js';
const { W, H, E, prog, lerp, clamp, springU, SPRING, wobble, font, layout, glyph, text, fill, rrect, hash01 } = M;

const C = { navy: '#14132B', orange: '#FF6B2C', cream: '#FFF6EE', muted: '#A9A8C0', grey: '#5B5A72', page: '#EFE7DD' };
const D = 'Display', UI = 'UI';
const PW = 1290, PH = 6200;
// tiles: [x, y, w, h, step]
const T = [
  [0, 0, 1290, 1480, 0], [80, 1500, 1130, 110, 1], [76, 1660, 556, 960, 2], [658, 1660, 550, 960, 2],
  [80, 2652, 1130, 958, 3], [72, 3648, 548, 552, 4], [656, 3648, 554, 552, 4], [80, 4240, 1130, 168, 5],
  [80, 4440, 1130, 552, 6], [80, 5028, 1130, 752, 7],
];
const STEPS = ['Hero photo and name.', 'Three quick facts.', 'Rooms, priced.', 'One swipeable photo.', 'Code and deposit.', 'WhatsApp, one tap.', "The host's own words.", 'Answers first.'];
const SHORT = ['Hero + name', 'Quick facts', 'Rooms, priced', 'Swipe photo', 'Code + deposit', 'WhatsApp', "Host's words", 'FAQ'];
const DROP = (i) => 3 + i * 2;              // beat each step lands
const ANAT = 19.5, END = 28;
const HITS = [[0, 'hook', 'impact']];
STEPS.forEach((s, i) => { HITS.push([DROP(i), `drop ${i + 1}`, 'thud']); HITS.push([DROP(i) + 0.1, `label ${i + 1}`, 'pop', { pitch: ['D5', 'E5', 'F5', 'G5', 'A5', 'C6', 'D6', 'E6'][i] }]); });
HITS.push([ANAT, 'anatomy', 'whoosh', { len: 0.45 }]);
[0, 1, 2, 3, 4, 5, 6, 7].forEach((i) => HITS.push([ANAT + 1 + i * 0.25, `badge ${i + 1}`, 'blip', { pitch: ['D6', 'E6', 'F6', 'G6', 'A6', 'C7', 'D7', 'E7'][i] }]));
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
function badge(ctx, n, x, y, r, k) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fillStyle = C.orange; ctx.fill();
  ctx.lineWidth = r * 0.12; ctx.strokeStyle = '#fff'; ctx.stroke();
  text(ctx, String(n), 0, r * 0.42, font(r * 1.2, 700, D), '#fff', 'center');
  ctx.restore();
}

// ------------------------------------------------------------ build (u 0..19.5)
const S = 0.46, X0 = 60, Y0 = 640;
const TRAY_X = 870, TRAY_W = 290, TRAY_HMAX = 170, TRAY_Y = 690, TRAY_GAP = 22;
const traySc = (w, h) => Math.min(TRAY_W / w, TRAY_HMAX / h);
const STEP_BOTTOM = STEPS.map((_, i) => Math.max(...T.filter((t) => t[4] === i).map((t) => t[1] + t[3])));
function camTop(u) {
  // camera keeps the landing tile in view: keys at each drop
  let top = 0;
  STEPS.forEach((_, i) => {
    const target = clamp(STEP_BOTTOM[i] + 120 - (H - Y0 - 200) / S, 0, PH);
    const k = E.inOutCubic(prog(u, DROP(i) - 1.2, DROP(i) - 0.2));
    top = lerp(top, target, k);
  });
  return top;
}
// scattered (hook) pose of each tile: screen centre, scale, rotation
function scatter(i) {
  const pos = [[540, 1000, 0.26, -0.08], [300, 760, 0.42, 0.1], [180, 1150, 0.3, -0.14], [890, 1130, 0.3, 0.12], [820, 800, 0.3, 0.07],
    [210, 1520, 0.38, 0.11], [860, 1500, 0.38, -0.1], [560, 1700, 0.44, -0.04], [520, 1350, 0.34, 0.06], [300, 1890, 0.3, 0.09]];
  return pos[i];
}
function sceneBuild(ctx, u, IMG) {
  const out = E.inOutCubic(prog(u, ANAT - 0.4, ANAT + 0.4));
  if (out >= 1) return;
  const top = camTop(u);
  ctx.save();
  ctx.globalAlpha = 1 - out;
  // dashed page outline + landed tiles inside a window
  ctx.save();
  rrect(ctx, X0, Y0, PW * S, H - Y0 + 60, 30); ctx.clip();
  ctx.fillStyle = 'rgba(239,231,221,0.07)'; ctx.fillRect(X0, Y0, PW * S, H);
  ctx.restore();
  ctx.save(); ctx.setLineDash([18, 14]); ctx.strokeStyle = 'rgba(255,246,238,0.35)'; ctx.lineWidth = 3;
  rrect(ctx, X0, Y0, PW * S, H - Y0 + 60, 30); ctx.stroke(); ctx.restore();
  const tl = E.outCubic(prog(u, 2.6, 3.2));
  ctx.save(); ctx.globalAlpha = tl * (1 - out);
  text(ctx, 'NEXT UP', TRAY_X, Y0 + 10, font(26, 700, UI), C.muted, 'center', 3);
  ctx.restore();
  // slot ghosts for tiles not landed yet
  T.forEach(([x, y, w, h, st]) => {
    if (u >= DROP(st)) return;
    const sy = Y0 + (y - top) * S;
    ctx.save(); ctx.setLineDash([12, 10]); ctx.strokeStyle = 'rgba(255,246,238,0.18)'; ctx.lineWidth = 2;
    rrect(ctx, X0 + x * S + 6, sy + 6, w * S - 12, h * S - 12, 18); ctx.stroke(); ctx.restore();
  });
  // tiles: flying from scatter to slot
  const kOf = (i) => { const [, , , , st] = T[i]; const land = DROP(st) + (i % 2) * 0.12 * (T.filter((q) => q[4] === st).length > 1 ? 1 : 0); return [land, springU(u, land - 0.9, SPRING.gentle)]; };
  ctx.save(); ctx.beginPath(); ctx.rect(0, Y0 - 2, W, H); ctx.clip();
  T.forEach((t, i) => {
    const [x, y, w, h, st] = t;
    const [land, k] = kOf(i);
    // tray slot: stacked under the tiles still waiting before this one (continuous as they leave)
    let ty = TRAY_Y;
    for (let j = 0; j < i; j++) { const [, kj] = kOf(j); const [, , wj, hj] = T[j]; ty += (1 - clamp(kj)) * (hj * traySc(wj, hj) + TRAY_GAP); }
    const tsc = traySc(w, h), trayX = TRAY_X, trayY = ty + h * tsc / 2;
    const [sx, sy, ss, sr] = scatter(i);
    const toTray = E.inOutCubic(prog(u, 2.2 + i * 0.05, 3.0 + i * 0.05));
    const drift = (1 - toTray) * 10 * Math.sin(u * 1.3 + i);
    const px = lerp(sx, trayX, toTray), py = lerp(sy + drift, trayY, toTray), psc = lerp(ss, tsc, toTray), prot = lerp(sr, 0, toTray);
    const slotX = X0 + (x + w / 2) * S, slotY = Y0 + (y + h / 2 - top) * S;
    const cx = lerp(px, slotX, k), cy = lerp(py, slotY, k);
    const sc = lerp(psc, S, k), rot = lerp(prot, 0, clamp(k));
    const sq = u > land ? 0.05 * wobble((u - land) * 0.5, 2.6, 7) : 0;
    if (cy - h * sc / 2 > H) return;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(sc * (1 + sq), sc * (1 - sq));
    if (k < 0.98) { ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 20; }
    rrect(ctx, -w / 2, -h / 2, w, h, 36); ctx.fillStyle = C.page; ctx.fill(); ctx.shadowColor = 'transparent';
    rrect(ctx, -w / 2, -h / 2, w, h, 36); ctx.clip();
    ctx.drawImage(IMG.full, x, y, w, h, -w / 2, -h / 2, w, h);
    ctx.restore();
  });
  ctx.restore();
  ctx.restore();
}
function headBuild(ctx, u) {
  const outAll = E.inBack(prog(u, ANAT - 0.4, ANAT), 1.4);
  if (outAll >= 1) return;
  const o0 = E.inBack(prog(u, 2.6, 3.0), 1.4);
  riseLine(ctx, 'BENTO LAYOUT OF THE WEEK', 72, 290, font(34, 700, UI), C.orange, -1.2, u, outAll);
  if (o0 < 1) {
    riseLine(ctx, "Steal this hotel's", 72, 392, font(80, 700, D), C.cream, -1.6, u, o0);
    riseLine(ctx, 'link page. What goes first?', 72, 474, font(54, 700, D), C.muted, -1.4, u, o0);
  }
  STEPS.forEach((s, i) => {
    const a = DROP(i), b = i < 7 ? DROP(i + 1) : ANAT;
    const out = Math.max(E.inBack(prog(u, b - 0.3, b + 0.05), 1.4), outAll);
    if (u < a - 0.2 || out >= 1) return;
    badge(ctx, i + 1, 108, 370, 38, clamp(springU(u, a - 0.1, SPRING.bouncy), 0, 1.3) * (1 - out));
    riseLine(ctx, s, 166, 394, font(68, 700, D), C.cream, a, u, out);
    riseLine(ctx, `Block ${i + 1} of 8`, 72, 474, font(40, 600, UI), C.muted, a + 0.12, u, out);
  });
}

// ------------------------------------------------------------ anatomy (u 19.5..28)
const AS = 0.29, AH = 3140, ACOLS = [[0, 3140], [3140, 6200]], AX = [96, W - 96 - PW * AS], AY = 830;
const BADGES = [[1200, 1250], [1200, 1555], [1200, 1900], [1200, 2760], [1235, 3690], [1200, 4320], [1200, 4560], [1200, 5140]];
function sceneAnat(ctx, u, IMG) {
  if (u < ANAT - 0.3) return;
  ACOLS.forEach(([a, b], c) => {
    const k = springU(u, ANAT + c * 0.2, SPRING.gentle);
    const x = AX[c], y = lerp(H + 60, AY, k);
    const h = (b - a) * AS;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16;
    rrect(ctx, x, y, PW * AS, h, 22); ctx.fillStyle = C.page; ctx.fill(); ctx.shadowColor = 'transparent';
    rrect(ctx, x, y, PW * AS, h, 22); ctx.clip();
    ctx.drawImage(IMG.full, 0, a, PW, b - a, x, y, PW * AS, h);
    ctx.restore();
    BADGES.forEach(([bx, by], i) => {
      if (by < a || by >= b) return;
      const kb = clamp(springU(u, ANAT + 1 + i * 0.25, SPRING.bouncy), 0, 1.3);
      badge(ctx, i + 1, x + bx * AS, y + (by - a) * AS, 26, kb);
    });
  });
  riseLine(ctx, 'Anatomy of a', 72, 360, font(76, 700, D), C.cream, ANAT + 0.1, u);
  riseLine(ctx, 'hotel link page.', 72, 444, font(76, 700, D), C.orange, ANAT + 0.2, u);
  SHORT.forEach((s, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 72 + col * 430, y = 530 + row * 0;
  });
  const ca = E.outCubic(prog(u, ANAT + 1.5, ANAT + 2.1));
  ctx.save(); ctx.globalAlpha = ca;
  text(ctx, 'Demo page for a made-up hotel. Premium template and theme.', 72, 520, font(28, 500, UI), C.muted);
  ctx.restore();
  // legend under the columns' tops: numbered names, two rows of four
  SHORT.forEach((s, i) => {
    const col = i < 4 ? 0 : 1, row = i % 4;
    const x = 72 + col * 450, y = 600 + row * 52;
    const kb = clamp(springU(u, ANAT + 1 + i * 0.25, SPRING.bouncy), 0, 1.3);
    badge(ctx, i + 1, x + 19, y - 12, 19, kb);
    ctx.save(); ctx.globalAlpha = clamp(kb);
    text(ctx, s, x + 50, y, font(34, 700, UI), C.cream);
    ctx.restore();
  });
}

function sceneEnd(ctx, u) {
  const rise = E.outCubic(prog(u, END - 0.5, END));
  if (rise <= 0) return;
  ctx.fillStyle = C.cream; ctx.fillRect(0, H * (1 - rise), W, H);
  ctx.save(); ctx.translate(0, (1 - rise) * H);
  riseLine(ctx, 'Steal this layout.', W / 2, 720, font(84, 700, D), C.navy, END - 0.3, u, 0, 'center');
  riseLine(ctx, 'Build yours free at', W / 2, 860, font(50, 500, UI), C.grey, END - 0.1, u, 0, 'center');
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
  images: { full: 'assets/full.png' },
  hits: HITS,
  draw(ctx, u, t, IMG) {
    fill(ctx, C.navy);
    if (u < END + 0.2) {
      ctx.save();
      ctx.translate(0, -E.inBack(prog(u, END - 0.5, END), 1.2) * (H + 300));
      sceneBuild(ctx, u, IMG);
      sceneAnat(ctx, u, IMG);
      headBuild(ctx, u);
      ctx.restore();
    }
    sceneEnd(ctx, u);
  },
});
