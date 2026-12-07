import { h, header, foot, clear, rulesSheet, confetti } from '../ui.js';
import { CATALOG, MINI_GAMES } from '../catalog.js';
import { GAMES } from '../games/index.js';
import { playersStep, djEntry, poolEntry, wordsEntry } from '../steps.js';
import { playable, MIN_POOL } from '../setup-validate.js';
import { rankingPoints } from '../scoring.js';

const NO_PLAYERS = new Set(['grubun-en', 'kulaktan']);

async function choosePlayers(body, store) {
  const t = store.get().tournament;
  const last = store.get().miniPlayers || t?.players || [];
  if (last.length >= 3) {
    const use = await new Promise((res) => clear(body).append(h('div', { class: 'card' },
      h('h3', {}, 'Oyuncular'),
      h('p', {}, last.map((p) => p.name).join(', ')),
      h('button', { class: 'pine', onclick: () => res(true) }, 'Bunlarla oyna'),
      h('button', { class: 'cream', onclick: () => res(false) }, 'Değiştir'))));
    if (use) return last;
  }
  const ps = await playersStep(body, last);
  store.set({ miniPlayers: ps });
  return ps;
}

export function miniView(root, { store, go, param }) {
  const id = MINI_GAMES.includes(param) ? param : null;
  if (!id) { go('ana'); return; }
  const g = CATALOG[id];
  const body = h('div');
  root.append(header(`${g.emoji} ${g.title}`, { back: () => go('ana'), help: id }), body, foot());

  (async () => {
    const players = NO_PLAYERS.has(id) ? [] : await choosePlayers(body, store);
    const setup = { djSongs: [], pool: [], words: {} };
    const t = store.get().tournament;
    if (id === 'dj') setup.djSongs = await djEntry(body, players);
    if (id === 'sarkiyi-bil') {
      const saved = store.get().miniPool || (t && playable(t.setup.pool).length >= MIN_POOL ? { pool: t.setup.pool, playlists: t.setup.playlists || [] } : { pool: [], playlists: [] });
      const r = await poolEntry(body, saved);
      store.set({ miniPool: r });
      setup.pool = r.pool;
    }
    if (id === 'gizli-kelime') setup.words = await wordsEntry(body, players);
    await rulesSheet(id);
    let progress = null;
    GAMES[id].mount(body, {
      mode: 'mini',
      players,
      setup,
      progress: null,
      save: (p) => { progress = p; },
      santa: () => store.get().santa,
      saveSanta: (m) => store.set({ santa: m }),
      finish: (raw) => {
        clear(body);
        if (!raw || !g.scored) { go('ana'); return; }
        const pts = rankingPoints(Object.fromEntries(players.map((p) => [p.id, raw[p.id] || 0])));
        confetti();
        body.append(h('div', { class: 'card' }, h('h3', {}, 'Sonuç'),
          h('ul', { class: 'list' }, [...players].sort((a, b) => (raw[b.id] || 0) - (raw[a.id] || 0)).map((p) => h('li', {},
            h('b', { class: 'grow' }, `${pts[p.id] === players.length ? '🏆 ' : ''}${p.name}`),
            h('span', { class: 'score' }, Math.round((raw[p.id] || 0) * 10) / 10))))),
        h('button', { class: 'block pine', onclick: () => go('mini', id) }, 'Tekrar oyna'),
        h('button', { class: 'block cream', onclick: () => go('ana') }, 'Ana sayfa'));
      },
    });
    void progress;
  })();
}
