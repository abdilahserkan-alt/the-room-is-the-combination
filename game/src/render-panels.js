// Overlay panels, drawn over the room (never replacing it): the hotspot
// action menu, brass keypad, dial safe, final door dials, clue journal,
// help, pause, and the ending card.
import { PALETTE, FONTS } from './palette.js';
import { panel, drawButton, wrapText, roundedRect, registerPanelBody } from './draw-helpers.js';
import { availableActions } from './engine.js';
import { HOTSPOT_BY_ID } from './content-hotspots.js';
import { journalPage, hoursEarnedLine } from './journal.js';
import { ENDINGS, finalScore } from './endings.js';
import { RIVAL_COSTS, wrongCodeCost } from './rival.js';

// The rows a hotspot menu offers, in order. Shared by the renderer, the
// keyboard cursor, and the click playtest, so all three read one menu.
export function menuRowsFor(state, hotspotId) {
  const extra = [];
  if (hotspotId === 'drawer' && !state.flags.drawerOpen) extra.push({ id: 'open-keypad', label: 'Use the brass keypad…' });
  if (hotspotId === 'safe' && state.flags.paintingOpen && !state.flags.safeOpen) extra.push({ id: 'open-safe-dial', label: 'Turn the dial…' });
  if (hotspotId === 'door' && !state.flags.doorOpen) extra.push({ id: 'open-final-dial', label: 'Set the three door dials…' });
  return [...extra, ...availableActions(state, hotspotId).map((a) => ({ id: `action:${a.id}`, label: a.label }))];
}

// Clicking a hotspot with nothing to do yet still teaches the next step
// (a first-time player pokes everything; every poke should answer).
const EMPTY_MENU_HINTS = {
  radiator: 'Something brass glints behind the pipes, out of finger reach. A reaching tool would help.',
  bookshelf: 'Three spines are gilt differently, but the dark keeps their numbers. Light — or a moved shadow — could read them.',
  stove: 'A teapot, steam, and a screwed-down grate. Steam writes on glass; screws want a driver.',
  toolbox: 'Locked. A small brass key would fit — or a screwdriver, and six minutes of noise.',
  floorboard: 'Boards and dust, nothing loose — yet. Shadows move when locks open; follow the next one.',
  drawer: 'The drawer is open and empty. The law already took its price elsewhere.',
  safe: 'The safe is open and empty. The chain in the wall is quiet, for now.',
};

export function drawActionMenu(ctx, state, ui) {
  const hotspot = HOTSPOT_BY_ID[ui.menuHotspot];
  if (!hotspot) return;
  const rows = menuRowsFor(state, hotspot.id);
  const [hx, hy, hw] = hotspot.rect;
  const w = 380;
  const h = 64 + Math.max(1, rows.length) * 40 + 12;
  const x = Math.max(12, Math.min(hx + hw / 2 - w / 2, 1280 - w - 12));
  const y = Math.max(100, Math.min(hy + 30, 688 - h - 8));
  panel(ctx, x, y, w, h);
  registerPanelBody(x, y, w, h);
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = FONTS.title;
  ctx.fillText(hotspot.label.toUpperCase(), x + 18, y + 34);
  drawButton(ctx, x + w - 52, y + 12, 38, 30, '✕', { action: 'close-panel' });
  if (rows.length === 0) {
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = FONTS.body;
    wrapText(ctx, EMPTY_MENU_HINTS[hotspot.id]
      ?? 'Nothing more to do here — for now. The room changes when locks open.',
    x + 18, y + 66, w - 36, 21);
  }
  rows.forEach((row, i) => {
    const focused = ui.focusMode === 'menu' && ui.menuCursor === i;
    drawButton(ctx, x + 14, y + 52 + i * 40, w - 28, 34, row.label, {
      action: row.id, font: FONTS.bodySmall,
      fill: focused ? '#4a3410' : '#1d2f32',
      edge: focused ? PALETTE.brassBright : PALETTE.brass,
    });
  });
}

export function drawKeypadPanel(ctx, state, ui) {
  const x = 800; const y = 150; const w = 360; const h = 470;
  panel(ctx, x, y, w, h);
  registerPanelBody(x, y, w, h);
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = FONTS.headlineSmall;
  ctx.fillText('BRASS KEYPAD', x + 28, y + 48);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = FONTS.bodySmall;
  wrapText(ctx, 'Lock 1 of 3 — the desk drawer. It counts what the room keeps: gears, keys, candles.', x + 28, y + 76, w - 56, 20);
  // entry display
  roundedRect(ctx, x + 28, y + 122, w - 56, 58, 8);
  ctx.fillStyle = '#0c1214';
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassBright;
  const keyPop = ui.reducedMotion || ui.keypadAnimStart === undefined
    ? 0 : Math.max(0, 1 - (ui.time - ui.keypadAnimStart) / 180);
  ctx.font = `700 ${40 + keyPop * 7}px "Courier New", monospace`;
  ctx.textAlign = 'center';
  const shown = (ui.keypadEntry + '___').slice(0, 3).split('').join(' ');
  ctx.fillText(shown, x + w / 2, y + 164);
  ctx.textAlign = 'left';
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
  keys.forEach((key, i) => {
    const kx = x + 36 + (i % 3) * 100;
    const ky = y + 198 + Math.floor(i / 3) * 56;
    drawButton(ctx, kx, ky, 88, 48, key, { action: `keypad:${key}`, font: '700 24px Georgia, serif' });
  });
  drawButton(ctx, x + 36, y + h - 52, w - 72, 40,
    `ENTER  (wrong = +${wrongCodeCost(state, RIVAL_COSTS.wrongKeypad)} min)`,
    { action: 'keypad-enter', fill: '#4a3410', edge: PALETTE.candleGlow, font: FONTS.label });
  drawButton(ctx, x + w - 52, y + 12, 38, 30, '✕', { action: 'close-panel' });
}

export function drawSafeDialPanel(ctx, state, ui) {
  const x = 760; const y = 130; const w = 440; const h = 500;
  panel(ctx, x, y, w, h);
  registerPanelBody(x, y, w, h);
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = FONTS.headlineSmall;
  ctx.fillText('DIAL SAFE', x + 28, y + 48);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = FONTS.bodySmall;
  wrapText(ctx, state.flags.drawerOpenedOnce
    ? 'Lock 2 of 3 — three stops, left, right, left. The shadow chose three volumes.'
    : 'Lock 2 of 3 — but the dial is chained until the drawer opens. Every lock, in its hour.',
  x + 28, y + 76, w - 56, 20);
  const cx = x + w / 2;
  const cy = y + 268;
  ctx.fillStyle = PALETTE.bone;
  ctx.beginPath(); ctx.arc(cx, cy, 118, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 8;
  ctx.stroke();
  for (let n = 0; n < 10; n++) {
    const a = (n / 10) * Math.PI * 2 - Math.PI / 2;
    const nx = cx + Math.cos(a) * 88;
    const ny = cy + Math.sin(a) * 88;
    const isCurrent = ui.dialValue === n;
    ctx.fillStyle = isCurrent ? PALETTE.rivalRed : PALETTE.ink;
    ctx.font = isCurrent ? '700 34px Georgia, serif' : '700 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(n), nx, ny + 10);
    ctx.textAlign = 'left';
  }
  // the pointer spins to its new stop (shortest way round, ease-out)
  let shownDial = ui.dialValue;
  if (!ui.reducedMotion && ui.dialAnimStart !== undefined && ui.dialAnimFrom !== ui.dialValue) {
    const progress = Math.min(1, (ui.time - ui.dialAnimStart) / 260);
    const eased = 1 - Math.pow(1 - progress, 3);
    let diff = ui.dialValue - ui.dialAnimFrom;
    if (diff > 5) diff -= 10;
    if (diff < -5) diff += 10;
    shownDial = ui.dialAnimFrom + diff * eased;
  }
  const pointerAngle = (shownDial / 10) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = PALETTE.rivalRed;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(pointerAngle) * 62, cy + Math.sin(pointerAngle) * 62);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath(); ctx.arc(cx, cy, 13, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    const a = pointerAngle + (i / 4) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 8, cy + Math.sin(a) * 8);
    ctx.lineTo(cx + Math.cos(a) * 12, cy + Math.sin(a) * 12);
    ctx.stroke();
  }
  // stops so far
  ctx.fillStyle = PALETTE.bone;
  ctx.font = '700 30px "Courier New", monospace';
  ctx.textAlign = 'center';
  const stops = [...ui.dialStops, ui.dialValue];
  ctx.fillText(stops.join(' — ') + (ui.dialStops.length < 2 ? ' — ?' : ''), cx, y + h - 96);
  ctx.textAlign = 'left';
  drawButton(ctx, x + 28, y + h - 72, 120, 44, '◀ TURN', { action: 'dial:-1', font: FONTS.label });
  drawButton(ctx, x + 160, y + h - 72, 120, 44, 'TURN ▶', { action: 'dial:1', font: FONTS.label });
  drawButton(ctx, x + 292, y + h - 72, 120, 44,
    ui.dialStops.length < 2 ? 'SET STOP' : `TRY IT (+${wrongCodeCost(state, RIVAL_COSTS.wrongDial)})`,
    { action: 'dial-set', fill: '#4a3410', edge: PALETTE.candleGlow, font: FONTS.label });
  drawButton(ctx, x + w - 52, y + 12, 38, 30, '✕', { action: 'close-panel' });
}

export function drawFinalDialPanel(ctx, state, ui) {
  const x = 720; const y = 150; const w = 500; const h = 440;
  panel(ctx, x, y, w, h);
  registerPanelBody(x, y, w, h);
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = FONTS.headlineSmall;
  ctx.fillText('THE CHAINED DOOR', x + 28, y + 48);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = FONTS.bodySmall;
  wrapText(ctx, state.flags.drawerOpenedOnce && state.flags.safeOpen
    ? 'Lock 3 of 3 — no keyhole, no written code. The door remembers the hours you earned, in the order you earned them.'
    : 'Lock 3 of 3 — frozen for now. The chain loosens only for hours already earned: drawer, then safe.',
  x + 28, y + 76, w - 56, 20);
  ctx.fillStyle = PALETTE.bone;
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillText(hoursEarnedLine(state), x + 28, y + 140);
  ui.finalStops.forEach((value, i) => {
    const cx = x + 108 + i * 142;
    const cy = y + 246;
    ctx.fillStyle = PALETTE.bone;
    ctx.beginPath(); ctx.arc(cx, cy, 58, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    const finalPop = ui.reducedMotion || ui.finalAnimStart === undefined
      ? 0 : Math.max(0, 1 - (ui.time - ui.finalAnimStart) / 220);
    ctx.font = `700 ${52 + finalPop * 10}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.fillText(String(value), cx, cy + 18);
    ctx.textAlign = 'left';
    drawButton(ctx, cx - 52, cy - 104, 46, 36, '▲', { action: `final:${i}:1`, font: FONTS.label });
    drawButton(ctx, cx + 6, cy - 104, 46, 36, '▼', { action: `final:${i}:-1`, font: FONTS.label });
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = FONTS.labelSmall;
    ctx.textAlign = 'center';
    ctx.fillText(['FIRST HOUR', 'SECOND HOUR', 'YOUR HOUR'][i], cx, cy + 84);
    ctx.textAlign = 'left';
  });
  drawButton(ctx, x + 90, y + h - 64, w - 180, 46,
    `SLIDE THE BOLT  (wrong = +${wrongCodeCost(state, RIVAL_COSTS.wrongFinalDial)} min)`,
    { action: 'final-enter', fill: '#4a3410', edge: PALETTE.candleGlow, font: FONTS.label });
  drawButton(ctx, x + w - 52, y + 12, 38, 30, '✕', { action: 'close-panel' });
}

export function drawJournalPanel(ctx, state, ui) {
  // Offset right so the hour shadow and the bookshelf it lights stay visible.
  const x = 438; const y = 108; const w = 812; const h = 556;
  panel(ctx, x, y, w, h, 'rgba(24,20,14,0.95)');
  registerPanelBody(x, y, w, h);
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = FONTS.headlineSmall;
  ctx.fillText('JOURNAL — CLUES IN PLAIN SIGHT', x + 30, y + 46);
  ctx.fillStyle = PALETTE.bone;
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillText(hoursEarnedLine(state), x + 30, y + 74);
  // Paged eight at a time, each clue in full — never cut mid-sentence.
  const { page, pages, entries } = journalPage(state, ui?.journalPage ?? 0);
  if (entries.length === 0) {
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = FONTS.body;
    ctx.fillText('Nothing yet. Read the desk note. Count the room.', x + 30, y + 124);
  }
  const colW = (w - 90) / 2;
  entries.forEach((entry, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const ex = x + 30 + col * (colW + 30);
    const ey = y + 112 + row * 98;
    ctx.fillStyle = PALETTE.candleGlow;
    ctx.font = '700 15px Georgia, serif';
    ctx.fillText(entry.title, ex, ey);
    ctx.fillStyle = PALETTE.textMain;
    ctx.font = '13.5px Georgia, serif';
    wrapText(ctx, entry.text, ex, ey + 20, colW, 17, 4);
  });
  drawButton(ctx, x + 30, y + h - 46, 120, 32, '◀ PREV',
    { action: 'journal-page:-1', font: FONTS.labelSmall, disabled: page === 0 });
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = FONTS.labelSmall;
  ctx.textAlign = 'center';
  ctx.fillText(`PAGE ${page + 1} / ${pages} · ${state.clues.length} CLUES`, x + w / 2, y + h - 26);
  ctx.textAlign = 'left';
  drawButton(ctx, x + w - 150, y + h - 46, 120, 32, 'NEXT ▶',
    { action: 'journal-page:1', font: FONTS.labelSmall, disabled: page >= pages - 1 });
  drawButton(ctx, x + w - 52, y + 12, 38, 30, '✕', { action: 'close-panel' });
}

export function drawHelpPanel(ctx) {
  const x = 340; const y = 140; const w = 600; const h = 480;
  panel(ctx, x, y, w, h);
  registerPanelBody(x, y, w, h);
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = FONTS.headlineSmall;
  ctx.fillText('HOW TO ESCAPE', x + 30, y + 48);
  const lines = [
    'Click anything in the room. Read, count, take.',
    'Three chained locks: keypad drawer, dial safe, chained door.',
    'Every lock you open re-locks another — and winds the clock',
    'one hour. Its shadow then points at the next clue.',
    'Codes are never written down. Count the room. Read shadows.',
    'The final combination is the hours you earned.',
    '',
    'The Ninth Hour is the rival: wrong codes, hints and brute',
    'force feed its minute hand. At 60 minutes, the tenth chime.',
    '',
    'Mouse: click the room, menus, tools. Click two tools to combine.',
    'Keys: Tab + Enter explore · [ ] tools · 0-9 keypad · H hint ·',
    'I journal (← → pages) · Esc close · P pause · M mute · R restart.',
  ];
  ctx.fillStyle = PALETTE.textMain;
  ctx.font = FONTS.body;
  lines.forEach((line, i) => ctx.fillText(line, x + 30, y + 92 + i * 26));
  drawButton(ctx, x + w - 52, y + 12, 38, 30, '✕', { action: 'close-panel' });
}

export function drawEndingPanel(ctx, state) {
  const ending = ENDINGS[state.ending];
  if (!ending) return;
  ctx.fillStyle = 'rgba(6,12,14,0.72)';
  ctx.fillRect(0, 88, 1280, 600);
  const x = 290; const y = 180; const w = 700; const h = 400;
  panel(ctx, x, y, w, h);
  registerPanelBody(x, y, w, h);
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = '700 38px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(ending.title, x + w / 2, y + 64);
  ctx.fillStyle = PALETTE.candleGlow;
  ctx.font = '700 54px Georgia, serif';
  ctx.fillText(`GRADE ${ending.grade}`, x + w / 2, y + 128);
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.textMain;
  ctx.font = '17px Georgia, serif';
  wrapText(ctx, ending.text, x + 48, y + 172, w - 96, 25);
  ctx.fillStyle = PALETTE.bone;
  ctx.font = FONTS.label;
  const stats = `SCORE ${finalScore(state)} · clues ${state.clues.length} · hints ${state.hintsUsed} · ` +
    `wrong codes ${state.wrongCodes} · rival ${state.rivalMinutes}/60 min · actions ${state.actionsTaken}`;
  ctx.textAlign = 'center';
  ctx.fillText(stats, x + w / 2, y + h - 84);
  ctx.textAlign = 'left';
  drawButton(ctx, x + w / 2 - 130, y + h - 64, 260, 44, 'ESCAPE AGAIN  [R]',
    { action: 'restart', fill: '#4a3410', edge: PALETTE.candleGlow, font: FONTS.label });
}

export function drawPausePanel(ctx, ui) {
  ctx.fillStyle = 'rgba(6,12,14,0.66)';
  ctx.fillRect(0, 88, 1280, 600);
  panel(ctx, 470, 290, 340, 190);
  ctx.fillStyle = PALETTE.bone;
  ctx.font = FONTS.headlineSmall;
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', 640, 348);
  ctx.font = FONTS.bodySmall;
  ctx.fillStyle = PALETTE.textDim;
  ctx.fillText('The Ninth Hour waits.', 640, 376);
  ctx.textAlign = 'left';
  drawButton(ctx, 500, 396, 130, 38, 'RESUME [P]', { action: 'resume', font: FONTS.labelSmall });
  drawButton(ctx, 650, 396, 130, 38, ui?.restartArmed ? 'RESTART?' : 'RESTART [R]',
    { action: 'restart', font: FONTS.labelSmall, edge: ui?.restartArmed ? PALETTE.rivalRedBright : PALETTE.brass });
}
