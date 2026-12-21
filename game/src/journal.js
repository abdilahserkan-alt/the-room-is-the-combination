// The journal panel's data: clues in the order learned, plus the three
// numbers the room is teaching the player to remember — the hours.
import { CLUES } from './content-clues.js';

export function journalEntries(state) {
  return state.clues.map((id) => ({ id, ...CLUES[id] }));
}

export function hoursEarnedLine(state) {
  const earned = state.locksOpenedAtHour;
  if (earned.length === 0) return 'Hours earned: none yet — the hand waits at six.';
  return `Hours earned: ${earned.join(' · ')}${earned.length < 3 ? ' · ?' : ''}`;
}

export function journalProgress(state) {
  return `${state.clues.length} clues in the journal`;
}
