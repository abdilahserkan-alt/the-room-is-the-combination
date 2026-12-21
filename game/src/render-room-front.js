// The front of the room: fireplace with its nine candle stubs, the desk and
// its brass keypad drawer, stove, washstand, plant, toolbox, radiator, rug,
// floorboard, cat, globe — plus the hour hand's shadow, which is a clue.
import { PALETTE, FONTS } from './palette.js';
import { drawSteamCurl } from './render-props.js';
import { nameplate, seededRandom } from './draw-helpers.js';
import { HOTSPOT_BY_ID } from './content-hotspots.js';
import { shadowTarget, SHADOW_TARGETS } from './rival.js';
import { drawWashstand } from './render-washstand.js';
export { drawFireplace } from './render-hearth.js';

function rectOf(id) { return HOTSPOT_BY_ID[id].rect; }
function has(state, item) { return state.items.includes(item); }

export function drawDeskAndDrawer(ctx, state, ui = null) {
  const [x, y, w, h] = rectOf('desk');
  const [dx, dy, dw, dh] = rectOf('drawer');
  // desk body
  const deskWood = ctx.createLinearGradient(x, y, x, y + h);
  deskWood.addColorStop(0, '#46331f');
  deskWood.addColorStop(1, '#2c1e12');
  ctx.fillStyle = deskWood;
  ctx.fillRect(x, y + 26, w, h - 26);
  // wood grain across the desk front
  ctx.strokeStyle = 'rgba(20,12,6,0.35)';
  ctx.lineWidth = 1.4;
  const grainRand = seededRandom(71);
  for (let i = 0; i < 9; i++) {
    const gy = y + 38 + i * 12 + grainRand() * 5;
    ctx.beginPath();
    ctx.moveTo(x + 6, gy);
    ctx.bezierCurveTo(x + w * 0.3, gy + 3, x + w * 0.7, gy - 3, x + w - 6, gy + 1);
    ctx.stroke();
  }
  ctx.fillStyle = '#5d4630';
  ctx.fillRect(x - 8, y + 14, w + 16, 16);
  ctx.fillStyle = 'rgba(255,214,150,0.16)';
  ctx.fillRect(x - 8, y + 14, w + 16, 3);
  ctx.fillStyle = '#2c1e12';
  ctx.fillRect(x + 14, y + h - 26, 16, 26);
  ctx.fillRect(x + w - 30, y + h - 26, 16, 26);
  // note + ledger on top
  ctx.fillStyle = PALETTE.paper;
  ctx.save();
  ctx.translate(x + 68, y + 10);
  ctx.rotate(-0.06);
  ctx.fillRect(-62, -17, 124, 36);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '700 10.5px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('EVERY LOCK YOU OPEN', 0, -2);
  ctx.fillText('RE-LOCKS ANOTHER', 0, 12);
  ctx.restore();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#5e2430';
  ctx.fillRect(x + w - 118, y - 4, 74, 20);
  ctx.fillStyle = PALETTE.bone;
  ctx.font = FONTS.labelSmall;
  ctx.fillText('LEDGER', x + w - 102, y + 10);
  if (!has(state, 'letter-opener')) {
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x + 196, y + 10); ctx.lineTo(x + 246, y + 2); ctx.stroke();
  }
  if (!has(state, 'chalk')) {
    ctx.fillStyle = PALETTE.bone;
    ctx.fillRect(x + 262, y + 6, 26, 6);
  }
  // drawer front with brass keypad; when open it slides toward the player
  let slide = 0;
  if (state.flags.drawerOpen) {
    slide = 16;
    if (ui && !ui.reducedMotion && ui.drawerAnimStart !== undefined) {
      const progress = Math.min(1, (ui.time - ui.drawerAnimStart) / 650);
      slide = 16 * (1 - Math.pow(1 - progress, 3));
    }
  }
  if (slide > 0) {
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(dx + 4, dy + dh - 2, dw, 12); // shadow under the slid drawer
    ctx.fillStyle = '#241a10';
    ctx.fillRect(dx, dy + slide * 0.55, dw, dh - slide * 0.55); // drawer box sides
  }
  ctx.fillStyle = state.flags.drawerOpen ? '#1e150c' : '#46331f';
  ctx.fillRect(dx, dy + slide, dw, dh);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(dx, dy + slide, dw, dh);
  if (state.flags.drawerOpen) {
    ctx.fillStyle = PALETTE.brassBright;
    ctx.font = FONTS.label;
    ctx.textAlign = 'center';
    ctx.fillText(state.flags.drawerEmptied ? 'DRAWER — EMPTY' : 'DRAWER OPEN!', dx + dw / 2, dy + slide + dh / 2 + 4);
    ctx.textAlign = 'left';
  } else {
    // keypad grid
    const kx = dx + dw - 58;
    ctx.fillStyle = '#1c1710';
    ctx.fillRect(kx, dy + 8, 48, dh - 16);
    ctx.strokeStyle = PALETTE.brass;
    ctx.strokeRect(kx, dy + 8, 48, dh - 16);
    ctx.fillStyle = PALETTE.brassBright;
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        ctx.beginPath();
        ctx.arc(kx + 10 + c * 14, dy + 18 + r * 13, 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.fillStyle = PALETTE.bone;
    ctx.font = FONTS.label;
    ctx.fillText('KEYPAD', dx + 14, dy + 26);
    ctx.font = FONTS.labelSmall;
    ctx.fillStyle = PALETTE.textDim;
    ctx.fillText(state.flags.drawerCodeKnown ? 'code: 7 · 4 · 9 ?' : 'count the room…', dx + 14, dy + 44);
  }
  nameplate(ctx, dx + dw / 2, dy + dh + 8, 'LOCK 1 — KEYPAD DRAWER');
}

export function drawStoveAndWashstand(ctx, state, time) {
  const [x, y, w, h] = rectOf('stove');
  ctx.fillStyle = '#232a2c';
  ctx.fillRect(x + 12, y + 44, w - 24, h - 44);
  ctx.fillStyle = '#313d40';
  ctx.fillRect(x + 4, y + 34, w - 8, 14);
  ctx.fillRect(x + w / 2 - 9, y - 6, 18, 44);
  // fire door
  ctx.fillStyle = '#160f0c';
  ctx.fillRect(x + 38, y + 84, w - 76, 48);
  ctx.fillStyle = 'rgba(255,150,60,0.9)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + 116, 18, 12 + Math.sin(time * 0.012) * 3, 0, 0, Math.PI * 2);
  ctx.fill();
  // teapot + steam
  const tx = x + w / 2;
  ctx.fillStyle = '#7a8b8f';
  ctx.beginPath(); ctx.ellipse(tx, y + 20, 30, 17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(tx + 24, y + 16); ctx.lineTo(tx + 44, y + 4); ctx.lineTo(tx + 28, y + 26); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#7a8b8f';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(tx - 30, y + 18, 12, Math.PI * 0.4, Math.PI * 1.5); ctx.stroke();
  drawSteamCurl(ctx, tx + 42, y + 2, time, 0);
  drawSteamCurl(ctx, tx + 36, y + 4, time, 2.2);
  if (!state.flags.grateOpen) {
    ctx.strokeStyle = 'rgba(160,170,175,0.6)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(x + 20 + i * 30, y + h - 22);
      ctx.lineTo(x + 20 + i * 30, y + h - 4);
      ctx.stroke();
    }
  }
  const [wx, wy, ww, wh] = rectOf('washstand');
  drawWashstand(ctx, state, wx, wy, ww, wh, time);
}

export function drawPlantToolboxRadiator(ctx, state, time) {
  const [x, y, w, h] = rectOf('plant');
  ctx.fillStyle = '#6b3a2a';
  ctx.beginPath();
  ctx.moveTo(x + 12, y + 66); ctx.lineTo(x + w - 12, y + 66);
  ctx.lineTo(x + w - 20, y + h); ctx.lineTo(x + 20, y + h);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#2c4a34';
  ctx.lineWidth = 5;
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.34 + Math.sin(time * 0.0016 + i) * 0.03;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y + 68);
    ctx.quadraticCurveTo(
      x + w / 2 + Math.cos(a) * 30, y + 68 + Math.sin(a) * 34,
      x + w / 2 + Math.cos(a) * 44, y + 68 + Math.sin(a) * 58,
    );
    ctx.stroke();
  }
  const [tx, ty, tw, th] = rectOf('toolbox');
  ctx.fillStyle = '#5e2430';
  ctx.fillRect(tx, ty + 18, tw, th - 18);
  ctx.fillStyle = '#7a3040';
  ctx.fillRect(tx, ty + 8, tw, 16);
  ctx.strokeStyle = '#2c1e12';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(tx + tw / 2, ty + 10, 20, Math.PI, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(tx + 14, ty + 8, 9, th - 8);
  ctx.fillRect(tx + tw - 23, ty + 8, 9, th - 8);
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.fillRect(tx, ty + 24, tw, 4);
  ctx.fillStyle = '#c8ccd2';
  for (const [rvx, rvy] of [[tx + 7, ty + 30], [tx + tw - 7, ty + 30], [tx + 7, ty + th - 9], [tx + tw - 7, ty + th - 9]]) {
    ctx.beginPath(); ctx.arc(rvx, rvy, 2.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(tx + tw / 2 - 8, ty + 22, 16, 18);
  ctx.fillStyle = '#241a10';
  ctx.beginPath(); ctx.arc(tx + tw / 2, ty + 29, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(tx + tw / 2 - 1.6, ty + 29, 3.2, 7);
  if (state.flags.toolboxOpen) {
    ctx.fillStyle = PALETTE.brassBright;
    ctx.font = FONTS.labelSmall;
    ctx.fillText('OPEN', tx + tw / 2 - 16, ty + th + 14);
  }
  const [rx, ry, rw, rh] = rectOf('radiator');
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
  }
  ctx.fillStyle = '#334145';
  ctx.fillRect(rx, ry + 4, rw, 8);
  ctx.fillRect(rx, ry + rh - 12, rw, 8);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(rx + rw - 4, ry + 16, 8, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(rx + rw - 12, ry + 16); ctx.lineTo(rx + rw + 4, ry + 16);
  ctx.moveTo(rx + rw - 4, ry + 8); ctx.lineTo(rx + rw - 4, ry + 24);
  ctx.stroke();
  if (!has(state, 'brass-key')) {
    const glint = 0.55 + Math.sin(time * 0.006) * 0.45;
    ctx.fillStyle = `rgba(238,210,122,${glint})`;
    ctx.beginPath(); ctx.arc(rx + rw - 16, ry + rh - 6, 5, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawRugFloorboardCatGlobe(ctx, state, time) {
  const [x, y, w, h] = rectOf('rug');
  ctx.fillStyle = PALETTE.rugRed;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = PALETTE.rugGold;
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 8, y + 6, w - 16, h - 12);
  ctx.strokeStyle = 'rgba(169,126,63,0.5)';
  ctx.lineWidth = 1.6;
  for (let dx = x + 34; dx < x + w - 20; dx += 34) {
    if (Math.abs(dx - (x + w / 2)) < 44) continue;
    ctx.beginPath();
    ctx.moveTo(dx, y + 14);
    ctx.lineTo(dx + 11, y + h / 2);
    ctx.lineTo(dx, y + h - 14);
    ctx.lineTo(dx - 11, y + h / 2);
    ctx.closePath();
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(217,201,163,0.65)';
  ctx.lineWidth = 2;
  for (let fy = y + 6; fy < y + h - 4; fy += 7) {
    ctx.beginPath(); ctx.moveTo(x - 9, fy); ctx.lineTo(x, fy + 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + w, fy + 2); ctx.lineTo(x + w + 9, fy); ctx.stroke();
  }
  // woven clock motif: hands at seven, eight, nine
  const cx = x + w / 2;
  const cy = y + h / 2;
  ctx.strokeStyle = PALETTE.bone;
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.stroke();
  for (const hour of [7, 8, 9]) {
    const a = ((hour % 12) / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * 20, cy + Math.sin(a) * 20);
    ctx.stroke();
  }
  const [fx, fy, fw, fh] = rectOf('floorboard');
  ctx.fillStyle = state.flags.floorboardFound ? '#6b4f30' : PALETTE.floorWoodLight;
  ctx.fillRect(fx, fy, fw, fh);
  ctx.strokeStyle = state.hour >= 8 ? PALETTE.brassBright : 'rgba(0,0,0,0.5)';
  ctx.lineWidth = state.hour >= 8 ? 3 : 2;
  ctx.strokeRect(fx, fy, fw, fh);
  ctx.fillStyle = '#c8ccd2';
  for (const [nx, ny] of [[fx + 10, fy + 10], [fx + fw - 10, fy + 10], [fx + 10, fy + fh - 10], [fx + fw - 10, fy + fh - 10]]) {
    ctx.beginPath(); ctx.arc(nx, ny, 3.4, 0, Math.PI * 2); ctx.fill();
  }
  if (state.hour >= 8 && !has(state, 'heart-gear')) {
    ctx.fillStyle = PALETTE.brassBright;
    ctx.font = FONTS.labelSmall;
    ctx.fillText('8:00 SHADOW → THIS BOARD', fx - 16, fy - 8);
  }
  // cat, asleep, unbothered
  const [kx, ky, kw] = rectOf('cat');
  const breathe = Math.sin(time * 0.0022) * 1.6;
  ctx.fillStyle = '#454552';
  ctx.beginPath(); ctx.ellipse(kx + kw / 2, ky + 30, 42, 17 + breathe, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(kx + kw / 2 - 38, ky + 24, 15, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(kx + kw / 2 - 50, ky + 14); ctx.lineTo(kx + kw / 2 - 46, ky + 2); ctx.lineTo(kx + kw / 2 - 38, ky + 12);
  ctx.moveTo(kx + kw / 2 - 34, ky + 12); ctx.lineTo(kx + kw / 2 - 28, ky + 2); ctx.lineTo(kx + kw / 2 - 24, ky + 14);
  ctx.fill();
  ctx.strokeStyle = '#2c2c34';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(kx + kw / 2 + 40, ky + 34);
  ctx.quadraticCurveTo(kx + kw / 2 + 58, ky + 22, kx + kw / 2 + 46, ky + 8);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath(); ctx.arc(kx + kw / 2 - 34, ky + 38, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(184,212,208,0.8)';
  ctx.font = '700 15px Georgia, serif';
  ctx.fillText('z', kx + kw / 2 - 56, ky + 8 + Math.sin(time * 0.003) * 2);
  ctx.font = '700 11px Georgia, serif';
  ctx.fillText('z', kx + kw / 2 - 64, ky + 16);
  // globe
  const [gx, gy, gw] = rectOf('globe');
  const gcx = gx + gw / 2;
  ctx.fillStyle = '#27484a';
  ctx.beginPath(); ctx.arc(gcx, gy + 34, 32, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7a9a5e';
  ctx.beginPath(); ctx.ellipse(gcx - 12, gy + 24, 13, 9, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(gcx + 14, gy + 44, 11, 8, -0.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(gcx, gy + 34, 36, Math.PI * 0.15, Math.PI * 1.05); ctx.stroke();
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(gcx - 4, gy + 66, 8, 14);
  ctx.fillRect(gcx - 22, gy + 78, 44, 6);
  ctx.fillStyle = PALETTE.rivalRedBright;
  ctx.beginPath(); ctx.arc(gcx + 6, gy + 30, 3.4, 0, Math.PI * 2); ctx.fill();
}

// The hour hand's shadow: a dark wedge from the clock face to whatever the
// room is pointing at this hour, with a brass ring on the target.
export function drawHourShadow(ctx, state, time, ui = null) {
  const target = shadowTarget(state);
  const [tx, ty, tw, th] = HOTSPOT_BY_ID[target.hotspot].rect;
  const clockCx = 630;
  const clockCy = 214;
  const targetCx = tx + tw / 2;
  const targetCy = ty + th / 2;
  let angle = Math.atan2(targetCy - clockCy, targetCx - clockCx);
  // when a lock winds the clock, the shadow SWEEPS across the room to its
  // new target with the hour hand, instead of jumping
  if (ui && ui.hourFrom !== undefined && ui.hourFrom !== state.hour && !ui.reducedMotion) {
    const prev = SHADOW_TARGETS[ui.hourFrom] ?? target;
    const [px, py, pw, ph] = HOTSPOT_BY_ID[prev.hotspot].rect;
    const prevAngle = Math.atan2(py + ph / 2 - clockCy, px + pw / 2 - clockCx);
    const progress = Math.min(1, (ui.time - ui.hourAnimStart) / 1100);
    const eased = 1 - Math.pow(1 - progress, 3);
    angle = prevAngle + (angle - prevAngle) * eased;
  }
  const spread = 0.16;
  const length = Math.hypot(targetCx - clockCx, targetCy - clockCy) + 60;
  ctx.fillStyle = PALETTE.shadowHand;
  ctx.beginPath();
  ctx.moveTo(clockCx + Math.cos(angle) * 84, clockCy + Math.sin(angle) * 84);
  ctx.lineTo(clockCx + Math.cos(angle - spread) * length, clockCy + Math.sin(angle - spread) * length);
  ctx.lineTo(clockCx + Math.cos(angle + spread) * length, clockCy + Math.sin(angle + spread) * length);
  ctx.closePath();
  ctx.fill();
  const pulse = 3 + Math.sin(time * 0.005) * 1.6;
  ctx.strokeStyle = PALETTE.brassBright;
  ctx.lineWidth = 2.5;
  ctx.setLineDash([8, 6]);
  ctx.strokeRect(tx - pulse, ty - pulse, tw + pulse * 2, th + pulse * 2);
  ctx.setLineDash([]);
}
