// Andara Household Budget — the hand-in program (Node 22, standard library
// only). The site is plain static files under app/, with its screenshots in
// screenshots/. This program gathers both into the output directory the
// grader reads and writes dossier.json there, the summary the judge reads,
// using the vendored make.fun library. Leave vendor/makefun-frontend.ts
// untouched: the scorer rebuilds the dossier with its own copy and the two
// must match byte for byte.
//
// The output directory is never removed — a grader may mount it already
// holding files, so this program empties it in place and then fills it.
// Nothing is written anywhere else: the repository itself is read-only in
// the grader, and the program never writes into its own directory.
//
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Empty the output directory in place, keeping the directory itself.
mkdirSync(out, { recursive: true });
for (const entry of readdirSync(out)) {
  rmSync(join(out, entry), { recursive: true, force: true });
}

cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps (from the kit's reference/gate.json): only
// text_max_bytes shapes the bytes; the others refuse an entry the scorer
// would refuse — more than 4 screenshots or one over 256 KiB, more than 993
// files and directories in app/, or app/ over 16 MiB.
const dossierPath = join(out, 'dossier.json');
writeFileSync(
  dossierPath,
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

// Read the dossier back and fail loudly if it did not land as valid JSON
// under the scorer's 1.5 MiB cap: a hand-in with a broken or oversized
// dossier would be refused, and a silent success here would hide that.
const dossierBytes = readFileSync(dossierPath);
const dossier = JSON.parse(dossierBytes.toString('utf8'));
if (dossierBytes.length > 1572864) {
  throw new Error(`dossier.json is ${dossierBytes.length} bytes, over the 1.5 MiB cap`);
}
console.log(`handed in app/ and screenshots/ to ${out} (dossier.json ${dossierBytes.length} bytes)`);
