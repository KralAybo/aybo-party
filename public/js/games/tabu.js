import { h, clear, pickPlayer, timer, nameOf } from '../ui.js';
import { fairOrder, shuffle } from '../util.js';
import { TABU } from '../data/tabu.js';
import { zeroScores, scoreStrip, finishBtn } from './common.js';

const ROUND = 60;

export function mount(root, ctx) {
  const ps = ctx.players;
  const st = ctx.progress || { sc: zeroScores(ps), order: fairOrder(ps.map((p) => p.id), 30), turn: 0, deck: shuffle(TABU.map((_, i) => i)), pos: 0 };
  const save = () => ctx.save(st);
  const nextCard = () => {
    if (st.pos >= st.deck.length) { st.deck = shuffle(TABU.map((_, i) => i)); st.pos = 0; }
    return TABU[st.deck[st.pos++]];
  };

  const lobby = () => {
    const narrator = st.order[st.turn % st.order.length];
    clear(root).append(
      scoreStrip(ps, st.sc),
      h('div', { class: 'card center' },
        h('p', {}, 'Sıradaki anlatıcı'),
        h('p', { class: 'big' }, nameOf(ps, narrator)),
        h('p', { class: 'muted' }, 'Telefonu anlatıcı tutsun, diğerleri ekranı görmesin.'),
        h('button', { class: 'block pine', onclick: () => play(narrator) }, `${ROUND} saniyeyi başlat`)),
      finishBtn(ctx, () => st.sc),
    );
  };

  const play = (narrator) => {
    let card = nextCard();
    let got = 0;
    const tEl = h('div', { class: 'timer', role: 'timer' });
    const word = h('div', { class: 'tabu-word' });
    const ban = h('ul', { class: 'tabu-ban' });
    const drawCard = () => { word.textContent = card.word; clear(ban).append(...card.banned.map((b) => h('li', {}, b))); };
    const end = () => { tm.stop(); st.turn++; save(); summary(narrator, got); };
    const tm = timer(tEl, ROUND, end);
    ctx.onLeave?.(() => tm.stop());
    drawCard();
    clear(root).append(
      tEl,
      h('div', { class: 'card' }, word, h('p', { class: 'center muted' }, 'Yasak kelimeler'), ban),
      h('div', { class: 'row' },
        h('button', { class: 'pine', style: 'flex:1', onclick: async () => {
          const g = await pickPlayer(ps, 'Kim bildi?', { exclude: [narrator] });
          if (!g) return;
          st.sc[g]++; st.sc[narrator]++; got++; card = nextCard(); drawCard(); save();
        } }, '✓ Bildi'),
        h('button', { style: 'flex:1', onclick: () => { st.sc[narrator]--; card = nextCard(); drawCard(); save(); } }, '✗ Tabu'),
        h('button', { class: 'cream', style: 'flex:1', onclick: () => { st.sc[narrator]--; card = nextCard(); drawCard(); save(); } }, 'Pas')),
      h('button', { class: 'block cream small', onclick: end }, 'Turu erken bitir'),
    );
  };

  const summary = (narrator, got) => {
    clear(root).append(
      h('div', { class: 'card center' }, h('h3', {}, 'Süre bitti!'), h('p', {}, `${nameOf(ps, narrator)} bu turda ${got} kelime anlattı.`)),
      scoreStrip(ps, st.sc),
      h('button', { class: 'block pine', onclick: lobby }, 'Sonraki tur'),
      finishBtn(ctx, () => st.sc),
    );
  };
  lobby();
}
