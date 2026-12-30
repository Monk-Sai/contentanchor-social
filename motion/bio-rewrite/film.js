// Fix my bio: a vague bio rewritten in 4 edits, then the real page. Pure function of time.
// Real assets only: assets/phone.png is the Speckle & Spin demo page (a made-up pottery studio).
// The "before" bio is a plain text card made for the film and labelled as made-up.
import * as M from './lib/motion.js';
const { W, H, E, prog, lerp, clamp, springU, SPRING, wobble, font, layout, glyph, text, fill, rrect } = M;

const C = { navy: '#14132B', orange: '#FF6B2C', cream: '#FFF6EE', muted: '#A9A8C0', grey: '#5B5A72', card: '#22213F', strike: '#FF6B2C' };
const D = 'Display', UI = 'UI';
const EDITS = [
  { u: 3, title: 'Say what you make.', from: 'just a girl who loves clay', to: 'Mugs and bowls thrown by hand' },
  { u: 6, title: 'Say where you are.', from: 'based: everywhere lol', to: 'in Bengaluru' },
  { u: 9, title: 'Newest thing first.', from: 'dm for orders', to: 'New drop: Ragi Speckle mugs' },
  { u: 12, title: 'One clear button.', from: 'link below', to: 'Shop the studio', button: true },
];
const WHIP = 16, SPLIT = 22.5, END = 28;
const HITS = [[0, 'hook', 'impact']];
EDITS.forEach((e, i) => {
  HITS.push([e.u, `edit ${i + 1} strike`, 'click']);
  if (!e.button) HITS.push([e.u + 0.5, `edit ${i + 1} typing`, 'type', { n: Math.round(e.to.length / 2), len: 1.1 }]);
  else HITS.push([e.u + 0.6, 'button flips', 'pop', { pitch: 'E5' }]);
});
HITS.push([15, 'now it says', 'tick'], [WHIP, 'whip to page', 'whoosh', { len: 0.45 }]);
[0, 1, 2, 3].forEach((i) => HITS.push([17 + i, `pin ${i + 1}`, 'pop', { pitch: ['C5', 'E5', 'G5', 'C6'][i] }]));
HITS.push([SPLIT, 'split', 'whoosh', { len: 0.4 }], [SPLIT + 0.6, 'split lands', 'thud']);
HITS.push([END, 'end card', 'impact'], [END + 0.6, 'url', 'bell', { pitch: 'F6' }]);

// ------------------------------------------------------------ helpers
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
  text(ctx, String(n), 0, r * 0.42, font(r * 1.2, 700, D), '#fff', 'center');
  ctx.restore();
}

// ------------------------------------------------------------ the bio card
// draws the card at (x, y) with scale s; `u` drives the edits. strikeAll: all lines struck (split view)
const CW = 936, CH = 790;
function bioCard(ctx, x, y, s, u, IMG, strikeAll = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 18;
  rrect(ctx, 0, 0, CW, CH, 40); ctx.fillStyle = C.card; ctx.fill(); ctx.restore();
  // avatar: the studio's own logo, cropped from the real page
  ctx.save(); ctx.beginPath(); ctx.arc(110, 110, 58, 0, Math.PI * 2); ctx.clip();
  ctx.drawImage(IMG.phone, 545, 110, 200, 200, 52, 52, 116, 116); ctx.restore();
  text(ctx, 'Speckle & Spin', 196, 104, font(46, 700, D), C.cream);
  text(ctx, 'made-up bio, for this demo', 198, 150, font(28, 500, UI), C.muted);
  const rows = [300, 400, 500];
  EDITS.forEach((e, i) => {
    const ks = strikeAll ? 1 : E.outCubic(prog(u, e.u, e.u + 0.45));
    const out = strikeAll ? 0 : E.inCubic(prog(u, e.u + 0.45, e.u + 0.75));
    const nType = strikeAll ? 0 : Math.floor(e.to.length * clamp((u - (e.u + 0.6)) / 1.1));
    if (!e.button) {
      const ry = rows[i], f = font(50, 500, UI);
      if (out < 1) {
        ctx.save(); ctx.globalAlpha = 1 - out;
        ctx.font = f; const w = ctx.measureText(e.from).width;
        text(ctx, e.from, 60, ry + out * 30, f, strikeAll ? C.muted : C.cream);
        if (ks > 0) { ctx.fillStyle = C.strike; ctx.fillRect(56, ry - 18 + out * 30, (w + 8) * ks, 7); }
        ctx.restore();
      }
      if (nType > 0) {
        const typed = e.to.slice(0, nType);
        const done = nType >= e.to.length;
        const fade = E.outCubic(prog(u, e.u + 1.9, e.u + 2.6));
        const col = M.mix(C.orange, C.cream, fade);
        text(ctx, typed, 60, ry, font(50, 700, UI), col);
        ctx.font = font(50, 700, UI);
        const tw = ctx.measureText(typed).width;
        const blink = done ? (Math.floor(u * 2) % 2 === 0 && u < e.u + 2.6) : true;
        if (blink) { ctx.fillStyle = C.orange; ctx.fillRect(64 + tw, ry - 42, 5, 54); }
      }
    } else {
      // the button row
      const flip = strikeAll ? 0 : E.inOutCubic(prog(u, e.u + 0.45, e.u + 0.95));
      const sy = Math.abs(Math.cos(flip * Math.PI));
      const after = flip > 0.5;
      const bw = CW - 120, bh = 116, bx = 60, by = 600;
      const pop = after ? 1 + 0.06 * wobble((u - e.u - 0.95) * 0.5, 2.2, 6) : 1;
      ctx.save(); ctx.translate(bx + bw / 2, by + bh / 2); ctx.scale(pop, sy * pop); ctx.translate(-(bx + bw / 2), -(by + bh / 2));
      rrect(ctx, bx, by, bw, bh, 52); ctx.fillStyle = after ? C.orange : '#3A3958'; ctx.fill();
      text(ctx, after ? e.to : e.from, bx + bw / 2, by + 76, font(50, 700, UI), after ? '#fff' : C.muted, 'center');
      if (!after && ks > 0) { ctx.font = font(50, 700, UI); const w = ctx.measureText(e.from).width; ctx.fillStyle = C.strike; ctx.fillRect(bx + bw / 2 - w / 2 - 6, by + 54, (w + 12) * ks, 7); }
      if (strikeAll) { ctx.font = font(50, 700, UI); const w = ctx.measureText(e.from).width; ctx.fillStyle = C.strike; ctx.fillRect(bx + bw / 2 - w / 2 - 6, by + 54, w + 12, 7); }
      ctx.restore();
    }
  });
  ctx.restore();
}

// ------------------------------------------------------------ scene A: the edits (u 0..16)
function sceneEdits(ctx, u, IMG) {
  const whip = E.inOutCubic(prog(u, WHIP - 0.5, WHIP + 0.4));
  if (whip >= 1) return;
  const x = 72 - whip * (W + 200);
  const breathe = u < 3 ? 1 + 0.01 * Math.sin(u * 2.2) : 1;
  bioCard(ctx, x, 640, breathe, u, IMG);
}
function headA(ctx, u) {
  const outAll = E.inBack(prog(u, WHIP - 0.5, WHIP), 1.4);
  if (outAll >= 1) return;
  riseLine(ctx, 'FIX MY BIO', 72, 300, font(36, 700, UI), C.orange, -1.2, u, outAll);
  const o0 = E.inBack(prog(u, 2.7, 3.05), 1.4);
  if (o0 < 1) {
    riseLine(ctx, 'This bio says nothing.', 72, 410, font(80, 700, D), C.cream, -1.6, u, o0);
    riseLine(ctx, '4 edits. Watch it fix itself.', 72, 490, font(46, 600, UI), C.muted, -1.3, u, o0);
  }
  EDITS.forEach((e, i) => {
    const b = i < 3 ? EDITS[i + 1].u : 15;
    const out = Math.max(E.inBack(prog(u, b - 0.3, b + 0.05), 1.4), outAll);
    if (u < e.u - 0.2 || out >= 1) return;
    badge(ctx, i + 1, 112, 396, 40, clamp(springU(u, e.u - 0.1, SPRING.bouncy), 0, 1.3) * (1 - out));
    riseLine(ctx, e.title, 176, 420, font(74, 700, D), C.cream, e.u, u, out);
    riseLine(ctx, `Edit ${i + 1} of 4`, 72, 500, font(40, 600, UI), C.muted, e.u + 0.12, u, out);
  });
  if (u > 14.8) {
    riseLine(ctx, 'Now it says', 72, 400, font(80, 700, D), C.cream, 15, u, outAll);
    riseLine(ctx, 'what it does.', 72, 492, font(80, 700, D), C.orange, 15.1, u, outAll);
  }
}

// ------------------------------------------------------------ scene B: the real page + pins (u 16..22.5)
const PS = 0.62, PX = (W - 1290 * PS) / 2, PY = 640, PSRC = [0, 0, 1290, 2796];
const PINS = [
  { n: 1, sx: 110, sy: 506, label: 'What you make', ul: [160, 795] },
  { n: 2, sx: 1180, sy: 506, label: 'Where', ul: [808, 1130] },
  { n: 3, sx: 1150, sy: 1290, label: 'Newest thing first' },
  { n: 4, sx: 1150, sy: 1584, label: 'One clear button' },
];
function scenePage(ctx, u, IMG) {
  if (u < WHIP - 0.5) return;
  const inK = E.inOutCubic(prog(u, WHIP - 0.5, WHIP + 0.4));
  const outK = E.inOutCubic(prog(u, SPLIT - 0.4, SPLIT + 0.3));
  if (outK >= 1) return;
  const x = PX + (1 - inK) * (W + 200) - outK * (W + 200);
  const h = H - PY + 40;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 18;
  rrect(ctx, x, PY, 1290 * PS, h, 36); ctx.fillStyle = '#0d0c1a'; ctx.fill(); ctx.shadowColor = 'transparent';
  rrect(ctx, x, PY, 1290 * PS, h, 36); ctx.clip();
  ctx.drawImage(IMG.phone, 0, 0, 1290, h / PS, x, PY, 1290 * PS, h);
  ctx.restore();
  PINS.forEach((p, i) => {
    const k = clamp(springU(u, 17 + i - 0.1, SPRING.bouncy), 0, 1.3);
    const px = x + p.sx * PS, py = PY + p.sy * PS;
    if (p.ul && k > 0) {
      const w = (p.ul[1] - p.ul[0]) * PS * clamp(k);
      ctx.fillStyle = C.orange; ctx.fillRect(x + p.ul[0] * PS, PY + 545 * PS, w, 6);
    }
    if (k > 0 && !p.ul) {
      ctx.save(); ctx.globalAlpha = 0.9; ctx.strokeStyle = C.orange; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(px, py, 44 * k, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
    badge(ctx, p.n, px, py, 30, k);
  });
}
function headB(ctx, u) {
  if (u < WHIP - 0.2) return;
  const out = E.inBack(prog(u, SPLIT - 0.4, SPLIT), 1.4);
  if (out >= 1) return;
  riseLine(ctx, 'The real page.', 72, 330, font(72, 700, D), C.cream, WHIP, u, out);
  PINS.forEach((p, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 72 + col * 440, y = 420 + row * 70;
    const k = clamp(springU(u, 17 + i, SPRING.bouncy), 0, 1.3);
    if (k <= 0) return;
    badge(ctx, p.n, x + 24, y - 14, 24, k * (1 - out));
    riseLine(ctx, p.label, x + 62, y, font(38, 700, UI), C.cream, 17 + i + 0.05, u, out);
  });
  const ca = E.outCubic(prog(u, 18, 18.8)) * (1 - out);
  ctx.save(); ctx.globalAlpha = ca;
  text(ctx, 'Demo page for a made-up pottery studio. Free template and theme.', 72, 590, font(28, 500, UI), C.muted);
  ctx.restore();
}

// ------------------------------------------------------------ scene C: before / after (u 22.5..28)
const SS = 0.47;
function sceneSplit(ctx, u, IMG) {
  if (u < SPLIT - 0.3) return;
  const k1 = springU(u, SPLIT, SPRING.gentle), k2 = springU(u, SPLIT + 0.25, SPRING.gentle);
  const cw = CW * SS, ch = CH * SS;
  const lx = 50, rx = W - 50 - 470, top = 680;
  // before
  bioCard(ctx, lerp(-cw - 50, lx, k1), top + 260, SS, u, IMG, true);
  // after: the real page top, same width as the card
  const aw = 470, ah = 920, sc = aw / 1290;
  const ax = lerp(W + 50, rx, k2);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16;
  rrect(ctx, ax, top, aw, ah, 26); ctx.fillStyle = '#0d0c1a'; ctx.fill(); ctx.shadowColor = 'transparent';
  rrect(ctx, ax, top, aw, ah, 26); ctx.clip();
  ctx.drawImage(IMG.phone, 0, 0, 1290, ah / sc, ax, top, aw, ah);
  ctx.restore();
  riseLine(ctx, 'Before', lx + cw / 2, top + 220, font(42, 700, UI), C.muted, SPLIT + 0.5, u, 0, 'center');
  riseLine(ctx, 'After', rx + aw / 2, top - 30, font(42, 700, UI), C.orange, SPLIT + 0.65, u, 0, 'center');
  riseLine(ctx, 'Same studio.', 72, 380, font(84, 700, D), C.cream, SPLIT + 0.2, u);
  riseLine(ctx, 'Clearer bio. 4 edits.', 72, 474, font(64, 700, D), C.orange, SPLIT + 0.35, u);
  const ca = E.outCubic(prog(u, SPLIT + 1.2, SPLIT + 1.8));
  ctx.save(); ctx.globalAlpha = ca;
  text(ctx, 'Made-up bio and demo page for a made-up studio.', 72, 560, font(28, 500, UI), C.muted);
  ctx.restore();
}

// ------------------------------------------------------------ end card (u 28..)
function sceneEnd(ctx, u) {
  const rise = E.outCubic(prog(u, END - 0.5, END));
  if (rise <= 0) return;
  ctx.fillStyle = C.cream; ctx.fillRect(0, H * (1 - rise), W, H);
  ctx.save(); ctx.translate(0, (1 - rise) * H);
  riseLine(ctx, 'Fix my bio.', W / 2, 720, font(84, 700, D), C.navy, END - 0.3, u, 0, 'center');
  riseLine(ctx, 'Fix yours free at', W / 2, 860, font(50, 500, UI), C.grey, END - 0.1, u, 0, 'center');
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
  images: { phone: 'assets/phone.png' },
  hits: HITS,
  draw(ctx, u, t, IMG) {
    fill(ctx, C.navy);
    if (u < END + 0.2) {
      ctx.save();
      ctx.translate(0, -E.inBack(prog(u, END - 0.5, END), 1.2) * (H + 300));
      sceneEdits(ctx, u, IMG);
      scenePage(ctx, u, IMG);
      sceneSplit(ctx, u, IMG);
      headA(ctx, u); headB(ctx, u);
      ctx.restore();
    }
    sceneEnd(ctx, u);
  },
});
