import { h, clear, pickPlayer, timer, confetti } from '../ui.js';
import { shuffle } from '../util.js';
import { KATEGORILER } from '../data/casus-bomba.js';
import { zeroScores, scoreStrip, finishBtn } from './common.js';
import { newDeck, draw as drawFresh } from '../seen.js';

export const ROUNDS = 8;
export const MIN_S = 20, MAX_S = 60;

// Bombanın gizli süresi: 20–60 saniye arası.
export const fuse = (rand = Math.random) => MIN_S + Math.floor(rand() * (MAX_S - MIN_S + 1));

let ac;
const beep = (freq, ms) => {
  try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)();
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.value = freq; o.connect(g); g.connect(ac.destination);
    g.gain.setValueAtTime(0.15, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + ms / 1000);
    o.start(); o.stop(ac.currentTime + ms / 1000);
  } catch { /* ses yoksa sessiz oynanır */ }
};

export function mount(root, ctx) {
  const ps = ctx.players;
  const st = ctx.progress || { sc: zeroScores(ps), round: 0, catDeck: newDeck('bomba', KATEGORILER) };
  const save = () => ctx.save(st);

  const lobby = () => {
    if (st.round >= ROUNDS) {
      confetti();
      clear(root).append(scoreStrip(ps, st.sc), h('div', { class: 'card center' }, h('h3', {}, 'Bomba imha edildi! 8 tur bitti.')),
        h('button', { class: 'block pine', onclick: () => ctx.finish(st.sc) }, 'Puanları kaydet'));
      return;
    }
    clear(root).append(
      scoreStrip(ps, st.sc),
      h('div', { class: 'card center' },
        h('p', { class: 'muted' }, `Tur ${st.round + 1}/${ROUNDS}`),
        h('p', { style: 'font-size:56px;margin:0' }, '💣'),
        h('p', {}, 'Başla’ya basan kişi ilk cevabı verir. Kategoriden bir şey söyle, telefonu hemen yanındakine ver. Söylenen tekrar edilmez.'),
        h('button', { class: 'block pine', onclick: () => { beep(660, 80); play(); } }, 'Başla')),
      finishBtn(ctx, () => st.sc),
    );
  };

  const play = () => {
    st.catDeck ||= newDeck('bomba', KATEGORILER);
    const cat = st.cur?.round === st.round ? st.cur.cat : drawFresh('bomba', st.catDeck, KATEGORILER);
    st.cur = { round: st.round, cat }; save();
    const tEl = h('div', { class: 'timer', role: 'timer' });
    const tm = timer(tEl, fuse(), boom, { hidden: true, onTick: () => beep(880, 60) });
    ctx.onLeave?.(() => tm.stop());
    clear(root).append(
      tEl,
      h('div', { class: 'card center' },
        h('p', { class: 'muted' }, 'Kategori'),
        h('p', { class: 'tabu-word' }, cat),
        h('p', { style: 'font-size:72px;margin:6px 0', class: 'bomb' }, '💣'),
        h('p', { class: 'muted' }, 'Söyle ve telefonu yanındakine ver! Ne zaman patlayacağını kimse bilmiyor.')),
    );
  };

  const boom = async () => {
    beep(120, 700);
    navigator.vibrate?.([300, 100, 300]);
    clear(root).append(h('div', { class: 'card center red' }, h('p', { style: 'font-size:80px;margin:0' }, '💥'), h('h2', {}, 'BOOM!')));
    let who = null;
    while (!who) who = await pickPlayer(ps, 'Bomba kimin elinde patladı?');
    st.sc[who] -= 1; st.round++; save();
    lobby();
  };

  lobby();
}
