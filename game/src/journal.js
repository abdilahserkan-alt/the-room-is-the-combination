// The journal panel's data: clues in the order learned, plus the three
// numbers the room is teaching the player to remember — the hours.
import { CLUES } from './content-clues.js';

export function journalEntries(state) {
  return state.clues.map((id) => ({ id, ...CLUES[id] }));
}

// Eight entries a page, in full. The old panel squeezed fourteen onto one
// page and silently cut their text at two lines; paging keeps every clue
// readable and every page reachable (the QA test walks all of them).
export const JOURNAL_PAGE_SIZE = 8;

export function journalPageCount(state) {
  return Math.max(1, Math.ceil(state.clues.length / JOURNAL_PAGE_SIZE));
}

export function journalPage(state, page) {
  const clamped = Math.max(0, Math.min(page, journalPageCount(state) - 1));
  const start = clamped * JOURNAL_PAGE_SIZE;
  return {
    page: clamped,
    pages: journalPageCount(state),
    entries: journalEntries(state).slice(start, start + JOURNAL_PAGE_SIZE),
  };
}

export function hoursEarnedLine(state) {
  const earned = state.locksOpenedAtHour;
  if (earned.length === 0) return 'Hours earned: none yet — the hand waits at six.';
  const witnessed = state.flags.ninesCounted && earned.length < 3
    ? ' · nine witnessed ×3' : '';
  return `Hours earned: ${earned.join(' · ')}${earned.length < 3 ? ' · ?' : ''}${witnessed}`;
}
