// The front of the room: fireplace with its nine candle stubs, the desk and
// its brass keypad drawer, stove, washstand, plant, toolbox, radiator, rug,
// floorboard, cat, globe — plus the hour hand's shadow, which is a clue.
import { PALETTE, FONTS } from './palette.js';
import { drawCandleStub, drawSteamCurl } from './render-props.js';
import { nameplate, seededRandom } from './draw-helpers.js';
import { HOTSPOT_BY_ID } from './content-hotspots.js';
import { shadowTarget } from './rival.js';

function rectOf(id) { return HOTSPOT_BY_ID[id].rect; }
function has(state, item) { return state.items.includes(item); }

export function drawFireplace(ctx, state, time) {
  const [x, y, w, h] = rectOf('fireplace');
  ctx.fillStyle = '#4a2c28';
  ctx.fillRect(x, y + 26, w, h - 26);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 6; row++) {
    ctx.beginPath();
    ctx.moveTo(x, y + 52 + row * 24);
    ctx.lineTo(x + w, y + 52 + row * 24);
    ctx.stroke();
  }
  ctx.fillStyle = '#160f0c';
  ctx.beginPath();
  ctx.moveTo(x + 34, y + h);
  ctx.lineTo(x + 34, y + 92);
  ctx.quadraticCurveTo(x + w / 2, y + 52, x + w - 34, y + 92);
  ctx.lineTo(x + w - 34, y + h);
  ctx.closePath();
  ctx.fill();
  // fire
  const rand = seededRandom(9);
  for (let i = 0; i < 7; i++) {
    const fx = x + 52 + rand() * (w - 104);
    const fh = 34 + rand() * 30 + Math.sin(time * 0.01 + i * 2) * 5;
    ctx.fillStyle = i % 2 ? 'rgba(255,140,50,0.85)' : 'rgba(255,190,80,0.9)';
    ctx.beginPath();
    ctx.ellipse(fx, y + h - fh / 2 - 4, 11, fh / 2, 0, 0, Math.PI * 2);
    ctx.fill();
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

export function drawDeskAndDrawer(ctx, state) {
  const [x, y, w, h] = rectOf('desk');
  const [dx, dy, dw, dh] = rectOf('drawer');
  // desk body
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(x, y + 26, w, h - 26);
  ctx.fillStyle = '#54402a';
  ctx.fillRect(x - 8, y + 14, w + 16, 16);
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
  // drawer front with brass keypad
  ctx.fillStyle = state.flags.drawerOpen ? '#160f0c' : '#46331f';
  ctx.fillRect(dx, dy, dw, dh);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(dx, dy, dw, dh);
  if (state.flags.drawerOpen) {
    ctx.fillStyle = PALETTE.brassBright;
    ctx.font = FONTS.label;
    ctx.textAlign = 'center';
    ctx.fillText(state.flags.drawerEmptied ? 'DRAWER — EMPTY' : 'DRAWER OPEN!', dx + dw / 2, dy + dh / 2 + 4);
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
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(wx + 8, wy + 52, ww - 16, wh - 52);
  ctx.fillStyle = '#d9e2e0';
  ctx.beginPath(); ctx.ellipse(wx + ww / 2, wy + 48, 44, 15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7fb5ad';
  ctx.beginPath(); ctx.ellipse(wx + ww / 2, wy + 46, 36, 11, 0, 0, Math.PI * 2); ctx.fill();
  if (!has(state, 'mirror')) {
    ctx.fillStyle = '#b8d4d0';
    ctx.beginPath(); ctx.ellipse(wx + ww / 2, wy + 16, 17, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    ctx.stroke();
  }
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
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(tx + tw / 2 - 8, ty + 22, 16, 18);
  if (state.flags.toolboxOpen) {
    ctx.fillStyle = PALETTE.brassBright;
    ctx.font = FONTS.labelSmall;
    ctx.fillText('OPEN', tx + tw / 2 - 16, ty + th + 14);
  }
  const [rx, ry, rw, rh] = rectOf('radiator');
  ctx.fillStyle = '#3d4a4d';
  for (let i = 0; i < 8; i++) ctx.fillRect(rx + 6 + i * ((rw - 12) / 8), ry + 8, 13, rh - 16);
  ctx.fillRect(rx, ry + 4, rw, 8);
  ctx.fillRect(rx, ry + rh - 12, rw, 8);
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
export function drawHourShadow(ctx, state, time) {
  const target = shadowTarget(state);
  const [tx, ty, tw, th] = HOTSPOT_BY_ID[target.hotspot].rect;
  const clockCx = 630;
  const clockCy = 214;
  const targetCx = tx + tw / 2;
  const targetCy = ty + th / 2;
  const angle = Math.atan2(targetCy - clockCy, targetCx - clockCx);
  const spread = 0.16;
  const length = Math.hypot(targetCx - clockCx, targetCy - clockCy) + 60;
  ctx.fillStyle = PALETTE.shadowHand;
  ctx.beginPath();
  ctx.moveTo(clockCx, clockCy);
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
