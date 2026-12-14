// PICKLELINE is a static browser game with four screenshots.
// Stage the playable files, then write the dossier for scoring.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const ownDir = fileURLToPath(new URL('.', import.meta.url));
const inputDir = process.env.MAKEFUN_INPUT_DIR ?? ownDir;
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });
for (const folder of ['game', 'screenshots']) {
  const src = join(inputDir, folder);
  const dst = join(outputDir, folder);
  mkdirSync(dst, { recursive: true });
  if (existsSync(src)) cpSync(src, dst, { recursive: true });
}

writeFileSync(
  join(outputDir, 'dossier.json'),
  buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);
console.log('PICKLELINE ready:', join(outputDir, 'dossier.json'));
