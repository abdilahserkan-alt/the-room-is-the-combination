// Content/structure test: offline guarantee, file discipline, screenshot
// specs, and that every hotspot/item/clue referenced actually exists.
// Run: node tools/test-content.mjs
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { HOTSPOTS } from '../game/src/content-hotspots.js';
import { ITEMS } from '../game/src/content-items.js';
import { CLUES } from '../game/src/content-clues.js';
import { ALL_ACTIONS } from '../game/src/engine.js';
import { COMBINATIONS } from '../game/src/inventory.js';

let failures = 0;
function check(name, ok, detail = '') {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures += 1;
}

const srcDir = new URL('../game/src/', import.meta.url).pathname;
const files = readdirSync(srcDir).filter((f) => f.endsWith('.js'));
check('>= 20 single-purpose source files', files.length >= 20, `${files.length} files`);
let longest = { file: '', lines: 0 };
let networkHits = [];
for (const file of files) {
  const text = readFileSync(join(srcDir, file), 'utf8');
  const lines = text.split('\n').length;
  if (lines > longest.lines) longest = { file, lines };
  if (/fetch\(|XMLHttpRequest|WebSocket|https?:\/\//.test(text)) networkHits.push(file);
}
check('no logic file over 400 lines', longest.lines <= 400, `${longest.file}: ${longest.lines} lines`);
check('game code makes no network requests', networkHits.length === 0, networkHits.join(', '));

const hotspotIds = new Set(HOTSPOTS.map((h) => h.id));
check('every action sits on a real hotspot',
  ALL_ACTIONS.every((a) => hotspotIds.has(a.hotspot)));
check('every action item/clue reference exists', ALL_ACTIONS.every((a) =>
  (a.effects?.items ?? []).every((i) => ITEMS[i]) &&
  (a.effects?.clues ?? []).every((c) => CLUES[c]) &&
  (a.requires?.items ?? []).every((i) => ITEMS[i])));
check('every combination uses real items',
  COMBINATIONS.every((c) => ITEMS[c.a] && ITEMS[c.b] && (!c.resultItem || ITEMS[c.resultItem])));

const shotsDir = new URL('../screenshots/', import.meta.url).pathname;
const shots = readdirSync(shotsDir).filter((f) => /\.(jpg|png)$/.test(f)).sort();
check('3-4 screenshots, cover first', shots.length >= 3 && shots.length <= 4 && shots[0].startsWith('1-'),
  shots.join(', '));
for (const shot of shots) {
  const bytes = statSync(join(shotsDir, shot)).size;
  // 240 KiB, not the 256 KiB cap: a safety margin so no re-render or
  // re-encode can ever tip a shot over the bounty's hard limit.
  check(`screenshot ${shot} <= 240 KiB safety target`, bytes <= 245760, `${bytes} bytes`);
}
check('keypad and dial safe both get a screenshot',
  shots.some((s) => s.includes('keypad')) && shots.some((s) => s.includes('dial')),
  shots.join(', '));

console.log(failures === 0 ? '\nALL CHECKS PASS' : `\n${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
