// Procedural props: gears, keys, candles, chains, books. The countable
// props are drawn in exact numbers — seven gears, four keys, nine candle
// stubs — because counting them IS the first combination.
import { PALETTE } from './palette.js';

export function drawGear(ctx, x, y, r, teeth, color, rotation = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    const a2 = a + (Math.PI / teeth) * 0.55;
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    ctx.lineTo(Math.cos(a2) * r, Math.sin(a2) * r);
    ctx.lineTo(Math.cos(a2) * r * 0.78, Math.sin(a2) * r * 0.78);
    const a3 = a + (Math.PI * 2) / teeth;
    ctx.lineTo(Math.cos(a3) * r * 0.78, Math.sin(a3) * r * 0.78);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.wallDeep;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.5, r * 0.09);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r * 0.34, Math.sin(a) * r * 0.34);
    ctx.lineTo(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawKey(ctx, x, y, scale, color = PALETTE.brass) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, 7);
  ctx.lineTo(0, 30);
  ctx.moveTo(0, 22);
  ctx.lineTo(8, 22);
  ctx.moveTo(0, 29);
  ctx.lineTo(7, 29);
  ctx.stroke();
  ctx.restore();
}

export function drawCandleStub(ctx, x, y, height, lit = false, time = 0) {
  ctx.fillStyle = '#e6d7b8';
  ctx.fillRect(x - 4, y - height, 8, height);
  ctx.fillStyle = '#cbb98f';
  ctx.fillRect(x - 4, y - height, 3, height);
  if (lit) {
    const flicker = Math.sin(time * 0.02 + x) * 1.5;
    const glow = ctx.createRadialGradient(x, y - height - 8, 2, x, y - height - 8, 46);
    glow.addColorStop(0, 'rgba(255,184,77,0.55)');
    glow.addColorStop(1, 'rgba(255,184,77,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y - height - 8, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.candleGlow;
    ctx.beginPath();
    ctx.ellipse(x + flicker, y - height - 8, 4, 9, flicker * 0.04, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.beginPath();
    ctx.ellipse(x + flicker, y - height - 5, 2, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawChain(ctx, x1, y1, x2, y2, sag = 26) {
  const links = 16;
  ctx.strokeStyle = '#8b93a0';
  ctx.lineWidth = 3.5;
  for (let i = 0; i < links; i++) {
    const t = i / (links - 1);
    const x = x1 + (x2 - x1) * t;
    const y = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.atan2(y2 - y1, x2 - x1) + (i % 2 ? 0.5 : -0.5));
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 5.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

export function drawBookSpine(ctx, x, y, w, h, color, label = null, highlighted = false) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(x, y, 3, h);
  ctx.strokeStyle = highlighted ? PALETTE.brassBright : 'rgba(0,0,0,0.45)';
  ctx.lineWidth = highlighted ? 2.5 : 1;
  ctx.strokeRect(x, y, w, h);
  if (highlighted) {
    ctx.fillStyle = 'rgba(238,210,122,0.20)';
    ctx.fillRect(x, y, w, h);
  }
  if (label) {
    ctx.fillStyle = highlighted ? PALETTE.brassBright : PALETTE.bone;
    ctx.font = '700 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(label, 0, 4);
    ctx.restore();
    ctx.textAlign = 'left';
  }
}

export function drawSteamCurl(ctx, x, y, time, phase = 0) {
  ctx.strokeStyle = 'rgba(220,235,232,0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    const px = x + Math.sin(t * 5 + time * 0.004 + phase) * 7 * t;
    const py = y - t * 52;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
}
