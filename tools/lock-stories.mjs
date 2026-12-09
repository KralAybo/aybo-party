// Usage: AYBO_PW='spelling 1|spelling 2' node tools/lock-stories.mjs path/to/stories.json
// Each accepted spelling gets its own locked copy (case, spaces and İ/I are already ignored).
// Writes public/js/data/aybo-locked.js. The plain stories and the password never go into the repo.
import { readFile, writeFile } from 'node:fs/promises';
import { lock, unlock } from '../public/js/locked.js';

const [file] = process.argv.slice(2);
const pw = process.env.AYBO_PW;
if (!file || !pw) { console.error('AYBO_PW=... node tools/lock-stories.mjs stories.json'); process.exit(1); }
const stories = JSON.parse(await readFile(file, 'utf8'));
const variants = pw.split('|').map((v) => v.trim()).filter(Boolean);
const boxes = [];
for (const v of variants) {
  const box = await lock(v, JSON.stringify(stories));
  if (await unlock(v, box) === null) throw new Error('round-trip failed');
  boxes.push(box);
}
await writeFile(new URL('../public/js/data/aybo-locked.js', import.meta.url),
  `// Aybo'nun hikâyeleri, şifreli. Çözmek için oyundaki şifre gerekir.\nexport const AYBO_LOCKED = ${JSON.stringify(boxes)};\nexport const AYBO_COUNT = ${stories.length};\n`);
console.log(`locked ${stories.length} stories, ${boxes.length} accepted spellings`);
