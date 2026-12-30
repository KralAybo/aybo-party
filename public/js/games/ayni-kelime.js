import { h, clear, nameOf, confetti } from '../ui.js';
import { shuffle } from '../util.js';
import { UYUM } from '../data/uyum.js';
import { validTeams } from '../setup-validate.js';
import { TEAM_NAMES } from '../steps.js';
import { zeroScores, scoreStrip, finishBtn, isLive, fixedTurnsWinner, teamBoard } from './common.js';
import { newDeck, draw as drawFresh } from '../seen.js';

export const PER_TEAM = 10;

// Takımlı: sıra takımlar arasında değişir. Takımdan iki kişi tahmin eder (3 kişilik takımda
// ikililer döner), telefonu karşı takımdan biri tutar (o da sırayla değişir).
export function teamPairTurns(teams, n) {
  const pairs = (m) => (m.length === 2 ? [[m[0], m[1]]] : m.map((x, i) => [x, m[(i + 1) % m.length]]));
  const pr = { red: pairs(teams.red), green: pairs(teams.green) };
  const out = [];
  for (let i = 0; i < n; i++) {
    const team = i % 2 ? 'green' : 'red';
    const other = team === 'red' ? 'green' : 'red';
    const k = Math.floor(i / 2);
    out.push({ team, pair: pr[team][k % pr[team].length], holder: teams[other][k % teams[other].length] });
  }
  return out;
}

// Takımsız (2–3 kişi): her ikili sırayla oynar; varsa üçüncü kişi telefonu tutar.
export function soloPairTurns(ids) {
  const pairs = [];
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) pairs.push([ids[i], ids[j]]);
  const per = pairs.length === 1 ? PER_TEAM : 4;
  const out = [];
  for (let r = 0; r < per; r++) for (const pair of pairs) out.push({ pair, holder: ids.find((x) => !pair.includes(x)) || pair[0] });
  return out;
}

export function mount(root, ctx) {
  const ps = ctx.players;
  const teams = validTeams(ps, ctx.setup.tabuTeams) ? ctx.setup.tabuTeams : null;
  const st = ctx.progress || {
    sc: zeroScores(ps), team: { red: 0, green: 0 }, turn: 0,
    turns: teams ? teamPairTurns({ red: shuffle(teams.red), green: shuffle(teams.green) }, 200) : soloPairTurns(shuffle(ps.map((p) => p.id))),
    words: newDeck('uyum', UYUM),
  };
  const save = () => ctx.save(st);
  const raw = () => (teams ? Object.fromEntries(ps.map((p) => [p.id, st.team[teams.red.includes(p.id) ? 'red' : 'green']])) : st.sc);
  const nextWord = () => { st.words ||= newDeck('uyum', UYUM); return drawFresh('uyum', st.words, UYUM); };
  const pairName = (pair) => `${nameOf(ps, pair[0])} ve ${nameOf(ps, pair[1])}`;

  const board = () => {
    if (!teams) return scoreStrip(ps, st.sc);
    if (isLive()) scoreStrip(ps, raw());
    return teamBoard(st.team, 'Kelime', `${Math.min(Math.ceil(st.turn / 2), PER_TEAM)}/${PER_TEAM}`, TEAM_NAMES);
  };

  const endScreen = (winner) => {
    confetti();
    clear(root).append(
      board(),
      winner
        ? h('div', { class: 'card center ' + (winner === 'red' ? 'red' : 'pine') }, h('p', {}, 'Kazanan'), h('p', { class: 'big' }, TEAM_NAMES[winner]), h('p', {}, `${st.team.red} – ${st.team.green}`))
        : h('div', { class: 'card center' }, h('h3', {}, 'Kelimeler bitti!')),
      h('button', { class: 'block pine', onclick: () => ctx.finish(raw()) }, 'Puanları kaydet'),
    );
  };

  const lobby = () => {
    if (teams) {
      const w = fixedTurnsWinner(st.team, st.turn, PER_TEAM);
      if (w) { endScreen(w); return; }
    } else if (st.turn >= st.turns.length) { endScreen(null); return; }
    const tr = st.turns[st.turn % st.turns.length];
    const tie = teams && st.turn >= PER_TEAM * 2 && st.turn % 2 === 0;
    clear(root).append(
      board(),
      tie ? h('p', { class: 'warn' }, 'Puanlar eşit! Eşitlik bozulana kadar iki takım birer kelime daha oynar.') : null,
      h('div', { class: 'card center' },
        teams ? h('p', {}, `Sıra: ${TEAM_NAMES[tr.team]}`) : h('p', { class: 'muted' }, `Kelime ${st.turn + 1}/${st.turns.length}`),
        h('p', { class: 'big' }, pairName(tr.pair)),
        h('p', {}, `📱 Telefonu ${nameOf(ps, tr.holder)} tutsun${teams ? ' (karşı takım)' : ''}.`),
        h('p', { class: 'muted' }, 'Kelimeyi yüksek sesle okuyup 3-2-1 desin. İkisi aynı anda akıllarına gelen ilk kelimeyi söylesin.'),
        h('button', { class: 'block pine', onclick: () => word(tr) }, 'Kelimeyi göster')),
      finishBtn(ctx, raw, undefined, () => st.turn % (teams ? 2 : (ps.length * (ps.length - 1)) / 2) === 0, teams ? 'İki takım eşit sayıda kelime oynayınca bitirebilirsiniz.' : 'Her ikili eşit sayıda kelime oynayınca bitirebilirsiniz.'),
    );
  };

  const word = (tr) => {
    const w = nextWord(); save();
    const count = h('div', { class: 'disp center', style: 'font-size:72px;min-height:90px', 'aria-live': 'assertive' });
    const verdict = h('div', { class: 'row', hidden: true },
      h('button', { class: 'pine', style: 'flex:1', onclick: () => judge(tr, w, true) }, '✓ Aynı kelime (+1)'),
      h('button', { style: 'flex:1', onclick: () => judge(tr, w, false) }, '✗ Farklı'));
    const go = h('button', { class: 'block sun', onclick: () => {
      go.hidden = true;
      let n = 3;
      count.textContent = '3';
      const id = setInterval(() => {
        n--;
        if (n > 0) { count.textContent = String(n); return; }
        clearInterval(id);
        count.textContent = 'SÖYLE!';
        verdict.hidden = false;
      }, 1000);
      ctx.onLeave?.(() => clearInterval(id));
    } }, '3-2-1 say');
    clear(root).append(
      board(),
      h('div', { class: 'card center' },
        h('p', { class: 'muted' }, `${pairName(tr.pair)} için kelime`),
        h('p', { class: 'tabu-word' }, w),
        count, go,
        h('p', { class: 'muted' }, 'Ekleri farklı olsa da (kar / karlar) aynı sayılır. Karar telefonu tutanın.')),
      verdict,
    );
  };

  const judge = (tr, w, same) => {
    if (same) { if (teams) st.team[tr.team]++; else tr.pair.forEach((id) => { st.sc[id]++; }); }
    st.turn++; save();
    lobby();
  };
  lobby();
}
