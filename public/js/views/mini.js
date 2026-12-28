import { h, header, foot, clear, rulesSheet, confetti } from '../ui.js';
import { CATALOG, MINI_GAMES } from '../catalog.js';
import { GAMES } from '../games/index.js';
import { playersStep, djEntry, poolEntry, wordsEntry, teamsStep } from '../steps.js';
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
    let resume = null;
    if (id === 'gizli-kelime' && store.get().miniWords) {
      const cont = await new Promise((res) => clear(body).append(h('div', { class: 'card' },
        h('h3', {}, 'Devam eden bir oyun var'),
        h('p', {}, store.get().miniWords.players.map((p) => p.name).join(', ')),
        h('button', { class: 'pine', onclick: () => res(true) }, 'Devam et'),
        h('button', { class: 'cream', onclick: () => res(false) }, 'Yeni oyun'))));
      if (cont) resume = store.get().miniWords; else store.set({ miniWords: null });
    }
    const players = resume ? resume.players : NO_PLAYERS.has(id) ? [] : await choosePlayers(body, store);
    const setup = { djSongs: [], pool: [], words: {} };
    const t = store.get().tournament;
    if (id === 'dj') setup.djSongs = await djEntry(body, players);
    if (['tabu', 'sessiz-sinema', 'ayni-kelime'].includes(id) && players.length >= 4) setup.tabuTeams = await teamsStep(body, players, store.get().miniTeams);
    if (setup.tabuTeams) store.set({ miniTeams: setup.tabuTeams });
    if (id === 'sarkiyi-bil' || id === 'karaoke') {
      const saved = store.get().miniPool || (t && playable(t.setup.pool).length >= MIN_POOL ? { pool: t.setup.pool, playlists: t.setup.playlists || [] } : { pool: [], playlists: [] });
      const r = await poolEntry(body, saved);
      store.set({ miniPool: r });
      setup.pool = r.pool;
    }
    if (id === 'gizli-kelime') {
      setup.words = resume ? resume.words : await wordsEntry(body, players);
      if (!resume) store.set({ miniWords: { players, words: setup.words, sc: null } });
    }
    if (!resume) await rulesSheet(id);
    let progress = null;
    GAMES[id].mount(body, {
      mode: 'mini',
      players,
      setup,
      onLeave: (fn) => { window.__leave = fn; },
      progress: resume ? { sc: resume.sc, caught: resume.caught || [] } : null,
      save: (p) => { progress = p; if (id === 'gizli-kelime') store.set({ miniWords: { ...store.get().miniWords, sc: p.sc, caught: p.caught } }); },
      santa: () => store.get().santa,
      saveSanta: (m) => store.set({ santa: m }),
      finish: (raw) => {
        clear(body);
        if (id === 'gizli-kelime') store.set({ miniWords: null });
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
