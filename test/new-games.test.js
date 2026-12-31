import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fixedTurnsWinner } from '../public/js/games/common.js';
import { soloTurns, PER_TEAM as SS_TURNS, ROUND } from '../public/js/games/sessiz-sinema.js';
import { teamPairTurns, soloPairTurns, PER_TEAM as AK_TURNS } from '../public/js/games/ayni-kelime.js';
import { SESSIZ } from '../public/js/data/sessiz.js';
import { UYUM } from '../public/js/data/uyum.js';
import { TABU } from '../public/js/data/tabu.js';
import { CATALOG, NIGHT, MINI_GAMES } from '../public/js/catalog.js';
import { GAMES } from '../public/js/games/index.js';
import { publicFiles } from '../tools/sw-list.mjs';

test('Sessiz sinema: 90 sn, 6 tur; Telepati: 10 kelime', () => {
  assert.equal(ROUND, 90); assert.equal(SS_TURNS, 6); assert.equal(AK_TURNS, 10);
});

test('fixedTurnsWinner: eşit tur ve eşitlik kuralı', () => {
  assert.equal(fixedTurnsWinner({ red: 5, green: 3 }, 11, 6), null); // yeşil son turunu oynamadı
  assert.equal(fixedTurnsWinner({ red: 5, green: 3 }, 12, 6), 'red');
  assert.equal(fixedTurnsWinner({ red: 4, green: 4 }, 12, 6), null); // eşit: birer tur daha
  assert.equal(fixedTurnsWinner({ red: 4, green: 5 }, 14, 6), 'green');
  assert.equal(fixedTurnsWinner({ red: 9, green: 0 }, 10, 6), null);
});

test('Sessiz sinema takımsız: herkes 3 kez anlatır, kendini seçmez', () => {
  const t = soloTurns(['a', 'b', 'c']);
  assert.equal(t.length, 9);
  for (const x of t) assert.notEqual(x.actor, x.chooser);
  for (const id of ['a', 'b', 'c']) assert.equal(t.filter((x) => x.actor === id).length, 3);
});

test('Telepati takımlı: iki kişi aynı takımdan, telefon karşı takımda', () => {
  const teams = { red: ['a', 'b', 'e'], green: ['c', 'd'] };
  const t = teamPairTurns(teams, 20);
  for (const x of t) {
    const other = x.team === 'red' ? 'green' : 'red';
    assert.ok(x.pair.every((p) => teams[x.team].includes(p)));
    assert.notEqual(x.pair[0], x.pair[1]);
    assert.ok(teams[other].includes(x.holder));
  }
  assert.equal(t.filter((x) => x.team === 'red').length, 10);
  // 3 kişilik takımda herkes tahmin eder
  for (const id of ['a', 'b', 'e']) assert.ok(t.some((x) => x.pair.includes(id)));
});

test('Telepati takımsız: 2 kişi 10 kelime, 3 kişide telefonu üçüncü kişi tutar', () => {
  assert.equal(soloPairTurns(['a', 'b']).length, 10);
  const t = soloPairTurns(['a', 'b', 'c']);
  assert.equal(t.length, 12);
  for (const x of t) assert.ok(!x.pair.includes(x.holder));
});

test('Veriler: kategoriler dolu, tekrarsız; Tabu pop kartları var', () => {
  for (const k of ['film', 'sarki', 'unlu', 'karakter']) {
    const it = SESSIZ[k].items;
    assert.ok(it.length >= 50, k);
    assert.equal(new Set(it).size, it.length, k);
  }
  assert.ok(UYUM.length >= 150);
  assert.equal(new Set(UYUM).size, UYUM.length);
  for (const w of ['Tarkan', 'Kurtlar Vadisi', 'Breaking Bad', 'Survivor', 'Polat Alemdar', 'Jack Sparrow']) assert.ok(TABU.some((c) => c.word === w), w);
});

test('Turnuva: Sessiz sinema Tabu’dan sonra, Telepati ondan sonra; mini oyunlarda da var', () => {
  assert.equal(NIGHT.indexOf('sessiz-sinema'), NIGHT.indexOf('tabu') + 1);
  assert.equal(NIGHT.indexOf('ayni-kelime'), NIGHT.indexOf('sessiz-sinema') + 1);
  for (const id of ['sessiz-sinema', 'ayni-kelime']) {
    assert.ok(MINI_GAMES.includes(id)); assert.ok(CATALOG[id].scored); assert.equal(typeof GAMES[id].mount, 'function');
  }
});

test('Çevrimdışı: sw.js public/ altındaki her dosyayı önbelleğe alır', () => {
  const src = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');
  for (const f of publicFiles()) assert.ok(src.includes(`'${f}'`), `${f} eksik, node tools/sw-list.mjs çalıştır`);
  assert.equal(readFileSync(new URL('../public/index.html', import.meta.url), 'utf8').includes('fonts.googleapis'), false);
});

test('Gizli kelime: 5 kez söyleyen en fazla +1, yakalanan alamaz', async () => {
  const { wordBonus, WORD_TARGET } = await import('../public/js/catch.js');
  assert.equal(WORD_TARGET, 5);
  const ps = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
  assert.deepEqual(wordBonus(ps, { a: true, b: true }, ['b']), { a: 1, b: 0, c: 0 });
});

test('Casus kim?: herkes bir kez casus, puanlama', async () => {
  const { casusRounds, casusScore, MODES, speakOrder } = await import('../public/js/games/casus.js');
  const { YERLER } = await import('../public/js/data/casus-bomba.js');
  const r = casusRounds(['a', 'b', 'c', 'd']);
  assert.deepEqual(r.map((x) => x.spy).sort(), ['a', 'b', 'c', 'd']);
  for (const w of ['Tarkan', 'Polat Alemdar', 'Walter White']) assert.ok(MODES.unlu.items.includes(w), w);
  assert.ok(MODES.unlu.items.length >= 100);
  for (const x of r) assert.ok(['a', 'b', 'c', 'd'].includes(x.first));
  assert.ok(casusRounds(['a', 'b'], () => 0).some((x) => x.first === x.spy)); // casus da başlayabilir
  assert.deepEqual(speakOrder(['a', 'b', 'c', 'd'], 'c'), ['c', 'd', 'a', 'b']);
  for (const k of ['film', 'yer', 'meslek', 'yemek', 'hayvan']) { assert.ok(MODES[k].items.length >= 40, k); assert.equal(new Set(MODES[k].items).size, MODES[k].items.length, k); }
  assert.deepEqual(casusScore(['a', 'b', 'c'], 'b', false), { a: 1, b: 0, c: 1 });
  assert.deepEqual(casusScore(['a', 'b', 'c'], 'b', true), { a: 0, b: 2, c: 0 });
  assert.equal(new Set(YERLER).size, YERLER.length);
});

test('Bomba: gizli süre 20–60 sn, 8 tur, turnuvada ve mini oyunlarda', async () => {
  const { fuse, ROUNDS } = await import('../public/js/games/bomba.js');
  const { KATEGORILER } = await import('../public/js/data/casus-bomba.js');
  assert.equal(fuse(() => 0), 20); assert.equal(fuse(() => 0.9999), 60); assert.equal(ROUNDS, 8);
  assert.ok(KATEGORILER.length >= 50); assert.equal(new Set(KATEGORILER).size, KATEGORILER.length);
  for (const id of ['bomba', 'casus']) { assert.ok(NIGHT.includes(id)); assert.ok(MINI_GAMES.includes(id)); assert.ok(CATALOG[id].scored); assert.equal(typeof GAMES[id].mount, 'function'); }
});

test('Turnuvada tekrar: oyun hemen arkasına ayrı etkinlik olarak eklenir, ayrı puan verir', async () => {
  const { addRepeat, baseId, gameInfo } = await import('../public/js/catalog.js');
  const { totals } = await import('../public/js/scoring.js');
  const seq = addRepeat(['tabu', 'bomba'], 0);
  assert.deepEqual(seq, ['tabu', 'tabu#2', 'bomba']);
  assert.deepEqual(addRepeat(seq, 1), ['tabu', 'tabu#2', 'tabu#3', 'bomba']);
  assert.equal(baseId('tabu#2'), 'tabu');
  assert.equal(gameInfo('tabu#2').title, 'Tabu (2. kez)');
  assert.equal(gameInfo('tabu#2').scored, true);
  const t = { players: [{ id: 'a' }, { id: 'b' }], sequence: seq, wordScore: {},
    results: { tabu: { raw: { a: 2, b: 1 }, joker: [] }, 'tabu#2': { raw: { a: 0, b: 5 }, joker: [] } } };
  assert.deepEqual(totals(t), { a: 3, b: 3 });
});

test('Tekrar önleme: yeni deste önce hiç görülmemişleri verir', async () => {
  const mem = {}; globalThis.localStorage = { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = String(v); } };
  const { newDeck, draw, resetSeen } = await import('../public/js/seen.js');
  resetSeen();
  const items = ['a', 'b', 'c', 'd', 'e', 'f'];
  const d1 = newDeck('t', items);
  const first = [draw('t', d1, items), draw('t', d1, items), draw('t', d1, items), draw('t', d1, items)];
  const d2 = newDeck('t', items); // ikinci oyun
  const next = [draw('t', d2, items), draw('t', d2, items)];
  assert.deepEqual([...first, ...next].sort(), items); // ilk 6 kart hiç tekrar etmez
  const third = draw('t', d2, items); // hepsi görüldü: en eski görülen gelir
  assert.equal(third, first[0]);
  // Aynı anda açık iki oyun: birinde görülen diğerinde atlanır
  resetSeen();
  const x = newDeck('u', items), y = newDeck('u', items);
  const seenX = [draw('u', x, items), draw('u', x, items), draw('u', x, items)];
  const seenY = [draw('u', y, items), draw('u', y, items), draw('u', y, items)];
  assert.equal(new Set([...seenX, ...seenY]).size, 6);
});
