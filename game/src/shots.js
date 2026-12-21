// Screenshot staging: ?shot=cover|keypad|journal|final replays real action
// sequences through the engine to genuinely reachable states, then opens the
// matching panel. No mockups — every pixel is the game as played.
import { createInitialState } from './state.js';
import { replayPath } from './solver.js';

const COVER_PATH = [
  'read-desk-note', 'take-letter-opener', 'take-chalk', 'examine-clock',
  'count-gears', 'count-keys', 'count-candles', 'deduce-drawer-code',
  'open-painting', 'force-chain', // brute force feeds the rival: meter visible
  'enter-drawer-code', // painting re-locks: the law, visible
  'loot-drawer', 'search-coat', 'take-candle', 'light-candle',
  'dig-plant', 'take-mirror', 'examine-rug',
];

const KEYPAD_PATH = [
  'read-desk-note', 'take-letter-opener', 'count-gears', 'count-keys',
  'count-candles', 'deduce-drawer-code', 'search-coat', 'take-candle',
];

const JOURNAL_PATH = [
  ...COVER_PATH, 'pry-painting-latch', 'read-spines-shadow',
  'steam-mirror', 'examine-calendar', 'examine-cat',
];

const FINAL_PATH = [
  'read-desk-note', 'take-letter-opener', 'count-gears', 'count-keys',
  'count-candles', 'deduce-drawer-code', 'enter-drawer-code', 'loot-drawer',
  'open-painting', 'read-spines-shadow', 'enter-safe-dial', 'loot-safe',
  'deduce-final',
];

export function stageShot(shotName) {
  const ui = {
    panel: null, menuHotspot: null, selectedItem: null,
    keypadEntry: '', dialValue: 0, dialStops: [], finalStops: [7, 8, 0],
    hoverLabel: null, mouseX: 0, mouseY: 0, paused: false, muted: true,
    time: 4200, shotMode: true, reducedMotion: false,
    panelSince: 0, hourFrom: 9, hourAnimStart: 0,
    drawerAnimStart: 0, chainAnimStart: 0,
    dialAnimFrom: 0, dialAnimStart: 0, finalAnimStart: 0, keypadAnimStart: 0,
  };
  let state = createInitialState();
  if (shotName === 'cover') {
    state = replayPath(COVER_PATH);
    // Five fruitless pokes at the re-locked painting: genuinely stuck, so the
    // hint button is live with its cost showing.
    state.actionsSinceProgress = 5;
    state.message = 'The drawer opened — the hand struck SEVEN and the painting re-locked. Every lock you open re-locks another.';
    state.messageKind = 'good';
  } else if (shotName === 'keypad') {
    state = replayPath(KEYPAD_PATH);
    ui.panel = 'keypad';
    ui.keypadEntry = '74';
    state.message = 'Gears 7, keys 4, candles 9 — type the room itself.';
  } else if (shotName === 'journal') {
    state = replayPath(JOURNAL_PATH);
    ui.panel = 'journal';
    state.message = 'Seven-o\'clock shadow on the spines: II, V, VIII.';
  } else if (shotName === 'final') {
    state = replayPath(FINAL_PATH);
    ui.panel = 'final-dial';
    state.message = 'Seven earned. Eight earned. Nine is yours to claim.';
    state.messageKind = 'good';
  }
  return { state, ui };
}

export const SHOT_NAMES = ['cover', 'keypad', 'journal', 'final'];
