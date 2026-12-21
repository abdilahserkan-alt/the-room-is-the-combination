// The coat stand and the chained door — lock 3, with its bolt and three
// dials that want hours, not numbers.
import { PALETTE, FONTS } from './palette.js';
import { drawChain } from './render-props.js';
import { nameplate } from './draw-helpers.js';
import { HOTSPOT_BY_ID } from './content-hotspots.js';

export function drawCoatStand(ctx) {
  const [x, y, w, h] = HOTSPOT_BY_ID.coat.rect;
  const cx = x + w / 2;
  ctx.strokeStyle = '#241a10';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(cx, y); ctx.lineTo(cx, y + h); ctx.stroke();
  ctx.fillStyle = '#33415e';
  ctx.beginPath();
  ctx.moveTo(cx - 20, y + 52);
  ctx.lineTo(cx + 20, y + 52);
  ctx.lineTo(cx + 26, y + 210);
  ctx.lineTo(cx - 26, y + 210);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1c1710';
  ctx.fillRect(cx - 24, y + 18, 48, 8);
  ctx.fillRect(cx - 15, y - 8, 30, 28);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath(); ctx.arc(cx, y + 40, 4, 0, Math.PI * 2); ctx.fill();
}

export function drawChainedDoor(ctx, state) {
  const [x, y, w, h] = HOTSPOT_BY_ID.door.rect;
  ctx.fillStyle = '#241a10';
  ctx.fillRect(x - 7, y - 7, w + 14, h + 14);
  const doorGrad = ctx.createLinearGradient(x, y, x + w, y);
  doorGrad.addColorStop(0, '#4c3826');
  doorGrad.addColorStop(0.5, '#5d4630');
  doorGrad.addColorStop(1, '#41301f');
  ctx.fillStyle = doorGrad;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(0,0,0,0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 18, y + 20, w - 36, 118);
  ctx.strokeRect(x + 18, y + 158, w - 36, 118);
  for (let i = 1; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(x + (w / 5) * i, y);
    ctx.lineTo(x + (w / 5) * i, y + h);
    ctx.stroke();
  }
  if (state.flags.doorOpen) {
    ctx.fillStyle = 'rgba(255,214,150,0.9)';
    ctx.fillRect(x + w - 16, y, 16, h);
    ctx.fillStyle = PALETTE.goodGreen;
    ctx.font = FONTS.title;
    ctx.textAlign = 'center';
    ctx.fillText('OPEN', x + w / 2, y + 76);
    ctx.textAlign = 'left';
  } else {
    drawChain(ctx, x + 6, y + 108, x + w - 6, y + 168, 30);
    drawChain(ctx, x + 6, y + 196, x + w - 6, y + 140, 22);
    ctx.fillStyle = '#2e3a3d';
    ctx.fillRect(x + 22, y + 238, w - 44, 58);
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x + 22, y + 238, w - 44, 58);
    for (let i = 0; i < 3; i++) {
      const dcx = x + 58 + i * 44;
      ctx.fillStyle = PALETTE.bone;
      ctx.beginPath(); ctx.arc(dcx, y + 267, 17, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = PALETTE.brassDark;
      ctx.stroke();
      ctx.fillStyle = PALETTE.ink;
      ctx.font = '700 17px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('?', dcx, y + 273);
      ctx.textAlign = 'left';
    }
  }
  nameplate(ctx, x + w / 2, y + h + 10, state.flags.doorOpen ? 'THE DOOR — OPEN' : 'CHAINED DOOR — 3 DIALS');
}
