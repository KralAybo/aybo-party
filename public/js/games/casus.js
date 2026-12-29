import { h, clear, pickPlayer, timer, nameOf, confetti, curtain } from '../ui.js';
import { shuffle } from '../util.js';
import { YERLER } from '../data/casus-bomba.js';
import { SESSIZ } from '../data/sessiz.js';
import { zeroScores, scoreStrip, finishBtn } from './common.js';

export const TALK = 240; // her tur 4 dakika soru-cevap

// İki mod: ünlü kişi ve karakter (yerli/yabancı, Tabu ve Sessiz sinemadakiler) ya da yer.
export const MODES = {
  unlu: { label: 'Ünlü kişi ve karakter', emoji: '⭐', noun: 'Kişi', items: [...new Set([...SESSIZ.unlu.items, ...SESSIZ.karakter.items])],
    tip: '“Onunla tatile gider miydin?”, “Evinde ne bulunur?”, “Sence en sevdiği yemek ne?”, “Hiç kızdığını görsek ne yapar?” gibi.' },
  yer: { label: 'Yer', emoji: '📍', noun: 'Yer', items: YERLER,
    tip: '“Buraya ne giyerek gelinir?”, “Orada ne kadar kalırsın?”, “Orada kimleri görürsün?” gibi.' },
};

// Her oyuncu bir kez casus olur.
export function casusRounds(ids) {
  return shuffle(ids).map((spy, i) => ({ spy, first: ids[(i + 1) % ids.length] }));
}

// Casus yakalandı ve yeri bilemedi: casus olmayanlar +1. Aksi hâlde casus +2.
export function casusScore(ids, spy, spyWins) {
  return Object.fromEntries(ids.map((id) => [id, spyWins ? (id === spy ? 2 : 0) : (id === spy ? 0 : 1)]));
}

export function mount(root, ctx) {
  const ps = ctx.players;
  const ids = ps.map((p) => p.id);
  const st = ctx.progress || { sc: zeroScores(ps), rounds: casusRounds(ids), i: 0, seen: 0,
    decks: Object.fromEntries(Object.entries(MODES).map(([k, m]) => [k, shuffle(m.items)])) };
  const draw = (mode) => { if (!st.decks[mode].length) st.decks[mode] = shuffle(MODES[mode].items); return st.decks[mode].pop(); };
  const save = () => ctx.save(st);

  const done = () => {
    confetti();
    clear(root).append(scoreStrip(ps, st.sc), h('div', { class: 'card center' }, h('h3', {}, 'Herkes bir kez casus oldu!')),
      h('button', { class: 'block pine', onclick: () => ctx.finish(st.sc) }, 'Puanları kaydet'));
  };

  // Telefon elden ele: herkes perdenin arkasında yeri ya da "Casus sensin"i görür.
  const show = async () => {
    const r = st.rounds[st.i];
    while (st.seen < ps.length) {
      const p = ps[st.seen];
      clear(root);
      await curtain(p.name, 'Sadece sen bak. Gördüğünü kimseye söyleme.');
      const spy = p.id === r.spy;
      const m = MODES[r.mode];
      await new Promise((res) => clear(root).append(h('div', { class: 'card center' },
        spy ? h('p', { style: 'font-size:56px;margin:0' }, '🕵️‍♂️') : h('p', {}, `${m.emoji} ${m.noun}`),
        h('p', { class: 'big' }, spy ? 'Casus sensin!' : r.place),
        h('p', { class: 'muted' }, spy ? `Kim/ne olduğunu bilmiyorsun (${m.label.toLocaleLowerCase('tr')}). Soruları dinle, belli etme, tahmin etmeye çalış.` : 'Casus bunu bilmiyor. Ona belli etmeden sorular sor.'),
        h('button', { class: 'block pine', onclick: res }, 'Gördüm, gizle'))));
      st.seen++; save();
    }
    talk();
  };

  const lobby = () => {
    if (st.i >= st.rounds.length) { done(); return; }
    if (st.seen > 0 && st.seen >= ps.length) { talk(); return; }
    clear(root).append(
      scoreStrip(ps, st.sc),
      h('div', { class: 'card center' },
        h('p', { class: 'muted' }, `Tur ${st.i + 1}/${st.rounds.length}`),
        h('h3', {}, 'Telefonu sırayla dolaştırın'),
        h('p', {}, `Herkes perdenin arkasında aynı şeyi görecek. Birinizin ekranında “Casus sensin” yazacak. İlk ${nameOf(ps, ps[st.seen]?.id)} baksın.`),
        h('button', { class: 'block pine', onclick: () => start('unlu') }, '⭐ Ünlü kişi ve karakterle başla'),
        h('button', { class: 'block cream small', onclick: () => start('yer') }, '📍 Bu tur yerle oyna')),
      finishBtn(ctx, () => st.sc, undefined, () => st.seen === 0 && st.i % ps.length === 0, 'Herkes bir kez casus olunca oyun biter.'),
    );
  };

  const start = (mode) => {
    const r = st.rounds[st.i];
    r.mode = mode; r.place = draw(mode); save();
    show();
  };

  const talk = () => {
    const r = st.rounds[st.i];
    const tEl = h('div', { class: 'timer', role: 'timer' });
    const tm = timer(tEl, TALK, () => vote());
    ctx.onLeave?.(() => tm.stop());
    clear(root).append(
      scoreStrip(ps, st.sc),
      tEl,
      h('div', { class: 'card' },
        h('h3', {}, 'Soru-cevap'),
        h('p', {}, `${MODES[r.mode].emoji} ${MODES[r.mode].label} turu. İlk soruyu ${nameOf(ps, r.first)} sorsun, cevap veren sıradaki soruyu sorar. Ne çok açık ne çok belirsiz sorun: ${MODES[r.mode].tip}`),
        h('p', { class: 'muted' }, 'Süre bitince ya da hazır olunca oylamaya geçin. Casus istediği an kendini açıklayıp tahmin edebilir.')),
      h('button', { class: 'block sun', onclick: () => { tm.stop(); vote(); } }, '🗳️ Oylamaya geç'),
      h('button', { class: 'block cream', onclick: () => { tm.stop(); guess(true); } }, '🕵️‍♂️ Casus tahmin etmek istiyor'),
    );
  };

  const vote = async () => {
    const r = st.rounds[st.i];
    const who = await pickPlayer(ps, 'Hep birlikte karar verin: casus kim?');
    if (!who) { talk(); return; }
    if (who !== r.spy) { result(true, `${nameOf(ps, who)} casus değildi!`); return; }
    guess(false);
  };

  // Yakalanan (ya da kendini açıklayan) casusun son şansı: yeri söyler.
  const guess = (early) => {
    const r = st.rounds[st.i];
    clear(root).append(
      h('div', { class: 'card center' },
        h('p', {}, early ? `${nameOf(ps, r.spy)} casus olduğunu açıkladı!` : `Yakalandı! Casus ${nameOf(ps, r.spy)}.`),
        h('h3', {}, `Casus tahminini söylesin: ${MODES[r.mode].noun.toLocaleLowerCase('tr')} kim/ne?`),
        h('p', { class: 'muted' }, 'Söyledikten sonra cevabı açın.'),
        h('button', { class: 'block sun', onclick: () => {
          clear(root).append(h('div', { class: 'card center' },
            h('p', {}, `${MODES[r.mode].emoji} ${MODES[r.mode].noun}`), h('p', { class: 'big' }, r.place),
            h('p', {}, 'Casus doğru bildi mi?'),
            h('div', { class: 'row' },
              h('button', { class: 'pine', style: 'flex:1', onclick: () => result(true, 'Casus bildi!') }, 'Evet, bildi'),
              h('button', { style: 'flex:1', onclick: () => result(false, 'Casus bilemedi!') }, 'Hayır'))));
        } }, 'Cevabı göster')),
    );
  };

  // spyWins: casus kaçtı (yanlış kişi seçildi) ya da yeri bildi.
  const result = (spyWins, msg) => {
    const r = st.rounds[st.i];
    const d = casusScore(ids, r.spy, spyWins);
    for (const id of ids) st.sc[id] += d[id];
    st.i++; st.seen = 0; save();
    if (!spyWins) confetti();
    clear(root).append(
      scoreStrip(ps, st.sc),
      h('div', { class: 'card center ' + (spyWins ? 'red' : 'pine') },
        h('h3', {}, msg),
        h('p', {}, `Casus: ${nameOf(ps, r.spy)} · ${MODES[r.mode].noun}: ${r.place}`),
        h('p', {}, spyWins ? `${nameOf(ps, r.spy)} +2` : 'Casus olmayan herkes +1')),
      h('button', { class: 'block pine', onclick: lobby }, 'Devam'),
      finishBtn(ctx, () => st.sc, undefined, () => st.seen === 0 && st.i % ps.length === 0, 'Herkes bir kez casus olunca oyun biter.'),
    );
  };

  lobby();
}
