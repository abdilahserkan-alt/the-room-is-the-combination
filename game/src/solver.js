// Breadth-first solver over the exact engine the player uses. States are
// keyed by hour + flags + items + ending; a revisit only survives if it
// arrives with strictly fewer rival minutes than any previous visit. Every
// ending path returned replays through the real engine.
import { createInitialState } from './state.js';
import { applyAction, solverMoves, ALL_ACTIONS, ACTION_BY_ID } from './engine.js';
import { COMBINATIONS } from './inventory.js';
import { LOCKS } from './locks.js';

// Only moves that can change what is reachable: actions granting a flag or
// item some other action requires, combinations, code entries, endings.
// Pure lore examines are real gameplay but cannot soft-lock or unlock
// anything, so the search safely skips them.
const RELEVANT_FLAGS = new Set();
const RELEVANT_ITEMS = new Set();
for (const action of ALL_ACTIONS) {
  for (const flag of action.requires?.flags ?? []) RELEVANT_FLAGS.add(flag);
  for (const item of action.requires?.items ?? []) RELEVANT_ITEMS.add(item);
}
for (const combo of COMBINATIONS) {
  RELEVANT_ITEMS.add(combo.a); RELEVANT_ITEMS.add(combo.b);
  if (combo.requiresFlag) RELEVANT_FLAGS.add(combo.requiresFlag);
}
RELEVANT_FLAGS.add('drawerCodeKnown'); RELEVANT_FLAGS.add('spinesRead');
RELEVANT_FLAGS.add('finalKnown');
RELEVANT_FLAGS.add('drawerOpen'); RELEVANT_FLAGS.add('safeOpen');
RELEVANT_FLAGS.add('doorOpen'); RELEVANT_FLAGS.add('paintingOpen');

function relevantMoves(state) {
  return solverMoves(state).filter((move) => {
    // The intended solution deduces each code before entering it; guessing
    // is allowed in play (and priced by the rival) but is not a solution.
    if (move === 'enter-drawer-code') return state.flags.drawerCodeKnown === true;
    if (move === 'enter-safe-dial') return state.flags.spinesRead === true;
    if (move === 'enter-final-dial') return state.flags.finalKnown === true;
    if (move.startsWith('enter-')) return true;
    if (COMBINATIONS.some((c) => c.id === move)) return true;
    const action = ACTION_BY_ID[move];
    const fx = action.effects ?? {};
    if (fx.ending) return true;
    if ((fx.flags ?? []).some((f) => RELEVANT_FLAGS.has(f))) return true;
    if ((fx.items ?? []).some((i) => RELEVANT_ITEMS.has(i))) return true;
    return false;
  });
}

function stateKey(state) {
  const flags = Object.keys(state.flags).filter((f) => state.flags[f]).sort().join(',');
  const items = [...state.items].sort().join(',');
  return `${state.hour}|${flags}|${items}|${state.ending ?? ''}`;
}

const TARGET_ENDINGS = ['clockmakers-heir', 'storm-window', 'ninth-hour'];

export function solveRoom(maxStates = 300000) {
  const start = createInitialState();
  const queue = [{ state: start, path: [] }];
  const bestRivalForKey = new Map([[stateKey(start), 0]]);
  const endingPaths = {};
  const softLocks = [];
  let explored = 0;
  let head = 0;

  while (head < queue.length && explored < maxStates) {
    const { state, path } = queue[head++];
    explored += 1;
    if (state.ending) {
      if (!endingPaths[state.ending]) endingPaths[state.ending] = path;
      // Apprentice and tenth-chime endings need deliberate mistakes/hints;
      // the test verifies those by scripted replay, not search.
      if (TARGET_ENDINGS.every((id) => endingPaths[id])) break;
      continue;
    }
    const moves = relevantMoves(state);
    if (moves.length === 0) {
      softLocks.push(path);
      continue;
    }
    for (const move of moves) {
      const next = applyAction(state, move);
      const key = stateKey(next);
      const best = bestRivalForKey.get(key);
      if (best !== undefined && best <= next.rivalMinutes) continue;
      bestRivalForKey.set(key, next.rivalMinutes);
      queue.push({ state: next, path: [...path, move] });
    }
  }
  return { endingPaths, softLocks, explored, truncated: head < queue.length };
}

// Replay a path and return the final state (verifies solver paths, and stages
// screenshot scenes from genuinely reachable states).
export function replayPath(actionIds, startState = createInitialState()) {
  let state = startState;
  for (const id of actionIds) state = applyAction(state, id);
  return state;
}

// For each lock, walk the cleanest escape path and confirm at least one of
// its deduction clues was learned before the code was entered.
export function clueOrderingReport() {
  const { endingPaths } = solveRoom();
  const best = endingPaths['clockmakers-heir'] ?? endingPaths.apprentice ?? [];
  const report = [];
  let state = createInitialState();
  const codeMoves = {
    'enter-drawer-code': 'drawer', 'enter-safe-dial': 'safe', 'enter-final-dial': 'door',
  };
  for (const move of best) {
    if (codeMoves[move]) {
      const lock = LOCKS.find((l) => l.id === codeMoves[move]);
      const learned = lock.clueIds.filter((id) => state.clues.includes(id));
      report.push({ lock: lock.id, cluesLearnedBefore: learned, ok: learned.length > 0 });
    }
    state = applyAction(state, move);
  }
  return report;
}
