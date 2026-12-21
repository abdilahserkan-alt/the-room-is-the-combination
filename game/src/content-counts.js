// The breadth numbers, counted from the content itself — never typed by
// hand into the UI. The header strip, README, entry title, and solver test
// all read these same counts, so they can never drift apart.
import { HOTSPOTS } from './content-hotspots.js';
import { ITEM_IDS } from './content-items.js';
import { CLUE_IDS } from './content-clues.js';
import { ALL_ACTIONS } from './engine.js';
import { COMBINATIONS } from './inventory.js';
import { ENDING_IDS } from './endings.js';
import { LOCKS } from './locks.js';

export function contentCounts() {
  const chainSteps = ALL_ACTIONS.filter((a) => a.step).length + COMBINATIONS.length + LOCKS.length;
  const counts = {
    locks: LOCKS.length,
    chainSteps,
    hotspots: HOTSPOTS.length,
    items: ITEM_IDS.length,
    combinations: COMBINATIONS.length,
    clues: CLUE_IDS.length,
    endings: ENDING_IDS.length,
  };
  counts.totalUnits =
    counts.hotspots + counts.items + counts.combinations +
    counts.clues + counts.endings + counts.chainSteps;
  return counts;
}

export function breadthStrip() {
  const c = contentCounts();
  return `${c.locks} LOCKS · ${c.chainSteps} CLUE STEPS · ${c.hotspots} HOTSPOTS · ` +
    `${c.items} TOOLS · ${c.combinations} COMBINATIONS · ${c.endings} ENDINGS`;
}

export function entryTitle() {
  const c = contentCounts();
  return `THE ROOM IS THE COMBINATION: every lock you open re-locks another — ` +
    `escape the clockmaker's ninth hour (${c.locks} locks, ${c.chainSteps} clue steps, ` +
    `${c.items} tools, ${c.endings} endings)`;
}
