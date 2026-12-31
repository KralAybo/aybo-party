import { h, clear, pickPlayer, nameOf, confetti, curtain } from '../ui.js';
import { shuffle } from '../util.js';
import { YERLER, MESLEKLER, YEMEKLER, HAYVANLAR } from '../data/casus-bomba.js';
import { SESSIZ } from '../data/sessiz.js';
import { newDeck, draw as drawFresh } from '../seen.js';
import { zeroScores, scoreStrip, finishBtn } from './common.js';

// Kategoriler. Casus kategoriyi bilir, kelimeyi bilmez.
export const MODES = {
  unlu: { label: 'Ünlü kişi ve karakter', emoji: '⭐', items: [...new Set([...SESSIZ.unlu.items, ...SESSIZ.karakter.items])] },
  film: { label: 'Film ve dizi', emoji: '🎬', items: SESSIZ.film.items },
  yer: { label: 'Yer', emoji: '📍', items: YERLER },
  meslek: { label: 'Meslek', emoji: '👷', items: MESLEKLER },
  yemek: { label: 'Yemek ve içecek', emoji: '🍲', items: YEMEKLER },
  hayvan: { label: 'Hayvan', emoji: '🐾', items: HAYVANLAR },
};
export const MODE_KEYS = Object.keys(MODES);

// Her oyuncu bir kez casus olur. İlk kelimeyi söyleyeni oyun tamamen rastgele seçer:
// casus da başlayabilir, yoksa "başlayan casus değildir" diye ipucu çıkardı.
export function casusRounds(ids, rand = Math.random) {
  return shuffle(ids).map((spy) => ({ spy, first: ids[Math.floor(rand() * ids.length)] }));
}

// Oturma sırasıyla, ilk konuşandan başlayarak.
export function speakOrder(ids, first) {
  const i = ids.indexOf(first);
  return [...ids.slice(i), ...ids.slice(0, i)];
}

// Casus yakalandı ve kelimeyi bilemedi: casus olmayanlar +1. Aksi hâlde casus +2.
export function casusScore(ids, spy, spyWins) {
  return Object.fromEntries(ids.map((id) => [id, spyWins ? (id === spy ? 2 : 0) : (id === spy ? 0 : 1)]));
}

export function mount(root, ctx) {
  const ps = ctx.players;
  const ids = ps.map((p) => p.id);
  const st = ctx.progress || { sc: zeroScores(ps), rounds: casusRounds(ids), i: 0, seen: 0, fresh: {},
  };
  const draw = (mode) => drawFresh('casus-' + mode, (st.fresh ||= {})[mode] ||= newDeck('casus-' + mode, MODES[mode].items), MODES[mode].items);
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
        spy ? h('p', { style: 'font-size:56px;margin:0' }, '🕵️‍♂️') : h('p', {}, `${m.emoji} ${m.label}`),
        h('p', { class: 'big' }, spy ? 'Casus sensin!' : r.place),
        spy ? h('p', { class: 'disp', style: 'font-size:22px;color:var(--sun)' }, `Kategori: ${m.emoji} ${m.label}`) : null,
        h('p', { class: 'muted' }, spy ? (r.first === p.id ? 'Kelimeyi bilmiyorsun ve ilk sen başlıyorsun: kategoriye uyan, her şeye olabilecek genel bir kelime söyle, belli etme.' : 'Kelimeyi bilmiyorsun: başkalarının söylediklerini dinle, sıran gelince uyan bir kelime söyle, belli etme.') : 'Casus bunu bilmiyor. Sıran gelince bununla ilgili tek bir kelime söyle: ne çok açık ne çok uzak.'),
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
        h('p', {}, `Herkes perdenin arkasında aynı kelimeyi görecek. Birinizin ekranında “Casus sensin” yazacak. İlk ${nameOf(ps, ps[st.seen]?.id)} baksın.`),
        h('p', { class: 'muted' }, 'Bu turun kategorisini seçin:'),
        MODE_KEYS.map((k) => h('button', { class: 'block ' + (k === 'unlu' ? 'pine' : 'cream'), onclick: () => start(k) }, `${MODES[k].emoji} ${MODES[k].label}`)),
        h('button', { class: 'block sun', onclick: () => start(MODE_KEYS[Math.floor(Math.random() * MODE_KEYS.length)]) }, '🎲 Rastgele kategori')),
      finishBtn(ctx, () => st.sc, undefined, () => st.seen === 0 && st.i % ps.length === 0, 'Herkes bir kez casus olunca oyun biter.'),
    );
  };

  const start = (mode) => {
    const r = st.rounds[st.i];
    r.mode = mode; r.place = draw(mode); r.wordRound = 1; save();
    show();
  };

  // Kelime turu: oyunun seçtiği kişiden başlayarak oturma sırasıyla herkes tek kelime söyler.
  const talk = () => {
    const r = st.rounds[st.i];
    r.wordRound ||= 1;
    const order = speakOrder(ids, r.first);
    clear(root).append(
      scoreStrip(ps, st.sc),
      h('div', { class: 'card' },
        h('p', { class: 'muted' }, `${MODES[r.mode].emoji} ${MODES[r.mode].label}`),
        h('h3', {}, `Kelime turu ${r.wordRound}`),
        h('p', {}, 'Sırayla herkes gizli kelimeyle ilgili tek bir kelime söylesin. Daha önce söylenen tekrar edilmez.'),
        h('ol', { class: 'steps' }, order.map((id, n) => h('li', {}, nameOf(ps, id), n === 0 ? ' (başlıyor)' : ''))),
        h('p', { class: 'muted' }, 'Tur bitince oylamaya geçin ya da bir tur daha çevirin. Casus istediği an kendini açıklayıp tahmin edebilir.')),
      h('button', { class: 'block sun', onclick: vote }, '🗳️ Oylamaya geç'),
      h('button', { class: 'block cream', onclick: () => { r.wordRound++; save(); talk(); } }, '🔁 Bir tur daha'),
      h('button', { class: 'block cream small', onclick: () => guess(true) }, '🕵️‍♂️ Casus tahmin etmek istiyor'),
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
        h('h3', {}, 'Casus gizli kelimeyi tahmin etsin'),
        h('p', { class: 'muted' }, 'Söyledikten sonra cevabı açın.'),
        h('button', { class: 'block sun', onclick: () => {
          clear(root).append(h('div', { class: 'card center' },
            h('p', {}, `${MODES[r.mode].emoji} ${MODES[r.mode].label}`), h('p', { class: 'big' }, r.place),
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
        h('p', {}, `Casus: ${nameOf(ps, r.spy)} · Kelime: ${r.place}`),
        h('p', {}, spyWins ? `${nameOf(ps, r.spy)} +2` : 'Casus olmayan herkes +1')),
      h('button', { class: 'block pine', onclick: lobby }, 'Devam'),
      finishBtn(ctx, () => st.sc, undefined, () => st.seen === 0 && st.i % ps.length === 0, 'Herkes bir kez casus olunca oyun biter.'),
    );
  };

  lobby();
}
