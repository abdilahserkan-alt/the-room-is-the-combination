// One plain state object for the whole escape. The engine clones it for every
// action, so the solver can search the same state space the player walks.
// The clock's hour hand is the spine: it starts at six, and every lock the
// player opens winds it one hour toward nine — the room is the combination.

export function createInitialState() {
  return {
    hour: 6, // hour hand: 6 at start, 7 after drawer, 8 after safe, 9 at the door
    rivalMinutes: 0, // the minute hand creeping toward the tenth chime (60 = lost)
    flags: {}, // story/puzzle flags, set by actions
    items: [], // inventory item ids, in pickup order
    clues: [], // journal clue ids, in the order learned
    locksOpenedAtHour: [], // the hours each lock opened — the final combination
    actionsTaken: 0,
    actionsSinceProgress: 0, // drives the "hint only when stuck" rule
    hintsUsed: 0,
    wrongCodes: 0,
    ending: null, // ending id once the run is over
    message: 'The door clicked shut behind you. The clock has stopped at six.',
    messageKind: 'info',
  };
}

export function cloneState(state) {
  return {
    ...state,
    flags: { ...state.flags },
    items: [...state.items],
    clues: [...state.clues],
    locksOpenedAtHour: [...state.locksOpenedAtHour],
  };
}

export function hasItem(state, itemId) {
  return state.items.includes(itemId);
}

export function hasFlag(state, flag) {
  return state.flags[flag] === true;
}

export function addItem(state, itemId) {
  if (!state.items.includes(itemId)) state.items.push(itemId);
}

export function removeItem(state, itemId) {
  state.items = state.items.filter((id) => id !== itemId);
}

export function learnClue(state, clueId) {
  if (clueId && !state.clues.includes(clueId)) state.clues.push(clueId);
}

// Which of the three chained locks the player is currently working on.
// Stage drives hint tiers and the objective line.
export function currentStage(state) {
  if (state.ending) return 'ended';
  // drawerOpenedOnce, not drawerOpen: the safe re-locks the drawer, and
  // the objective must not slide back to lock 1 when it does.
  if (!state.flags.drawerOpenedOnce) return 'drawer';
  if (!state.flags.safeOpen) return 'safe';
  if (!state.flags.doorOpen) return 'door';
  return 'escape';
}

export const STAGE_OBJECTIVES = {
  drawer: 'Lock 1 of 3 — the brass keypad on the desk drawer',
  safe: 'Lock 2 of 3 — the dial safe behind the painting',
  door: 'Lock 3 of 3 — the chained door remembers the hours you earned',
  escape: 'The chain is off. Leave — or finish the clockmaker\'s work first',
  ended: 'The ninth hour has decided',
};
