import { h, clear, curtain, pickPlayer, sheet, nameOf, confetti } from '../ui.js';
import { shuffle, djRoundScore, addScores } from '../util.js';
import { zeroScores, scoreStrip, finishBtn } from './common.js';

const spotifySearch = (s) => 'https://open.spotify.com/search/' + encodeURIComponent(`${s.title} ${s.artist}`);
const ytmSearch = (s) => 'https://music.youtube.com/search?q=' + encodeURIComponent(`${s.title} ${s.artist}`);

export function mount(root, ctx) {
  const ps = ctx.players;
  const songs = ctx.setup.djSongs || [];
  const st = ctx.progress || { sc: zeroScores(ps), order: shuffle(songs.map((s) => s.id)), idx: 0 };
  const save = () => ctx.save(st);
  const song = () => songs.find((s) => s.id === st.order[st.idx]);

  const songCard = (s) => h('div', { class: 'card center' },
    h('p', { class: 'muted' }, `Şarkı ${st.idx + 1}/${st.order.length}`),
    h('p', { class: 'disp', style: 'font-size:28px' }, s.title),
    h('p', { style: 'font-weight:800' }, s.artist),
    h('div', { class: 'row', style: 'justify-content:center' },
      h('a', { class: 'btn pine', href: spotifySearch(s), target: '_blank', rel: 'noopener' }, '🎧 Spotify\'da aç'),
      h('a', { class: 'btn', href: ytmSearch(s), target: '_blank', rel: 'noopener' }, '▶️ YouTube Music\'te aç')));

  const lobby = () => {
    if (st.idx >= st.order.length) {
      clear(root).append(h('div', { class: 'card center' }, h('h3', {}, 'Bütün şarkılar bitti!')), scoreStrip(ps, st.sc),
        h('button', { class: 'block pine', onclick: () => ctx.finish(st.sc) }, 'Puanları kaydet'));
      return;
    }
    const s = song();
    clear(root).append(scoreStrip(ps, st.sc), songCard(s),
      h('p', { class: 'muted' }, 'Şarkıyı çalın, sonra telefon elden ele dolaşsın.'),
      h('button', { class: 'block pine', onclick: () => guess(s) }, 'Tahminleri topla'),
      finishBtn(ctx, () => st.sc, undefined, false, 'Herkesin şarkısı çalınınca oyun biter (erken bitirmek kimin şarkısının kaldığını ele verirdi).'));
  };

  const guess = async (s) => {
    const guesses = {};
    for (const p of ps) {
      clear(root);
      await curtain(p.name, 'Bu şarkıyı kim ekledi? Gizlice seç.');
      guesses[p.id] = await new Promise((res) => clear(root).append(
        h('div', { class: 'card' }, h('h3', {}, `"${s.title}" şarkısını kim ekledi?`),
          h('p', { class: 'muted' }, 'Şarkı seninse de birini seç, belli olmasın.'),
          h('div', { class: 'pill-pick' }, ps.map((o) => h('button', { class: 'cream', onclick: () => res(o.id) }, o.name))))));
    }
    clear(root);
    reveal(s, guesses);
  };

  const reveal = (s, guesses) => {
    const delta = djRoundScore(guesses, s.ownerId);
    addScores(st.sc, delta);
    st.idx++;
    save();
    if (Object.keys(delta).some((k) => k !== s.ownerId)) confetti();
    const right = ps.filter((p) => p.id !== s.ownerId && guesses[p.id] === s.ownerId);
    clear(root).append(
      h('div', { class: 'card pine center' }, h('p', {}, `"${s.title}" şarkısını ekleyen`), h('p', { class: 'big' }, nameOf(ps, s.ownerId))),
      h('div', { class: 'card' },
        right.length ? h('p', {}, `Bilenler (+1): ${right.map((p) => p.name).join(', ')}`) : h('p', {}, `Kimse bilemedi, ${nameOf(ps, s.ownerId)} +1`),
        h('ul', { class: 'list' }, ps.filter((p) => p.id !== s.ownerId).map((p) => h('li', {}, h('span', { class: 'grow' }, p.name), h('span', {}, `→ ${nameOf(ps, guesses[p.id])}`))))),
      scoreStrip(ps, st.sc),
      h('button', { class: 'block sun small', onclick: () => objection(s) }, '✋ İtiraz: bu şarkıyı dinlemiyor'),
      h('button', { class: 'block pine', onclick: lobby }, 'Sonraki şarkı'),
    );
  };

  const objection = async (s) => {
    const who = await pickPlayer(ps, 'Kim itiraz ediyor?', { exclude: [s.ownerId] });
    if (!who) return;
    const proof = await sheet(
      h('h3', {}, `${nameOf(ps, s.ownerId)}, bu şarkıyı dinlediğini kanıtla`),
      h('p', {}, 'Spotify ya da YouTube Music geçmişi, Wrapped / Recap ya da kendi listelerinden göster.'),
      (close) => h('div', { class: 'row' },
        h('button', { class: 'pine', onclick: () => close('yes') }, 'Kanıt var'),
        h('button', { onclick: () => close('no') }, 'Kanıt yok')),
    );
    if (proof === 'yes') st.sc[who] -= 1;
    else if (proof === 'no') st.sc[s.ownerId] -= 2;
    else return;
    save();
    await sheet(h('p', { class: 'center', style: 'font-weight:800' }, proof === 'yes' ? `${nameOf(ps, who)} −1 (haksız itiraz)` : `${nameOf(ps, s.ownerId)} −2 (kanıt yok)`),
      (close) => h('button', { class: 'block pine', onclick: () => close() }, 'Tamam'));
    lobby();
  };

  if (!songs.length) {
    clear(root).append(h('p', {}, 'Şarkı girilmemiş.'), h('button', { class: 'block cream', onclick: () => ctx.finish(null) }, 'Geri'));
    return;
  }
  lobby();
}
