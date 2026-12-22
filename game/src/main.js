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
import { drawHeader, drawBottomBar, drawHoverLabel, drawFocusFrame } from './render-ui.js';
import { drawAtmosphere, drawContactShadows } from './render-atmosphere.js';
import {
  drawActionMenu, drawKeypadPanel, drawSafeDialPanel, drawFinalDialPanel,
  drawJournalPanel, drawHelpPanel, drawEndingPanel, drawPausePanel,
} from './render-panels.js';
import { ITEMS } from './content-items.js';
import { cycleHotspot, cycleItem, moveMenuCursor, activateFocus } from './focus.js';
import { journalPageCount } from './journal.js';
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
    // keyboard-only play: Tab cycles room hotspots, arrows walk menus,
    // [ ] cycles inventory tools; focusMode says which Enter will act on
    focusMode: null, focusHotspot: null, menuCursor: 0, focusItem: 0,
    journalPage: 0, restartArmed: false,
    time: 0, shotMode: false,
    // animation clocks (all in ui.time ms): panel slide-in, hour-hand and
    // shadow sweep when a lock opens, drawer slide, chain fall, dial spin
    panelSince: -9999, hourFrom: 6, hourAnimStart: -9999,
    drawerAnimStart: -9999, drawerCloseAnimStart: -9999, chainAnimStart: -9999,
    paintingAnimStart: -9999, paintingAnimFrom: null,
    dialAnimFrom: 0, dialAnimStart: -9999, finalAnimStart: -9999,
    keypadAnimStart: -9999,
    reducedMotion: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
  },
  idleMs: 0,
  finalCursor: 0,

  setPanel(panel) {
    if (this.ui.panel !== panel) {
      this.ui.panel = panel;
      this.ui.panelSince = this.ui.time;
    }
  },

  openHotspot(hotspotId) {
    // Clicking the safe through a shut painting means the painting.
    if (hotspotId === 'safe' && !this.state.flags.paintingOpen) hotspotId = 'painting';
    this.ui.menuHotspot = hotspotId;
    this.ui.menuCursor = 0;
    this.setPanel('menu');
    sounds.click();
  },

  // Keyboard-only play lives in focus.js; these are its entry points.
  cycleHotspot(direction) { cycleHotspot(this, direction); },
  cycleItem(direction) { cycleItem(this, direction); },
  moveMenuCursor(direction) { moveMenuCursor(this, direction); },
  activateFocus() { activateFocus(this); },

  togglePause() {
    if (!this.state.ending) this.ui.paused = !this.ui.paused;
  },

  setDialValue(value) {
    this.ui.dialAnimFrom = this.ui.dialValue;
    this.ui.dialAnimStart = this.ui.time;
    this.ui.dialValue = value;
    sounds.dialTurn();
  },

  cycleFinalStop(digit) {
    this.ui.finalAnimStart = this.ui.time;
    this.ui.finalStops[this.finalCursor] = digit;
    this.finalCursor = (this.finalCursor + 1) % 3;
    sounds.dialTurn();
  },

  runAction(actionId, payload = null) {
    const before = this.state;
    this.state = applyAction(this.state, actionId, payload);
    if (this.state.hour > before.hour) {
      this.ui.hourFrom = before.hour;
      this.ui.hourAnimStart = this.ui.time;
    }
    if (this.state.flags.drawerOpen && !before.flags.drawerOpen) {
      this.ui.drawerAnimStart = this.ui.time;
    }
    // The law, felt: when a lock re-locks another compartment, that
    // compartment visibly slams (painting swings shut, drawer slides
    // home) instead of teleporting — the twist happens on screen.
    if (!this.state.flags.drawerOpen && before.flags.drawerOpen) {
      this.ui.drawerCloseAnimStart = this.ui.time;
    }
    if (this.state.flags.paintingOpen !== before.flags.paintingOpen) {
      this.ui.paintingAnimStart = this.ui.time;
      this.ui.paintingAnimFrom = before.flags.paintingOpen ? 'open' : 'shut';
    }
    if (this.state.flags.doorOpen && !before.flags.doorOpen) {
      this.ui.chainAnimStart = this.ui.time;
    }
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
    // A spent tool (the candle burned behind the portrait) must not stay
    // selected and poison the next combination attempt.
    if (this.ui.selectedItem && !this.state.items.includes(this.ui.selectedItem)) {
      this.ui.selectedItem = null;
    }
    if (this.ui.focusItem >= this.state.items.length) {
      this.ui.focusItem = Math.max(0, this.state.items.length - 1);
    }
    this.idleMs = 0;
  },

  dispatch(action) {
    const ui = this.ui;
    if (action === 'panel-body') return; // panel padding: heard, ignored
    if (action === 'close-panel') {
      this.setPanel(null);
      ui.menuHotspot = null;
      if (ui.focusMode === 'menu') ui.focusMode = ui.focusHotspot ? 'room' : null;
      return;
    }
    if (action === 'restart') {
      // One stray R or click never wipes a run: arm first, confirm second.
      // After an ending there is nothing to lose, so it is immediate.
      if (!this.state.ending && !ui.restartArmed) {
        ui.restartArmed = true;
        this.state = {
          ...this.state,
          message: 'Restart the ninth hour? Press RESTART again to confirm — anything else keeps playing.',
          messageKind: 'info',
        };
        sounds.click();
        return;
      }
      this.state = createInitialState();
      Object.assign(ui, {
        panel: null, menuHotspot: null, selectedItem: null, restartArmed: false,
        keypadEntry: '', dialStops: [], dialValue: 0, finalStops: [0, 0, 0], paused: false,
        journalPage: 0, focusMode: null, focusHotspot: null, menuCursor: 0, focusItem: 0,
        hourFrom: 6, hourAnimStart: -9999, drawerAnimStart: -9999, chainAnimStart: -9999,
        drawerCloseAnimStart: -9999, paintingAnimStart: -9999, paintingAnimFrom: null,
      });
      sounds.click();
      return;
    }
    ui.restartArmed = false;
    if (action === 'mute') { ui.muted = !ui.muted; setMuted(ui.muted); return; }
    if (action === 'resume') { ui.paused = false; sounds.click(); return; }
    if (ui.paused) {
      this.state = { ...this.state, message: 'Paused — the Ninth Hour waits. Press P or RESUME.', messageKind: 'info' };
      return;
    }
    if (this.state.ending) return; // the ending card owns the room now
    if (action.startsWith('journal-page:')) {
      const delta = Number(action.slice('journal-page:'.length));
      ui.journalPage = Math.max(0, Math.min(ui.journalPage + delta, journalPageCount(this.state) - 1));
      sounds.click();
      return;
    }
    if (action === 'journal') {
      if (ui.panel === 'journal') this.setPanel(null);
      else {
        ui.journalPage = journalPageCount(this.state) - 1; // newest clues first
        this.setPanel('journal');
      }
      sounds.click();
      return;
    }
    if (action === 'help') { this.setPanel(ui.panel === 'help' ? null : 'help'); sounds.click(); return; }
    if (action === 'hint') { this.runAction('take-hint'); return; }
    if (action === 'force-chain') { this.runAction('force-chain'); sounds.chain(); return; }
    if (action === 'open-keypad') { this.setPanel('keypad'); ui.keypadEntry = ''; sounds.click(); return; }
    if (action === 'open-safe-dial') { this.setPanel('safe-dial'); ui.dialStops = []; ui.dialValue = 0; sounds.click(); return; }
    if (action === 'open-final-dial') { this.setPanel('final-dial'); this.finalCursor = 0; sounds.click(); return; }
    if (action.startsWith('action:')) {
      this.setPanel(null);
      ui.menuHotspot = null;
      this.runAction(action.slice('action:'.length));
      return;
    }
    if (action.startsWith('item:')) {
      const itemId = action.slice('item:'.length);
      if (!ui.selectedItem) {
        ui.selectedItem = itemId;
        const item = ITEMS[itemId];
        this.state = {
          ...this.state,
          message: `${item.name}: ${item.blurb} Pick a second tool to combine, or click it again to put it down.`,
          messageKind: 'info',
        };
        sounds.click();
      } else if (ui.selectedItem === itemId) {
        ui.selectedItem = null;
      } else {
        const combo = combinationFor(ui.selectedItem, itemId);
        ui.selectedItem = null;
        if (combo) { this.runAction(combo.id); sounds.combine(); }
        else {
          this.state = {
            ...this.state,
            message: 'Those two do not combine — yet. Try tools that share a purpose: light, reach, measure, wind.',
            messageKind: 'info',
          };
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
      ui.keypadAnimStart = ui.time;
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
      if (this.state.flags.drawerOpen) this.setPanel(null);
      return;
    }
    if (action.startsWith('dial:')) {
      const delta = Number(action.slice('dial:'.length));
      ui.dialAnimFrom = ui.dialValue;
      ui.dialAnimStart = ui.time;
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
        if (this.state.flags.safeOpen) this.setPanel(null);
      }
      return;
    }
    if (action.startsWith('final:')) {
      const [, index, delta] = action.split(':');
      const i = Number(index);
      ui.finalAnimStart = ui.time;
      ui.finalStops[i] = (ui.finalStops[i] + Number(delta) + 10) % 10;
      sounds.dialTurn();
      return;
    }
    if (action === 'final-enter') {
      this.runAction('enter-final-dial', [...ui.finalStops]);
      if (this.state.flags.doorOpen) this.setPanel(null);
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
  drawContactShadows(ctx);
  drawStormWindow(ctx, state, ui.time);
  drawCalendarAndKeys(ctx, state);
  drawBookshelf(ctx, state);
  drawWorkbench(ctx, state, ui.time);
  drawGreatClock(ctx, state, ui.time, ui);
  drawPaintingAndSafe(ctx, state, ui);
  drawCoatStand(ctx);
  drawChainedDoor(ctx, state, ui);
  drawFireplace(ctx, state, ui.time);
  drawDeskAndDrawer(ctx, state, ui);
  drawStoveAndWashstand(ctx, state, ui.time);
  drawPlantToolboxRadiator(ctx, state, ui.time);
  drawRugFloorboardCatGlobe(ctx, state, ui.time);
  drawHourShadow(ctx, state, ui.time, ui);
  drawAtmosphere(ctx, state, ui.time, ui.reducedMotion);
  drawHeader(ctx, state, ui);
  drawBottomBar(ctx, state, ui);
  drawFocusFrame(ctx, ui);
  // Panels slide up and fade in over ~220ms (instant with reduced
  // motion). The button registry gets the same vertical offset as the
  // canvas translation, so hit-boxes ride the animation and a fast
  // click lands on the button the player actually sees.
  const panelProgress = ui.reducedMotion || ui.panelSince === undefined
    ? 1 : Math.min(1, (ui.time - ui.panelSince) / 220);
  const panelEase = 1 - Math.pow(1 - panelProgress, 3);
  const panelOffsetY = (1 - panelEase) * 18;
  ctx.save();
  ctx.globalAlpha = 0.25 + 0.75 * panelEase;
  ctx.translate(0, panelOffsetY);
  buttonRegistry.offsetY = panelOffsetY;
  if (ui.panel === 'menu') drawActionMenu(ctx, state, ui);
  else if (ui.panel === 'keypad') drawKeypadPanel(ctx, state, ui);
  else if (ui.panel === 'safe-dial') drawSafeDialPanel(ctx, state, ui);
  else if (ui.panel === 'final-dial') drawFinalDialPanel(ctx, state, ui);
  else if (ui.panel === 'journal') drawJournalPanel(ctx, state, ui);
  else if (ui.panel === 'help') drawHelpPanel(ctx);
  buttonRegistry.offsetY = 0;
  ctx.restore();
  if (state.ending) drawEndingPanel(ctx, state);
  if (ui.paused) drawPausePanel(ctx, ui);
  drawHoverLabel(ctx, ui);
  const status = document.getElementById('status');
  if (status && status.textContent !== state.message) status.textContent = state.message;
}

requestAnimationFrame(frame);
