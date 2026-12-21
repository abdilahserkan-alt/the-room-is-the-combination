// The fireplace and its mantel of nine candle stubs — exactly nine,
// because counting them is a third of the first combination. Brickwork,
// logs, embers and layered flames; split from render-room-front.js.
import { PALETTE, FONTS } from './palette.js';
import { drawCandleStub } from './render-props.js';
import { seededRandom } from './draw-helpers.js';
import { HOTSPOT_BY_ID } from './content-hotspots.js';

function rectOf(id) { return HOTSPOT_BY_ID[id].rect; }

export function drawFireplace(ctx, state, time) {
  const [x, y, w, h] = rectOf('fireplace');
  // brickwork: staggered courses, each brick its own fired shade
  const brickRand = seededRandom(31);
  const brickShades = ['#5a342c', '#4a2c28', '#633a30', '#52302a', '#5e3830'];
  for (let row = 0; row < 7; row++) {
    const by = y + 26 + row * 22;
    const offset = row % 2 ? -22 : 0;
    for (let bx = x + offset; bx < x + w; bx += 44) {
      ctx.fillStyle = brickShades[Math.floor(brickRand() * brickShades.length)];
      ctx.fillRect(Math.max(x, bx + 1.5), by + 1.5, Math.min(41, x + w - bx - 3), 19);
      ctx.fillStyle = 'rgba(255,190,130,0.07)';
      ctx.fillRect(Math.max(x, bx + 1.5), by + 1.5, Math.min(41, x + w - bx - 3), 4);
    }
  }
  ctx.fillStyle = 'rgba(20,10,8,0.35)';
  ctx.fillRect(x, y + h - 16, w, 16); // soot at the hearth
  ctx.fillStyle = '#160f0c';
  ctx.beginPath();
  ctx.moveTo(x + 34, y + h);
  ctx.lineTo(x + 34, y + 92);
  ctx.quadraticCurveTo(x + w / 2, y + 52, x + w - 34, y + 92);
  ctx.lineTo(x + w - 34, y + h);
  ctx.closePath();
  ctx.fill();
  // logs with glowing ends, embers, then layered teardrop flames
  for (const [lx, ly, ang] of [[x + 62, y + h - 14, -0.16], [x + 112, y + h - 12, 0.13], [x + 88, y + h - 24, -0.04]]) {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(ang);
    ctx.fillStyle = '#2c1a10';
    ctx.fillRect(-34, -6, 68, 12);
    ctx.fillStyle = '#4a2e1a';
    ctx.fillRect(-34, -6, 68, 4);
    ctx.fillStyle = '#c98a4a';
    ctx.beginPath(); ctx.ellipse(-34, 0, 4.4, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgba(255,110,40,${0.65 + Math.sin(time * 0.009 + lx) * 0.3})`;
    ctx.beginPath(); ctx.ellipse(34, 0, 3.6, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  const emberRand = seededRandom(55);
  for (let i = 0; i < 16; i++) {
    const ex = x + 44 + emberRand() * (w - 88);
    const ey = y + h - 6 - emberRand() * 12;
    ctx.fillStyle = `rgba(255,${120 + Math.floor(emberRand() * 90)},50,${0.5 + Math.sin(time * 0.012 + i * 2.4) * 0.35})`;
    ctx.beginPath(); ctx.arc(ex, ey, 1.8 + emberRand() * 1.8, 0, Math.PI * 2); ctx.fill();
  }
  const rand = seededRandom(9);
  for (let i = 0; i < 9; i++) {
    const fx = x + 50 + rand() * (w - 100);
    const fh = 40 + rand() * 38 + Math.sin(time * 0.013 + i * 2.1) * 7;
    const sway = Math.sin(time * 0.008 + i * 1.7) * 4;
    for (const [scale, color] of [[1, 'rgba(230,90,30,0.75)'], [0.68, 'rgba(255,150,50,0.85)'], [0.4, 'rgba(255,214,130,0.95)']]) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(fx - 12 * scale, y + h - 8);
      ctx.quadraticCurveTo(fx - 13 * scale, y + h - fh * scale * 0.55, fx + sway * scale, y + h - fh * scale);
      ctx.quadraticCurveTo(fx + 13 * scale, y + h - fh * scale * 0.55, fx + 12 * scale, y + h - 8);
      ctx.quadraticCurveTo(fx, y + h - 2, fx - 12 * scale, y + h - 8);
      ctx.fill();
    }
  }
  // mantel + nine candle stubs, exactly nine
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(x - 8, y + 14, w + 16, 14);
  for (let i = 0; i < 9; i++) {
    const cx = x + 18 + i * ((w - 36) / 8);
    const height = 34 - i * 2.4;
    drawCandleStub(ctx, cx, y + 14, height, false, time);
  }
  ctx.fillStyle = 'rgba(13,26,28,0.85)';
  ctx.fillRect(x + w / 2 - 36, y + 34, 72, 17);
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = FONTS.labelSmall;
  ctx.fillText('9 CANDLES', x + w / 2 - 28, y + 47);
}

