// Procedural inventory icons: every tool drawn as the small object it is —
// a key looks like a key, a lit candle carries its flame — so the bottom
// bar reads as a row of things in your pockets, not two-letter stamps.
// Each icon is drawn inside a 34x26 box centred on (cx, cy); the caller
// adds the name label underneath.
import { PALETTE } from './palette.js';
import { drawGear } from './render-props.js';

function line(ctx, x1, y1, x2, y2, color, width = 2.4) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function blob(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function ring(ctx, x, y, r, color, width = 2.6) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
}

const ICONS = {
  // slim blade with a brass handle, diagonal
  'letter-opener'(ctx, cx, cy) {
    line(ctx, cx - 11, cy + 9, cx + 3, cy - 5, '#c8ccd2', 4);
    line(ctx, cx + 3, cy - 5, cx + 12, cy - 11, '#e8ecf0', 2.6);
    line(ctx, cx - 13, cy + 11, cx - 8, cy + 6, PALETTE.brassDark, 5);
    blob(ctx, cx - 13, cy + 11, 3, 3, PALETTE.brass);
  },
  chalk(ctx, cx, cy) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.5);
    ctx.fillStyle = PALETTE.bone;
    ctx.fillRect(-13, -3.4, 26, 6.8);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(-13, 1.2, 26, 2.2);
    ctx.fillStyle = '#fff8e8';
    ctx.beginPath();
    ctx.moveTo(13, -3.4); ctx.lineTo(17, 0); ctx.lineTo(13, 3.4);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    blob(ctx, cx - 10, cy + 10, 2, 1.4, 'rgba(232,220,192,0.7)');
    blob(ctx, cx + 6, cy + 11, 1.6, 1.2, 'rgba(232,220,192,0.55)');
  },
  matches(ctx, cx, cy) {
    ctx.fillStyle = '#7a4a2a';
    ctx.fillRect(cx - 13, cy - 4, 26, 15);
    ctx.fillStyle = '#9a6238';
    ctx.fillRect(cx - 13, cy - 4, 26, 5);
    ctx.fillStyle = PALETTE.bone;
    ctx.font = '700 7px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MATCH', cx, cy + 9);
    ctx.textAlign = 'left';
    for (const dx of [-7, 0, 7]) {
      line(ctx, cx + dx, cy - 4, cx + dx + 2, cy - 12, '#d9b878', 2);
      blob(ctx, cx + dx + 2, cy - 13, 2.2, 2.8, PALETTE.rivalRed);
    }
  },
  candle(ctx, cx, cy) {
    ctx.fillStyle = '#e6d7b8';
    ctx.fillRect(cx - 6, cy - 8, 12, 19);
    ctx.fillStyle = '#cbb98f';
    ctx.fillRect(cx - 6, cy - 8, 4, 19);
    blob(ctx, cx, cy - 8, 6, 2.4, '#f4ead2');
    line(ctx, cx, cy - 8, cx, cy - 13, '#2a1c12', 1.8);
    blob(ctx, cx - 6, cy + 2, 2, 4, '#e6d7b8'); // wax drip
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(cx - 10, cy + 11, 20, 3);
  },
  'lit-candle'(ctx, cx, cy, time = 0) {
    const glow = ctx.createRadialGradient(cx, cy - 14, 1, cx, cy - 14, 20);
    glow.addColorStop(0, 'rgba(255,184,77,0.75)');
    glow.addColorStop(1, 'rgba(255,184,77,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy - 14, 20, 0, Math.PI * 2);
    ctx.fill();
    ICONS.candle(ctx, cx, cy + 2);
    const flicker = Math.sin(time * 0.02 + cx) * 1.2;
    blob(ctx, cx + flicker, cy - 14, 3.6, 7.5, PALETTE.candleGlow);
    blob(ctx, cx + flicker, cy - 11, 1.8, 3.6, '#fff3d6');
  },
  tweezers(ctx, cx, cy) {
    line(ctx, cx - 3, cy - 12, cx - 8, cy + 12, '#c8ccd2', 2.6);
    line(ctx, cx + 3, cy - 12, cx + 8, cy + 12, '#aab0b8', 2.6);
    line(ctx, cx - 3, cy - 12, cx + 3, cy - 12, '#c8ccd2', 3.4);
    line(ctx, cx - 5.6, cy + 2, cx + 5.6, cy + 2, 'rgba(0,0,0,0.35)', 1.6);
  },
  mirror(ctx, cx, cy) {
    const glass = ctx.createLinearGradient(cx - 10, cy - 14, cx + 10, cy + 6);
    glass.addColorStop(0, '#d8ecea');
    glass.addColorStop(0.55, '#8fb8b4');
    glass.addColorStop(1, '#5e8a86');
    ctx.fillStyle = glass;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 4, 10, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    ctx.stroke();
    line(ctx, cx - 6, cy - 11, cx + 2, cy - 1, 'rgba(255,255,255,0.75)', 2.6);
    line(ctx, cx, cy + 8, cx, cy + 14, PALETTE.brassDark, 4.4);
    blob(ctx, cx, cy + 14, 3, 2.4, PALETTE.brass);
  },
  screwdriver(ctx, cx, cy) {
    line(ctx, cx - 2, cy + 2, cx + 12, cy - 11, '#c8ccd2', 3.2);
    line(ctx, cx + 12, cy - 11, cx + 14, cy - 13, '#e8ecf0', 4.4);
    ctx.save();
    ctx.translate(cx - 7, cy + 7);
    ctx.rotate(-Math.PI / 4);
    ctx.fillStyle = '#7a3040';
    ctx.fillRect(-9, -4.6, 18, 9.2);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(-9, -4.6, 18, 3);
    ctx.restore();
  },
  'pocket-watch'(ctx, cx, cy) {
    ring(ctx, cx, cy - 13, 3.4, PALETTE.brass, 2.2);
    line(ctx, cx, cy - 10, cx, cy - 6, PALETTE.brass, 3);
    blob(ctx, cx, cy + 3, 11.5, 11.5, PALETTE.bone);
    ring(ctx, cx, cy + 3, 11.5, PALETTE.brass, 3.2);
    line(ctx, cx, cy + 3, cx, cy - 4, PALETTE.ink, 2.2); // to twelve
    line(ctx, cx, cy + 3, cx - 6, cy + 7, PALETTE.ink, 2.8); // stopped near six… seven-ish
    blob(ctx, cx, cy + 3, 1.8, 1.8, PALETTE.brassDark);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      blob(ctx, cx + Math.cos(a) * 8.6, cy + 3 + Math.sin(a) * 8.6, 1.1, 1.1, PALETTE.ink);
    }
  },
  ribbon(ctx, cx, cy) {
    ctx.strokeStyle = '#c9b458';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx - 14, cy + 8);
    ctx.bezierCurveTo(cx - 6, cy - 10, cx + 8, cy + 12, cx + 14, cy - 6);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(28,23,16,0.65)';
    ctx.lineWidth = 1.6;
    for (const [kx, ky] of [[-11, 2], [-2, -1], [6, 4], [12, -3]]) {
      line(ctx, cx + kx, cy + ky - 3, cx + kx, cy + ky + 3, 'rgba(28,23,16,0.65)', 1.6);
    }
    blob(ctx, cx - 14, cy + 8, 2.6, 2.6, PALETTE.rivalRed);
  },
  'oil-can'(ctx, cx, cy) {
    ctx.fillStyle = '#4a6a72';
    ctx.beginPath();
    ctx.moveTo(cx - 9, cy + 12);
    ctx.lineTo(cx - 9, cy - 2);
    ctx.quadraticCurveTo(cx - 9, cy - 9, cx - 2, cy - 9);
    ctx.lineTo(cx + 5, cy - 9);
    ctx.quadraticCurveTo(cx + 9, cy - 9, cx + 9, cy - 2);
    ctx.lineTo(cx + 9, cy + 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.fillRect(cx - 9, cy - 2, 4, 14);
    line(ctx, cx + 4, cy - 9, cx + 13, cy - 15, PALETTE.brass, 2.6); // spout
    blob(ctx, cx + 14, cy - 12, 1.8, 2.6, PALETTE.candleGlow); // oil drop
    ctx.fillStyle = PALETTE.bone;
    ctx.font = '700 7px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('OIL', cx, cy + 7);
    ctx.textAlign = 'left';
  },
  'iron-file'(ctx, cx, cy) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.62);
    ctx.fillStyle = '#9aa2ac';
    ctx.fillRect(-3, -15, 6, 20);
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(-3, -13 + i * 3.2);
      ctx.lineTo(3, -10.4 + i * 3.2);
      ctx.stroke();
    }
    ctx.fillStyle = '#5a3a22';
    ctx.fillRect(-4.4, 5, 8.8, 11);
    ctx.restore();
  },
  'brass-key'(ctx, cx, cy) {
    ring(ctx, cx - 8, cy - 4, 6, PALETTE.brassBright, 3.2);
    line(ctx, cx - 3, cy + 1, cx + 12, cy + 10, PALETTE.brassBright, 3.4);
    line(ctx, cx + 8, cy + 7.6, cx + 10, cy + 13, PALETTE.brassBright, 3);
    line(ctx, cx + 12, cy + 10, cx + 14, cy + 5.4, PALETTE.brassBright, 3);
  },
  'winding-key'(ctx, cx, cy) {
    // butterfly bow: two wings either side of the stem
    blob(ctx, cx - 8, cy - 7, 7, 5, PALETTE.brass);
    blob(ctx, cx + 8, cy - 7, 7, 5, PALETTE.brass);
    blob(ctx, cx - 8, cy - 7, 3.4, 2.2, '#1d2f32');
    blob(ctx, cx + 8, cy - 7, 3.4, 2.2, '#1d2f32');
    line(ctx, cx, cy - 7, cx, cy + 9, PALETTE.brassBright, 4);
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(cx - 4, cy + 9, 8, 5);
    ctx.fillStyle = '#1d2f32';
    ctx.fillRect(cx - 1.6, cy + 10.4, 3.2, 2.4);
  },
  lens(ctx, cx, cy) {
    const glass = ctx.createRadialGradient(cx - 4, cy - 8, 1, cx, cy - 4, 12);
    glass.addColorStop(0, 'rgba(230,245,245,0.95)');
    glass.addColorStop(1, 'rgba(127,181,173,0.55)');
    ctx.fillStyle = glass;
    ctx.beginPath();
    ctx.arc(cx - 2, cy - 4, 10.5, 0, Math.PI * 2);
    ctx.fill();
    ring(ctx, cx - 2, cy - 4, 10.5, PALETTE.brass, 3.4);
    line(ctx, cx - 8, cy - 10, cx - 3, cy - 4, 'rgba(255,255,255,0.85)', 2.6);
    line(ctx, cx + 5, cy + 3, cx + 13, cy + 12, '#5a3a22', 4.6);
  },
  'heart-gear'(ctx, cx, cy, time = 0) {
    const glow = ctx.createRadialGradient(cx, cy, 1, cx, cy, 19);
    glow.addColorStop(0, 'rgba(238,210,122,0.5)');
    glow.addColorStop(1, 'rgba(238,210,122,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, 19, 0, Math.PI * 2);
    ctx.fill();
    drawGear(ctx, cx, cy, 13, 9, PALETTE.brassBright, time * 0.0006);
    blob(ctx, cx, cy, 3.2, 3.2, PALETTE.rivalRed);
  },
};

export function drawItemIcon(ctx, itemId, cx, cy, time = 0) {
  const draw = ICONS[itemId];
  if (draw) draw(ctx, cx, cy, time);
}
