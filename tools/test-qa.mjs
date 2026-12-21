// Adversarial QA test: the first-time player who pokes everything, in
// the wrong order, twice. Every bug builder 3 found by playing badly is
// pinned here so it cannot come back: repeat codes corrupting the earned
// hours, the painting opening free after the drawer, looting a re-locked
// drawer, lore-only combination flags, cut-off messages, journal text
// truncated mid-sentence, and panel hit-boxes lagging the slide-in.
// Run: node tools/test-qa.mjs
import { createInitialState } from '../game/src/state.js';
import { applyAction, ALL_ACTIONS } from '../game/src/engine.js';
import { COMBINATIONS } from '../game/src/inventory.js';
import { ITEMS } from '../game/src/content-items.js';
import { HOTSPOTS } from '../game/src/content-hotspots.js';
import { HINT_TIERS } from '../game/src/hints.js';
import { CLUES } from '../game/src/content-clues.js';
import { journalPage, journalPageCount } from '../game/src/journal.js';
import { buttonRegistry, registerButton, wrappedLines } from '../game/src/draw-helpers.js';
import { menuRowsFor } from '../game/src/render-panels.js';
import { replayPath } from '../game/src/solver.js';

let failures = 0;
function check(name, ok, detail = '') {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures += 1;
}

// --- the law, in the wrong order -------------------------------------------
{
  // Drawer first, painting never touched: the latch must still slam.
  let s = applyAction(createInitialState(), 'enter-drawer-code', '749');
  check('drawer re-locks a never-opened painting', s.flags.paintingRelocked === true);
  s = applyAction(s, 'open-painting');
  check('painting cannot swing free after the drawer', !s.flags.paintingOpen);
  // Repeat codes are no-ops, never a second earned hour.
  s = applyAction(s, 'enter-drawer-code', '749');
  check('repeat drawer code earns no second hour',
    s.locksOpenedAtHour.join(',') === '7', s.locksOpenedAtHour.join(','));
}
{
  // Safe re-locks the drawer for real: no looting through the law, and
  // the known code re-opens it without earning seven twice.
  let s = replayPath(['take-letter-opener', 'enter-drawer-code',
    'pry-painting-latch', 'enter-safe-dial']);
  check('safe re-locks the drawer shut', !s.flags.drawerOpen && s.flags.drawerRelocked);
  const looted = applyAction(s, 'loot-drawer');
  check('re-locked drawer cannot be looted', looted.items.length === s.items.length
    && /[Rr]e-locked/.test(looted.message), looted.message);
  s = applyAction(s, 'enter-drawer-code', '749');
  check('known code re-opens re-locked drawer, hours intact',
    s.flags.drawerOpen && s.locksOpenedAtHour.join(',') === '7,8',
    s.locksOpenedAtHour.join(','));
  s = applyAction(s, 'enter-safe-dial', [2, 5, 8]);
  s = applyAction(s, 'enter-final-dial', [7, 8, 9]);
  s = applyAction(s, 'enter-final-dial', [7, 8, 9]);
  check('repeat safe/final codes earn no extra hours',
    s.locksOpenedAtHour.join(',') === '7,8,9', s.locksOpenedAtHour.join(','));
}
{
  // Wrong order is refused with directions, at no rival cost.
  const s0 = createInitialState();
  const safe = applyAction(s0, 'enter-safe-dial', [2, 5, 8]);
  check('safe before drawer: frozen, free, explained',
    !safe.flags.safeOpen && safe.rivalMinutes === 0 && /drawer must open first/.test(safe.message));
  const door = applyAction(s0, 'enter-final-dial', [7, 8, 9]);
  check('door before locks: frozen, free, explained',
    !door.flags.doorOpen && door.rivalMinutes === 0 && /drawer, then safe/.test(door.message));
  const forced = applyAction(replayPath(['enter-drawer-code', 'pry-painting-latch',
    'enter-safe-dial', 'enter-final-dial']), 'force-chain');
  check('force-chain after the chain is off explains itself',
    /chain is already off/.test(forced.message) && forced.rivalMinutes === 0);
}

// --- brute force, hints, and the two once-lore-only flags ------------------
{
  let s = createInitialState();
  const early = applyAction(s, 'take-hint');
  check('hint before stuck: free, and says how hints unlock',
    early.rivalMinutes === 0 && early.hintsUsed === 0 && /fruitless poke/.test(early.message));
  for (let i = 0; i < 3; i++) s = applyAction(s, 'enter-drawer-code', '000');
  check('brute force is priced and unlocks the hint', s.rivalMinutes === 9);
  s = applyAction(s, 'take-hint');
  check('hint after brute force costs 4', s.hintsUsed === 1 && s.rivalMinutes === 13);
  for (let i = 0; i < 20 && !s.ending; i++) s = applyAction(s, 'enter-drawer-code', '111');
  check('endless brute force ends at the tenth chime', s.ending === 'tenth-chime');
}
{
  // shadowReader halves hint cost; watchWound shaves wrong-code cost.
  let s = replayPath(['enter-drawer-code', 'loot-drawer', 'pry-painting-latch',
    'enter-safe-dial', 'loot-safe', 'take-mirror', 'lens-and-mirror', 'wind-watch']);
  check('both combination flags set', s.flags.shadowReader && s.flags.watchWound);
  for (let i = 0; i < 5; i++) s = applyAction(s, 'examine-globe');
  const before = s.rivalMinutes;
  s = applyAction(s, 'take-hint');
  check('shadow-reader hint costs half (2)', s.rivalMinutes - before === 2,
    `+${s.rivalMinutes - before}`);
  const wrong = applyAction(s, 'enter-final-dial', [0, 0, 0]);
  check('wound watch: wrong final code costs 5, not 6',
    wrong.rivalMinutes - s.rivalMinutes === 5, `+${wrong.rivalMinutes - s.rivalMinutes}`);
}

// --- every hotspot answers a first poke ------------------------------------
{
  const s = createInitialState();
  // 'safe' is clicked through the shut painting, so its own empty menu
  // is unreachable until the painting opens — by then it has rows.
  const silent = HOTSPOTS.filter((h) => menuRowsFor(s, h.id).length === 0
    && !['radiator', 'bookshelf', 'stove', 'toolbox', 'floorboard', 'safe'].includes(h.id));
  check('initial empty menus are only the explained ones', silent.length === 0,
    silent.map((h) => h.id).join(','));
  check('lock menus lead with their lock panel',
    menuRowsFor(s, 'drawer')[0].id === 'open-keypad'
    && menuRowsFor(s, 'door')[0].id === 'open-final-dial');
}

// --- no message is ever cut: two lines at the bottom-bar width -------------
{
  // Conservative fake metrics: 8px per character at italic 16px Georgia
  // (real average is ~7.2), wrapped exactly as the renderer wraps.
  const fakeCtx = { measureText: (t) => ({ width: t.length * 8 }) };
  const messages = [
    createInitialState().message,
    ...ALL_ACTIONS.map((a) => a.effects?.message).filter(Boolean),
    ...COMBINATIONS.map((c) => c.text),
    ...Object.values(HINT_TIERS).flat().map((t) => `Hint (+4 min to the chime): ${t}`),
    ...Object.values(ITEMS).map((i) =>
      `${i.name}: ${i.blurb} Pick a second tool to combine, or click it again to put it down.`),
    'Restart the ninth hour? Press RESTART again to confirm — anything else keeps playing.',
    'Those two do not combine — yet. Try tools that share a purpose: light, reach, measure, wind.',
  ];
  const cut = messages.filter((m) => wrappedLines(fakeCtx, m, 804).length > 2);
  check(`all ${messages.length} messages fit the 2-line message area`, cut.length === 0,
    cut.map((m) => m.slice(0, 60)).join(' | '));
}

// --- journal: every clue reachable, none truncated -------------------------
{
  const s = createInitialState();
  s.clues = Object.keys(CLUES);
  const seen = [];
  for (let p = 0; p < journalPageCount(s); p++) {
    seen.push(...journalPage(s, p).entries.map((e) => e.id));
  }
  check('journal paging reaches every clue exactly once',
    seen.length === s.clues.length && new Set(seen).size === s.clues.length,
    `${seen.length} entries over ${journalPageCount(s)} pages`);
  // Panel geometry: 361px columns, 13.5px text, 4 lines reserved per clue.
  const fakeCtx = { measureText: (t) => ({ width: t.length * 6.8 }) };
  const truncated = Object.values(CLUES)
    .filter((c) => wrappedLines(fakeCtx, c.text, 361).length > 4);
  check('every journal clue fits its 4 reserved lines', truncated.length === 0,
    truncated.map((c) => c.title).join(','));
}

// --- dead data stays dead ---------------------------------------------------
{
  check('items carry no unused glyph/where fields',
    Object.values(ITEMS).every((i) => !('glyph' in i) && !('where' in i) && i.name && i.blurb));
}

// --- panel hit-boxes ride the slide-in --------------------------------------
{
  buttonRegistry.buttons = [];
  buttonRegistry.offsetY = 11; // mid-slide: panel drawn 11px below rest
  registerButton(100, 200, 80, 34, 'action:test');
  buttonRegistry.offsetY = 0;
  registerButton(100, 200, 80, 34, 'action:rest');
  const [sliding, rest] = buttonRegistry.buttons;
  check('hit-box matches the animated visual position',
    sliding.y === 211 && rest.y === 200, `sliding y=${sliding.y}, rest y=${rest.y}`);
  buttonRegistry.buttons = [];
}

console.log(failures === 0 ? '\nALL QA CHECKS PASS' : `\n${failures} QA CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
