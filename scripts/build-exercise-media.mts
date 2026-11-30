/**
 * Links our exercise library to public-domain photos from yuhonas/free-exercise-db (Unlicense).
 * Writes src/persistence/exercise-media.json (our id → photo folder) and downloads frame 0 of
 * each folder to .cache/exercise-photos/ for scripts/build_exercise_thumbs.py.
 *
 * Usage: node scripts/build-exercise-media.mts <free-exercise-db/dist/exercises.json>
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

import { MEDIA_ALIASES, matchMedia, parseMedia } from '../src/domain/mediaMatch.ts';

const RAW = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises';
const CACHE = '.cache/exercise-photos';

const input = process.argv[2];
if (!input) throw new Error('Usage: node scripts/build-exercise-media.mts <exercises.json>');
const theirs: { id: string; name: string; images: string[] }[] = JSON.parse(readFileSync(input, 'utf8'));
const ours: { id: string; en?: string; name: string }[] = JSON.parse(readFileSync('src/persistence/exercises.es.json', 'utf8'));

const media = matchMedia(ours, theirs);
const withTwoFrames = new Set(theirs.filter((t) => t.images.length >= 2).map((t) => t.id));
for (const [id, value] of Object.entries(media)) if (!withTwoFrames.has(parseMedia(value).folder)) delete media[id];

const missingAliases = Object.keys(MEDIA_ALIASES).filter((id) => !media[id]);
if (missingAliases.length) throw new Error(`Aliases without photos: ${missingAliases.join(', ')}`);

writeFileSync('src/persistence/exercise-media.json', JSON.stringify(media));
const folders = [...new Set(Object.values(media).map((v) => parseMedia(v).folder))].sort();
const approx = Object.values(media).filter((v) => v.startsWith('~')).length;
console.log(`Matched ${Object.keys(media).length} of ${ours.length} exercises (${approx} with other equipment) to ${folders.length} photo folders.`);

mkdirSync(CACHE, { recursive: true });
const queue = folders.filter((f) => !existsSync(`${CACHE}/${f}.jpg`));
async function worker() {
  for (let f = queue.shift(); f; f = queue.shift()) {
    const res = await fetch(`${RAW}/${f}/0.jpg`);
    if (!res.ok) throw new Error(`${f}: HTTP ${res.status}`);
    writeFileSync(`${CACHE}/${f}.jpg`, Buffer.from(await res.arrayBuffer()));
  }
}
await Promise.all(Array.from({ length: 8 }, worker));
console.log(`Photos cached in ${CACHE}/ (${folders.length}).`);
