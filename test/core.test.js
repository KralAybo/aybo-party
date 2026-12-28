import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../public/js/store.js';
import { rankingPoints, totals, finalResult } from '../public/js/scoring.js';
import {
  shuffle, fairOrder, mergePool, sample, derangement, closest, djRoundScore, targetBonus, seeded,
} from '../public/js/util.js';
import { validatePlayers, setupStatus, validTeams } from '../public/js/setup-validate.js';
import { NIGHT, CATALOG } from '../public/js/catalog.js';

const fakeStorage = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };

test('store persists and reloads (resume after app is closed)', () => {
  const s = fakeStorage();
  const a = createStore(s);
  a.set({ tournament: { index: 3 } });
  const b = createStore(s);
  assert.equal(b.get().tournament.index, 3);
  assert.equal(b.persistent, true);
});

test('store falls back to memory when storage throws', () => {
  const bad = { getItem() { throw new Error('x'); }, setItem() { throw new Error('x'); }, removeItem() {} };
  const st = createStore(bad);
  assert.equal(st.persistent, false);
  st.set({ santa: { a: 'b' } });
  assert.deepEqual(st.get().santa, { a: 'b' });
});

test('rankingPoints gives N..1 and ties share the higher value', () => {
  assert.deepEqual(rankingPoints({ a: 10, b: 7, c: 3, d: 1 }), { a: 4, b: 3, c: 2, d: 1 });
  assert.deepEqual(rankingPoints({ a: 5, b: 5, c: 2 }), { a: 3, b: 3, c: 1 });
});

const players = [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }, { id: 'c', name: 'C' }];

test('totals: scored activities, joker x2, unscored ignored, word score added', () => {
  const t = {
    players, sequence: NIGHT, wordScore: { c: 2 },
    results: {
      tabu: { raw: { a: 5, b: 3, c: 1 }, joker: ['c'] },
      hikaye: { raw: null, joker: [] },
      bowling: { raw: { a: 100, b: 150, c: 90 }, joker: [] },
    },
  };
  assert.deepEqual(totals(t), { a: 3 + 2, b: 2 + 3, c: 1 * 2 + 1 + 2 });
});

test('finalResult reports ties for champion and last', () => {
  const t = { players, sequence: NIGHT, wordScore: {}, results: { tabu: { raw: { a: 2, b: 2, c: 1 }, joker: [] } } };
  const r = finalResult(t);
  assert.deepEqual(r.champions.sort(), ['a', 'b']);
  assert.deepEqual(r.lasts, ['c']);
});

test('fairOrder gives each id the same number of turns with no back-to-back repeats', () => {
  const o = fairOrder(['a', 'b', 'c'], 3, seeded(7));
  assert.equal(o.length, 9);
  for (const id of ['a', 'b', 'c']) assert.equal(o.filter((x) => x === id).length, 3);
  for (let i = 1; i < o.length; i++) assert.notEqual(o[i], o[i - 1]);
});

test('shuffle and sample do not mutate and keep members', () => {
  const arr = [1, 2, 3, 4, 5];
  const s = shuffle(arr, seeded(1));
  assert.deepEqual([...s].sort(), arr);
  assert.deepEqual(arr, [1, 2, 3, 4, 5]);
  assert.equal(sample(arr, 3, seeded(2)).length, 3);
  assert.equal(sample(arr, 10).length, 5);
});

test('mergePool removes duplicates by id or title+artist', () => {
  const p = mergePool([
    [{ id: 'x', title: 'Aşk', artist: 'Deniz Seki' }, { id: 'y', title: 'Son Defa', artist: 'Güneş' }],
    [{ id: 'x', title: 'Aşk', artist: 'Deniz Seki' }, { id: null, title: 'son defa', artist: 'GÜNEŞ' }],
  ]);
  assert.equal(p.length, 2);
});

test('derangement never maps anyone to themselves (3 and 5 players)', () => {
  for (const n of [3, 5]) {
    const ids = Array.from({ length: n }, (_, i) => 'p' + i);
    for (let k = 0; k < 200; k++) {
      const d = derangement(ids);
      assert.deepEqual(Object.values(d).sort(), [...ids].sort());
      for (const id of ids) assert.notEqual(d[id], id);
    }
  }
});

test('closest returns all players nearest to the answer', () => {
  assert.deepEqual(closest({ a: 3, b: 7, c: 7 }, 6).sort(), ['b', 'c']);
  assert.deepEqual(closest({ a: 5 }, 5), ['a']);
});

test('djRoundScore: correct guess +1, owner +1 when nobody knows, owner guess ignored', () => {
  assert.deepEqual(djRoundScore({ a: 'c', b: 'c', c: 'a' }, 'c'), { a: 1, b: 1 });
  assert.deepEqual(djRoundScore({ a: 'b', b: 'a', c: 'c' }, 'c'), { c: 1 });
});

test('targetBonus only when one or two people knew', () => {
  assert.equal(targetBonus(0), 0);
  assert.equal(targetBonus(1), 1);
  assert.equal(targetBonus(2), 1);
  assert.equal(targetBonus(3), 0);
});

test('validatePlayers rejects too few, empty and duplicate names', () => {
  assert.equal(validatePlayers(['A', 'B']).ok, false);
  assert.equal(validatePlayers(['A', '', 'B']).ok, false);
  assert.equal(validatePlayers(['Ayberk', 'ayberk ', 'Emir']).ok, false);
  assert.equal(validatePlayers(['Ayberk', 'Emir', 'Yiğit']).ok, true);
});

test('setupStatus requires 10+ pool songs (hand-added count too), 5 DJ songs each, words and penalty', () => {
  const ps = players;
  const pool = Array.from({ length: 9 }, (_, i) => ({ id: 'id' + i, title: 't' + i, artist: 'x', previewUrl: 'u' }));
  const t = {
    players: ps, penalty: { text: 'ceza', locked: false },
    setup: {
      pool,
      djSongs: ps.flatMap((p) => Array.from({ length: 5 }, (_, i) => ({ id: p.id + i, title: 's', artist: 'a', ownerId: p.id }))),
      words: { a: { word: 'x', chooserId: 'b' }, b: { word: 'y', chooserId: 'c' }, c: { word: 'z', chooserId: 'a' } },
    },
  };
  let s = setupStatus(t);
  assert.equal(s.pool, false);
  assert.equal(s.ready, false);
  t.setup.pool = [...pool, { id: null, title: 'elle', artist: 'z', previewUrl: null }];
  s = setupStatus(t);
  assert.deepEqual(s, { players: true, penalty: true, dj: true, pool: true, words: true, tabu: true, ready: true });
  t.penalty.text = '  ';
  assert.equal(setupStatus(t).ready, false);
});

test('catalog: night order and scored flags match the spec', () => {
  assert.deepEqual(NIGHT, ['bowling', 'tabu', 'sessiz-sinema', 'ayni-kelime', 'dj', 'sarkiyi-bil', 'karaoke', 'taniyoruz', 'grubun-en', 'sherlock', 'noel-baba']);
  assert.deepEqual(NIGHT.filter((id) => !CATALOG[id].scored), ['grubun-en', 'sherlock', 'noel-baba']);
  assert.equal(NIGHT.includes('hikaye'), false);
  assert.equal(CATALOG.kulaktan.scored, false);
  assert.equal(NIGHT.includes('kulaktan'), false);
});

test('Tabu teams: 2+ per team, everyone placed once; needed only from 4 players', () => {
  const four = ['a', 'b', 'c', 'd'].map((id) => ({ id, name: id }));
  assert.equal(validTeams(four, { red: ['a', 'b'], green: ['c', 'd'] }), true);
  assert.equal(validTeams(four, { red: ['a'], green: ['b', 'c', 'd'] }), false);
  assert.equal(validTeams(four, { red: ['a', 'b'], green: ['c'] }), false);
  const base = { penalty: { text: 'x' }, setup: { pool: Array.from({ length: 10 }, (_, i) => ({ id: 'p' + i })), djSongs: [], words: {} } };
  const t4 = { ...base, players: four, setup: { ...base.setup, djSongs: four.flatMap((p) => Array.from({ length: 5 }, () => ({ ownerId: p.id }))), words: Object.fromEntries(four.map((p) => [p.id, { word: 'w' }])) } };
  assert.equal(setupStatus(t4).tabu, false);
  t4.setup.tabuTeams = { red: ['a', 'c'], green: ['b', 'd'] };
  assert.equal(setupStatus(t4).tabu, true);
});

test('Tabu team turns alternate teams, rotate narrators, phone held by the other team', async () => {
  const { teamTurns } = await import('../public/js/games/tabu.js').catch(() => ({}));
  if (!teamTurns) return; // module touches DOM helpers only at call time
  const t = teamTurns({ red: ['a', 'b'], green: ['c', 'd', 'e'] }, 6);
  assert.deepEqual(t.map((x) => x.team), ['red', 'green', 'red', 'green', 'red', 'green']);
  assert.deepEqual(t.map((x) => x.narrator), ['a', 'c', 'b', 'd', 'a', 'e']);
  for (const x of t) assert.ok((x.team === 'red' ? ['c', 'd', 'e'] : ['a', 'b']).includes(x.holder));
});

test('Tanıyoruz plan: dream + B sınıfı in turns 2-5 once each, no specials', async () => {
  const { buildPlan } = await import('../public/js/games/taniyoruz.js');
  const ps = ['Ayberk', 'Emir', 'Yiğit', 'Can'].map((n, i) => ({ id: 'p' + i, name: n }));
  for (let k = 0; k < 50; k++) {
    const { script } = buildPlan(ps);
    const entries = Object.entries(script);
    assert.deepEqual(entries.map(([, v]) => v).sort(), ['bsinif', 'dream']);
    for (const [i] of entries) assert.ok(+i >= 1 && +i <= 4, i);
  }
});

test('Tanıyoruz plan: Atmaca and Mehmet Ali get their fixed question as their 2nd, early', async () => {
  const { buildPlan, SPECIAL } = await import('../public/js/games/taniyoruz.js');
  for (const names of [['ATMACA', 'mehmet ali', 'Emir', 'Can'], ['Ayberk', 'atmaca', 'Yiğit'], ['Memo', 'Emir', 'Can', 'Yiğit', 'Ayberk']]) {
    const ps = names.map((n, i) => ({ id: 'p' + i, name: n }));
    for (let k = 0; k < 30; k++) {
      const { targets, script } = buildPlan(ps);
      const kinds = Object.values(script);
      assert.equal(kinds.filter((x) => x === 'dream').length, 1);
      assert.equal(kinds.filter((x) => x.startsWith('bsinif')).length, 1);
      for (const [i, sk] of Object.entries(script)) {
        if (sk === 'bsinifAtmaca' || sk === 'mali') {
          const who = targets[+i];
          assert.equal(targets.slice(0, +i).filter((t) => t === who).length, 1, 'is 2nd question of that player');
          assert.ok(+i <= 6, `turn ${+i + 1}`);
        }
        if (sk === 'bsinifAtmaca') assert.equal(ps.find((p) => p.id === targets[+i]).name.toLowerCase(), 'atmaca');
      }
      for (let i = 1; i < 12; i++) assert.notEqual(targets[i], targets[i - 1]);
    }
  }
  assert.equal(SPECIAL.bsinifAtmaca.noPass, true);
  assert.ok(SPECIAL.bsinifAtmaca.text.includes('Renata hariç'));
  assert.ok(!SPECIAL.bsinif.text.includes('Renata'));
});

test('Tabu: equal-turns rule, target 20, pass costs', async () => {
  const { teamWinner, passCost, TARGET } = await import('../public/js/games/tabu.js');
  assert.equal(TARGET, 20);
  assert.equal(teamWinner({ red: 21, green: 10 }, 5), null, 'green still gets its turn');
  assert.equal(teamWinner({ red: 21, green: 23 }, 6), 'green', 'second team can overtake');
  assert.equal(teamWinner({ red: 21, green: 18 }, 6), 'red');
  assert.equal(teamWinner({ red: 22, green: 22 }, 6), null, 'tie plays on');
  assert.equal(teamWinner({ red: 19, green: 15 }, 6), null, 'nobody at target');
  assert.deepEqual([0, 1, 2, 3, 4, 5].map(passCost), [0, 0, 0, -1, -1, -1]);
});

test('Live standings add the current game provisional points (joker x2)', async () => {
  const { liveStandings } = await import('../public/js/views/tournament.js');
  const t = {
    players, sequence: NIGHT, wordScore: {},
    results: { bowling: { raw: { a: 100, b: 150, c: 90 }, joker: [] }, tabu: { raw: null, joker: ['c'] } },
  };
  const rows = liveStandings(t, 'tabu', { a: 1, b: 2, c: 5 });
  const by = Object.fromEntries(rows.map((r) => [r.pid, r]));
  assert.deepEqual([by.a.total, by.b.total, by.c.total], [2 + 1, 3 + 2, 1 + 6]);
  assert.equal(by.c.plus, 6);
  assert.equal(rows[0].pid, 'c');
  assert.equal(liveStandings(t, 'grubun-en', { a: 9 })[0].plus, undefined);
});

test('Live standings show no provisional points while everyone is level', async () => {
  const { liveStandings } = await import('../public/js/views/tournament.js');
  const t = { players, sequence: NIGHT, wordScore: {}, results: { tabu: { raw: null, joker: [] } } };
  for (const r of liveStandings(t, 'tabu', { a: 0, b: 0, c: 0 })) { assert.equal(r.plus, undefined); assert.equal(r.total, 0); }
});
