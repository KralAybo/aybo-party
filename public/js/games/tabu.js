import { h, clear, pickPlayer, timer, nameOf, confetti } from '../ui.js';
import { fairOrder, shuffle } from '../util.js';
import { TABU } from '../data/tabu.js';
import { validTeams } from '../setup-validate.js';
import { TEAM_NAMES } from '../steps.js';
import { zeroScores, scoreStrip, finishBtn, isLive } from './common.js';
import { newDeck, draw as drawFresh } from '../seen.js';

const ROUND = 60;
export const TARGET = 20;
export const FREE_PASSES = 3;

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

// Equal-turns rule: the game ends only after both teams have had the same number
// of turns, someone has reached the target, and the score is not tied.
export function teamWinner(score, turnsPlayed, target = TARGET) {
  if (turnsPlayed % 2 !== 0) return null;
  if (Math.max(score.red, score.green) < target) return null;
  if (score.red === score.green) return null;
  return score.red > score.green ? 'red' : 'green';
}

// Cost of a pass: the first FREE_PASSES in a turn are free, then −1 each.
export const passCost = (passesSoFar) => (passesSoFar < FREE_PASSES ? 0 : -1);

export function mount(root, ctx) {
  const ps = ctx.players;
  const teams = validTeams(ps, ctx.setup.tabuTeams) ? ctx.setup.tabuTeams : null;
  const st = ctx.progress || {
    sc: zeroScores(ps), team: { red: 0, green: 0 },
    order: teams ? null : fairOrder(ps.map((p) => p.id), 30),
    turns: teams ? teamTurns({ red: shuffle(teams.red), green: shuffle(teams.green) }, 200) : null,
    turn: 0, cards: newDeck('tabu', TABU, (c) => c.word),
  };
  const save = () => ctx.save(st);
  const nextCard = () => {
    st.cards ||= newDeck('tabu', TABU, (c) => c.word);
    return drawFresh('tabu', st.cards, TABU, (c) => c.word);
  };
  // Raw score per player: in team mode everyone gets their team's total.
  const raw = () => (teams ? Object.fromEntries(ps.map((p) => [p.id, st.team[teams.red.includes(p.id) ? 'red' : 'green']])) : st.sc);

  // Scoreboard: red top-left, green top-right, target in the middle.
  const board = () => {
    if (!teams) return scoreStrip(ps, st.sc);
    if (isLive()) scoreStrip(ps, raw()); // feed the tournament bar; the team board stays below it
    const side = (k) => h('div', { style: `flex:1;text-align:${k === 'red' ? 'left' : 'right'}` },
      h('div', { style: 'font-weight:800;font-size:15px' }, TEAM_NAMES[k]),
      h('div', { class: 'disp', style: `font-size:40px;color:var(--${k === 'red' ? 'red' : 'pine'})` }, String(st.team[k])));
    return h('div', { class: 'card', style: 'display:flex;align-items:center;gap:8px;padding:10px 14px;margin-top:6px' },
      side('red'),
      h('div', { class: 'center muted', style: 'font-size:13px' }, 'Hedef', h('br'), h('b', { class: 'disp', style: 'font-size:20px' }, String(TARGET))),
      side('green'));
  };

  const over = (winner) => {
    confetti();
    clear(root).append(
      board(),
      h('div', { class: 'card center ' + (winner === 'red' ? 'red' : 'pine') }, h('p', {}, 'Kazanan'), h('p', { class: 'big' }, TEAM_NAMES[winner]),
        h('p', {}, `${st.team.red} – ${st.team.green}`)),
      h('button', { class: 'block pine', onclick: () => ctx.finish(raw()) }, 'Puanları kaydet'),
    );
  };

  const lobby = () => {
    if (teams) {
      const w = teamWinner(st.team, st.turn);
      if (w) { over(w); return; }
      const tr = st.turns[st.turn % st.turns.length];
      const leader = st.team.red >= st.team.green ? 'red' : 'green';
      const lastChance = st.turn % 2 === 1 && Math.max(st.team.red, st.team.green) >= TARGET;
      const tieBreak = st.turn % 2 === 0 && st.team.red === st.team.green && st.team.red >= TARGET;
      clear(root).append(
        board(),
        lastChance ? h('p', { class: 'warn' }, `${TEAM_NAMES[leader]} ${TARGET} puana ulaştı. Eşit tur kuralıyla ${TEAM_NAMES[tr.team]} son turunu oynuyor.`) : null,
        tieBreak ? h('p', { class: 'warn' }, 'Puanlar eşit! Eşitlik bozulana kadar iki takım birer tur daha oynar.') : null,
        h('div', { class: 'card center' },
          h('p', {}, `Anlatma sırası: ${TEAM_NAMES[tr.team]}`),
          h('p', { class: 'big' }, nameOf(ps, tr.narrator)),
          h('p', {}, `📱 Telefonu ${nameOf(ps, tr.holder)} tutsun (karşı takım).`),
          h('p', { class: 'muted' }, `Ekranı anlatıcıya göstersin, tabu yaparsa yakalasın ve düğmelere o bassın. Her turda ${FREE_PASSES} pas ücretsiz, sonrası −1.`),
          h('button', { class: 'block pine', onclick: () => play(tr) }, `${ROUND} saniyeyi başlat`)),
        finishBtn(ctx, raw, undefined, () => st.turn % (teams ? 2 : ps.length) === 0, teams ? 'İki takım eşit sayıda tur oynayınca bitirebilirsiniz.' : 'Herkes eşit sayıda anlatınca bitirebilirsiniz.'),
      );
      return;
    }
    const narrator = st.order[st.turn % st.order.length];
    clear(root).append(
      board(),
      h('div', { class: 'card center' },
        h('p', {}, 'Sıradaki anlatıcı'),
        h('p', { class: 'big' }, nameOf(ps, narrator)),
        h('p', { class: 'muted' }, `Telefonu anlatıcı tutsun, diğerleri ekranı görmesin. Her turda ${FREE_PASSES} pas ücretsiz, sonrası −1.`),
        h('button', { class: 'block pine', onclick: () => play({ narrator }) }, `${ROUND} saniyeyi başlat`)),
      finishBtn(ctx, raw, undefined, () => st.turn % (teams ? 2 : ps.length) === 0, teams ? 'İki takım eşit sayıda tur oynayınca bitirebilirsiniz.' : 'Herkes eşit sayıda anlatınca bitirebilirsiniz.'),
    );
  };

  const play = (tr) => {
    let card = nextCard();
    let got = 0, passes = 0;
    const boardBox = h('div');
    const tEl = h('div', { class: 'timer', role: 'timer' });
    const word = h('div', { class: 'tabu-word' });
    const ban = h('ul', { class: 'tabu-ban' });
    const passBtn = h('button', { class: 'cream', style: 'flex:1' });
    const drawAll = () => {
      word.textContent = card.word;
      clear(ban).append(...card.banned.map((b) => h('li', {}, b)));
      clear(boardBox).append(board());
      const left = FREE_PASSES - passes;
      passBtn.textContent = left > 0 ? `Pas (${left} ücretsiz)` : 'Pas (−1)';
    };
    const add = (delta) => { if (teams) st.team[tr.team] += delta; else st.sc[tr.narrator] += delta; };
    const next = () => { card = nextCard(); drawAll(); save(); };
    const end = () => { tm.stop(); st.turn++; save(); summary(tr, got); };
    const tm = timer(tEl, ROUND, end);
    ctx.onLeave?.(() => tm.stop());
    passBtn.addEventListener('click', () => { add(passCost(passes)); passes++; next(); });
    drawAll();
    clear(root).append(
      boardBox,
      tEl,
      teams ? h('p', { class: 'center muted' }, `Anlatan ${nameOf(ps, tr.narrator)} · telefonu tutan ${nameOf(ps, tr.holder)}`) : null,
      h('div', { class: 'card' }, word, h('p', { class: 'center muted' }, 'Yasak kelimeler'), ban),
      h('div', { class: 'row' },
        h('button', { class: 'pine', style: 'flex:1', onclick: async () => {
          if (!teams) {
            const g = await pickPlayer(ps, 'Kim bildi?', { exclude: [tr.narrator] });
            if (!g) return;
            st.sc[g]++;
          }
          add(1); got++; next();
        } }, '✓ Bildi'),
        h('button', { style: 'flex:1', onclick: () => { add(-1); next(); } }, '✗ Tabu (−1)'),
        passBtn),
      h('button', { class: 'block cream small', onclick: end }, 'Turu erken bitir'),
    );
  };

  const summary = (tr, got) => {
    clear(root).append(
      board(),
      h('div', { class: 'card center' }, h('h3', {}, 'Süre bitti!'),
        h('p', {}, teams ? `${TEAM_NAMES[tr.team]} bu turda ${got} kelime bildi.` : `${nameOf(ps, tr.narrator)} bu turda ${got} kelime anlattı.`)),
      h('button', { class: 'block pine', onclick: lobby }, 'Devam'),
      finishBtn(ctx, raw, undefined, () => st.turn % (teams ? 2 : ps.length) === 0, teams ? 'İki takım eşit sayıda tur oynayınca bitirebilirsiniz.' : 'Herkes eşit sayıda anlatınca bitirebilirsiniz.'),
    );
  };
  lobby();
}
