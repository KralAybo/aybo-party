// Usage: AYBO_PW=... node tools/lock-stories.mjs path/to/stories.json
// Writes public/js/data/aybo-locked.js. The plain stories and the password never go into the repo.
import { readFile, writeFile } from 'node:fs/promises';
import { lock, unlock } from '../public/js/locked.js';

const [file] = process.argv.slice(2);
const pw = process.env.AYBO_PW;
if (!file || !pw) { console.error('AYBO_PW=... node tools/lock-stories.mjs stories.json'); process.exit(1); }
const stories = JSON.parse(await readFile(file, 'utf8'));
const box = await lock(pw, JSON.stringify(stories));
if (await unlock(pw, box) === null) throw new Error('round-trip failed');
await writeFile(new URL('../public/js/data/aybo-locked.js', import.meta.url),
  `// Aybo'nun hikâyeleri, şifreli. Çözmek için oyundaki şifre gerekir.\nexport const AYBO_LOCKED = ${JSON.stringify(box)};\nexport const AYBO_COUNT = ${stories.length};\n`);
console.log(`locked ${stories.length} stories`);
