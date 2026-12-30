import { h, clear, pickPlayer, timer, nameOf, confetti, curtain } from '../ui.js';
import { shuffle } from '../util.js';
import { SESSIZ, SESSIZ_KATEGORI } from '../data/sessiz.js';
import { validTeams } from '../setup-validate.js';
import { TEAM_NAMES } from '../steps.js';
import { teamTurns } from './tabu.js';
import { zeroScores, scoreStrip, finishBtn, isLive, fixedTurnsWinner, teamBoard } from './common.js';
import { newDeck, draw as drawFresh } from '../seen.js';

export const ROUND = 90;
export const PER_TEAM = 6;
const SOLO_ROUNDS = 3; // takımsız: herkes 3 kez anlatır

// Takımsız oyunda sıradaki anlatıcı ve onun ne anlatacağını seçen kişi (bir sonraki oyuncu).
export function soloTurns(ids, rounds = SOLO_ROUNDS) {
  const out = [];
  for (let r = 0; r < rounds; r++) ids.forEach((id, i) => out.push({ actor: id, chooser: ids[(i + 1) % ids.length] }));
  return out;
}

export function mount(root, ctx) {
  const ps = ctx.players;
  const teams = validTeams(ps, ctx.setup.tabuTeams) ? ctx.setup.tabuTeams : null;
  const st = ctx.progress || {
    sc: zeroScores(ps), team: { red: 0, green: 0 }, turn: 0,
    turns: teams ? teamTurns({ red: shuffle(teams.red), green: shuffle(teams.green) }, 200)
      : soloTurns(shuffle(ps.map((p) => p.id))),
    fresh: Object.fromEntries(SESSIZ_KATEGORI.map((k) => [k, newDeck('ss-' + k, SESSIZ[k].items)])),
  };
  const save = () => ctx.save(st);
  const raw = () => (teams ? Object.fromEntries(ps.map((p) => [p.id, st.team[teams.red.includes(p.id) ? 'red' : 'green']])) : st.sc);
  const suggest = (k) => {
    st.fresh ||= {};
    st.fresh[k] ||= newDeck('ss-' + k, SESSIZ[k].items);
    return drawFresh('ss-' + k, st.fresh[k], SESSIZ[k].items);
  };

  const board = () => {
    if (!teams) return scoreStrip(ps, st.sc);
    if (isLive()) scoreStrip(ps, raw());
    const played = Math.min(Math.ceil(st.turn / 2), PER_TEAM);
    return teamBoard(st.team, 'Tur', `${played}/${PER_TEAM}`, TEAM_NAMES);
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

  const soloOver = () => {
    confetti();
    clear(root).append(board(), h('div', { class: 'card center' }, h('h3', {}, 'Herkes anlattı!')),
      h('button', { class: 'block pine', onclick: () => ctx.finish(raw()) }, 'Puanları kaydet'));
  };

  const lobby = () => {
    if (teams) {
      const w = fixedTurnsWinner(st.team, st.turn, PER_TEAM);
      if (w) { over(w); return; }
      const tr = st.turns[st.turn % st.turns.length];
      const tie = st.turn >= PER_TEAM * 2 && st.turn % 2 === 0;
      clear(root).append(
        board(),
        tie ? h('p', { class: 'warn' }, 'Puanlar eşit! Eşitlik bozulana kadar iki takım birer tur daha oynar.') : null,
        h('div', { class: 'card center' },
          h('p', {}, `Anlatma sırası: ${TEAM_NAMES[tr.team]}`),
          h('p', { class: 'big' }, nameOf(ps, tr.narrator)),
          h('p', {}, `📱 Telefonu ${nameOf(ps, tr.holder)} alsın (karşı takım).`),
          h('p', { class: 'muted' }, `${TEAM_NAMES[tr.team]} ekrana bakmasın. Karşı takım ${nameOf(ps, tr.narrator)} için ne anlatacağını seçsin.`),
          h('button', { class: 'block pine', onclick: () => choose({ actor: tr.narrator, chooser: tr.holder, team: tr.team }) }, 'Seçmeye başla')),
        finishBtn(ctx, raw, undefined, () => st.turn % (teams ? 2 : ps.length) === 0, teams ? 'İki takım eşit sayıda tur oynayınca bitirebilirsiniz.' : 'Herkes eşit sayıda anlatınca bitirebilirsiniz.'),
      );
      return;
    }
    if (st.turn >= st.turns.length) { soloOver(); return; }
    const tr = st.turns[st.turn];
    clear(root).append(
      board(),
      h('div', { class: 'card center' },
        h('p', {}, 'Sıradaki anlatıcı'),
        h('p', { class: 'big' }, nameOf(ps, tr.actor)),
        h('p', {}, `📱 Telefonu ${nameOf(ps, tr.chooser)} alsın, ${nameOf(ps, tr.actor)} bakmasın.`),
        h('p', { class: 'muted' }, `Tur ${st.turn + 1}/${st.turns.length}`),
        h('button', { class: 'block pine', onclick: () => choose(tr) }, 'Seçmeye başla')),
      finishBtn(ctx, raw, undefined, () => st.turn % (teams ? 2 : ps.length) === 0, teams ? 'İki takım eşit sayıda tur oynayınca bitirebilirsiniz.' : 'Herkes eşit sayıda anlatınca bitirebilirsiniz.'),
    );
  };

  // Karşı taraf kategori seçer; uygulama öneri verir ya da kendileri yazar.
  const choose = (tr) => {
    const pickCat = () => clear(root).append(
      board(),
      h('div', { class: 'card' },
        h('h3', {}, `${nameOf(ps, tr.actor)} ne anlatsın?`),
        h('p', { class: 'muted' }, 'Önce kategori seçin.'),
        SESSIZ_KATEGORI.map((k) => h('button', { class: 'block sun', onclick: () => pickItem(k, suggest(k)) }, `${SESSIZ[k].emoji} ${SESSIZ[k].label}`))),
      h('button', { class: 'block cream small', onclick: lobby }, 'Geri'),
    );
    const pickItem = (k, item) => {
      const input = h('input', { type: 'text', placeholder: `Kendi ${SESSIZ[k].label.toLocaleLowerCase('tr')} önerin`, maxlength: 80 });
      const err = h('p', { class: 'err', role: 'alert' });
      clear(root).append(
        board(),
        h('div', { class: 'card center' },
          h('p', {}, `${SESSIZ[k].emoji} ${SESSIZ[k].label}`),
          h('p', { class: 'big' }, item),
          h('button', { class: 'block pine', onclick: () => reveal(tr, k, item) }, 'Bunu anlatsın'),
          h('button', { class: 'block cream', onclick: () => pickItem(k, suggest(k)) }, '🔄 Başka öner')),
        h('form', { class: 'card', onsubmit: (e) => {
          e.preventDefault();
          const v = input.value.trim();
          if (!v) { err.textContent = 'Bir şey yazın.'; return; }
          reveal(tr, k, v);
        } },
        h('label', {}, '✍️ Ya da kendiniz yazın (kategoriye uygun olsun)'), input, err,
        h('button', { class: 'block sun', type: 'submit' }, 'Yazdığımızı anlatsın')),
        h('button', { class: 'block cream small', onclick: pickCat }, 'Kategoriyi değiştir'),
      );
    };
    pickCat();
  };

  const reveal = async (tr, k, item) => {
    clear(root);
    await curtain(nameOf(ps, tr.actor), 'Sadece sen bak: ne anlatacağını gör, sonra konuşmadan anlat.');
    clear(root).append(
      h('div', { class: 'card center' },
        h('p', {}, `${SESSIZ[k].emoji} ${SESSIZ[k].label}`),
        h('p', { class: 'big' }, item),
        h('p', { class: 'muted' }, 'Konuşmak, ses çıkarmak, dudakla kelime söylemek ve bir şeyi göstermek yasak. Kelime sayısını parmakla gösterebilirsin.'),
        h('button', { class: 'block pine', onclick: () => play(tr, k, item) }, `Hazırım, ${ROUND} saniyeyi başlat`)),
    );
  };

  const play = (tr, k, item) => {
    const tEl = h('div', { class: 'timer', role: 'timer' });
    let done = false;
    const finish = async (ok) => {
      if (done) return;
      done = true; tm.stop();
      if (ok && !teams) {
        const g = await pickPlayer(ps, 'Kim bildi?', { exclude: [tr.actor] });
        if (g) { st.sc[g]++; st.sc[tr.actor]++; } else ok = false;
      }
      if (ok && teams) st.team[tr.team]++;
      st.turn++; save();
      summary(tr, k, item, ok);
    };
    const tm = timer(tEl, ROUND, () => finish(false));
    ctx.onLeave?.(() => tm.stop());
    clear(root).append(
      board(),
      tEl,
      h('p', { class: 'center' }, `${SESSIZ[k].emoji} ${SESSIZ[k].label} · anlatan ${nameOf(ps, tr.actor)}`),
      h('p', { class: 'center muted' }, teams ? `Düğmelere ${nameOf(ps, tr.chooser)} bassın.` : 'Bilen olursa “Bildi”ye basın.'),
      h('div', { class: 'row' },
        h('button', { class: 'pine', style: 'flex:1', onclick: () => finish(true) }, '✓ Bildi'),
        h('button', { style: 'flex:1', onclick: () => finish(false) }, '✗ Bilemedi / kural ihlali')),
    );
  };

  const summary = (tr, k, item, ok) => {
    clear(root).append(
      board(),
      h('div', { class: 'card center ' + (ok ? 'pine' : '') },
        h('h3', {}, ok ? 'Bildiler! +1' : 'Bilemediler'),
        h('p', {}, `${SESSIZ[k].emoji} ${item}`),
        h('p', { class: 'muted' }, `Anlatan: ${nameOf(ps, tr.actor)}`)),
      h('button', { class: 'block pine', onclick: lobby }, 'Devam'),
      finishBtn(ctx, raw, undefined, () => st.turn % (teams ? 2 : ps.length) === 0, teams ? 'İki takım eşit sayıda tur oynayınca bitirebilirsiniz.' : 'Herkes eşit sayıda anlatınca bitirebilirsiniz.'),
    );
  };
  lobby();
}
