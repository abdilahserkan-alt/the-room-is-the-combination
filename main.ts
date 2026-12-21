// THE ROOM IS THE COMBINATION — make.fun entry point (Node 22+, stdlib only).
// The game is the static, offline game/ folder beside this file: one room,
// three chained locks, every lock you open re-locks another. This program
// copies game/ and screenshots/ into the output directory and writes
// dossier.json with the vendored make.fun library.
//
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play locally: node serve.ts   (then open http://localhost:8080)

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Caps from the competition kit: dossier text budget, at most 4 screenshots
// of at most 256 KiB, and the game tree limits the scorer enforces.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true });
}

function summarize(dir: string): string {
  if (!existsSync(dir)) return `${dir}: missing`;
  const names = readdirSync(dir).sort();
  const parts = names.map((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? `${name}/` : `${name} (${statSync(path).size} B)`;
  });
  return `${dir}: ${parts.join(', ')}`;
}

copyTree(join(here, 'game'), join(out, 'game'));
if (existsSync(join(here, 'screenshots'))) {
  copyTree(join(here, 'screenshots'), join(out, 'screenshots'));
} else {
  mkdirSync(join(out, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`dossier.json written (${dossier.length} bytes)`);
  console.log(summarize(join(out, 'screenshots')));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: dossier refused — ${err.message}`);
  console.error(summarize(join(here, 'screenshots')));
  console.error('Check: 3-4 screenshots, each <= 262144 bytes, first by name is the cover;');
  console.error('game/index.html present; game tree within file/byte caps.');
  process.exitCode = 1;
}
