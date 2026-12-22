// Hints exist, but they are not a vending machine: a hint only unlocks after
// five actions without progress (the player is genuinely stuck), each hint
// costs the rival four minutes, and tiers escalate from a nudge to the answer.
import { currentStage } from './state.js';
import { advanceRival, hintCost } from './rival.js';

export const STUCK_THRESHOLD = 5;

export const HINT_TIERS = {
  drawer: [
    'The desk note is the tutorial. Read it, then look at the room the way it tells you to.',
    'Count three things in the room, in the note\'s order: gears, keys, candles. Look at the workbench, the hooks, the mantel.',
    'Seven gears, four keys, nine candles. The drawer code is 7-4-9.',
  ],
  safe: [
    'Opening the drawer moved the clock to seven — and its shadow. Follow the shadow.',
    'The seven-o\'clock shadow lights three book spines. Candlelight and a lens read them too.',
    'Volumes II, V, VIII. Turn the dial to 2, then 5, then 8.',
  ],
  door: [
    'The door has no keyhole and no written code. It remembers something you did.',
    'When did each lock open? Drawer seven, safe eight. The room witnesses nine three times — calendar, painting, cat.',
    'The combination is the hours you earned: 7 - 8 - 9.',
  ],
  escape: [
    'You can simply leave. But the deed mentioned a heart under the floor…',
    'Grease the heart gear, open the clock case with the screwdriver, seat the gear, wind backward.',
    'Oil + heart gear, screwdriver on the clock, then the winding key — before you leave.',
  ],
};

export function hintAvailable(state) {
  return !state.ending && state.actionsSinceProgress >= STUCK_THRESHOLD;
}

export function nextHintTier(state) {
  const stage = currentStage(state);
  const used = state.flags[`hints_${stage}`] ?? 0;
  return Math.min(used, (HINT_TIERS[stage]?.length ?? 1) - 1);
}

export function takeHint(state) {
  if (!hintAvailable(state)) {
    state.message = `No hint yet (${state.actionsSinceProgress}/${STUCK_THRESHOLD} stuck) — search the room; every fruitless poke brings the hint closer.`;
    state.messageKind = 'info';
    return null;
  }
  const stage = currentStage(state);
  const tier = nextHintTier(state);
  const text = HINT_TIERS[stage][tier];
  state.flags[`hints_${stage}`] = (state.flags[`hints_${stage}`] ?? 0) + 1;
  state.hintsUsed += 1;
  state.actionsSinceProgress = 0;
  const cost = hintCost(state);
  advanceRival(state, cost, 'hint taken');
  state.message = `Hint (+${cost} min to the chime): ${text}`;
  state.messageKind = 'info';
  return text;
}
