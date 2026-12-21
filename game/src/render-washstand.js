// The washstand as its own piece of furniture: marble top, porcelain
// basin, pitcher, towel rail, turned legs, and the hand mirror catching
// firelight. Split from render-room-front.js to keep every file one job.
import { PALETTE } from './palette.js';
import { nameplate } from './draw-helpers.js';

function has(state, item) { return state.items.includes(item); }

// A proper washstand, not a bucket: marble top, porcelain basin with a
// water sheen, a pitcher, a towel on its rail, turned legs, and the hand
// mirror propped behind the basin catching the firelight.
export function drawWashstand(ctx, state, wx, wy, ww, wh, time) {
  const cx = wx + ww / 2;
  // mirror propped behind (until taken) with a firelit sheen
  if (!has(state, 'mirror')) {
    const glass = ctx.createLinearGradient(cx - 18, wy - 6, cx + 18, wy + 40);
    glass.addColorStop(0, '#cfe4e0');
    glass.addColorStop(0.55, '#7fa8a4');
    glass.addColorStop(1, '#4e7470');
    ctx.fillStyle = glass;
    ctx.beginPath();
    ctx.ellipse(cx, wy + 16, 18, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3.4;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 9, wy + 2);
    ctx.lineTo(cx + 3, wy + 20);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,184,77,0.35)';
    ctx.beginPath();
    ctx.ellipse(cx - 7, wy + 28, 6, 4, -0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // wooden stand: top slab, apron, turned legs, lower shelf
  const wood = ctx.createLinearGradient(wx, wy + 44, wx, wy + wh);
  wood.addColorStop(0, '#54402a');
  wood.addColorStop(1, '#2c1e12');
  ctx.fillStyle = wood;
  ctx.fillRect(wx + 2, wy + 46, ww - 4, 10);
  ctx.fillRect(wx + 8, wy + 56, ww - 16, 12);
  for (const lx of [wx + 10, wx + ww - 18]) {
    ctx.fillRect(lx, wy + 56, 8, wh - 56);
    ctx.fillRect(lx - 2, wy + 84, 12, 6); // turning collar
    ctx.fillRect(lx - 2, wy + wh - 8, 12, 8); // foot
  }
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(wx + 12, wy + wh - 26, ww - 24, 7);
  // chamber pot on the lower shelf, discreetly
  ctx.fillStyle = '#c9d4d2';
  ctx.beginPath();
  ctx.ellipse(cx - 18, wy + wh - 32, 15, 8, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillRect(cx - 33, wy + wh - 40, 30, 8);
  // porcelain basin: rim, bowl shading, water with a moving sheen
  ctx.fillStyle = '#eef2f0';
  ctx.beginPath();
  ctx.ellipse(cx - 6, wy + 46, 40, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c3cfcc';
  ctx.beginPath();
  ctx.ellipse(cx - 6, wy + 52, 34, 10, 0, 0, Math.PI);
  ctx.fill();
  const water = ctx.createLinearGradient(cx - 40, wy + 36, cx + 28, wy + 52);
  water.addColorStop(0, '#9fc8c2');
  water.addColorStop(0.6, '#5e9690');
  water.addColorStop(1, '#3d6e6a');
  ctx.fillStyle = water;
  ctx.beginPath();
  ctx.ellipse(cx - 6, wy + 45, 34, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = `rgba(255,255,255,${0.35 + Math.sin(time * 0.004) * 0.15})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(cx - 12, wy + 43, 16, 4.4, -0.12, Math.PI * 1.05, Math.PI * 1.75);
  ctx.stroke();
  // pitcher beside the basin
  const px = wx + ww - 20;
  ctx.fillStyle = '#dfe7e4';
  ctx.beginPath();
  ctx.moveTo(px - 9, wy + 46);
  ctx.quadraticCurveTo(px - 13, wy + 26, px - 6, wy + 20);
  ctx.lineTo(px + 6, wy + 20);
  ctx.quadraticCurveTo(px + 13, wy + 28, px + 9, wy + 46);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.14)';
  ctx.fillRect(px + 3, wy + 21, 6, 25);
  ctx.strokeStyle = '#dfe7e4';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.arc(px + 12, wy + 31, 7, -Math.PI * 0.45, Math.PI * 0.55);
  ctx.stroke();
  ctx.fillStyle = '#7fb5ad';
  ctx.fillRect(px - 7, wy + 30, 14, 3.4); // painted stripe
  // towel on its rail, hanging with a fold
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(wx + 6, wy + 70);
  ctx.lineTo(wx + 34, wy + 70);
  ctx.stroke();
  ctx.fillStyle = '#d9cdb2';
  ctx.fillRect(wx + 10, wy + 70, 20, 40);
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.fillRect(wx + 19, wy + 70, 4, 40);
  ctx.fillStyle = '#8a2f3d';
  ctx.fillRect(wx + 10, wy + 100, 20, 4);
  nameplate(ctx, cx, wy + wh + 4, 'WASHSTAND');
}

