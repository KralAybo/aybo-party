import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TABU } from '../public/js/data/tabu.js';
import { SORULAR } from '../public/js/data/sorular.js';
import { GRUBUN_EN } from '../public/js/data/grubun-en.js';
import { KULAKTAN, HIKAYE } from '../public/js/data/cumleler.js';

test('Tabu: at least 150 unique cards, 5 banned words each', () => {
  assert.ok(TABU.length >= 150, `only ${TABU.length}`);
  const words = TABU.map((c) => c.word.toLocaleLowerCase('tr'));
  assert.equal(new Set(words).size, words.length, 'duplicate words');
  for (const c of TABU) assert.equal(c.banned.filter(Boolean).length, 5, c.word);
});

test('Questions: 150+, every type at least 10, hard types worth 2', () => {
  assert.ok(SORULAR.length >= 150, `only ${SORULAR.length}`);
  const types = ['ikisi', 'sayi', 'acik', 'kanitli', 'ikidogru', 'kendine', 'siralama', 'senaryo'];
  for (const t of types) assert.ok(SORULAR.filter((q) => q.type === t).length >= 10, t);
  for (const q of SORULAR) {
    assert.ok(q.text.includes('{ad}'), q.text);
    assert.equal(q.points, ['kanitli', 'ikidogru', 'siralama'].includes(q.type) ? 2 : 1);
    if (q.type === 'ikisi') assert.equal(q.options.length, 2);
    if (q.type === 'siralama') assert.equal(q.items.length, 4);
  }
});

test('Group questions 80+, sentence lists filled', () => {
  assert.ok(GRUBUN_EN.length >= 80, `only ${GRUBUN_EN.length}`);
  assert.ok(KULAKTAN.length >= 30);
  assert.ok(HIKAYE.length >= 20);
});

import { SHERLOCK } from '../public/js/data/sherlock.js';
import { AYBO_LOCKED, AYBO_COUNT } from '../public/js/data/aybo-locked.js';
import { lock, unlock, unlockAny } from '../public/js/locked.js';
import { readFileSync } from 'node:fs';

test('Sherlock: 40+ random stories with clue and solution', () => {
  assert.ok(SHERLOCK.length >= 40, `only ${SHERLOCK.length}`);
  for (const s of SHERLOCK) { assert.ok(s.clue.length > 10, s.title); assert.ok(s.solution.length > 10, s.title); }
});

test('Lock: right password opens, wrong password does not', async () => {
  const box = await lock('Gizli', 'merhaba dünya');
  assert.equal(await unlock('gizli ', box), 'merhaba dünya');
  assert.equal(await unlock('yanlis', box), null);
});

test("Aybo's stories are locked: no plain text in the shipped file", async () => {
  const src = readFileSync(new URL('../public/js/data/aybo-locked.js', import.meta.url), 'utf8');
  for (const w of ['denizaltı', 'Martı', 'limonata', 'radyo', 'cambaz']) assert.equal(src.includes(w), false, w);
  assert.equal(await unlockAny('yanlis-sifre', AYBO_LOCKED), null);
  assert.ok(AYBO_COUNT >= 9);
});
