import { h, header, foot, clear, confirmSheet } from '../ui.js';
import { setupStatus, playable } from '../setup-validate.js';
import { newTournament, updateT } from '../tstate.js';
import { playersStep, penaltyStep, djEntry, poolEntry, wordsEntry } from '../steps.js';

const STEPS = [
  { key: 'players', title: 'Oyuncular' },
  { key: 'penalty', title: 'Final cezası' },
  { key: 'dj', title: 'Bu şarkıyı kim ekledi? şarkıları' },
  { key: 'pool', title: 'Şarkı havuzu (Şarkıyı Bil + Karaoke)' },
  { key: 'words', title: 'Gizli kelimeler' },
];

export function setupView(root, ctx) {
  const { store, go } = ctx;
  if (!store.get().tournament) store.set({ tournament: newTournament() });
  const t = store.get().tournament;
  if (t.status !== 'setup') { go('turnuva'); return; }
  const s = setupStatus(t);
  const body = h('div');
  const run = async (key) => {
    const cur = store.get().tournament;
    if (key !== 'players' && !s.players) return;
    if (key === 'players') {
      const players = await playersStep(body, cur.players);
      const changed = players.map((p) => p.id).join() !== cur.players.map((p) => p.id).join();
      updateT(store, (x) => {
        x.players = players;
        if (changed) { x.setup.djSongs = x.setup.djSongs.filter((d) => players.some((p) => p.id === d.ownerId)); x.setup.words = {}; }
      });
    } else if (key === 'penalty') {
      const text = await penaltyStep(body, cur.penalty.text);
      updateT(store, (x) => { x.penalty.text = text; });
    } else if (key === 'dj') {
      if (cur.setup.djSongs.length && !(await confirmSheet('Şarkılar yeniden girilsin mi? Eskileri silinir.', 'Yeniden gir'))) return;
      const songs = await djEntry(body, cur.players);
      updateT(store, (x) => { x.setup.djSongs = songs; });
    } else if (key === 'pool') {
      const r = await poolEntry(body, { pool: cur.setup.pool, playlists: cur.setup.playlists || [] });
      updateT(store, (x) => { x.setup.pool = r.pool; x.setup.playlists = r.playlists; });
    } else if (key === 'words') {
      if (Object.keys(cur.setup.words).length && !(await confirmSheet('Kelimeler yeniden dağıtılsın mı?', 'Yeniden dağıt'))) return;
      const words = await wordsEntry(body, cur.players);
      updateT(store, (x) => { x.setup.words = words; });
    }
    go('hazirlik');
  };
  const detail = {
    players: t.players.map((p) => p.name).join(', ') || 'Henüz yok',
    penalty: t.penalty.text ? (t.penalty.text.length > 70 ? t.penalty.text.slice(0, 70) + '…' : t.penalty.text) : 'Yazılmadı',
    dj: `${t.setup.djSongs.length} şarkı girildi`,
    pool: `${t.setup.pool.length} şarkı (${playable(t.setup.pool).length} çalabilir)`,
    words: `${Object.keys(t.setup.words).length}/${t.players.length} kişi`,
  };
  root.append(
    header('Hazırlık', { back: () => go('ana') }),
    h('p', {}, 'Turnuvadan önce hepsini bir kez yapın. Oyun sırası gelince bekleme olmaz.'),
    body,
  );
  body.append(
    h('ul', { class: 'list card' }, STEPS.map((st) => h('li', {},
      h('span', { class: 'chip ' + (s[st.key] ? 'on' : 'off') }, s[st.key] ? '✓' : '•'),
      h('div', { class: 'grow' }, h('b', {}, st.title), h('div', { class: 'muted' }, detail[st.key])),
      h('button', { class: 'small ' + (s[st.key] ? 'cream' : 'pine'), disabled: st.key !== 'players' && !s.players, onclick: () => run(st.key) }, s[st.key] ? 'Düzenle' : 'Yap')))),
    s.ready
      ? h('button', { class: 'block pine', onclick: () => go('turnuva') }, 'Turnuvayı başlat')
      : h('p', { class: 'muted center' }, 'Bütün adımlar bitince turnuvayı başlatabilirsiniz.'),
    foot(),
  );
  void clear;
}
