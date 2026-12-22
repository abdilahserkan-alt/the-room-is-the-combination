// The three chained locks and their combinations. None of these numbers is
// written down anywhere as a code: the drawer wants the room counted
// (7 gears, 4 keys, 9 candles), the safe wants the volumes the seven-o'clock
// shadow lights (II, V, VIII), and the door wants the hours the player
// earned (7, 8, and the 9 they must claim). The solver test verifies each
// code is deducible from clues available before its lock.
import { advanceRival, RIVAL_COSTS, wrongCodeCost } from './rival.js';

export const DRAWER_CODE = '749';
export const SAFE_DIAL = [2, 5, 8];
export const FINAL_DIAL = [7, 8, 9];

export const LOCKS = [
  {
    id: 'drawer', code: DRAWER_CODE,
    clueIds: ['count-the-room', 'gears-counted', 'keys-counted', 'candles-counted', 'drawer-code'],
  },
  {
    id: 'safe', code: SAFE_DIAL,
    clueIds: ['shadow-on-books', 'spines-by-candle', 'safe-dial'],
  },
  {
    id: 'door', code: FINAL_DIAL,
    clueIds: ['drawer-opened-seven', 'safe-opened-eight', 'door-remembers', 'three-nines', 'final-combination'],
  },
];

// Opening a lock winds the great clock one hour and re-locks another
// compartment — the law of the room, enforced by chain and counterweight.
// Each lock opens exactly once: re-entering a known code afterwards is a
// no-op message, never a second hour, so the earned-hours combination
// can never be corrupted by a repeat or a brute-force replay.
export function openLock(state, lockId) {
  if (lockId === 'drawer' && !state.flags.drawerOpenedOnce) {
    state.flags.drawerOpen = true;
    state.flags.drawerOpenedOnce = true;
    state.hour = Math.max(state.hour, 7);
    state.locksOpenedAtHour.push(7);
    // The law: the painting latch slams shut whether the painting was
    // open or not — opening the drawer first is no way around it.
    state.flags.paintingOpen = false;
    state.flags.paintingRelocked = true;
    state.message = 'The drawer opens. Inside the walls a chain pulls — the hand jumps to SEVEN, and the painting latch clicks shut.';
  } else if (lockId === 'safe' && !state.flags.safeOpen) {
    state.flags.safeOpen = true;
    state.hour = Math.max(state.hour, 8);
    state.locksOpenedAtHour.push(8);
    // The law: the desk drawer locks itself again, loot or no loot.
    // The known code re-opens it later without earning the hour twice.
    state.flags.drawerOpen = false;
    state.flags.drawerRelocked = true;
    state.message = 'The safe swings open. The chain pulls — the hand jumps to EIGHT, and the desk drawer clicks itself locked.';
  } else if (lockId === 'door' && !state.flags.doorOpen) {
    state.flags.doorOpen = true;
    state.hour = 9;
    state.locksOpenedAtHour.push(9);
    state.message = 'Seven. Eight. Nine. The bolt slides home and the chain falls. The ninth hour is yours — for now.';
  } else {
    state.message = 'That lock is already open. The room remembers; so should you.';
    state.messageKind = 'info';
    return false;
  }
  state.messageKind = 'good';
  state.actionsSinceProgress = 0;
  return true;
}

function refuseCode(state, baseCost, text) {
  const cost = wrongCodeCost(state, baseCost);
  state.wrongCodes += 1;
  state.actionsSinceProgress += 2; // mistakes are the clearest stuck signal
  advanceRival(state, cost, 'wrong code');
  state.message = text(cost);
  state.messageKind = 'bad';
  return false;
}

export function tryDrawerCode(state, entered) {
  if (entered === DRAWER_CODE) {
    if (state.flags.drawerRelocked) {
      // Re-opening after the safe re-locked it: same code, no new hour.
      state.flags.drawerOpen = true;
      delete state.flags.drawerRelocked;
      state.message = 'The drawer clicks open again on the room counted: 7 — 4 — 9. No hour earned twice.';
      state.messageKind = 'good';
      state.actionsSinceProgress = 0;
      return true;
    }
    return openLock(state, 'drawer');
  }
  return refuseCode(state, RIVAL_COSTS.wrongKeypad, (cost) =>
    `The keypad rejects ${entered}. Somewhere, the minute hand creeps +${cost} min. Count, don't guess.`);
}

export function trySafeDial(state, stops) {
  if (stops.length === 3 && stops.every((v, i) => v === SAFE_DIAL[i])) {
    return openLock(state, 'safe');
  }
  return refuseCode(state, RIVAL_COSTS.wrongDial, (cost) =>
    `The dial grinds and refuses ${stops.join('-')}. The minute hand creeps +${cost} min. Shadow, not guessing.`);
}

export function tryFinalDial(state, stops) {
  if (stops.length === 3 && stops.every((v, i) => v === FINAL_DIAL[i])) {
    return openLock(state, 'door');
  }
  return refuseCode(state, RIVAL_COSTS.wrongFinalDial, (cost) =>
    `The door refuses ${stops.join('-')}. It remembers hours you earned, not hours you guessed. Minute hand +${cost} min.`);
}
