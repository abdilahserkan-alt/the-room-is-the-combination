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
  const coatGrad = ctx.createLinearGradient(cx - 26, y + 52, cx + 26, y + 210);
  coatGrad.addColorStop(0, '#42557a');
  coatGrad.addColorStop(0.5, '#33415e');
  coatGrad.addColorStop(1, '#222e44');
  ctx.fillStyle = coatGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 20, y + 52);
  ctx.quadraticCurveTo(cx, y + 42, cx + 20, y + 52);
  ctx.lineTo(cx + 27, y + 212);
  ctx.quadraticCurveTo(cx, y + 220, cx - 27, y + 212);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(cx, y + 66); ctx.lineTo(cx, y + 210); ctx.stroke();
  ctx.fillStyle = '#26334d';
  ctx.beginPath();
  ctx.moveTo(cx - 13, y + 52); ctx.lineTo(cx, y + 84); ctx.lineTo(cx - 4, y + 52);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx + 13, y + 52); ctx.lineTo(cx, y + 84); ctx.lineTo(cx + 4, y + 52);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.arc(cx + 7, y + 96 + i * 28, 2.8, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.strokeRect(cx - 22, y + 158, 16, 12); // pocket the matches hide in
  // scarf over the hook, hat with a brass-buckled band
  ctx.strokeStyle = '#8a2f3d';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 16, y + 34);
  ctx.quadraticCurveTo(cx - 24, y + 74, cx - 18, y + 104);
  ctx.stroke();
  ctx.strokeStyle = '#6e2434';
  ctx.beginPath();
  ctx.moveTo(cx - 12, y + 36);
  ctx.quadraticCurveTo(cx - 18, y + 70, cx - 13, y + 96);
  ctx.stroke();
  ctx.fillStyle = '#1c1710';
  ctx.fillRect(cx - 24, y + 18, 48, 8);
  ctx.fillRect(cx - 15, y - 8, 30, 28);
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(cx - 15, y + 12, 30, 6);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(cx + 6, y + 12.6, 6, 4.8);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath(); ctx.arc(cx, y + 40, 4, 0, Math.PI * 2); ctx.fill();
}

export function drawChainedDoor(ctx, state, ui = null) {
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
    // the door swings: light widens, and the fallen chain pools on the
    // floorboards where it dropped (animated from ui.chainAnimStart)
    let swing = 1;
    if (ui && !ui.reducedMotion && ui.chainAnimStart !== undefined) {
      const progress = Math.min(1, (ui.time - ui.chainAnimStart) / 900);
      swing = 1 - Math.pow(1 - progress, 3);
    }
    const spill = ctx.createLinearGradient(x + w, y, x + w - 190 * swing, y + h);
    spill.addColorStop(0, `rgba(255,220,160,${0.5 * swing})`);
    spill.addColorStop(1, 'rgba(255,220,160,0)');
    ctx.fillStyle = spill;
    ctx.beginPath();
    ctx.moveTo(x + w, y);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x + w - 190 * swing, y + h + 44);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,214,150,0.92)';
    ctx.fillRect(x + w - 8 - 30 * swing, y, 8 + 30 * swing, h);
    // fallen chains, heaped at the threshold with a bounce as they land
    const drop = Math.min(1, swing * 1.6);
    const bounce = Math.abs(Math.sin(drop * Math.PI * 2.2)) * (1 - drop) * 14;
    const heapY = y + h - 6 - bounce;
    drawChain(ctx, x + 16, heapY - 64 * (1 - drop), x + w - 30, heapY - 10, 16);
    drawChain(ctx, x + 30, heapY - 40 * (1 - drop), x + w - 14, heapY + 2, 12);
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
