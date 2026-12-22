// The engine: one pure transition function for every action in the room.
// The browser UI, the screenshot staging, and the solver test all call
// applyAction, so what the solver proves is exactly what the player can do.
import { cloneState, addItem, removeItem, learnClue, hasItem } from './state.js';
import { ROOM_ACTIONS } from './content-actions-room.js';
import { LOCK_ACTIONS } from './content-actions-locks.js';
import { ESCAPE_ACTIONS } from './content-actions-escape.js';
import { COMBINATIONS, canCombine, applyCombination } from './inventory.js';
import { tryDrawerCode, trySafeDial, tryFinalDial, DRAWER_CODE, SAFE_DIAL, FINAL_DIAL } from './locks.js';
import { advanceRival } from './rival.js';
import { doorEscapeEnding } from './endings.js';
import { takeHint } from './hints.js';

export const ALL_ACTIONS = [...ROOM_ACTIONS, ...LOCK_ACTIONS, ...ESCAPE_ACTIONS];
export const ACTION_BY_ID = Object.fromEntries(ALL_ACTIONS.map((a) => [a.id, a]));

export function requirementsMet(state, requires = {}) {
  for (const flag of requires.flags ?? []) if (!state.flags[flag]) return false;
  for (const flag of requires.notFlags ?? []) if (state.flags[flag]) return false;
  for (const item of requires.items ?? []) if (!hasItem(state, item)) return false;
  for (const item of requires.notItems ?? []) {
    if (hasItem(state, item)) return false;
  }
  if (requires.hourAtLeast && state.hour < requires.hourAtLeast) return false;
  // Clue-gated deductions: an action can require journal clues the player
  // has actually earned, so cross-referencing three separate objects is a
  // real step, not a menu row that was always there.
  for (const clue of requires.clues ?? []) if (!state.clues.includes(clue)) return false;
  return true;
}

export function availableActions(state, hotspotId = null) {
  if (state.ending) return [];
  return ALL_ACTIONS.filter(
    (a) => (!hotspotId || a.hotspot === hotspotId) && requirementsMet(state, a.requires),
  );
}

function applyEffects(state, effects = {}) {
  for (const flag of effects.flags ?? []) state.flags[flag] = true;
  for (const flag of effects.clearFlags ?? []) delete state.flags[flag];
  for (const item of effects.items ?? []) addItem(state, item);
  // Costly choices spend a tool for good (the candle burned behind the
  // portrait is gone — no candlelit spines, no deed ink afterwards).
  for (const item of effects.consumeItems ?? []) removeItem(state, item);
  for (const clue of effects.clues ?? []) learnClue(state, clue);
  if (effects.message) {
    state.message = effects.message;
    state.messageKind = effects.kind ?? 'info';
  }
  if (effects.progress) state.actionsSinceProgress = 0;
  else state.actionsSinceProgress += 1;
  if (effects.rival) advanceRival(state, effects.rival, 'action cost');
  if (effects.ending === 'door-escape') state.ending = doorEscapeEnding(state);
  else if (effects.ending) state.ending = effects.ending;
}

// Apply one action id (or a combination id, or a code entry) and return the
// new state. Unknown or unavailable actions return the state unchanged with
// an explanatory message — the room never soft-locks on a misclick.
export function applyAction(state, actionId, payload = null) {
  const next = cloneState(state);
  if (next.ending) return next;
  next.actionsTaken += 1;

  if (actionId === 'enter-drawer-code') {
    if (tryDrawerCode(next, payload ?? DRAWER_CODE)) learnClue(next, 'drawer-opened-seven');
    return next;
  }
  if (actionId === 'enter-safe-dial') {
    if (!next.flags.drawerOpenedOnce) {
      next.message = 'The dial will not turn. A chain inside the wall holds it — the drawer must open first. Every lock, in its hour.';
      next.messageKind = 'bad';
      return next;
    }
    if (trySafeDial(next, payload ?? SAFE_DIAL)) learnClue(next, 'safe-opened-eight');
    return next;
  }
  if (actionId === 'enter-final-dial') {
    if (!next.flags.drawerOpenedOnce || !next.flags.safeOpen) {
      next.message = 'The door dials are frozen. The chain only loosens for hours already earned — drawer, then safe.';
      next.messageKind = 'bad';
      return next;
    }
    tryFinalDial(next, payload ?? FINAL_DIAL);
    return next;
  }
  if (actionId === 'take-hint') {
    takeHint(next);
    return next;
  }

  const combo = COMBINATIONS.find((c) => c.id === actionId);
  if (combo) {
    if (canCombine(next, combo)) applyCombination(next, combo);
    else {
      next.message = 'Those two do not combine — yet. Try tools that share a purpose: light, reach, measure, wind.';
      next.messageKind = 'info';
      next.actionsSinceProgress += 1;
    }
    return next;
  }

  const action = ACTION_BY_ID[actionId];
  if (!action || !requirementsMet(next, action.requires)) {
    // A refused action still teaches: name the sensible next step
    // instead of a shrug, without ever leaking a code.
    next.message = actionId === 'force-chain' && next.flags.doorOpen
      ? 'The chain is already off. Walk out — or finish the clockmaker\'s work first.'
      : actionId === 'loot-drawer' && next.flags.drawerRelocked
        ? 'Re-locked by the safe, as the law demands. The keypad still wants the room counted.'
        : 'Nothing happens. The room is patient; be specific — search, count, read the shadow.';
    next.messageKind = 'info';
    next.actionsSinceProgress += 1;
    return next;
  }
  applyEffects(next, action.effects);
  return next;
}

// Every move the solver may consider from a state: room actions, inventory
// combinations, and the three code entries (with their true codes — the
// solver proves reachability; clue-ordering checks prove deducibility).
export function solverMoves(state) {
  if (state.ending) return [];
  // force-chain only ever feeds the rival; it is never part of a solution.
  const moves = availableActions(state).filter((a) => a.id !== 'force-chain').map((a) => a.id);
  for (const combo of COMBINATIONS) {
    if (canCombine(state, combo)) moves.push(combo.id);
  }
  if (!state.flags.drawerOpen) moves.push('enter-drawer-code');
  if (state.flags.drawerOpenedOnce && state.flags.paintingOpen && !state.flags.safeOpen) moves.push('enter-safe-dial');
  if (state.flags.drawerOpenedOnce && state.flags.safeOpen && !state.flags.doorOpen) moves.push('enter-final-dial');
  return moves;
}
