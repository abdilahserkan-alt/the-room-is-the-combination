// Header and bottom bar: the headline twist readable at thumbnail size, the
// rival named with its deadline, the objective, inventory, the two costly
// options (hint, force the chain), and the counted breadth strip.
import { PALETTE, FONTS } from './palette.js';
import { drawButton, panel, registerButton, roundedRect, wrapText } from './draw-helpers.js';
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
  ctx.font = 'italic 700 19px Georgia, serif';
  ctx.fillText('Every lock you open re-locks another.', 76, 70);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = FONTS.bodySmall;
  ctx.fillText(STAGE_OBJECTIVES[currentStage(state)], 520, 70);

  // rival box: the Ninth Hour, named, with its deadline meter
  const rx = 896;
  panel(ctx, rx, 8, 368, 72, 'rgba(46,16,14,0.92)');
  ctx.fillStyle = PALETTE.rivalRedBright;
  ctx.font = '700 21px Georgia, serif';
  ctx.fillText('RIVAL: THE NINTH HOUR', rx + 16, 34);
  ctx.fillStyle = PALETTE.bone;
  ctx.font = FONTS.bodySmall;
  // A wound pocket watch counts the rival exactly, in the open.
  const watchNote = state.flags.watchWound ? ` · watch ${state.rivalMinutes}/60` : '';
  ctx.fillText(`Escape before the tenth chime — ${rivalLabel(state)}${watchNote}`, rx + 16, 54);
  ctx.fillStyle = '#3a1a16';
  roundedRect(ctx, rx + 16, 62, 336, 10, 5);
  ctx.fill();
  ctx.fillStyle = PALETTE.rivalRed;
  const frac = rivalFraction(state);
  if (frac > 0) {
    roundedRect(ctx, rx + 16, 62, Math.max(10, 336 * frac), 10, 5);
    ctx.fill();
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
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = FONTS.labelSmall;
  ctx.fillText('INVENTORY', 16, 742);
  // breadth strip, counted from content — never hand-typed
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = '700 13px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(breadthStrip(), 104, 742);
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
    ctx.strokeStyle = selected ? PALETTE.brassBright : PALETTE.brassDark;
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.stroke();
    if (selected) {
      ctx.strokeStyle = 'rgba(238,210,122,0.45)';
      ctx.lineWidth = 5;
      roundedRect(ctx, sx - 2, sy - 2, slot + 4, slot + 4, 9);
      ctx.stroke();
    }
    drawItemIcon(ctx, itemId, sx + slot / 2, sy + 18, ui.time);
    ctx.fillStyle = 'rgba(10,18,20,0.72)';
    ctx.fillRect(sx + 3, sy + slot - 13, slot - 6, 10);
    ctx.fillStyle = selected ? PALETTE.brassBright : PALETTE.textDim;
    ctx.font = '700 8.5px Verdana, sans-serif';
    ctx.textAlign = 'center';
    const short = ITEMS[itemId].name.split(' ').slice(-1)[0].toUpperCase().slice(0, 7);
    ctx.fillText(short, sx + slot / 2, sy + slot - 5);
    ctx.textAlign = 'left';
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
