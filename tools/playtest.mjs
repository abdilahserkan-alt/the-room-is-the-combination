// Real click playtest: drives the actual game in headless Chromium over
// CDP — mouse clicks on hotspot/menu/inventory coordinates and keyboard
// entry for the keypad and dials, from the opening room to an ending.
// Nothing here calls engine functions in the page; the engine is imported
// only to predict where the action menu will draw each row (the same
// reading a player does), and every step is asserted against the game's
// own aria-live status line, which is what a player reads after a click.
//
// Run: node tools/playtest.mjs   (needs chrome-headless-shell; override
// the binary with CHROME_BIN=/path/to/chrome)
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { homedir } from 'node:os';
import { createInitialState } from '../game/src/state.js';
import { applyAction } from '../game/src/engine.js';
import { HOTSPOT_BY_ID } from '../game/src/content-hotspots.js';
import { menuRowsFor } from '../game/src/render-panels.js';

const CHROME = process.env.CHROME_BIN
  ?? join(homedir(), '.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell');
const SHOT_DIR = process.env.PLAYTEST_SHOTS ?? '/tmp/escape-room-playtest';
await mkdir(SHOT_DIR, { recursive: true });

// --- static server for game/ on an ephemeral port -------------------------
const gameRoot = new URL('../game/', import.meta.url).pathname;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const server = createServer(async (req, res) => {
  const rel = new URL(req.url, 'http://x').pathname.slice(1) || 'index.html';
  const path = normalize(join(gameRoot, rel));
  if (!path.startsWith(gameRoot)) return res.writeHead(403).end();
  try {
    res.writeHead(200, { 'content-type': types[extname(path)] ?? 'application/octet-stream' });
    res.end(await readFile(path));
  } catch { res.writeHead(404).end(); }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const pageUrl = `http://127.0.0.1:${server.address().port}/index.html`;

// --- launch headless Chromium with remote debugging -----------------------
const chrome = spawn(CHROME, [
  '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
  '--window-size=1280,800', '--remote-debugging-port=0',
  '--user-data-dir=/tmp/escape-room-playtest-profile', 'about:blank',
], { stdio: ['ignore', 'pipe', 'pipe'] });
let debugPort = null;
chrome.stderr.on('data', (chunk) => {
  const match = String(chunk).match(/DevTools listening on ws:\/\/127\.0\.0\.1:(\d+)\//);
  if (match) debugPort = Number(match[1]);
});
for (let i = 0; i < 100 && !debugPort; i++) await new Promise((r) => setTimeout(r, 100));
if (!debugPort) throw new Error('Chromium did not announce a DevTools port');
const targets = await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json();
const ws = new WebSocket(targets[0].webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let nextId = 1;
const pending = new Map();
ws.addEventListener('message', (event) => {
  const msg = JSON.parse(event.data);
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
});
function cdp(method, params = {}) {
  const id = nextId++;
  ws.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve) => pending.set(id, resolve));
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function evaluate(expression) {
  const msg = await cdp('Runtime.evaluate', { expression, returnByValue: true });
  if (msg.result?.exceptionDetails) throw new Error(JSON.stringify(msg.result.exceptionDetails));
  return msg.result?.result?.value;
}

await cdp('Page.enable');
await cdp('Runtime.enable');
await cdp('Page.navigate', { url: pageUrl });
await sleep(900);

// Canvas geometry, so logical 1280x800 coordinates map to real pixels.
let rect = null;
async function refreshRect() {
  rect = await evaluate(`(() => { const r = document.getElementById('game').getBoundingClientRect();
    return { left: r.left, top: r.top, width: r.width, height: r.height, inner: [innerWidth, innerHeight] }; })()`);
  console.log(`canvas rect ${JSON.stringify(rect)}`);
}
await refreshRect();
async function clickLogical(x, y, label, settleMs = 320) {
  const px = rect.left + (x / 1280) * rect.width;
  const py = rect.top + (y / 800) * rect.height;
  await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: px, y: py });
  await sleep(40);
  await cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: px, y: py, button: 'left', clickCount: 1 });
  await sleep(40);
  await cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: px, y: py, button: 'left', clickCount: 1 });
  await sleep(settleMs); // panel slide-in + frame render
  console.log(`  click (${Math.round(x)},${Math.round(y)}) ${label}`);
}
// No courtesy sleeps: the click lands while the panel is still sliding.
async function clickFast(x, y, label, settleMs = 320) {
  const px = rect.left + (x / 1280) * rect.width;
  const py = rect.top + (y / 800) * rect.height;
  await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: px, y: py });
  await cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: px, y: py, button: 'left', clickCount: 1 });
  await cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: px, y: py, button: 'left', clickCount: 1 });
  await sleep(settleMs);
  console.log(`  fast click (${Math.round(x)},${Math.round(y)}) ${label}`);
}
async function pressKey(key) {
  await cdp('Input.dispatchKeyEvent', { type: 'keyDown', key, text: key.length === 1 ? key : undefined });
  await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key });
  await sleep(220);
  console.log(`  key ${key}`);
}
async function status() {
  return evaluate(`document.getElementById('status').textContent`);
}
let failures = 0;
async function expectStatus(fragment, label) {
  const text = await status();
  const ok = text.toLowerCase().includes(fragment.toLowerCase());
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label} — status: "${text.slice(0, 110)}"`);
  if (!ok) failures += 1;
}
async function screenshot(name) {
  const msg = await cdp('Page.captureScreenshot', { format: 'png' });
  await writeFile(join(SHOT_DIR, name), Buffer.from(msg.result.data, 'base64'));
  console.log(`  screenshot ${join(SHOT_DIR, name)}`);
}

// --- mirror state, only to predict menu row positions ---------------------
let mirror = createInitialState();
function menuRows(hotspotId) {
  // The renderer's own row list, so a new menu row can never silently
  // shift every predicted click in this playtest.
  return menuRowsFor(mirror, hotspotId).map((r) => r.id.replace(/^action:/, ''));
}
const CLICK_POINTS = {
  desk: [462, 566], drawer: [645, 511], workbench: [330, 560], keyhooks: [412, 174],
  fireplace: [138, 500], painting: [830, 150], safe: [890, 206], bookshelf: [330, 374],
  coat: [1023, 300], door: [1150, 250], clock: [630, 256], window: [138, 228],
  stove: [862, 520], washstand: [1000, 520], plant: [1100, 520], toolbox: [1196, 534],
  radiator: [138, 626], rug: [640, 644], floorboard: [926, 645], cat: [1060, 648],
  globe: [1168, 634], calendar: [302, 178],
};
async function clickHotspotAction(hotspotId, actionId) {
  const rows = menuRows(hotspotId);
  const rowIndex = rows.indexOf(actionId);
  if (rowIndex < 0) throw new Error(`${actionId} not offered at ${hotspotId}: rows=${rows.join(',')}`);
  const [hx, hy, hw] = HOTSPOT_BY_ID[hotspotId].rect;
  const w = 380;
  const h = 64 + Math.max(1, rows.length) * 40 + 12;
  const x = Math.max(12, Math.min(hx + hw / 2 - w / 2, 1280 - w - 12));
  const y = Math.max(100, Math.min(hy + 30, 688 - h - 8));
  const [cx, cy] = CLICK_POINTS[hotspotId];
  await clickLogical(cx, cy, `hotspot ${hotspotId}`);
  await clickLogical(x + w / 2, y + 52 + rowIndex * 40 + 17, `menu row "${actionId}"`);
  const panelOpeners = ['open-keypad', 'open-safe-dial', 'open-final-dial'];
  if (!panelOpeners.includes(actionId)) mirror = applyAction(mirror, actionId);
}
async function clickInventory(itemId) {
  const index = mirror.items.indexOf(itemId);
  if (index < 0) throw new Error(`${itemId} not in mirror inventory ${mirror.items}`);
  await clickLogical(16 + index * 51 + 23, 744 + 23, `inventory ${itemId}`);
}

console.log('\n== RUN 1: clean escape through the chained door ==');
await screenshot('01-opening.png');
await clickHotspotAction('desk', 'read-desk-note');
await expectStatus('every lock you open', 'desk note teaches the law');
await clickHotspotAction('desk', 'take-letter-opener');
await clickHotspotAction('desk', 'take-chalk');
await clickHotspotAction('workbench', 'count-gears');
await clickHotspotAction('keyhooks', 'count-keys');
await clickHotspotAction('fireplace', 'count-candles');
await clickHotspotAction('drawer', 'deduce-drawer-code');
await expectStatus('7 — 4 — 9', 'counts deduce the drawer code');
// open the painting first, so the law can visibly re-lock it
await clickHotspotAction('painting', 'open-painting');
await expectStatus('dial safe', 'painting swings open');
// keypad: wrong code first (priced), then the room counted
await clickHotspotAction('drawer', 'open-keypad');
await screenshot('02-keypad.png');
for (const digit of '000') await pressKey(digit);
await pressKey('Enter');
mirror = applyAction(mirror, 'enter-drawer-code', '000');
await expectStatus('rejects 000', 'wrong keypad code is refused and priced');
for (const digit of '749') await pressKey(digit);
await pressKey('Enter');
mirror = applyAction(mirror, 'enter-drawer-code', '749');
await expectStatus('hand jumps to SEVEN', 'drawer opens, clock strikes seven');
await screenshot('03-law-relocked.png');
// the painting re-locked: argue the latch with the letter opener
await clickHotspotAction('painting', 'pry-painting-latch');
await expectStatus('latch sighs', 're-locked painting pried open again');
await clickHotspotAction('bookshelf', 'read-spines-shadow');
await expectStatus('II, V, VIII', 'seven-o-clock shadow lights the spines');
// dial safe by keyboard: digit sets the stop, Enter sets it
await clickHotspotAction('safe', 'open-safe-dial');
await screenshot('04-safe-dial.png');
for (const digit of '258') { await pressKey(digit); await pressKey('Enter'); }
mirror = applyAction(mirror, 'enter-safe-dial', [2, 5, 8]);
await expectStatus('hand jumps to EIGHT', 'safe opens, clock strikes eight');
await clickHotspotAction('safe', 'loot-safe');
await expectStatus('winding key', 'safe looted: winding key, lens, deed');
await clickHotspotAction('door', 'deduce-final');
await expectStatus('7 — 8 — 9', 'final combination deduced from earned hours');
// final dials by keyboard (7, 8, 9 cycle the three stops), Enter slides bolt
await clickHotspotAction('door', 'open-final-dial');
for (const digit of '789') await pressKey(digit);
await screenshot('05-final-dial.png');
await pressKey('Enter');
mirror = applyAction(mirror, 'enter-final-dial', [7, 8, 9]);
await expectStatus('chain falls', 'door dials accept the earned hours');
await screenshot('06-door-open.png');
await clickHotspotAction('door', 'leave-door');
await expectStatus('step into the storm', 'walked out — ending reached by clicks alone');
await screenshot('07-ending.png');
console.log(`mirror ending=${mirror.ending} rival=${mirror.rivalMinutes} items=${mirror.items.join(',')}`);

console.log('\n== RUN 2: restart, candle combination, costly backlight choice ==');
await pressKey('r');
mirror = createInitialState();
await sleep(300);
await clickHotspotAction('coat', 'search-coat');
await expectStatus('matches', 'coat pockets hold matches');
await clickHotspotAction('fireplace', 'take-candle');
await clickInventory('matches');
await clickInventory('candle');
mirror = applyAction(mirror, 'light-candle');
await expectStatus('brave light', 'inventory combination lights the candle');
await screenshot('08-lit-candle.png');
await clickHotspotAction('painting', 'backlight-portrait');
await expectStatus('candle is spent', 'costly choice: candle burned, numerals through canvas');
await screenshot('09-backlit-portrait.png');
if (mirror.items.includes('lit-candle')) { console.log('FAIL  lit candle should be consumed'); failures += 1; }
else console.log('PASS  lit candle consumed by the backlight choice');
// journal + help panels by keyboard, force-chain button by mouse
await pressKey('i');
await screenshot('10-journal.png');
await pressKey('Escape');
await clickLogical(1157, 741, 'FORCE THE CHAIN button');
mirror = applyAction(mirror, 'force-chain');
await expectStatus('minute hand +15', 'force-chain button feeds the rival');
await pressKey('?');
await screenshot('11-help.png');
await pressKey('Escape');

console.log('\n== RUN 3: adversarial QA — fast clicks, keyboard only, resize ==');
// Restart is armed, not instant: one R warns, the second restarts.
await pressKey('r');
await expectStatus('Press RESTART again', 'single R only arms restart');
await pressKey('r');
await expectStatus('door clicked shut', 'second R restarts');
// Fast click during the 220ms panel slide: aim at the visual bottom edge
// of the first menu row (3px below its resting hit-box). It only lands
// if the hit-box rides the animation with the drawn button.
await clickFast(462, 566, 'hotspot desk (fast)', 10);
await clickFast(630, 569, 'menu row visual bottom edge, mid-slide', 60);
await screenshot('12a-fast-click.png');
await sleep(300);
await expectStatus('every lock you open', 'fast click hits the sliding menu row');
// Keyboard only: Tab to the desk, Enter, Enter reads the note again
// after an armed restart; arrows + Enter take the opener; [ ] + Enter
// selects it and the message line describes it.
await pressKey('r');
await pressKey('r');
for (let i = 0; i < 9; i++) await pressKey('Tab');
await screenshot('12-keyboard-focus.png');
await pressKey('Enter');
await pressKey('Enter');
await expectStatus('every lock you open', 'keyboard: Tab+Enter reads the desk note');
await pressKey('Enter'); // reopen desk menu
await pressKey('Enter'); // first row is now: take the letter opener
await expectStatus('Taken: Letter Opener', 'keyboard: menu cursor takes the opener');
await pressKey(']');
await pressKey('Enter');
await expectStatus('argue with a latch', 'keyboard: [ ] + Enter selects and describes a tool');
await pressKey('Enter'); // put it down again
// Mouse: clicking another hotspot switches the open menu; the coat
// search then runs from the switched menu.
await clickLogical(138, 500, 'hotspot fireplace');
await clickLogical(1023, 300, 'hotspot coat (switches menu)');
await clickLogical(1023, 239, 'menu row "search-coat"');
await expectStatus('Matches', 'menu switches hotspot on click');
// Empty-menu hotspot explains itself; empty room click closes the menu.
await clickLogical(330, 374, 'hotspot bookshelf (nothing to do yet)');
await screenshot('13-empty-menu.png');
await clickLogical(478, 180, 'empty room (closes menu)');
await clickLogical(138, 626, 'hotspot radiator (empty menu)');
await pressKey('Escape');
// Journal paging by keyboard, pause by mouse.
await pressKey('i');
await pressKey('ArrowLeft');
await pressKey('ArrowRight');
await screenshot('14-journal-paged.png');
await pressKey('Escape');
await pressKey('p');
await clickLogical(940, 741, 'HINT button while paused');
await expectStatus('Paused', 'paused clicks explain themselves');
await clickLogical(565, 415, 'RESUME button');
await pressKey('p');
await pressKey('p');
// Longest message in the game, wrapped over two lines above inventory.
mirror = createInitialState();
mirror.items = ['letter-opener', 'matches'];
await clickHotspotAction('fireplace', 'take-candle');
await clickLogical(16 + 1 * 51 + 22, 770, 'inventory matches');
await clickLogical(16 + 2 * 51 + 22, 770, 'inventory candle');
await expectStatus('brave light', 'matches + candle combine by mouse');
await clickLogical(330, 374, 'hotspot bookshelf');
await clickLogical(330, 374, 'menu row "read spines by candlelight"');
await expectStatus('Candlelight picks out', 'long message shown in full');
await screenshot('15-long-message.png');
// Resize smaller and larger than 1280x800: clicks still land true.
await cdp('Emulation.setDeviceMetricsOverride',
  { width: 900, height: 600, deviceScaleFactor: 1, mobile: false });
await sleep(300);
await refreshRect();
await clickLogical(1168, 634, 'hotspot globe at 900x600');
await clickLogical(1078, 633, 'menu row "spin the globe" at 900x600');
await expectStatus('globe spins', 'clicks land at 900x600');
await cdp('Emulation.setDeviceMetricsOverride',
  { width: 1600, height: 1000, deviceScaleFactor: 1, mobile: false });
await sleep(300);
await refreshRect();
await clickLogical(1060, 648, 'hotspot cat at 1600x1000');
await clickLogical(1060, 633, 'menu row "read the cat collar" at 1600x1000');
await expectStatus('Feed me at the chime', 'clicks land at 1600x1000');
await cdp('Emulation.clearDeviceMetricsOverride');
await sleep(300);
await refreshRect();
// Mouse-only restart: the button arms, then confirms.
await clickLogical(1207, 779, 'RESTART button (arm)');
await expectStatus('Press RESTART again', 'restart button arms first');
await clickLogical(1207, 779, 'RESTART button (confirm)');
await expectStatus('door clicked shut', 'restart button confirms');

console.log('\n== RUN 4: three witnesses, panel body, hint, mouse-only locks ==');
mirror = createInitialState(); // run 3 ended on a confirmed restart
await clickHotspotAction('calendar', 'examine-calendar');
await clickHotspotAction('painting', 'examine-painting');
await clickHotspotAction('cat', 'examine-cat');
await expectStatus('Nine, witnessed', 'three witnesses earned by clicks');
await clickHotspotAction('clock', 'count-three-nines'); // extra clock row
await expectStatus('last hour three times', 'clock menu extra row counts the nines');
// Panel padding must not fall through to the rug behind the menu.
await clickLogical(462, 566, 'hotspot desk');
await clickLogical(460, 660, 'desk menu padding (over the rug)');
await clickLogical(630, 551, 'menu row "read-desk-note" after padding click');
mirror = applyAction(mirror, 'read-desk-note');
await expectStatus('every lock you open', 'panel padding does not switch menus');
// Mouse-only keypad: three wrong codes price the rival and unlock the hint.
await clickHotspotAction('desk', 'take-letter-opener');
await clickHotspotAction('drawer', 'open-keypad');
const keyCenter = { 7: [880, 484], 4: [880, 428], 9: [1080, 484], 0: [980, 540] };
for (let attempt = 0; attempt < 3; attempt++) {
  for (let i = 0; i < 3; i++) await clickLogical(...keyCenter[0], 'keypad 0', 90);
  await clickLogical(980, 588, 'keypad ENTER (wrong)', 140);
  mirror = applyAction(mirror, 'enter-drawer-code', '000');
}
await expectStatus('rejects 000', 'mouse-only wrong codes refused');
await clickLogical(940, 741, 'HINT button while stuck');
mirror = applyAction(mirror, 'take-hint');
await expectStatus('Hint (+4 min', 'hint unlocks when stuck, priced');
for (const digit of '749') await clickLogical(...keyCenter[digit], `keypad ${digit}`, 90);
await clickLogical(980, 588, 'keypad ENTER (749)', 200);
mirror = applyAction(mirror, 'enter-drawer-code', '749');
await expectStatus('hand jumps to SEVEN', 'mouse-only keypad opens the drawer');
await screenshot('16-mouse-keypad-open.png');
await clickHotspotAction('painting', 'pry-painting-latch');
await expectStatus('latch sighs', 're-locked painting pried (mouse run)');
await clickHotspotAction('safe', 'open-safe-dial');
for (const stop of [2, 5, 8]) {
  const turns = stop - (stop === 2 ? 0 : [2, 5][[5, 8].indexOf(stop)]);
  for (let i = 0; i < turns; i++) await clickLogical(980, 580, 'dial TURN ▶', 70);
  await clickLogical(1112, 580, 'dial SET STOP', 140);
}
mirror = applyAction(mirror, 'enter-safe-dial', [2, 5, 8]);
await expectStatus('hand jumps to EIGHT', 'mouse-only dial safe opens');
await clickHotspotAction('door', 'open-final-dial');
for (const [i, digit] of [7, 8, 9].entries()) {
  for (let n = 0; n < digit; n++) {
    await clickLogical(799 + i * 142, 310, `final dial ${i + 1} ▲`, 45);
  }
}
await screenshot('17-mouse-final-dial.png');
await clickLogical(970, 549, 'SLIDE THE BOLT', 220);
mirror = applyAction(mirror, 'enter-final-dial', [7, 8, 9]);
await expectStatus('chain falls', 'mouse-only final dials accept the hours');
await clickHotspotAction('door', 'leave-door');
await expectStatus('step into the storm', 'mouse-only run escapes');
console.log(`mirror ending=${mirror.ending} rival=${mirror.rivalMinutes}`);

console.log(failures === 0 ? '\nPLAYTEST ALL PASS' : `\nPLAYTEST ${failures} FAILURE(S)`);
ws.close();
chrome.kill();
server.close();
process.exit(failures === 0 ? 0 : 1);
