// The rival is not a person. It is the Ninth Hour itself: the minute hand
// creeping toward the tenth chime, when the floodgate opens. Mistakes, hints
// and brute force feed it minutes; opened locks move the hour hand and throw
// its shadow somewhere new in the room — hiding one clue, lighting another.

export const RIVAL_LIMIT_MINUTES = 60;

export const RIVAL_COSTS = {
  wrongKeypad: 3,
  wrongDial: 4,
  wrongFinalDial: 6,
  hint: 4,
  forceChain: 15,
  forceToolbox: 6,
  idleMinute: 1, // every 75 real seconds, the minute hand creeps
};

// Two combinations genuinely bend these prices, so no flag is lore-only:
// a wound pocket watch times each lock's mechanism (wrong codes cost one
// minute less), and a lens-over-mirror shadow-reader reads the room well
// enough that hints cost half. Panel labels and messages read these same
// helpers, so the price shown is always the price charged.
export function wrongCodeCost(state, base) {
  return Math.max(1, base - (state.flags.watchWound ? 1 : 0));
}

export function hintCost(state) {
  return state.flags.shadowReader ? Math.ceil(RIVAL_COSTS.hint / 2) : RIVAL_COSTS.hint;
}

export function advanceRival(state, minutes, reason) {
  state.rivalMinutes = Math.min(RIVAL_LIMIT_MINUTES, state.rivalMinutes + minutes);
  if (state.rivalMinutes >= RIVAL_LIMIT_MINUTES && !state.ending) {
    state.ending = 'tenth-chime';
    state.message = 'The tenth chime sounds. The floodgate opens.';
    state.messageKind = 'bad';
  }
  return reason;
}

export function rivalFraction(state) {
  return state.rivalMinutes / RIVAL_LIMIT_MINUTES;
}

export function rivalLabel(state) {
  const left = RIVAL_LIMIT_MINUTES - state.rivalMinutes;
  if (left <= 0) return 'THE TENTH CHIME';
  return `${left} min to the tenth chime`;
}

// Where the hour hand's shadow falls at each hour — the room's way of
// pointing. Six: the calendar. Seven: the book spines. Eight: the floorboard.
// Nine: the door itself.
export const SHADOW_TARGETS = {
  6: { hotspot: 'calendar', label: 'shadow on the calendar' },
  7: { hotspot: 'bookshelf', label: 'shadow on the book spines' },
  8: { hotspot: 'floorboard', label: 'shadow on one floorboard' },
  9: { hotspot: 'door', label: 'shadow on the chained door' },
};

export function shadowTarget(state) {
  return SHADOW_TARGETS[state.hour] ?? SHADOW_TARGETS[9];
}
