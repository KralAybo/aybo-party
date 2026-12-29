import { h, header, foot, clear, sheet, pickPlayer, confirmSheet, confetti, toast, rulesSheet, nameOf } from '../ui.js';
import { CATALOG, NIGHT, gameInfo, baseId, addRepeat } from '../catalog.js';
import { setupStatus } from '../setup-validate.js';
import { updateT } from '../tstate.js';
import { standings, activityPoints, finalResult, rankingPoints, totals } from '../scoring.js';
import { GAMES } from '../games/index.js';
import { catchFlow, wordBonus, WORD_TARGET } from '../catch.js';
import { setLive } from '../games/common.js';
import { validTeams } from '../setup-validate.js';

const norm = (s) => String(s || '').trim().toLocaleLowerCase('tr');

export async function catchSheet(store) {
  const t = store.get().tournament;
  const r = await catchFlow(t.players, t.setup.words, t.wordCaught || []);
  if (!r) return;
  updateT(store, (x) => {
    for (const [k, v] of Object.entries(r.delta)) x.wordScore[k] = (x.wordScore[k] || 0) + v;
    if (r.caught) x.wordCaught = [...(x.wordCaught || []), r.caught];
  });
}

// Live tournament standings: finished activities plus the provisional ranking
// points of the activity being played right now (joker included).
export function liveStandings(t, id, raw) {
  const tot = totals(t);
  const plus = {};
  const full = Object.fromEntries(t.players.map((p) => [p.id, raw?.[p.id] || 0]));
  const differs = new Set(Object.values(full)).size > 1; // nothing to show before anyone pulls ahead
  if (raw && id && gameInfo(id)?.scored && differs) {
    const pts = rankingPoints(full);
    for (const pid of t.results?.[id]?.joker || []) if (pid in pts) pts[pid] *= 2;
    for (const p of t.players) { plus[p.id] = pts[p.id]; tot[p.id] += pts[p.id]; }
  }
  return t.players
    .map((p) => ({ pid: p.id, name: p.name, total: tot[p.id], plus: plus[p.id] }))
    .sort((a, b) => b.total - a.total)
    .map((r, _, all) => ({ ...r, rank: 1 + all.filter((o) => o.total > r.total).length }));
}

function standingsBar(t, id, raw) {
  return h('div', { class: 'livebar', 'aria-label': 'Turnuva sıralaması' }, h('span', {}, '🏆'),
    liveStandings(t, id, raw).map((r) => h('span', { class: 'chip' + (r.rank === 1 ? ' lead' : '') },
      `${r.rank}. ${r.name} ${r.total}`, r.plus != null ? h('span', { class: 'plus' }, ` (+${r.plus})`) : null)));
}

function topBar(store, go, { live = false, hideBar = false } = {}) {
  const t = store.get().tournament;
  const id = t.sequence[t.index];
  const bar = h('div');
  if (!hideBar) {
    bar.append(standingsBar(t, null, null));
    if (live) setLive((raw) => { bar.replaceChildren(standingsBar(store.get().tournament, id, raw)); });
  }
  return h('div', {},
    h('div', { class: 'row', style: 'justify-content:space-between' },
      h('button', { class: 'small cream', onclick: () => go('ana') }, '⌂ Ana sayfa'),
      h('div', {},
        h('button', { class: 'small sun', onclick: () => go('tablo') }, 'Tablo'),
        h('button', { class: 'small pine', onclick: () => catchSheet(store) }, '🤫 Yakaladım'))),
    bar);
}

function startScreen(root, { store, go }) {
  const t = store.get().tournament;
  root.append(
    header('🎆 Yılbaşı Turnuvası', { back: () => go('ana') }),
    h('div', { class: 'card red' },
      h('h3', {}, '⚖️ Bu gecenin cezası'),
      h('p', { style: 'font-size:19px;font-weight:800' }, t.penalty.text),
      h('p', {}, 'Turnuva başlayınca ceza kilitlenir.')),
    h('div', { class: 'card' },
      h('h3', {}, 'Oyuncular'),
      h('p', {}, t.players.map((p) => p.name).join(', '))),
    h('div', { class: 'card' },
      h('h3', {}, '📋 Bu gecenin programı'),
      h('ol', { class: 'list', style: 'padding:0' }, NIGHT.map((id, i) => h('li', {},
        h('b', { style: 'min-width:1.4em' }, `${i + 1}.`),
        h('span', { style: 'font-size:22px' }, gameInfo(id).emoji),
        h('div', { class: 'grow' }, h('b', {}, gameInfo(id).title), h('div', { class: 'muted' }, gameInfo(id).desc)),
        h('span', { class: 'chip ' + (gameInfo(id).scored ? 'on' : 'off') }, gameInfo(id).scored ? 'Puanlı' : 'Puansız')))),
      h('p', { style: 'margin-top:10px' }, `${CATALOG['gizli-kelime'].emoji} Bütün gün: ${CATALOG['gizli-kelime'].title}. ${CATALOG['gizli-kelime'].desc}`)),
    h('div', { class: 'card' },
      h('h3', {}, '🏆 Puanlama'),
      h('ul', {},
        h('li', {}, `Her puanlı oyunun sonunda sıralamaya göre puan: birinci ${t.players.length}, sonuncu 1 puan.`),
        h('li', {}, 'Herkesin bir jokeri var: bir oyunun başında kullanırsan o oyundaki puanın iki katı olur.'),
        h('li', {}, `Gizli kelimede doğru yakalama +1, yakalanan −1, yanlış yakalama −1. Kelimesini gün boyu ${WORD_TARGET} kez fark ettirmeden söyleyen +1 (en fazla 1).`),
        h('li', {}, 'Gecenin sonunda en çok puanı olan şampiyon, en az puanı olan cezayı çeker.'))),
    h('button', { class: 'block pine', onclick: () => {
      updateT(store, (x) => { x.sequence = [...NIGHT]; x.penalty.locked = true; x.status = 'running'; x.index = 0; x.phase = 'intro'; });
      go('turnuva');
    } }, 'Turnuvayı başlat'),
    foot(),
  );
}

function introScreen(root, { store, go }) {
  const t = store.get().tournament;
  const id = t.sequence[t.index];
  const g = gameInfo(id);
  const jokers = new Set();
  const free = t.players.filter((p) => !t.jokersUsed[p.id]);
  root.append(
    topBar(store, go),
    h('p', { class: 'muted', style: 'margin-top:12px' }, `Etkinlik ${t.index + 1}/${t.sequence.length}`),
    h('div', { class: 'card' },
      h('h2', {}, `${g.emoji} ${g.title}`),
      g.scored ? null : h('p', { class: 'chip off', style: 'display:inline-block' }, 'Bu etkinlik puansızdır'),
      h('ul', {}, g.rules.map((r) => h('li', {}, r)))),
    g.scored && free.length ? h('div', { class: 'card' },
      h('h3', {}, '🃏 Joker kullanan var mı?'),
      h('p', { class: 'muted' }, 'Seçilenlerin bu etkinlikteki puanı iki katı olur. Herkesin tek jokeri var.'),
      h('div', { class: 'pill-pick' }, free.map((p) => h('button', { class: 'cream', 'aria-pressed': 'false', onclick: (e) => {
        const on = !jokers.has(p.id);
        if (on) jokers.add(p.id); else jokers.delete(p.id);
        e.currentTarget.classList.toggle('sel', on);
        e.currentTarget.setAttribute('aria-pressed', String(on));
      } }, p.name)))) : null,
    h('button', { class: 'block pine', onclick: () => {
      updateT(store, (x) => {
        x.phase = 'playing';
        x.results[id] = { raw: null, joker: [...jokers] };
        for (const pid of jokers) x.jokersUsed[pid] = id;
      });
      go('turnuva');
    } }, 'Başla'),
    h('button', { class: 'block cream small', onclick: async () => {
      if (!(await confirmSheet(`${g.title} atlansın mı? Kimse puan almaz.`, 'Atla'))) return;
      updateT(store, (x) => { x.results[id] = { raw: null, joker: [], skipped: true }; x.index++; x.phase = 'intro'; });
      go('turnuva');
    } }, 'Bu etkinliği atla'),
    foot(),
  );
}

function playScreen(root, { store, go }) {
  const t = store.get().tournament;
  const id = t.sequence[t.index];
  const stage = h('div');
  root.append(topBar(store, go, { live: true }), h('div', { class: 'row', style: 'margin-top:10px' },
    h('h2', { style: 'flex:1' }, `${gameInfo(id).emoji} ${gameInfo(id).title}`),
    h('button', { class: 'icon sun', 'aria-label': 'Nasıl oynanır', onclick: () => rulesSheet(id) }, '?')), stage);
  GAMES[baseId(id)].mount(stage, {
    mode: 'tournament',
    onLeave: (fn) => { window.__leave = fn; },
    players: t.players,
    setup: t.setup,
    progress: t.progress[id] || null,
    santa: () => store.get().santa,
    saveSanta: (m) => store.set({ santa: m }),
    save: (p) => updateT(store, (x) => { x.progress[id] = p; }),
    finish: (raw) => {
      updateT(store, (x) => { x.results[id] = { ...(x.results[id] || { joker: [] }), raw }; x.phase = 'result'; });
      go('turnuva');
    },
  });
}

function resultScreen(root, { store, go }) {
  const t = store.get().tournament;
  const id = t.sequence[t.index];
  const pts = activityPoints(t, id);
  const r = t.results[id];
  if (pts) confetti();
  root.append(
    topBar(store, go),
    h('div', { class: 'card' },
      h('h2', {}, `${gameInfo(id).emoji} ${gameInfo(id).title} bitti`),
      pts ? h('ul', { class: 'list' }, [...t.players].sort((a, b) => pts[b.id] - pts[a.id]).map((p) => h('li', {},
        h('b', { class: 'grow' }, p.name, r.joker.includes(p.id) ? ' 🃏' : ''),
        h('span', { class: 'muted' }, `ham ${Math.round((r.raw[p.id] || 0) * 10) / 10}`),
        h('span', { class: 'score' }, `+${pts[p.id]}`))))
        : h('p', {}, 'Puansız etkinlik. Umarım eğlenmişsinizdir!')),
    h('button', { class: 'block pine', onclick: () => {
      updateT(store, (x) => { x.index++; x.phase = 'intro'; });
      go('turnuva');
    } }, t.index + 1 < t.sequence.length ? 'Sonraki etkinlik' : 'Gün sonuna geç'),
    h('button', { class: 'block cream', onclick: async () => {
      const g = gameInfo(baseId(id));
      const msg = g.scored
        ? `${g.emoji} ${g.title} aynı uzunlukta bir kez daha oynansın mı? Ayrı bir etkinlik sayılır, ayrıca sıralama puanı verir.`
        : `${g.emoji} ${g.title} bir kez daha oynansın mı?`;
      if (!(await confirmSheet(msg, 'Bir kez daha'))) return;
      updateT(store, (x) => { x.sequence = addRepeat(x.sequence, x.index); x.index++; x.phase = 'intro'; });
      go('turnuva');
    } }, `🔁 ${gameInfo(baseId(id)).title} bir kez daha`),
    foot(),
  );
}

function dayEndScreen(root, { store, go }) {
  const t = store.get().tournament;
  const caught = t.wordCaught || [];
  const said = {};
  root.append(
    topBar(store, go),
    h('div', { class: 'card' },
      h('h2', {}, '🤫 Gizli kelime: gün sonu'),
      h('p', {}, `Kelimesini gün boyu ${WORD_TARGET} kez fark ettirmeden söyleyen +1 alır. Daha fazla söylemek ek puan getirmez. Yakalanan bu puanı alamaz.`),
      h('ul', { class: 'list' }, t.players.map((p) => {
        const out = caught.includes(p.id);
        const btn = h('button', { class: 'small cream', disabled: out, 'aria-pressed': 'false', onclick: () => {
          said[p.id] = !said[p.id];
          btn.setAttribute('aria-pressed', String(!!said[p.id]));
          btn.className = 'small ' + (said[p.id] ? 'pine' : 'cream');
          btn.textContent = said[p.id] ? `✓ ${WORD_TARGET} kez söyledi` : `${WORD_TARGET} kez söyledi mi?`;
        } }, out ? 'Yakalandı' : `${WORD_TARGET} kez söyledi mi?`);
        return h('li', {}, h('span', { class: 'grow' }, h('b', {}, p.name), h('br'), h('span', { class: 'muted' }, `kelimesi: ${t.setup.words[p.id]?.word ?? '?'}`)), btn);
      }))),
    h('button', { class: 'block pine', onclick: () => {
      const bonus = wordBonus(t.players, said, caught);
      updateT(store, (x) => {
        for (const p of x.players) x.wordScore[p.id] = (x.wordScore[p.id] || 0) + bonus[p.id];
        x.status = 'done';
      });
      go('turnuva');
    } }, 'Finali göster'),
    foot(),
  );
}

function finalScreen(root, { store, go }) {
  const t = store.get().tournament;
  const rows = standings(t);
  const fr = finalResult(t);
  const chosen = t.finalPick || {};
  const champPool = fr.champions.filter((i) => i !== chosen.last);
  const champ = chosen.champion || (champPool.length === 1 ? champPool[0] : null);
  const lastPool = fr.lasts.filter((i) => i !== champ);
  const last = chosen.last || (lastPool.length === 1 ? lastPool[0] : null);
  confetti();
  const tie = (ids, key, label) => h('div', { class: 'card' },
    h('h3', {}, `Eşitlik: ${label}`),
    h('p', {}, `${ids.map((i) => nameOf(t.players, i)).join(' ve ')} eşit. Tek tur Tabu ya da taş-kâğıt-makas oynayın, kazananı seçin.`),
    h('div', { class: 'pill-pick' }, ids.map((i) => h('button', { class: 'cream', onclick: () => {
      updateT(store, (x) => { x.finalPick = { ...(x.finalPick || {}), [key]: i }; });
      go('turnuva');
    } }, nameOf(t.players, i)))));
  root.append(
    h('h1', { class: 'center', style: 'margin-top:10px' }, '🏆 Final'),
    champ ? h('div', { class: 'card pine center' }, h('p', {}, 'Şampiyon'), h('p', { class: 'big' }, nameOf(t.players, champ))) : tie(champPool, 'champion', 'şampiyonluk'),
    last ? h('div', { class: 'card red center' }, h('p', {}, 'Sonuncu'), h('p', { class: 'big' }, nameOf(t.players, last))) : tie(champ ? lastPool : fr.lasts, 'last', 'sonunculuk (kaybeden sonuncu olur)'),
    h('div', { class: 'card' }, h('h3', {}, '⚖️ Ceza'), h('p', { style: 'font-weight:800' }, t.penalty.text)),
    h('div', { class: 'card' }, h('h3', {}, 'Puan tablosu'),
      h('ul', { class: 'list' }, rows.map((r) => h('li', {}, h('b', {}, `${r.rank}.`), h('span', { class: 'grow' }, r.name), h('span', { class: 'score' }, r.total))))),
    h('button', { class: 'block cream', onclick: () => go('ana') }, 'Ana sayfa'),
    foot(),
  );
}

export function tournamentView(root, ctx) {
  const t = ctx.store.get().tournament;
  if (!t) { ctx.go('hazirlik'); return; }
  if (t.status === 'setup') {
    if (!setupStatus(t).ready) { ctx.go('hazirlik'); return; }
    return startScreen(root, ctx);
  }
  if (t.status === 'done') return finalScreen(root, ctx);
  if (t.index >= t.sequence.length) return dayEndScreen(root, ctx);
  if (t.phase === 'playing') return playScreen(root, ctx);
  if (t.phase === 'result') return resultScreen(root, ctx);
  return introScreen(root, ctx);
}

export function scoreboardView(root, { store, go }) {
  const t = store.get().tournament;
  if (!t || t.status === 'setup') { go('ana'); return; }
  const rows = standings(t);
  const done = t.sequence.filter((id) => gameInfo(id).scored && t.results[id]?.raw);
  root.append(
    header('📊 Puan tablosu', { back: () => go('turnuva') }),
    h('div', { class: 'card' }, h('ul', { class: 'list' }, rows.map((r) => h('li', {},
      h('b', {}, `${r.rank}.`), h('span', { class: 'grow' }, r.name, t.jokersUsed[r.pid] ? '' : ' 🃏'), h('span', { class: 'score' }, r.total))))),
    h('p', { class: 'muted' }, '🃏 = jokeri hâlâ duruyor.'),
    done.length ? h('div', { class: 'card' }, h('h3', {}, 'Etkinlik puanları'),
      h('ul', { class: 'list' }, done.map((id) => {
        const pts = activityPoints(t, id);
        return h('li', {}, h('span', {}, gameInfo(id).emoji), h('span', { class: 'grow' },
          t.players.map((p) => `${p.name} ${pts[p.id]}`).join(' · ')));
      }))) : null,
    h('div', { class: 'card' }, h('h3', {}, '🤫 Gizli kelime'),
      h('p', {}, t.players.map((p) => `${p.name} ${t.wordScore[p.id] || 0}`).join(' · '))),
    foot(),
  );
  void rankingPoints; void clear; void toast;
}
