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
  // sleeves hanging at its sides, cuffs worn pale
  for (const side of [-1, 1]) {
    const sleeve = ctx.createLinearGradient(cx + side * 30, y + 60, cx + side * 14, y + 190);
    sleeve.addColorStop(0, '#2c3a54');
    sleeve.addColorStop(1, '#1d2739');
    ctx.fillStyle = sleeve;
    ctx.beginPath();
    ctx.moveTo(cx + side * 17, y + 56);
    ctx.quadraticCurveTo(cx + side * 31, y + 92, cx + side * 29, y + 168);
    ctx.lineTo(cx + side * 17, y + 172);
    ctx.quadraticCurveTo(cx + side * 15, y + 104, cx + side * 10, y + 66);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(232,220,192,0.28)';
    ctx.fillRect(cx + side * 29 - (side > 0 ? 12 : 0), y + 164, 12, 6);
  }
  // cloth folds: dark valleys, one lit ridge where the room's light falls
  ctx.lineWidth = 2;
  for (const [fx, alpha] of [[-15, 0.34], [-6, 0.22], [13, 0.3], [20, 0.2]]) {
    ctx.strokeStyle = `rgba(8,12,20,${alpha})`;
    ctx.beginPath();
    ctx.moveTo(cx + fx, y + 78);
    ctx.bezierCurveTo(cx + fx - 3, y + 124, cx + fx + 3, y + 168, cx + fx - 1, y + 208);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(150,175,215,0.30)';
  ctx.beginPath();
  ctx.moveTo(cx - 19, y + 70);
  ctx.bezierCurveTo(cx - 23, y + 124, cx - 22, y + 172, cx - 24, y + 206);
  ctx.stroke();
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
  // pocket the matches hide in, a letter corner peeking out of it
  ctx.save();
  ctx.translate(cx - 14, y + 156);
  ctx.rotate(-0.14);
  ctx.fillStyle = '#d9c9a3';
  ctx.fillRect(-7, -9, 14, 11);
  ctx.strokeStyle = 'rgba(90,64,32,0.7)';
  ctx.lineWidth = 1;
  ctx.strokeRect(-7, -9, 14, 11);
  ctx.restore();
  ctx.fillStyle = '#2a3850';
  ctx.fillRect(cx - 23, y + 158, 18, 13);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(cx - 23, y + 158, 18, 13);
  ctx.beginPath(); ctx.moveTo(cx - 23, y + 162); ctx.lineTo(cx - 5, y + 162); ctx.stroke();
  // hem shadow where the coat meets the dark
  ctx.fillStyle = 'rgba(5,8,14,0.35)';
  ctx.beginPath();
  ctx.moveTo(cx - 27, y + 200);
  ctx.quadraticCurveTo(cx, y + 212, cx + 27, y + 200);
  ctx.lineTo(cx + 27, y + 212);
  ctx.quadraticCurveTo(cx, y + 220, cx - 27, y + 212);
  ctx.closePath();
  ctx.fill();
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
  // scarf stripes + fringe
  ctx.strokeStyle = 'rgba(238,210,122,0.55)';
  ctx.lineWidth = 2.4;
  for (const sy of [84, 94]) {
    ctx.beginPath();
    ctx.moveTo(cx - 23, y + sy);
    ctx.quadraticCurveTo(cx - 18, y + sy + 5, cx - 11, y + sy + 3);
    ctx.stroke();
  }
  ctx.strokeStyle = '#8a2f3d';
  ctx.lineWidth = 1.8;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(cx - 22 + i * 4, y + 102);
    ctx.lineTo(cx - 23 + i * 4, y + 112);
    ctx.stroke();
  }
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
    ctx.fillStyle = '#141e20';
    ctx.fillRect(x + 22, y + 238, w - 44, 58);
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.lineWidth = 3.5;
    ctx.strokeRect(x + 22, y + 238, w - 44, 58);
    for (let i = 0; i < 3; i++) {
      const dcx = x + 58 + i * 44;
      ctx.fillStyle = PALETTE.bone;
      ctx.beginPath(); ctx.arc(dcx, y + 267, 18, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = PALETTE.brass;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = PALETTE.ink;
      ctx.font = '700 21px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('?', dcx, y + 275);
      ctx.textAlign = 'left';
    }
  }
  nameplate(ctx, x + w / 2, y + h + 10, state.flags.doorOpen ? 'LOCK 3 — DOOR OPEN' : 'LOCK 3 — CHAINED DOOR');
}
