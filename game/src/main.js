// Boot and game controller: owns the state, dispatches every button/key
// action through the pure engine, renders the room each frame, and lets the
// rival's minute hand creep while the player thinks.
import { createInitialState } from './state.js';
import { applyAction } from './engine.js';
import { combinationFor } from './inventory.js';
import { advanceRival, RIVAL_COSTS } from './rival.js';
import { buttonRegistry } from './draw-helpers.js';
import {
  drawWallsAndFloor, drawStormWindow, drawCalendarAndKeys, drawBookshelf,
  drawWorkbench, drawGreatClock, drawPaintingAndSafe,
} from './render-room-back.js';
import { drawCoatStand, drawChainedDoor } from './render-door.js';
import {
  drawFireplace, drawDeskAndDrawer, drawStoveAndWashstand,
  drawPlantToolboxRadiator, drawRugFloorboardCatGlobe, drawHourShadow,
} from './render-room-front.js';
import { drawHeader, drawBottomBar, drawHoverLabel } from './render-ui.js';
import {
  drawActionMenu, drawKeypadPanel, drawSafeDialPanel, drawFinalDialPanel,
  drawJournalPanel, drawHelpPanel, drawEndingPanel, drawPausePanel,
} from './render-panels.js';
import { attachInput } from './input.js';
import { sounds, setMuted } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = 1280;
canvas.height = 800;

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');

const game = {
  state: createInitialState(),
  ui: {
    panel: null, menuHotspot: null, selectedItem: null,
    keypadEntry: '', dialValue: 0, dialStops: [], finalStops: [0, 0, 0],
    hoverLabel: null, mouseX: 0, mouseY: 0, paused: false, muted: false,
    time: 0, shotMode: false,
  },
  idleMs: 0,
  finalCursor: 0,

  openHotspot(hotspotId) {
    // Clicking the safe through a shut painting means the painting.
    if (hotspotId === 'safe' && !this.state.flags.paintingOpen) hotspotId = 'painting';
    this.ui.menuHotspot = hotspotId;
    this.ui.panel = 'menu';
    sounds.click();
  },

  togglePause() {
    if (!this.state.ending) this.ui.paused = !this.ui.paused;
  },

  setDialValue(value) {
    this.ui.dialValue = value;
    sounds.dialTurn();
  },

  cycleFinalStop(digit) {
    this.ui.finalStops[this.finalCursor] = digit;
    this.finalCursor = (this.finalCursor + 1) % 3;
    sounds.dialTurn();
  },

  runAction(actionId, payload = null) {
    const before = this.state;
    this.state = applyAction(this.state, actionId, payload);
    if (this.state.ending && !before.ending) {
      if (this.state.ending === 'tenth-chime') sounds.chime();
      else sounds.lockOpen();
    } else if (this.state.messageKind === 'bad' && this.state.rivalMinutes > before.rivalMinutes) {
      sounds.lockRefuse();
    } else if (this.state.items.length > before.items.length) {
      sounds.pickup();
    } else if (this.state.hour > before.hour) {
      sounds.lockOpen();
      sounds.chain();
    } else {
      sounds.click();
    }
    this.idleMs = 0;
  },

  dispatch(action) {
    const ui = this.ui;
    if (action === 'close-panel') { ui.panel = null; ui.menuHotspot = null; return; }
    if (action === 'restart') {
      this.state = createInitialState();
      Object.assign(ui, {
        panel: null, menuHotspot: null, selectedItem: null,
        keypadEntry: '', dialStops: [], dialValue: 0, finalStops: [0, 0, 0], paused: false,
      });
      sounds.click();
      return;
    }
    if (action === 'mute') { ui.muted = !ui.muted; setMuted(ui.muted); return; }
    if (ui.paused) return;
    if (action === 'journal') { ui.panel = ui.panel === 'journal' ? null : 'journal'; sounds.click(); return; }
    if (action === 'help') { ui.panel = ui.panel === 'help' ? null : 'help'; sounds.click(); return; }
    if (action === 'hint') { this.runAction('take-hint'); return; }
    if (action === 'force-chain') { this.runAction('force-chain'); sounds.chain(); return; }
    if (action === 'open-keypad') { ui.panel = 'keypad'; ui.keypadEntry = ''; sounds.click(); return; }
    if (action === 'open-safe-dial') { ui.panel = 'safe-dial'; ui.dialStops = []; ui.dialValue = 0; sounds.click(); return; }
    if (action === 'open-final-dial') { ui.panel = 'final-dial'; this.finalCursor = 0; sounds.click(); return; }
    if (action.startsWith('action:')) {
      ui.panel = null;
      ui.menuHotspot = null;
      this.runAction(action.slice('action:'.length));
      return;
    }
    if (action.startsWith('item:')) {
      const itemId = action.slice('item:'.length);
      if (!ui.selectedItem) {
        ui.selectedItem = itemId;
        sounds.click();
      } else if (ui.selectedItem === itemId) {
        ui.selectedItem = null;
      } else {
        const combo = combinationFor(ui.selectedItem, itemId);
        ui.selectedItem = null;
        if (combo) { this.runAction(combo.id); sounds.combine(); }
        else {
          this.state = { ...this.state, message: 'Those two do not combine — yet. Try tools that share a purpose.', messageKind: 'info' };
          sounds.lockRefuse();
        }
      }
      return;
    }
    if (action.startsWith('keypad:')) {
      const key = action.slice('keypad:'.length);
      if (key === 'C') ui.keypadEntry = '';
      else if (key === '⌫') ui.keypadEntry = ui.keypadEntry.slice(0, -1);
      else if (ui.keypadEntry.length < 3) ui.keypadEntry += key;
      sounds.keypad(key);
      return;
    }
    if (action === 'keypad-enter') {
      if (ui.keypadEntry.length !== 3) {
        this.state = { ...this.state, message: 'Three digits. Gears, keys, candles — in that order.', messageKind: 'info' };
        return;
      }
      const entered = ui.keypadEntry;
      ui.keypadEntry = '';
      this.runAction('enter-drawer-code', entered);
      if (this.state.flags.drawerOpen) ui.panel = null;
      return;
    }
    if (action.startsWith('dial:')) {
      const delta = Number(action.slice('dial:'.length));
      ui.dialValue = (ui.dialValue + delta + 10) % 10;
      sounds.dialTurn();
      return;
    }
    if (action === 'dial-set') {
      if (ui.dialStops.length < 2) {
        ui.dialStops.push(ui.dialValue);
        sounds.dialTurn();
      } else {
        const stops = [...ui.dialStops, ui.dialValue];
        ui.dialStops = [];
        this.runAction('enter-safe-dial', stops);
        if (this.state.flags.safeOpen) ui.panel = null;
      }
      return;
    }
    if (action.startsWith('final:')) {
      const [, index, delta] = action.split(':');
      const i = Number(index);
      ui.finalStops[i] = (ui.finalStops[i] + Number(delta) + 10) % 10;
      sounds.dialTurn();
      return;
    }
    if (action === 'final-enter') {
      this.runAction('enter-final-dial', [...ui.finalStops]);
      if (this.state.flags.doorOpen) ui.panel = null;
    }
  },
};

if (shotName) {
  const staged = stageShot(shotName);
  game.state = staged.state;
  game.ui = staged.ui;
  setMuted(true);
}

attachInput(canvas, game);

let lastFrame = performance.now();
function frame(now) {
  const delta = Math.min(100, now - lastFrame);
  lastFrame = now;
  if (!game.ui.paused && !game.ui.shotMode) {
    game.ui.time += delta;
    if (!game.state.ending) {
      game.idleMs += delta;
      if (game.idleMs >= 75000) {
        game.idleMs = 0;
        const next = { ...game.state, flags: { ...game.state.flags } };
        advanceRival(next, RIVAL_COSTS.idleMinute, 'the minute hand creeps');
        next.message = 'The minute hand creeps. The Ninth Hour does not wait.';
        next.messageKind = 'bad';
        game.state = next;
        sounds.tick();
      }
    }
  }
  render();
  requestAnimationFrame(frame);
}

function render() {
  const { state, ui } = game;
  buttonRegistry.buttons = [];
  drawWallsAndFloor(ctx);
  drawStormWindow(ctx, state, ui.time);
  drawCalendarAndKeys(ctx, state);
  drawBookshelf(ctx, state);
  drawWorkbench(ctx, state, ui.time);
  drawGreatClock(ctx, state, ui.time);
  drawPaintingAndSafe(ctx, state);
  drawCoatStand(ctx);
  drawChainedDoor(ctx, state);
  drawFireplace(ctx, state, ui.time);
  drawDeskAndDrawer(ctx, state);
  drawStoveAndWashstand(ctx, state, ui.time);
  drawPlantToolboxRadiator(ctx, state, ui.time);
  drawRugFloorboardCatGlobe(ctx, state, ui.time);
  drawHourShadow(ctx, state, ui.time);
  drawHeader(ctx, state, ui);
  drawBottomBar(ctx, state, ui);
  if (ui.panel === 'menu') drawActionMenu(ctx, state, ui);
  else if (ui.panel === 'keypad') drawKeypadPanel(ctx, state, ui);
  else if (ui.panel === 'safe-dial') drawSafeDialPanel(ctx, state, ui);
  else if (ui.panel === 'final-dial') drawFinalDialPanel(ctx, state, ui);
  else if (ui.panel === 'journal') drawJournalPanel(ctx, state);
  else if (ui.panel === 'help') drawHelpPanel(ctx);
  if (state.ending) drawEndingPanel(ctx, state);
  if (ui.paused) drawPausePanel(ctx);
  drawHoverLabel(ctx, ui);
  const status = document.getElementById('status');
  if (status && status.textContent !== state.message) status.textContent = state.message;
}

requestAnimationFrame(frame);
