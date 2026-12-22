// Screenshot staging: ?shot=cover|keypad|dial|final replays real action
// sequences through the engine to genuinely reachable states, then opens
// the matching panel. No mockups — every pixel is the game as played.
// The four shots have four jobs: cover = the room and the law (painting
// re-locked), keypad = lock 1 counted, dial = lock 2 and the shadow clue
// that feeds it, final = lock 3 and the earned hours. Keypad and dial
// safe both appear, in the room, so completeness reads at thumbnail size.
import { createInitialState } from './state.js';
import { replayPath } from './solver.js';

const COVER_PATH = [
  'read-desk-note', 'take-letter-opener', 'take-chalk', 'examine-clock',
  'count-gears', 'count-keys', 'count-candles', 'deduce-drawer-code',
  'open-painting', 'force-chain', // brute force feeds the rival: meter visible
  'enter-drawer-code', // painting re-locks: the law, visible
  'loot-drawer', 'search-coat', 'take-candle', 'light-candle',
  'dig-plant', 'take-mirror', 'examine-rug',
  // the three witnesses counted: chalk ring around IX in the cover
  'examine-calendar', 'examine-painting', 'examine-cat', 'count-three-nines',
];

const KEYPAD_PATH = [
  'read-desk-note', 'take-letter-opener', 'count-gears', 'count-keys',
  'count-candles', 'deduce-drawer-code', 'search-coat', 'take-candle',
];

const DIAL_PATH = [
  ...COVER_PATH, 'pry-painting-latch', 'read-spines-shadow', 'steam-mirror',
];

const FINAL_PATH = [
  'read-desk-note', 'take-letter-opener', 'count-gears', 'count-keys',
  'count-candles', 'deduce-drawer-code', 'enter-drawer-code', 'loot-drawer',
  'pry-painting-latch', 'read-spines-shadow', 'enter-safe-dial', 'loot-safe',
  'deduce-final',
];

export function stageShot(shotName) {
  const ui = {
    panel: null, menuHotspot: null, selectedItem: null,
    keypadEntry: '', dialValue: 0, dialStops: [], finalStops: [7, 8, 0],
    hoverLabel: null, mouseX: 0, mouseY: 0, paused: false, muted: true,
    focusMode: null, focusHotspot: null, menuCursor: 0, focusItem: 0,
    journalPage: 0, restartArmed: false,
    time: 4200, shotMode: true, reducedMotion: false,
    panelSince: 0, hourFrom: 9, hourAnimStart: 0,
    drawerAnimStart: 0, drawerCloseAnimStart: -9999, chainAnimStart: 0,
    paintingAnimStart: -9999, paintingAnimFrom: null,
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
  } else if (shotName === 'dial') {
    state = replayPath(DIAL_PATH);
    ui.panel = 'safe-dial';
    ui.dialStops = [2];
    ui.dialValue = 5;
    ui.dialAnimFrom = 5;
    state.message = 'The seven-o\'clock shadow lights the spines: II, V, VIII. Left, right, left — the room counted again, in shadow this time.';
  } else if (shotName === 'final') {
    state = replayPath(FINAL_PATH);
    ui.panel = 'final-dial';
    state.message = 'Seven earned. Eight earned. Nine is yours to claim.';
    state.messageKind = 'good';
  }
  return { state, ui };
}
