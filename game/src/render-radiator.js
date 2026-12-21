// The radiator under the storm window: eight iron columns catching the
// firelight, heat shimmering off the top, and a brass key glinting from
// behind the last column — visible, named by its glint, out of reach.
import { PALETTE } from './palette.js';
import { HOTSPOT_BY_ID } from './content-hotspots.js';

export function drawRadiator(ctx, state, time) {
  const [rx, ry, rw, rh] = HOTSPOT_BY_ID.radiator.rect;
  // wall shadow + heat shimmer rising off the iron
  ctx.fillStyle = 'rgba(0,0,0,0.30)';
  ctx.fillRect(rx + 8, ry + 12, rw, rh - 6);
  ctx.strokeStyle = 'rgba(255,190,120,0.16)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 4; i++) {
    const hx = rx + 26 + i * 42;
    const sway = Math.sin(time * 0.004 + i * 1.7) * 4;
    ctx.beginPath();
    ctx.moveTo(hx, ry - 2);
    ctx.bezierCurveTo(hx + sway, ry - 16, hx - sway, ry - 28, hx + sway * 0.6, ry - 40);
    ctx.stroke();
  }
  for (let i = 0; i < 8; i++) {
    const colX = rx + 6 + i * ((rw - 12) / 8);
    const colGrad = ctx.createLinearGradient(colX, ry, colX + 14, ry);
    colGrad.addColorStop(0, '#2c383b');
    colGrad.addColorStop(0.42, '#5a6d70');
    colGrad.addColorStop(0.62, '#43565a');
    colGrad.addColorStop(1, '#232e30');
    ctx.fillStyle = colGrad;
    ctx.beginPath();
    ctx.roundRect(colX, ry + 8, 14, rh - 16, 6);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,170,90,0.13)'; // firelight on the iron
    ctx.fillRect(colX + 2, ry + 12, 3, rh - 24);
    // column caps + a whisper of rust at the joints
    ctx.fillStyle = 'rgba(200,215,218,0.20)';
    ctx.beginPath(); ctx.ellipse(colX + 7, ry + 13, 5.5, 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(150,84,44,0.35)';
    ctx.beginPath(); ctx.ellipse(colX + 7, ry + rh - 16, 5, 2.6, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#334145';
  ctx.fillRect(rx, ry + 4, rw, 8);
  ctx.fillRect(rx, ry + rh - 12, rw, 8);
  // feet and the pipe dropping to the floorboards
  ctx.fillStyle = '#232e30';
  ctx.fillRect(rx + 12, ry + rh - 6, 12, 10);
  ctx.fillRect(rx + rw - 24, ry + rh - 6, 12, 10);
  ctx.strokeStyle = '#3d4c4f';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(rx + rw - 18, ry + rh - 8);
  ctx.lineTo(rx + rw - 18, ry + rh + 6);
  ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(rx + rw / 2, ry + rh + 8, rw / 2, 6, 0, 0, Math.PI * 2); ctx.fill();
  // valve wheel
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(rx + rw - 4, ry + 16, 8, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(rx + rw - 12, ry + 16); ctx.lineTo(rx + rw + 4, ry + 16);
  ctx.moveTo(rx + rw - 4, ry + 8); ctx.lineTo(rx + rw - 4, ry + 24);
  ctx.stroke();
  if (!state.items.includes('brass-key')) {
    // the brass key itself, peeking from behind the last column, glinting
    const glint = 0.55 + Math.sin(time * 0.006) * 0.45;
    const kx = rx + rw - 16;
    const ky = ry + rh - 8;
    ctx.strokeStyle = `rgba(238,210,122,${glint})`;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(kx, ky - 8, 5.5, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(kx + 3, ky - 4);
    ctx.lineTo(kx + 11, ky + 5);
    ctx.moveTo(kx + 8, ky + 2);
    ctx.lineTo(kx + 13, ky - 1);
    ctx.stroke();
  }
}
