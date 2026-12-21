// The back wall of the clockmaker's room: storm window, calendar, hanging
// keys, bookshelf, workbench gears, the great clock, painting over the dial
// safe, coat stand, and the chained door. Countable props are exact:
// 4 keys, 7 gears — the room is the combination, drawn honestly.
import { PALETTE, FONTS } from './palette.js';
import { drawGear, drawKey, drawBookSpine } from './render-props.js';
import { nameplate, seededRandom } from './draw-helpers.js';
import { HOTSPOT_BY_ID } from './content-hotspots.js';

function rectOf(id) { return HOTSPOT_BY_ID[id].rect; }

export function drawWallsAndFloor(ctx) {
  const wall = ctx.createLinearGradient(0, 88, 0, 688);
  wall.addColorStop(0, PALETTE.wallMid);
  wall.addColorStop(0.72, PALETTE.wallDeep);
  wall.addColorStop(1, '#0e1c1e');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 88, 1280, 600);
  // wall panels
  ctx.strokeStyle = 'rgba(127,181,173,0.13)';
  ctx.lineWidth = 2;
  for (let x = 32; x < 1280; x += 156) ctx.strokeRect(x, 104, 132, 470);
  // floor boards
  ctx.fillStyle = PALETTE.floorWood;
  ctx.fillRect(0, 600, 1280, 88);
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.lineWidth = 2;
  for (let x = -40; x < 1320; x += 92) {
    ctx.beginPath(); ctx.moveTo(x, 600); ctx.lineTo(x - 26, 688); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,214,150,0.05)';
  ctx.fillRect(0, 600, 1280, 10);
  // skirting
  ctx.fillStyle = '#0b1517';
  ctx.fillRect(0, 592, 1280, 10);
}

export function drawStormWindow(ctx, state, time) {
  const [x, y, w, h] = rectOf('window');
  ctx.fillStyle = '#241a10';
  ctx.fillRect(x - 6, y - 6, w + 12, h + 12);
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, PALETTE.stormSky);
  sky.addColorStop(0.75, '#31465a');
  sky.addColorStop(1, '#1d3a42');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  // drowned street + tide
  ctx.fillStyle = 'rgba(93,125,148,0.75)';
  const tideY = y + h - 34 - state.rivalMinutes * 0.55;
  ctx.fillRect(x, tideY, w, y + h - tideY);
  ctx.strokeStyle = 'rgba(220,240,245,0.6)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const wy = tideY + 6 + i * 9 + Math.sin(time * 0.003 + i) * 2;
    ctx.beginPath();
    for (let px = x; px <= x + w; px += 12) ctx.lineTo(px, wy + Math.sin(px * 0.09 + time * 0.005) * 2.5);
    ctx.stroke();
  }
  // rain
  const rand = seededRandom(77);
  ctx.strokeStyle = 'rgba(190,220,235,0.55)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 46; i++) {
    const rx = x + rand() * w;
    const ry = y + ((rand() * h + time * 0.35) % h);
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 5, ry + 15); ctx.stroke();
  }
  // panes + painted seam
  ctx.strokeStyle = '#241a10';
  ctx.lineWidth = 7;
  ctx.strokeRect(x, y, w, h);
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 3); ctx.lineTo(x + w, y + h / 3);
  ctx.moveTo(x, y + (2 * h) / 3); ctx.lineTo(x + w, y + (2 * h) / 3);
  ctx.stroke();
  if (state.flags.windowOpen) {
    ctx.fillStyle = 'rgba(10,16,20,0.85)';
    ctx.fillRect(x + 4, y + h * 0.55, w - 8, h * 0.42);
    ctx.fillStyle = PALETTE.brassBright;
    ctx.font = FONTS.label;
    ctx.fillText('OPEN — CLIMB OUT?', x + 26, y + h - 14);
  } else {
    ctx.strokeStyle = state.flags.windowOiled ? PALETTE.brassBright : 'rgba(232,220,192,0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 5, y + h * 0.55, w - 10, h * 0.42);
  }
  nameplate(ctx, x + w / 2, y + h - 32, 'STORM WINDOW');
}

export function drawCalendarAndKeys(ctx, state) {
  const [x, y, w, h] = rectOf('calendar');
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = PALETTE.rivalRed;
  ctx.fillRect(x, y, w, 26);
  ctx.fillStyle = PALETTE.bone;
  ctx.font = FONTS.label;
  ctx.textAlign = 'center';
  ctx.fillText('DECEMBER', x + w / 2, y + 18);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '12px Georgia, serif';
  let day = 1;
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 7 && day <= 31; col++, day++) {
      const cx = x + 12 + col * 13;
      const cy = y + 44 + row * 18;
      ctx.fillText(String(day), cx, cy);
      if (day === 21) {
        ctx.strokeStyle = PALETTE.rivalRed;
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(cx, cy - 4, 9, 0, Math.PI * 2); ctx.stroke();
      }
    }
  }
  ctx.textAlign = 'left';
  if (state.hour === 6) {
    ctx.fillStyle = PALETTE.brassBright;
    ctx.font = FONTS.labelSmall;
    ctx.fillText('◀ 6:00 SHADOW', x - 4, y + h + 16);
  }
  // four hanging keys, exactly four
  const [kx, ky, kw] = rectOf('keyhooks');
  ctx.fillStyle = '#241a10';
  ctx.fillRect(kx, ky, kw, 12);
  for (let i = 0; i < 4; i++) {
    const hx = kx + 14 + i * 22;
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath(); ctx.arc(hx, ky + 16, 3, 0, Math.PI * 2); ctx.fill();
    drawKey(ctx, hx, ky + 30, 0.95, i === 3 ? PALETTE.brassBright : PALETTE.brass);
  }
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = FONTS.labelSmall;
  ctx.fillText('4 KEYS', kx + 24, ky + 86);
}

const SPINE_COLORS = ['#5e2430', '#27484a', '#6b4a1f', '#33415e', '#4a2c4a', '#71563a', '#2c4a34', '#7a3b2e'];

export function drawBookshelf(ctx, state) {
  const [x, y, w, h] = rectOf('bookshelf');
  ctx.fillStyle = '#241a10';
  ctx.fillRect(x - 5, y - 5, w + 10, h + 10);
  const rand = seededRandom(1234);
  const highlighted = { 4: 'II', 9: 'V', 15: 'VIII' };
  let index = 0;
  for (let shelf = 0; shelf < 3; shelf++) {
    const shelfY = y + 12 + shelf * 70;
    let bx = x + 8;
    while (bx < x + w - 16) {
      const bw = 13 + rand() * 7;
      const bh = 46 + rand() * 10;
      const isChosen = highlighted[index] !== undefined;
      const lit = isChosen && (state.hour >= 7 || state.flags.spinesRead);
      drawBookSpine(ctx, bx, shelfY + 56 - bh, bw, bh,
        SPINE_COLORS[Math.floor(rand() * SPINE_COLORS.length)],
        lit ? highlighted[index] : null, lit);
      bx += bw + 2;
      index += 1;
    }
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(x + 4, shelfY + 56, w - 8, 7);
  }
  if (state.hour >= 7 && !state.flags.safeOpen) {
    ctx.fillStyle = PALETTE.brassBright;
    ctx.font = FONTS.labelSmall;
    ctx.fillText('7:00 SHADOW → II · V · VIII', x - 8, y + h + 18);
  }
}

export function drawWorkbench(ctx, state, time) {
  const [x, y, w, h] = rectOf('workbench');
  // seven gears on the wall, exactly seven
  const gearSpots = [
    [x + 30, y + 26, 21], [x + 74, y + 18, 15], [x + 114, y + 28, 19],
    [x + 48, y + 62, 14], [x + 92, y + 58, 23], [x + 128, y + 66, 12], [x + 22, y + 82, 11],
  ];
  gearSpots.forEach(([gx, gy, r], i) => {
    drawGear(ctx, gx, gy, r, 9, i % 2 ? PALETTE.brassDark : PALETTE.brass, time * 0.00012 * (i % 2 ? -1 : 1) + i);
  });
  ctx.fillStyle = 'rgba(13,26,28,0.85)';
  ctx.fillRect(x + 46, y + 88, 58, 17);
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = FONTS.labelSmall;
  ctx.fillText('7 GEARS', x + 52, y + 101);
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(x, y + h - 18, w, 12);
  ctx.fillRect(x + 8, y + h - 6, 10, 18);
  ctx.fillRect(x + w - 18, y + h - 6, 10, 18);
}

export function drawGreatClock(ctx, state, time) {
  const [x, y, w, h] = rectOf('clock');
  const cx = x + w / 2;
  // case
  ctx.fillStyle = '#2c1e12';
  ctx.beginPath();
  ctx.moveTo(x + 18, y + h);
  ctx.lineTo(x + 18, y + 70);
  ctx.quadraticCurveTo(cx, y - 26, x + w - 18, y + 70);
  ctx.lineTo(x + w - 18, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  ctx.stroke();
  // face
  const fy = y + 118;
  const fr = 96;
  ctx.fillStyle = PALETTE.bone;
  ctx.beginPath(); ctx.arc(cx, fy, fr, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '700 21px Georgia, serif';
  ctx.textAlign = 'center';
  const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  numerals.forEach((n, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const isNine = i === 9;
    ctx.fillStyle = isNine ? PALETTE.rivalRed : PALETTE.ink;
    ctx.fillText(n, cx + Math.cos(a) * (fr - 20), fy + Math.sin(a) * (fr - 20) + 7);
  });
  ctx.textAlign = 'left';
  // minute hand = the rival creeping to twelve
  const minuteAngle = (state.rivalMinutes / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = PALETTE.rivalRed;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, fy);
  ctx.lineTo(cx + Math.cos(minuteAngle) * (fr - 30), fy + Math.sin(minuteAngle) * (fr - 30));
  ctx.stroke();
  // hour hand
  const hourAngle = ((state.hour % 12) / 12) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(cx, fy);
  ctx.lineTo(cx + Math.cos(hourAngle) * (fr - 44), fy + Math.sin(hourAngle) * (fr - 44));
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath(); ctx.arc(cx, fy, 8, 0, Math.PI * 2); ctx.fill();
  // pendulum + gears below the face
  const swing = state.flags.heartSeated ? Math.sin(time * 0.004) * 0.32 : 0.06;
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, fy + fr + 8);
  ctx.lineTo(cx + Math.sin(swing) * 74, fy + fr + 82);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath(); ctx.arc(cx + Math.sin(swing) * 74, fy + fr + 88, 15, 0, Math.PI * 2); ctx.fill();
  drawGear(ctx, x + 52, y + h - 34, 20, 10, PALETTE.brassDark, time * 0.0002);
  drawGear(ctx, x + w - 52, y + h - 34, 16, 8, PALETTE.brassDark, -time * 0.00025);
  nameplate(ctx, cx, y + h + 8, `THE GREAT CLOCK — ${state.hour}:00`);
}

export function drawPaintingAndSafe(ctx, state) {
  const [x, y, w, h] = rectOf('painting');
  const [sx, sy, sw, sh] = rectOf('safe');
  // safe recess (always drawn; painting covers it when shut)
  ctx.fillStyle = '#10181a';
  ctx.fillRect(x + 8, y + 8, w - 16, h - 16);
  ctx.fillStyle = '#2e3a3d';
  ctx.fillRect(sx, sy, sw, sh);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 4;
  ctx.strokeRect(sx, sy, sw, sh);
  if (state.flags.safeOpen) {
    ctx.fillStyle = '#0c1214';
    ctx.fillRect(sx + 10, sy + 10, sw - 20, sh - 20);
    ctx.fillStyle = PALETTE.brassBright;
    ctx.font = FONTS.label;
    ctx.textAlign = 'center';
    ctx.fillText(state.flags.safeEmptied ? 'EMPTY' : 'OPEN!', sx + sw / 2, sy + sh / 2);
    ctx.textAlign = 'left';
  } else {
    const dcx = sx + sw / 2;
    const dcy = sy + sh / 2 - 8;
    ctx.fillStyle = PALETTE.bone;
    ctx.beginPath(); ctx.arc(dcx, dcy, 38, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '700 15px Georgia, serif';
    ctx.textAlign = 'center';
    for (let n = 0; n < 10; n++) {
      const a = (n / 10) * Math.PI * 2 - Math.PI / 2;
      ctx.fillText(String(n), dcx + Math.cos(a) * 27, dcy + Math.sin(a) * 27 + 5);
    }
    ctx.textAlign = 'left';
    ctx.strokeStyle = PALETTE.rivalRed;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(dcx, dcy - 44); ctx.lineTo(dcx, dcy - 34); ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath(); ctx.arc(dcx, dcy, 7, 0, Math.PI * 2); ctx.fill();
  }
  if (!state.flags.paintingOpen) {
    // the woman in teal, holding a watch stopped at nine
    ctx.fillStyle = '#1c2f33';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 8;
    ctx.strokeRect(x + 4, y + 4, w - 8, h - 8);
    const cx = x + w / 2;
    ctx.fillStyle = '#e3c9a8';
    ctx.beginPath(); ctx.arc(cx, y + 62, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2a1c12';
    ctx.beginPath(); ctx.arc(cx, y + 50, 27, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillRect(cx - 27, y + 48, 10, 44);
    ctx.fillRect(cx + 17, y + 48, 10, 44);
    ctx.fillStyle = '#1c1710';
    ctx.beginPath(); ctx.arc(cx - 9, y + 62, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 9, y + 62, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a4a3a';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(cx, y + 74, 7, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
    ctx.fillStyle = '#1f6f6a';
    ctx.beginPath();
    ctx.moveTo(cx - 20, y + 92);
    ctx.lineTo(cx + 20, y + 92);
    ctx.lineTo(cx + 52, y + h - 14);
    ctx.lineTo(cx - 52, y + h - 14);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#e3c9a8';
    ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(cx + 18, y + 104); ctx.lineTo(cx + 46, y + 132); ctx.stroke();
    ctx.fillStyle = PALETTE.bone;
    ctx.beginPath(); ctx.arc(cx + 50, y + 142, 13, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx + 50, y + 142); ctx.lineTo(cx + 41, y + 142); ctx.stroke();
    if (state.flags.paintingRelocked) {
      nameplate(ctx, cx, y + h + 8, 'PAINTING — RE-LOCKED!');
    } else {
      nameplate(ctx, cx, y + h + 8, 'THE PAINTING');
    }
  } else {
    nameplate(ctx, x + w / 2, y + h + 8, 'DIAL SAFE — 3 STOPS');
  }
}
