# THE ROOM IS THE COMBINATION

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
the order you earned them. The room is the combination.

Your rival is **the Ninth Hour**: wrong codes, hints, and brute force feed
its minute hand. At 60 minutes the tenth chime sounds and the floodgate
opens. Hints only unlock when you are genuinely stuck — and they cost time.

## Content (counted from the game data, verified by tests)

- 3 chained locks · 52 clue steps · 22 hotspots · 16 tools
- 8 inventory combinations · 27 journal clues · 5 endings
- 130 total content units, solvability proven by a BFS solver over the
  exact engine the player uses (`node tools/test-solver.mjs`)

## How to play

Open `game/index.html` in a desktop browser (fully offline, no libraries),
or run `node serve.ts` and visit http://localhost:8080.

- Click anything in the room to search, read, count, and take.
- Click two inventory tools to combine them.
- Keys: `0-9` keypad · `H` hint (when stuck) · `I` journal · `Esc` close ·
  `Enter` confirm · `P` pause · `M` mute · `R` restart.

## Verify

```sh
node tools/test-solver.mjs    # solvability, endings, clue ordering, the law
node tools/test-content.mjs   # offline, file discipline, screenshot specs
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # build dossier.json
```

## Structure

`game/src/` holds 28 single-purpose modules: pure puzzle logic (state,
engine, locks, inventory, hints, endings, rival, solver) fully separated
from procedural canvas rendering (room back/front/door, UI, panels) and
WebAudio sound. The solver and the browser share one transition function,
so what the test proves is exactly what the player can do.

MIT licensed. Built for make.fun; screenshots in `screenshots/` are staged
from genuinely reachable game states via `?shot=cover|keypad|journal|final`.
