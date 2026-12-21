// Inventory combinations: two tools becoming a third idea. Each combination
// is a counted puzzle step, and several open routes the locks alone do not —
// candlelight reads the spines early, a pry blade makes the storm window a
// real (if ugly) exit, and greased clockwork makes the secret ending.
import { addItem, removeItem, hasItem, learnClue } from './state.js';

export const COMBINATIONS = [
  {
    id: 'light-candle', a: 'matches', b: 'candle', label: 'Light the candle',
    resultItem: 'lit-candle', consumes: ['candle'],
    text: 'The third match catches. A small, brave light stands up in the teal dark.',
  },
  {
    id: 'grease-heart-gear', a: 'oil-can', b: 'heart-gear', label: 'Oil the heart gear',
    flag: 'heartGearGreased',
    text: 'Clock oil runs into every tooth. The heart gear turns in your palm, silent and eager.',
  },
  {
    id: 'lens-and-mirror', a: 'lens', b: 'mirror', label: 'Lens over mirror',
    flag: 'shadowReader',
    text: 'Lens over mirror: a shadow-reader. Faint ink and worn engraving will confess to this.',
  },
  {
    id: 'mark-ribbon', a: 'chalk', b: 'ribbon', label: 'Chalk-mark the ribbon',
    flag: 'ribbonMarked',
    text: 'You chalk the ribbon at every knot. Now it can measure a shadow and remember it.',
  },
  {
    id: 'sharpen-opener', a: 'iron-file', b: 'letter-opener', label: 'File the opener into a pry blade',
    flag: 'pryBlade',
    text: 'Ten strokes of the file and the letter opener is a pry blade. Painted wood should worry.',
  },
  {
    id: 'wind-watch', a: 'winding-key', b: 'pocket-watch', label: 'Wind the pocket watch',
    flag: 'watchWound', clue: 'watch-wound',
    text: 'The watch wakes with a tick like a held breath released. It counts the rival exactly now.',
  },
  {
    id: 'reach-tool', a: 'tweezers', b: 'ribbon', label: 'Tie tweezers to the ribbon',
    flag: 'reachTool',
    text: 'Tweezers on a ribbon leash: a reaching tool for things behind radiators.',
  },
  {
    id: 'candle-and-deed', a: 'lit-candle', b: 'lens', label: 'Candle + lens over the deed',
    flag: 'deedReadByCandle', clue: 'hidden-ink', requiresFlag: 'deedTaken',
    text: 'Heat and lens together bloom a second line of ink on the deed — writing under writing.',
  },
];

export function combinationFor(itemA, itemB) {
  return COMBINATIONS.find(
    (c) => (c.a === itemA && c.b === itemB) || (c.a === itemB && c.b === itemA),
  ) ?? null;
}

export function canCombine(state, combo) {
  if (!hasItem(state, combo.a) || !hasItem(state, combo.b)) return false;
  if (combo.flag && state.flags[combo.flag]) return false;
  if (combo.requiresFlag && !state.flags[combo.requiresFlag]) return false;
  return true;
}

export function applyCombination(state, combo) {
  for (const consumed of combo.consumes ?? []) removeItem(state, consumed);
  if (combo.resultItem) addItem(state, combo.resultItem);
  if (combo.flag) state.flags[combo.flag] = true;
  if (combo.clue) learnClue(state, combo.clue);
  state.message = combo.text;
  state.messageKind = 'good';
  state.actionsSinceProgress = 0;
}
