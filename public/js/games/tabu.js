import { h, clear, pickPlayer, timer, nameOf } from '../ui.js';
import { fairOrder, shuffle } from '../util.js';
import { TABU } from '../data/tabu.js';
import { validTeams } from '../setup-validate.js';
import { TEAM_NAMES } from '../steps.js';
import { zeroScores, scoreStrip, finishBtn } from './common.js';

const ROUND = 60;
const MAX_PASS = 3; // per narrator turn

// Team turns alternate red/green; inside a team members take turns.
// The phone is held by someone from the other team, also in turns.
export function teamTurns(teams, rounds) {
  const out = [];
  for (let i = 0; i < rounds; i++) {
    const k = i % 2 ? 'green' : 'red';
    const other = k === 'red' ? 'green' : 'red';
    const n = Math.floor(i / 2);
    out.push({ team: k, narrator: teams[k][n % teams[k].length], holder: teams[other][n % teams[other].length] });
  }
  return out;
}

export function mount(root, ctx) {
  const ps = ctx.players;
  const teams = validTeams(ps, ctx.setup.tabuTeams) ? ctx.setup.tabuTeams : null;
  const st = ctx.progress || {
    sc: zeroScores(ps), team: { red: 0, green: 0 },
    order: teams ? null : fairOrder(ps.map((p) => p.id), 30),
    turns: teams ? teamTurns({ red: shuffle(teams.red), green: shuffle(teams.green) }, 60) : null,
    turn: 0, deck: shuffle(TABU.map((_, i) => i)), pos: 0,
  };
  const save = () => ctx.save(st);
  const nextCard = () => {
    if (st.pos >= st.deck.length) { st.deck = shuffle(TABU.map((_, i) => i)); st.pos = 0; }
    return TABU[st.deck[st.pos++]];
  };
  // Raw score per player: in team mode everyone gets their team's total.
  const raw = () => (teams ? Object.fromEntries(ps.map((p) => [p.id, st.team[teams.red.includes(p.id) ? 'red' : 'green']])) : st.sc);
  const strip = () => (teams
    ? h('div', { class: 'chips' }, ['red', 'green'].map((k) => h('span', { class: 'chip ' + (k === 'green' ? 'on' : '') }, `${TEAM_NAMES[k]} ${st.team[k]}`)))
    : scoreStrip(ps, st.sc));

  const lobby = () => {
    if (teams) {
      const tr = st.turns[st.turn % st.turns.length];
      clear(root).append(
        strip(),
        h('div', { class: 'card center' },
          h('p', {}, `Anlatma sırası: ${TEAM_NAMES[tr.team]}`),
          h('p', { class: 'big' }, nameOf(ps, tr.narrator)),
          h('p', {}, `📱 Telefonu ${nameOf(ps, tr.holder)} tutsun (karşı takım).`),
          h('p', { class: 'muted' }, 'Ekranı anlatıcıya göstersin, tabu yaparsa yakalasın ve düğmelere o bassın. Anlatıcının takımı tahmin eder.'),
          h('button', { class: 'block pine', onclick: () => play(tr) }, `${ROUND} saniyeyi başlat`)),
        finishBtn(ctx, raw),
      );
      return;
    }
    const narrator = st.order[st.turn % st.order.length];
    clear(root).append(
      strip(),
      h('div', { class: 'card center' },
        h('p', {}, 'Sıradaki anlatıcı'),
        h('p', { class: 'big' }, nameOf(ps, narrator)),
        h('p', { class: 'muted' }, 'Telefonu anlatıcı tutsun, diğerleri ekranı görmesin.'),
        h('button', { class: 'block pine', onclick: () => play({ narrator }) }, `${ROUND} saniyeyi başlat`)),
      finishBtn(ctx, raw),
    );
  };

  const play = (tr) => {
    let card = nextCard();
    let got = 0;
    const tEl = h('div', { class: 'timer', role: 'timer' });
    const word = h('div', { class: 'tabu-word' });
    const ban = h('ul', { class: 'tabu-ban' });
    const drawCard = () => { word.textContent = card.word; clear(ban).append(...card.banned.map((b) => h('li', {}, b))); };
    const end = () => { tm.stop(); st.turn++; save(); summary(tr, got); };
    const tm = timer(tEl, ROUND, end);
    ctx.onLeave?.(() => tm.stop());
    const minus = () => { if (teams) st.team[tr.team]--; else st.sc[tr.narrator]--; card = nextCard(); drawCard(); save(); };
    let passLeft = MAX_PASS;
    const passBtn = h('button', { class: 'cream', style: 'flex:1', onclick: () => {
      if (passLeft <= 0) return;
      passLeft--;
      passBtn.textContent = `Pas (${passLeft})`;
      passBtn.disabled = passLeft === 0;
      minus();
    } }, `Pas (${MAX_PASS})`);
    drawCard();
    clear(root).append(
      tEl,
      teams ? h('p', { class: 'center muted' }, `Anlatan ${nameOf(ps, tr.narrator)} · telefonu tutan ${nameOf(ps, tr.holder)}`) : null,
      h('div', { class: 'card' }, word, h('p', { class: 'center muted' }, 'Yasak kelimeler'), ban),
      h('div', { class: 'row' },
        h('button', { class: 'pine', style: 'flex:1', onclick: async () => {
          if (teams) { st.team[tr.team]++; } else {
            const g = await pickPlayer(ps, 'Kim bildi?', { exclude: [tr.narrator] });
            if (!g) return;
            st.sc[g]++; st.sc[tr.narrator]++;
          }
          got++; card = nextCard(); drawCard(); save();
        } }, '✓ Bildi'),
        h('button', { style: 'flex:1', onclick: minus }, '✗ Tabu'),
        passBtn),
      h('button', { class: 'block cream small', onclick: end }, 'Turu erken bitir'),
    );
  };

  const summary = (tr, got) => {
    clear(root).append(
      h('div', { class: 'card center' }, h('h3', {}, 'Süre bitti!'),
        h('p', {}, teams ? `${TEAM_NAMES[tr.team]} bu turda ${got} kelime bildi.` : `${nameOf(ps, tr.narrator)} bu turda ${got} kelime anlattı.`)),
      strip(),
      h('button', { class: 'block pine', onclick: lobby }, 'Sonraki tur'),
      finishBtn(ctx, raw),
    );
  };
  lobby();
}
