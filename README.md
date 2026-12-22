# THE ROOM IS THE COMBINATION

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/abdilahserkan-alt/the-room-is-the-combination/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/abdilahserkan-alt/the-room-is-the-combination/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**Entry title:** THE ROOM IS THE COMBINATION: every lock you open re-locks another — escape the clockmaker's ninth hour (3 locks, 55 clue steps, 16 tools, 5 endings)

**Every lock you open re-locks another — escape the clockmaker's ninth hour.**

A one-room escape game for the make.fun bounty
["Make the best escape room game"](https://make.fun/bounty/best-escape-room-game-20261221-1600).
You are locked in a clockmaker's workshop as the storm tide rises. Three
chained locks stand between you and the street: a brass keypad drawer, a
dial safe behind the painting, and the chained door itself.

The law of the room: **every lock you open re-locks another**, and winds the
great clock one hour. Its shadow moves across the room, hiding one clue and
lighting the next. No code is written down anywhere — the drawer wants the
room counted (gears, keys, candles), the safe wants the volumes the
seven-o'clock shadow chooses, and the door wants the hours you earned, in
the order you earned them. Three objects witness the ninth hour —
calendar, painting, cat — and a player who counts all three can
foresee the door's combination before the safe even opens. The room is the combination.

Your rival is **the Ninth Hour**: wrong codes, hints, and brute force feed
its minute hand. At 60 minutes the tenth chime sounds and the floodgate
opens. Hints only unlock when you are genuinely stuck — and they cost time.

## Content (counted from the game data, verified by tests)

- 3 chained locks · 55 clue steps · 22 hotspots · 16 tools
- 8 inventory combinations · 29 journal clues · 5 endings
- 135 total content units, solvability proven by a BFS solver over the
  exact engine the player uses (`node tools/test-solver.mjs`)
- Costly choices in plain sight: hints and brute force feed the rival,
  forcing the toolbox costs 6 minutes, and burning your only lit candle
  behind the portrait reveals the safe's stops through the canvas — at
  the price of every other use that candle had.

## How to play

Open `game/index.html` in a desktop browser (fully offline, no libraries),
or run `node serve.ts` and visit http://localhost:8080.

- Click anything in the room to search, read, count, and take.
- Click two inventory tools to combine them. A wound pocket watch makes
  wrong codes cheaper; a lens-over-mirror shadow-reader halves hint cost.
- Keyboard alone works too: `Tab` + `Enter` explore the room, arrows walk
  menus, `[` `]` cycle tools, `0-9` work the locks, `H` hint (when
  stuck), `I` journal (`←` `→` pages), `Esc` close, `P` pause, `M` mute,
  `R` restart (press twice — one stray key never wipes a run).

## Verify

```sh
node tools/test-solver.mjs    # solvability, endings, clue ordering, the law
node tools/test-content.mjs   # offline, file discipline, screenshot specs
node tools/test-qa.mjs        # adversarial QA: wrong order, brute force, cut text
node tools/playtest.mjs       # real mouse+keyboard playthrough in headless Chromium
node tools/render-shots.mjs   # re-render the 4 screenshots from staged states
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # build dossier.json
```

## Structure

`game/src/` holds 35 single-purpose modules: pure puzzle logic (state,
engine, locks, inventory, hints, endings, rival, solver) fully separated
from procedural canvas rendering (room back/front/door, the portrait,
hearth, radiator, washstand, inventory icons, atmosphere, UI, panels),
keyboard focus, and WebAudio sound. Panels slide in with their hit-boxes
riding the animation, the hour hand and its shadow sweep when a lock
opens, the drawer slides, the chain falls — all honouring
`prefers-reduced-motion`. The solver and the browser share one transition
function, so what the test proves is exactly what the player can do.

MIT licensed. Built for make.fun; screenshots in `screenshots/` are staged
from genuinely reachable game states via `?shot=cover|keypad|dial|final`,
each rendered under a 240 KiB safety target (cap is 256 KiB).
