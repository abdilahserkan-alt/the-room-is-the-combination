// Header and bottom bar: the headline twist readable at thumbnail size, the
// rival named with its deadline, the objective, inventory, the two costly
// options (hint, force the chain), and the counted breadth strip.
import { PALETTE, FONTS } from './palette.js';
import { drawButton, panel, registerButton, roundedRect, wrapText, buttonRegistry } from './draw-helpers.js';
import { ITEMS } from './content-items.js';
import { currentStage, STAGE_OBJECTIVES } from './state.js';
import { rivalFraction, rivalLabel, RIVAL_COSTS, hintCost } from './rival.js';
import { hintAvailable, STUCK_THRESHOLD } from './hints.js';
import { breadthStrip } from './content-counts.js';
import { drawGear } from './render-props.js';
import { drawItemIcon } from './render-icons.js';
import { HOTSPOT_BY_ID } from './content-hotspots.js';

export function drawHeader(ctx, state, ui) {
  ctx.fillStyle = '#0d1a1c';
  ctx.fillRect(0, 0, 1280, 88);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 88); ctx.lineTo(1280, 88); ctx.stroke();
  drawGear(ctx, 36, 44, 24, 10, PALETTE.brass, ui.time * 0.0004);
  ctx.fillStyle = PALETTE.bone;
  ctx.font = FONTS.headline;
  ctx.fillText('THE ROOM IS THE COMBINATION', 74, 42);
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = 'italic 700 21px Georgia, serif';
  ctx.fillText('Every lock you open re-locks another.', 76, 71);
  // Three lock pips, filled as each hour is earned, so the 3-lock chain
  // reads in the header of every shot — even when a panel covers a lock.
  const lockDone = [state.flags.drawerOpenedOnce, state.flags.safeOpen, state.flags.doorOpen];
  lockDone.forEach((done, i) => {
    const px = 452 + i * 21;
    ctx.beginPath(); ctx.arc(px, 64, 8, 0, Math.PI * 2);
    ctx.fillStyle = done ? PALETTE.goodGreen : '#24383b';
    ctx.fill();
    ctx.strokeStyle = done ? PALETTE.goodGreen : PALETTE.brass;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = done ? '#10240f' : PALETTE.brassBright;
    ctx.font = '700 10px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(i + 1), px, 68);
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = PALETTE.bone;
  ctx.font = '700 14px Georgia, serif';
  ctx.fillText(STAGE_OBJECTIVES[currentStage(state)], 508, 69);

  // rival box: the Ninth Hour, named, with its deadline meter. The
  // thick, ticked meter and red title keep the rival's silhouette and
  // deadline legible at thumbnail size, not just its name.
  const rx = 896;
  panel(ctx, rx, 8, 368, 72, 'rgba(46,16,14,0.92)');
  ctx.fillStyle = PALETTE.rivalRedBright;
  ctx.font = '700 23px Georgia, serif';
  ctx.fillText('RIVAL: THE NINTH HOUR', rx + 16, 33);
  ctx.fillStyle = PALETTE.bone;
  ctx.font = FONTS.bodySmall;
  // A wound pocket watch counts the rival exactly, in the open.
  const watchNote = state.flags.watchWound ? ` · watch ${state.rivalMinutes}/60` : '';
  ctx.fillText(`Escape before the tenth chime — ${rivalLabel(state)}${watchNote}`, rx + 16, 52);
  ctx.fillStyle = '#3a1a16';
  roundedRect(ctx, rx + 16, 59, 336, 14, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,107,87,0.55)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = PALETTE.rivalRed;
  const frac = rivalFraction(state);
  if (frac > 0) {
    roundedRect(ctx, rx + 16, 59, Math.max(12, 336 * frac), 14, 6);
    ctx.fill();
  }
  // quarter ticks: 15 / 30 / 45 minutes toward the tenth chime
  ctx.strokeStyle = 'rgba(232,220,192,0.65)';
  ctx.lineWidth = 2;
  for (const q of [0.25, 0.5, 0.75]) {
    ctx.beginPath();
    ctx.moveTo(rx + 16 + 336 * q, 59);
    ctx.lineTo(rx + 16 + 336 * q, 73);
    ctx.stroke();
  }
}

export function drawBottomBar(ctx, state, ui) {
  ctx.fillStyle = '#0d1a1c';
  ctx.fillRect(0, 688, 1280, 112);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 688); ctx.lineTo(1280, 688); ctx.stroke();

  // Message area: two full lines reserved, left of the buttons, so the
  // longest message in the game (a hint, a refusal) is never cut and
  // never covers the inventory below it. The QA test measures every
  // message string against this exact width and line count.
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillStyle = state.messageKind === 'bad' ? PALETTE.rivalRedBright
    : state.messageKind === 'good' ? PALETTE.goodGreen : PALETTE.textMain;
  wrapText(ctx, state.message, 16, 708, 804, 19, 2);

  // inventory slots
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = FONTS.label;
  ctx.fillText('INVENTORY', 16, 742);
  // Breadth strip, counted from content — never hand-typed. On a dark
  // brass-edged pill at 14px so the six numbers survive the thumbnail
  // without reaching the hint/force buttons at x=836.
  ctx.font = '700 14px "Trebuchet MS", Verdana, sans-serif';
  const strip = breadthStrip();
  const stripW = ctx.measureText(strip).width;
  roundedRect(ctx, 108, 726, stripW + 20, 22, 6);
  ctx.fillStyle = '#171106';
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassBright;
  ctx.fillText(strip, 118, 742);
  const slot = 44;
  const gap = 7;
  state.items.forEach((itemId, i) => {
    const sx = 16 + i * (slot + gap);
    const sy = 748;
    const selected = ui.selectedItem === itemId;
    // slot well with a soft inner shadow, the tool itself drawn as an
    // object, and its name on a tiny brass label strip underneath
    roundedRect(ctx, sx, sy, slot, slot, 7);
    const well = ctx.createLinearGradient(sx, sy, sx, sy + slot);
    well.addColorStop(0, selected ? '#5a4718' : '#16262a');
    well.addColorStop(1, selected ? '#4a3a14' : '#22383c');
    ctx.fillStyle = well;
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.brassBright : PALETTE.brass;
    ctx.lineWidth = selected ? 3 : 2;
    ctx.stroke();
    if (selected) {
      ctx.strokeStyle = 'rgba(238,210,122,0.45)';
      ctx.lineWidth = 5;
      roundedRect(ctx, sx - 2, sy - 2, slot + 4, slot + 4, 9);
      ctx.stroke();
    }
    drawItemIcon(ctx, itemId, sx + slot / 2, sy + 18, ui.time);
    ctx.fillStyle = 'rgba(10,18,20,0.85)';
    ctx.fillRect(sx + 2, sy + slot - 14, slot - 4, 12);
    ctx.fillStyle = selected ? PALETTE.brassBright : PALETTE.bone;
    ctx.font = '700 9.5px Verdana, sans-serif';
    ctx.textAlign = 'center';
    const short = ITEMS[itemId].name.split(' ').slice(-1)[0].toUpperCase().slice(0, 7);
    ctx.fillText(short, sx + slot / 2, sy + slot - 5);
    ctx.textAlign = 'left';
    // mouse hover/press ring, same language as the buttons
    if (buttonRegistry.hoverAction === `item:${itemId}`
      || buttonRegistry.pressedAction === `item:${itemId}`) {
      ctx.strokeStyle = PALETTE.bone;
      ctx.lineWidth = buttonRegistry.pressedAction === `item:${itemId}` ? 3.5 : 2;
      roundedRect(ctx, sx - 3, sy - 3, slot + 6, slot + 6, 9);
      ctx.stroke();
    }
    // keyboard focus ring ([ ] cycles tools, Enter selects/combines)
    if (ui.focusMode === 'item' && ui.focusItem === i) {
      ctx.strokeStyle = PALETTE.bone;
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      roundedRect(ctx, sx - 3, sy - 3, slot + 6, slot + 6, 9);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    registerButton(sx, sy, slot, slot, `item:${itemId}`, ITEMS[itemId].name);
  });
  if (state.items.length === 0) {
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = FONTS.bodySmall;
    ctx.fillText('(empty — search the room)', 16, 772);
  }

  // Costly options + journal/help/restart, always visible and always
  // mouse-reachable. Prices shown are the prices charged (hintCost reads
  // the shadow-reader flag); spent options disable instead of shrugging.
  const bx = 836;
  const hintReady = hintAvailable(state);
  drawButton(ctx, bx, 724, 208, 34,
    hintReady ? `HINT  (+${hintCost(state)} min)` : `HINT when stuck ${state.actionsSinceProgress}/${STUCK_THRESHOLD}`,
    {
      action: 'hint', fill: hintReady ? '#4a3410' : '#24383b',
      edge: PALETTE.candleGlow, disabled: Boolean(state.ending),
    });
  drawButton(ctx, bx + 213, 724, 215, 34,
    state.flags.doorOpen ? 'THE CHAIN IS OFF' : `FORCE THE CHAIN  (+${RIVAL_COSTS.forceChain} min)`,
    {
      action: 'force-chain', fill: '#4a1a14', edge: PALETTE.rivalRedBright,
      disabled: Boolean(state.flags.doorOpen || state.ending),
    });
  drawButton(ctx, bx, 764, 108, 30, 'JOURNAL [I]', { action: 'journal', font: FONTS.labelSmall });
  drawButton(ctx, bx + 113, 764, 88, 30, 'HELP [?]', { action: 'help', font: FONTS.labelSmall });
  drawButton(ctx, bx + 206, 764, 104, 30, ui.muted ? 'MUTED [M]' : 'SOUND [M]',
    { action: 'mute', font: FONTS.labelSmall });
  drawButton(ctx, bx + 315, 764, 113, 30, ui.restartArmed ? 'RESTART?' : 'RESTART [R]',
    { action: 'restart', font: FONTS.labelSmall, edge: ui.restartArmed ? PALETTE.rivalRedBright : PALETTE.brass });

}

// Keyboard focus in the room (Tab cycles hotspots): a dashed brass frame
// and the hotspot's name, so keyboard-only play reads like hovering.
export function drawFocusFrame(ctx, ui) {
  if (ui.panel || ui.focusMode !== 'room' || !ui.focusHotspot) return;
  const hotspot = HOTSPOT_BY_ID[ui.focusHotspot];
  if (!hotspot) return;
  const [x, y, w, h] = hotspot.rect;
  ctx.strokeStyle = PALETTE.brassBright;
  ctx.lineWidth = 2.5;
  ctx.setLineDash([9, 6]);
  roundedRect(ctx, x - 4, y - 4, w + 8, h + 8, 8);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.font = FONTS.label;
  const labelW = ctx.measureText(hotspot.label).width + 20;
  const lx = Math.max(8, Math.min(x + w / 2 - labelW / 2, 1280 - labelW - 8));
  const ly = Math.max(94, y - 36);
  panel(ctx, lx, ly, labelW, 28, 'rgba(13,26,28,0.94)');
  ctx.fillStyle = PALETTE.bone;
  ctx.fillText(hotspot.label, lx + 10, ly + 19);
}

export function drawHoverLabel(ctx, ui) {
  if (!ui.hoverLabel || ui.panel) return;
  ctx.font = FONTS.label;
  const w = ctx.measureText(ui.hoverLabel).width + 20;
  const x = Math.min(ui.mouseX + 14, 1280 - w - 8);
  const y = Math.max(96, ui.mouseY - 34);
  panel(ctx, x, y, w, 28, 'rgba(13,26,28,0.92)');
  ctx.fillStyle = PALETTE.bone;
  ctx.fillText(ui.hoverLabel, x + 10, y + 19);
}
