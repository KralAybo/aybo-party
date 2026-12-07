import { NIGHT } from './catalog.js';

export function newTournament() {
  return {
    players: [],
    penalty: { text: '', locked: false },
    setup: { djSongs: [], pool: [], playlists: [], words: {} },
    sequence: [...NIGHT],
    index: 0,
    phase: 'intro',
    results: {},
    wordScore: {},
    jokersUsed: {},
    progress: {},
    status: 'setup',
  };
}

export function updateT(store, fn) {
  const t = structuredClone(store.get().tournament);
  fn(t);
  store.set({ tournament: t });
  return t;
}
