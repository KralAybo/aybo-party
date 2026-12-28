// public/ altındaki dosyaları sw.js içindeki önbellek listesine yazar: node tools/sw-list.mjs
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const PUB = new URL('../public/', import.meta.url).pathname;
export function publicFiles(dir = PUB) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? publicFiles(p) : ['/' + relative(PUB, p)];
  }).filter((f) => f !== '/sw.js').sort();
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const sw = join(PUB, 'sw.js');
  const src = readFileSync(sw, 'utf8').replace(/const FILES = \[[^\]]*\];/, `const FILES = [/*FILES*/\n${publicFiles().map((f) => `  '${f}',`).join('\n')}\n];`);
  writeFileSync(sw, src);
  console.log('sw.js:', publicFiles().length, 'dosya');
}
