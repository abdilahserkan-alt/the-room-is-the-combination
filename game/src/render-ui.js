// Header and bottom bar: the headline twist readable at thumbnail size, the
// rival named with its deadline, the objective, inventory, the two costly
// options (hint, force the chain), and the counted breadth strip.
import { PALETTE, FONTS } from './palette.js';
import { drawButton, panel, registerButton, roundedRect, wrapText } from './draw-helpers.js';
import { ITEMS } from './content-items.js';
import { currentStage, STAGE_OBJECTIVES } from './state.js';
import { rivalFraction, rivalLabel, RIVAL_COSTS } from './rival.js';
import { hintAvailable, STUCK_THRESHOLD } from './hints.js';
import { breadthStrip } from './content-counts.js';
import { drawGear } from './render-props.js';
import { drawItemIcon } from './render-icons.js';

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
  ctx.fillText(`Escape before the tenth chime — ${rivalLabel(state)}`, rx + 16, 54);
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

  // message line
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillStyle = state.messageKind === 'bad' ? PALETTE.rivalRedBright
    : state.messageKind === 'good' ? PALETTE.goodGreen : PALETTE.textMain;
  wrapText(ctx, state.message, 16, 712, 1248, 19, 1);

  // inventory slots
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = FONTS.labelSmall;
  ctx.fillText('INVENTORY', 16, 736);
  // breadth strip, counted from content — never hand-typed
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = '700 13px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(breadthStrip(), 104, 736);
  const slot = 46;
  const gap = 5;
  state.items.forEach((itemId, i) => {
    const sx = 16 + i * (slot + gap);
    const sy = 744;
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
    drawItemIcon(ctx, itemId, sx + slot / 2, sy + 19, ui.time);
    ctx.fillStyle = 'rgba(10,18,20,0.72)';
    ctx.fillRect(sx + 3, sy + slot - 13, slot - 6, 10);
    ctx.fillStyle = selected ? PALETTE.brassBright : PALETTE.textDim;
    ctx.font = '700 8.5px Verdana, sans-serif';
    ctx.textAlign = 'center';
    const short = ITEMS[itemId].name.split(' ').slice(-1)[0].toUpperCase().slice(0, 7);
    ctx.fillText(short, sx + slot / 2, sy + slot - 5);
    ctx.textAlign = 'left';
    registerButton(sx, sy, slot, slot, `item:${itemId}`, ITEMS[itemId].name);
  });
  if (state.items.length === 0) {
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = FONTS.bodySmall;
    ctx.fillText('(empty — search the room)', 16, 772);
  }

  // costly options + journal/help, always visible
  const bx = 852;
  const hintReady = hintAvailable(state);
  drawButton(ctx, bx, 724, 196, 34,
    hintReady ? `HINT  (+${RIVAL_COSTS.hint} min)` : `HINT when stuck ${state.actionsSinceProgress}/${STUCK_THRESHOLD}`,
    { action: 'hint', fill: hintReady ? '#4a3410' : '#24383b', edge: PALETTE.candleGlow });
  drawButton(ctx, bx + 206, 724, 206, 34,
    `FORCE THE CHAIN  (+${RIVAL_COSTS.forceChain} min)`,
    { action: 'force-chain', fill: '#4a1a14', edge: PALETTE.rivalRedBright });
  drawButton(ctx, bx, 764, 128, 30, 'JOURNAL  [I]', { action: 'journal' });
  drawButton(ctx, bx + 138, 764, 128, 30, 'HELP  [?]', { action: 'help' });
  drawButton(ctx, bx + 276, 764, 136, 30, ui.muted ? 'SOUND OFF [M]' : 'SOUND ON [M]', { action: 'mute' });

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
