// The portrait over the safe: the clockmaker's wife in a teal gown, holding
// a pocket watch stopped at nine. Painted procedurally in layers — storm
// backdrop with a drowned street, curtain, shaded face and hair, a gown
// with folds and lace, her arm and the watch — inside a carved gilt frame.
// This is the room's one face; it has to carry the cover's originality.
import { PALETTE } from './palette.js';
import { seededRandom } from './draw-helpers.js';
function ellipse(ctx, x, y, rx, ry, color, rot = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fill();
}
function path(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}
function drawFrame(ctx, x, y, w, h) {
  const gilt = ctx.createLinearGradient(x, y, x + w, y + h);
  gilt.addColorStop(0, '#8a6a1c');
  gilt.addColorStop(0.35, '#d9b44a');
  gilt.addColorStop(0.6, '#7a5f14');
  gilt.addColorStop(1, '#c9a227');
  ctx.fillStyle = gilt;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(40,28,6,0.8)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  ctx.strokeRect(x + 11, y + 11, w - 22, h - 22);
  ctx.fillStyle = '#eed27a';
  for (let bx = x + 16; bx < x + w - 12; bx += 11) {
    ellipse(ctx, bx, y + 7, 2.1, 2.1, '#eed27a');
    ellipse(ctx, bx, y + h - 7, 2.1, 2.1, '#b08d2a');
  }
  for (let by = y + 16; by < y + h - 12; by += 11) {
    ellipse(ctx, x + 7, by, 2.1, 2.1, '#eed27a');
    ellipse(ctx, x + w - 7, by, 2.1, 2.1, '#b08d2a');
  }
  for (const [rx, ry] of [[x + 8, y + 8], [x + w - 8, y + 8], [x + 8, y + h - 8], [x + w - 8, y + h - 8]]) {
    for (let p = 0; p < 6; p++) {
      const a = (p / 6) * Math.PI * 2;
      ellipse(ctx, rx + Math.cos(a) * 4.4, ry + Math.sin(a) * 4.4, 3, 1.9, '#a8842a', a);
    }
    ellipse(ctx, rx, ry, 2.6, 2.6, '#eed27a');
  }
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(x + 5, y + h, w, 7);
}
function drawBackdrop(ctx, x, y, w, h) {
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#2c3e4a');
  sky.addColorStop(0.55, '#22383e');
  sky.addColorStop(1, '#14272b');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  const moonGlow = ctx.createRadialGradient(x + w - 34, y + 34, 2, x + w - 34, y + 34, 44);
  moonGlow.addColorStop(0, 'rgba(232,220,192,0.5)');
  moonGlow.addColorStop(1, 'rgba(232,220,192,0)');
  ctx.fillStyle = moonGlow;
  ctx.fillRect(x + w - 80, y, 80, 84);
  ellipse(ctx, x + w - 34, y + 34, 13, 13, '#e8dcc0');
  ellipse(ctx, x + w - 39, y + 30, 11, 11, 'rgba(44,62,74,0.55)');
  ctx.fillStyle = 'rgba(16,30,34,0.85)';
  const rand = seededRandom(41);
  let rx = x;
  while (rx < x + w) {
    const rw = 18 + rand() * 22;
    const rh = 16 + rand() * 26;
    path(ctx, [[rx, y + h - 26], [rx, y + h - 26 - rh], [rx + rw / 2, y + h - 38 - rh], [rx + rw, y + h - 26 - rh], [rx + rw, y + h - 26]], 'rgba(16,30,34,0.85)');
    if (rand() > 0.45) ctx.fillRect(rx + rw * 0.35, y + h - 34 - rh * 0.4, 4, 5);
    rx += rw + 2;
  }
  ctx.fillStyle = 'rgba(93,125,148,0.5)';
  ctx.fillRect(x, y + h - 26, w, 26);
  ctx.strokeStyle = 'rgba(220,240,245,0.4)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    for (let px = x; px <= x + w; px += 10) {
      ctx.lineTo(px, y + h - 20 + i * 7 + Math.sin(px * 0.14 + i * 2) * 1.6);
    }
    ctx.stroke();
  }
  for (let i = 0; i < 5; i++) {
    const cx0 = x + i * 9;
    const grad = ctx.createLinearGradient(cx0, 0, cx0 + 11, 0);
    grad.addColorStop(0, '#3d1620');
    grad.addColorStop(0.5, '#6e2434');
    grad.addColorStop(1, '#2c1018');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(cx0, y);
    ctx.quadraticCurveTo(cx0 + 13, y + h * 0.45, cx0 + 4, y + h);
    ctx.lineTo(cx0 - 6, y + h);
    ctx.quadraticCurveTo(cx0 + 2, y + h * 0.45, cx0 - 8, y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(190,220,235,0.28)';
  ctx.lineWidth = 1.2;
  const rain = seededRandom(97);
  for (let i = 0; i < 26; i++) {
    const px = x + 46 + rain() * (w - 52);
    const py = y + rain() * (h - 40);
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px - 3, py + 10);
    ctx.stroke();
  }
}
function drawGown(ctx, cx, top, bottom) {
  path(ctx, [[cx - 17, top], [cx + 17, top], [cx + 58, bottom], [cx - 58, bottom]], '#123f3c');
  const gown = ctx.createLinearGradient(cx - 52, top, cx + 52, bottom);
  gown.addColorStop(0, '#2a8a80');
  gown.addColorStop(0.45, '#1f6f6a');
  gown.addColorStop(1, '#144f4c');
  ctx.fillStyle = gown;
  ctx.beginPath();
  ctx.moveTo(cx - 15, top);
  ctx.quadraticCurveTo(cx, top + 14, cx + 15, top);
  ctx.quadraticCurveTo(cx + 30, top + 52, cx + 52, bottom);
  ctx.quadraticCurveTo(cx, bottom + 8, cx - 52, bottom);
  ctx.quadraticCurveTo(cx - 30, top + 52, cx - 15, top);
  ctx.closePath();
  ctx.fill();
  for (let i = -3; i <= 3; i++) {
    ctx.strokeStyle = i % 2 ? 'rgba(0,0,0,0.28)' : 'rgba(160,230,220,0.20)';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(cx + i * 6, top + 26);
    ctx.quadraticCurveTo(cx + i * 11, (top + bottom) / 2, cx + i * 15, bottom - 4);
    ctx.stroke();
  }
  path(ctx, [[cx - 15, top], [cx + 15, top], [cx + 11, top + 34], [cx - 11, top + 34]], '#175c57');
  ctx.strokeStyle = '#e8dcc0';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(cx - 13, top + 2);
  ctx.quadraticCurveTo(cx, top + 17, cx + 13, top + 2);
  ctx.stroke();
  for (let i = 0; i <= 6; i++) {
    const t = i / 6;
    ellipse(ctx, cx - 13 + t * 26, top + 2 + Math.sin(t * Math.PI) * 13, 1.9, 1.9, '#e8dcc0');
  }
  ellipse(ctx, cx, top + 22, 5.4, 7, PALETTE.brass);
  ellipse(ctx, cx, top + 22, 3.6, 5, '#5e2430');
  ellipse(ctx, cx, top + 20.4, 1.7, 2.2, '#e3c9a8');
  ctx.strokeStyle = '#8a2f3d';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(cx - 14, top + 36);
  ctx.quadraticCurveTo(cx, top + 42, cx + 15, top + 35);
  ctx.stroke();
  path(ctx, [[cx + 14, top + 35], [cx + 24, top + 58], [cx + 15, top + 62], [cx + 9, top + 40]], '#6e2434');
  ctx.fillStyle = 'rgba(232,220,192,0.85)';
  for (let hx = cx - 48; hx <= cx + 48; hx += 9.6) {
    ctx.beginPath();
    ctx.arc(hx, bottom - 2, 4.6, 0, Math.PI);
    ctx.fill();
  }
}
function drawHead(ctx, cx, cy) {
  ctx.fillStyle = '#d9b48e';
  ctx.fillRect(cx - 6, cy + 16, 12, 20);
  ellipse(ctx, cx, cy + 34, 17, 8, '#e3c9a8');
  const skin = ctx.createLinearGradient(cx - 20, cy, cx + 20, cy);
  skin.addColorStop(0, '#f0d7b4');
  skin.addColorStop(0.6, '#e3c9a8');
  skin.addColorStop(1, '#c49a72');
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 18.5, 23, 0, 0, Math.PI * 2);
  ctx.fill();
  path(ctx, [[cx - 14, cy + 12], [cx + 14, cy + 12], [cx, cy + 27]], '#dfc09c');
  ctx.fillStyle = '#241610';
  ctx.beginPath();
  ctx.ellipse(cx, cy - 13, 21.5, 16, 0, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();
  ellipse(ctx, cx, cy - 30, 9.5, 7.5, '#2c1c12'); // bun
  ctx.strokeStyle = 'rgba(150,104,64,0.55)';
  ctx.lineWidth = 1.8;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.arc(cx, cy - 30, 6.4 - Math.abs(i), Math.PI * (1.05 + i * 0.16), Math.PI * (1.6 + i * 0.16));
    ctx.stroke();
  }
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#241610';
    ctx.beginPath();
    ctx.moveTo(cx + side * 19, cy - 16);
    ctx.quadraticCurveTo(cx + side * 27, cy + 14, cx + side * 21, cy + 46);
    ctx.quadraticCurveTo(cx + side * 14, cy + 30, cx + side * 14.5, cy - 4);
    ctx.quadraticCurveTo(cx + side * 14, cy - 15, cx + side * 19, cy - 16);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(150,104,64,0.5)';
    ctx.lineWidth = 1.7;
    for (let s = 0; s < 3; s++) {
      ctx.beginPath();
      ctx.moveTo(cx + side * (16 + s * 2.6), cy - 10 + s * 5);
      ctx.quadraticCurveTo(cx + side * (23 + s * 1.6), cy + 16, cx + side * (19 + s), cy + 42);
      ctx.stroke();
    }
  }
  ctx.fillStyle = PALETTE.brass;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ellipse(ctx, cx + 15 + Math.cos(a) * 4.6, cy - 22 + Math.sin(a) * 4.6, 2, 2, PALETTE.brass);
  }
  ellipse(ctx, cx + 15, cy - 22, 3.4, 3.4, PALETTE.brassBright);
  ctx.strokeStyle = '#3a2417';
  ctx.lineWidth = 2.1;
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + side * 12.5, cy - 6.5);
    ctx.quadraticCurveTo(cx + side * 8, cy - 9.6, cx + side * 3.6, cy - 7.4);
    ctx.stroke();
  }
  for (const side of [-1, 1]) {
    ellipse(ctx, cx + side * 8, cy - 1, 4.1, 2.9, '#f6efe0');
    ellipse(ctx, cx + side * 8 - 1.7, cy - 1, 2.05, 2.5, '#2c3e33'); // iris toward clock
    ellipse(ctx, cx + side * 8 - 1.7, cy - 1, 1, 1.5, '#120d08');
    ellipse(ctx, cx + side * 8 - 2.5, cy - 2.1, 0.7, 0.7, '#ffffff');
    ctx.strokeStyle = '#2a1a10';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(cx + side * 12, cy - 1.6);
    ctx.quadraticCurveTo(cx + side * 8, cy - 4.6, cx + side * 4, cy - 1.6);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(150,104,72,0.8)';
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.moveTo(cx - 0.6, cy + 2);
  ctx.quadraticCurveTo(cx - 2.2, cy + 8, cx + 0.8, cy + 9.6);
  ctx.stroke();
  ellipse(ctx, cx - 11.5, cy + 7, 4.6, 2.8, 'rgba(196,110,90,0.35)'); // cheek warmth
  ellipse(ctx, cx + 11.5, cy + 7, 4.6, 2.8, 'rgba(196,110,90,0.25)');
  ctx.fillStyle = '#9a4a44';
  ctx.beginPath();
  ctx.moveTo(cx - 6.4, cy + 15.4);
  ctx.quadraticCurveTo(cx - 2, cy + 13.2, cx, cy + 14.6);
  ctx.quadraticCurveTo(cx + 2, cy + 13.2, cx + 6.4, cy + 15.4);
  ctx.quadraticCurveTo(cx, cy + 19.6, cx - 6.4, cy + 15.4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,36,32,0.8)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(cx - 6.4, cy + 15.4);
  ctx.quadraticCurveTo(cx, cy + 17.4, cx + 6.4, cy + 15.4);
  ctx.stroke();
  ellipse(ctx, cx + 18.6, cy + 9, 1.8, 2.8, PALETTE.brassBright);
}
function drawArmAndWatch(ctx, cx, top) {
  const handX = cx + 52;
  const handY = top + 46;
  path(ctx, [[cx + 13, top + 4], [cx + 34, top + 26], [handX - 6, handY - 8], [cx + 16, top + 26]], '#175c57');
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(cx + 22, top + 12);
  ctx.quadraticCurveTo(cx + 34, top + 30, handX - 10, handY - 8);
  ctx.stroke();
  ellipse(ctx, handX - 9, handY - 7, 7.5, 5.5, '#e8dcc0', 0.7);
  ctx.strokeStyle = '#e3c9a8';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(handX - 12, handY - 9);
  ctx.lineTo(handX - 1, handY - 2);
  ctx.stroke();
  ellipse(ctx, handX, handY, 6.4, 5, '#e9d0ac', 0.5);
  ctx.strokeStyle = 'rgba(238,210,122,0.85)';
  ctx.lineWidth = 1.8;
  ctx.setLineDash([3.4, 2.6]);
  ctx.beginPath();
  ctx.moveTo(cx + 10, top + 38);
  ctx.quadraticCurveTo(cx + 38, top + 66, handX + 2, handY + 6);
  ctx.stroke();
  ctx.setLineDash([]);
  // The pocket watch is the portrait's whole point — stopped at nine —
  // so it is painted large enough to read even in the cover thumbnail.
  const wx = handX + 1;
  const wy = handY + 21;
  const glow = ctx.createRadialGradient(wx, wy, 1, wx, wy, 34);
  glow.addColorStop(0, 'rgba(255,214,150,0.45)');
  glow.addColorStop(1, 'rgba(255,214,150,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(wx, wy, 34, 0, Math.PI * 2);
  ctx.fill();
  ellipse(ctx, wx, wy - 21, 4.2, 4.2, PALETTE.brass);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(wx, wy - 17); ctx.lineTo(wx, wy - 13); ctx.stroke();
  ellipse(ctx, wx, wy, 21, 21, PALETTE.bone);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4.4;
  ctx.beginPath();
  ctx.arc(wx, wy, 21, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(90,64,32,0.55)';
  ctx.lineWidth = 1.4;
  for (let tick = 0; tick < 12; tick++) {
    const a = (tick / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(wx + Math.cos(a) * 17.5, wy + Math.sin(a) * 17.5);
    ctx.lineTo(wx + Math.cos(a) * 19.5, wy + Math.sin(a) * 19.5);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '700 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('XII', wx, wy - 10);
  ctx.fillText('IX', wx - 13.5, wy + 4);
  ctx.fillText('III', wx + 13.5, wy + 4);
  ctx.textAlign = 'left';
  ctx.strokeStyle = PALETTE.rivalRed;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(wx, wy);
  ctx.lineTo(wx - 14.5, wy); // hour hand on nine
  ctx.stroke();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(wx, wy);
  ctx.lineTo(wx, wy - 15);
  ctx.stroke();
  ellipse(ctx, wx, wy, 2.4, 2.4, PALETTE.brassDark);
  path(ctx, [[cx - 14, top + 6], [cx - 30, top + 34], [cx - 16, top + 44], [cx - 8, top + 24]], '#175c57');
  ellipse(ctx, cx - 15, top + 46, 6, 4.6, '#e9d0ac', -0.4);
  ctx.save();
  ctx.translate(cx - 22, top + 54);
  ctx.rotate(0.32);
  ctx.fillStyle = '#d9c9a3';
  ctx.fillRect(-11, -7, 22, 14);
  ctx.strokeStyle = 'rgba(90,64,32,0.7)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(-11, -7, 22, 14);
  ctx.beginPath();
  ctx.moveTo(-11, -7); ctx.lineTo(0, 1); ctx.lineTo(11, -7);
  ctx.stroke();
  ellipse(ctx, 0, 1.6, 3, 3, '#8a2f3d'); // wax seal
  ctx.restore();
}
export function drawPortrait(ctx, x, y, w, h, glow = 0) {
  drawFrame(ctx, x, y, w, h);
  const ix = x + 13;
  const iy = y + 13;
  const iw = w - 26;
  const ih = h - 26;
  ctx.save();
  ctx.beginPath();
  ctx.rect(ix, iy, iw, ih);
  ctx.clip();
  drawBackdrop(ctx, ix, iy, iw, ih);
  const cx = ix + iw / 2 - 4;
  const headY = iy + 52;
  const gownTop = iy + 92;
  drawGown(ctx, cx, gownTop, iy + ih - 4);
  drawArmAndWatch(ctx, cx, gownTop);
  drawHead(ctx, cx, headY);
  const varnish = ctx.createRadialGradient(ix + 26, iy + ih - 18, 8, ix + iw / 2, iy + ih / 2, iw * 0.95);
  varnish.addColorStop(0, `rgba(255,184,77,${0.13 + glow * 0.3})`);
  varnish.addColorStop(0.62, 'rgba(0,0,0,0)');
  varnish.addColorStop(1, 'rgba(4,10,12,0.42)');
  ctx.fillStyle = varnish;
  ctx.fillRect(ix, iy, iw, ih);
  if (glow > 0) {
    ctx.fillStyle = `rgba(255,214,150,${0.35 + glow * 0.6})`;
    ctx.font = '700 19px Georgia, serif';
    ctx.fillText('II', ix + 52, iy + 40);
    ctx.fillText('V', ix + iw - 58, iy + 66);
    ctx.fillText('VIII', ix + 44, iy + ih - 44);
  }
  ctx.restore();
  ctx.fillStyle = 'rgba(220,240,245,0.07)';
  ctx.beginPath();
  ctx.moveTo(ix + 18, iy + ih);
  ctx.lineTo(ix + iw * 0.52, iy);
  ctx.lineTo(ix + iw * 0.74, iy);
  ctx.lineTo(ix + 52, iy + ih);
  ctx.closePath();
  ctx.fill();
}