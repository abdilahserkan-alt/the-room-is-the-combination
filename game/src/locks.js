// The three chained locks and their combinations. None of these numbers is
// written down anywhere as a code: the drawer wants the room counted
// (7 gears, 4 keys, 9 candles), the safe wants the volumes the seven-o'clock
// shadow lights (II, V, VIII), and the door wants the hours the player
// earned (7, 8, and the 9 they must claim). The solver test verifies each
// code is deducible from clues available before its lock.
import { advanceRival, RIVAL_COSTS } from './rival.js';

export const DRAWER_CODE = '749';
export const SAFE_DIAL = [2, 5, 8];
export const FINAL_DIAL = [7, 8, 9];

export const LOCKS = [
  {
    id: 'drawer', name: 'Brass Keypad Drawer', kind: 'keypad',
    code: DRAWER_CODE, clueIds: ['count-the-room', 'gears-counted', 'keys-counted', 'candles-counted', 'drawer-code'],
  },
  {
    id: 'safe', name: 'Dial Safe', kind: 'dial',
    code: SAFE_DIAL, clueIds: ['shadow-on-books', 'spines-by-candle', 'safe-dial'],
  },
  {
    id: 'door', name: 'Chained Door', kind: 'final-dial',
    code: FINAL_DIAL, clueIds: ['drawer-opened-seven', 'safe-opened-eight', 'door-remembers', 'final-combination'],
  },
];

// Opening a lock winds the great clock one hour and re-locks another
// compartment — the law of the room, enforced by chain and counterweight.
export function openLock(state, lockId) {
  if (lockId === 'drawer') {
    state.flags.drawerOpen = true;
    state.flags.drawerLooted = true;
    state.hour = Math.max(state.hour, 7);
    state.locksOpenedAtHour.push(7);
    // The law: the painting latch slams shut.
    if (state.flags.paintingOpen) {
      state.flags.paintingOpen = false;
      state.flags.paintingRelocked = true;
    }
    state.message = 'The drawer opens. Inside the walls a chain pulls — the hand jumps to SEVEN, and the painting latch clicks shut.';
  } else if (lockId === 'safe') {
    state.flags.safeOpen = true;
    state.flags.safeLooted = true;
    state.hour = Math.max(state.hour, 8);
    state.locksOpenedAtHour.push(8);
    // The law: the desk drawer locks itself again.
    state.flags.drawerRelocked = true;
    state.message = 'The safe swings open. The chain pulls — the hand jumps to EIGHT, and the desk drawer clicks itself locked.';
  } else if (lockId === 'door') {
    state.flags.doorOpen = true;
    state.hour = 9;
    state.locksOpenedAtHour.push(9);
    state.message = 'Seven. Eight. Nine. The bolt slides home and the chain falls. The ninth hour is yours — for now.';
  }
  state.messageKind = 'good';
  state.actionsSinceProgress = 0;
}

export function tryDrawerCode(state, entered) {
  if (entered === DRAWER_CODE) {
    openLock(state, 'drawer');
    return true;
  }
  state.wrongCodes += 1;
  state.actionsSinceProgress += 2; // mistakes are the clearest stuck signal
  advanceRival(state, RIVAL_COSTS.wrongKeypad, 'wrong keypad code');
  state.message = `The keypad rejects ${entered}. Somewhere, the minute hand creeps +${RIVAL_COSTS.wrongKeypad} min. Count, don't guess.`;
  state.messageKind = 'bad';
  return false;
}

export function trySafeDial(state, stops) {
  if (stops.length === 3 && stops.every((v, i) => v === SAFE_DIAL[i])) {
    openLock(state, 'safe');
    return true;
  }
  state.wrongCodes += 1;
  state.actionsSinceProgress += 2;
  advanceRival(state, RIVAL_COSTS.wrongDial, 'wrong dial stops');
  state.message = `The dial grinds and refuses ${stops.join('-')}. The minute hand creeps +${RIVAL_COSTS.wrongDial} min.`;
  state.messageKind = 'bad';
  return false;
}

export function tryFinalDial(state, stops) {
  if (stops.length === 3 && stops.every((v, i) => v === FINAL_DIAL[i])) {
    openLock(state, 'door');
    return true;
  }
  state.wrongCodes += 1;
  state.actionsSinceProgress += 2;
  advanceRival(state, RIVAL_COSTS.wrongFinalDial, 'wrong final combination');
  state.message = `The door refuses ${stops.join('-')}. It remembers hours you earned, not hours you guessed. Minute hand +${RIVAL_COSTS.wrongFinalDial} min.`;
  state.messageKind = 'bad';
  return false;
}
