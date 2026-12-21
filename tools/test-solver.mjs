// Solver test: proves the room is solvable through the real engine, that
// every ending is reachable, that each code is deducible from clues learned
// before its lock, and that no explored state is a soft-lock.
// Run: node tools/test-solver.mjs
import { createInitialState } from '../game/src/state.js';
import { applyAction } from '../game/src/engine.js';
import { solveRoom, replayPath, clueOrderingReport } from '../game/src/solver.js';
import { contentCounts, entryTitle } from '../game/src/content-counts.js';

let failures = 0;
function check(name, ok, detail = '') {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures += 1;
}

const counts = contentCounts();
console.log('content counts:', JSON.stringify(counts));
console.log('entry title:', entryTitle());
check('chain steps >= 30', counts.chainSteps >= 30, `${counts.chainSteps} steps`);
check('total content units >= 100', counts.totalUnits >= 100, `${counts.totalUnits} units`);
check('3 locks', counts.locks === 3);
check('5 endings defined', counts.endings === 5);

const { endingPaths, softLocks, explored } = solveRoom();
console.log(`solver explored ${explored} states, soft-locks found: ${softLocks.length}`);
for (const [ending, path] of Object.entries(endingPaths)) {
  const final = replayPath(path);
  check(`ending reachable: ${ending}`, final.ending === ending, `${path.length} actions: ${path.join(' > ')}`);
}
check('best ending (clockmakers-heir) reachable', Boolean(endingPaths['clockmakers-heir']));
check('secret ending (ninth-hour) reachable', Boolean(endingPaths['ninth-hour']));
check('storm-window ending reachable', Boolean(endingPaths['storm-window']));
check('no soft-locks in explored states', softLocks.length === 0);

// Apprentice ending: solve with a hint taken (needs genuine stuck first).
{
  let s = createInitialState();
  for (let i = 0; i < 5; i++) s = applyAction(s, 'examine-globe');
  s = applyAction(s, 'take-hint');
  check('hint only when stuck, then granted', s.hintsUsed === 1, `rival=${s.rivalMinutes}`);
  const path = endingPaths['clockmakers-heir'];
  for (const move of path) s = applyAction(s, move);
  check('apprentice ending via hinted solve', s.ending === 'apprentice', `ending=${s.ending}`);
}

// Tenth chime: brute force feeds the rival to 60.
{
  let s = createInitialState();
  for (let i = 0; i < 4 && !s.ending; i++) s = applyAction(s, 'force-chain');
  check('tenth-chime ending via brute force', s.ending === 'tenth-chime', `rival=${s.rivalMinutes}`);
}

// Wrong codes are priced, right codes are deducible.
{
  let s = createInitialState();
  s = applyAction(s, 'enter-drawer-code', '000');
  check('wrong keypad code costs rival minutes', s.rivalMinutes === 3 && !s.flags.drawerOpen);
  s = applyAction(s, 'enter-safe-dial', [2, 5, 8]);
  check('safe dial frozen before drawer (chain order)', !s.flags.safeOpen);
}

for (const row of clueOrderingReport()) {
  check(`clues before lock: ${row.lock}`, row.ok, row.cluesLearnedBefore.join(', '));
}

// The law: opening the drawer re-locks the painting.
{
  const s = replayPath(['open-painting', 'enter-drawer-code']);
  check('law enforced: drawer re-locks painting', s.flags.paintingRelocked === true && s.hour === 7);
  const s2 = replayPath(['enter-drawer-code', 'open-painting', 'read-spines-shadow', 'enter-safe-dial']);
  check('law enforced: safe re-locks drawer, hour 8', s2.flags.drawerRelocked === true && s2.hour === 8);
}

console.log(failures === 0 ? '\nALL CHECKS PASS' : `\n${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
