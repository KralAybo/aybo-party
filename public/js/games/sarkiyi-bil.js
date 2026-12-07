import { h, clear, pickPlayer, toast, confetti, nameOf } from '../ui.js';
import { shuffle } from '../util.js';
import { playable } from '../setup-validate.js';
import { zeroScores, scoreStrip, finishBtn } from './common.js';

let audio;
const LIMIT = 30000;

export function mount(root, ctx) {
  const ps = ctx.players;
  const pool = playable(ctx.setup.pool);
  const st = ctx.progress || { sc: zeroScores(ps), order: shuffle(pool.map((t) => t.id)), idx: 0 };
  const save = () => ctx.save(st);
  audio ||= new Audio();
  let stopTimer;
  const stop = () => { audio.pause(); clearTimeout(stopTimer); };
  ctx.onLeave?.(stop);

  const round = () => {
    stop();
    if (st.idx >= st.order.length) {
      clear(root).append(h('div', { class: 'card center' }, h('h3', {}, 'Havuzdaki bütün şarkılar çalındı!')), scoreStrip(ps, st.sc),
        h('button', { class: 'block pine', onclick: () => ctx.finish(st.sc) }, 'Puanları kaydet'));
      return;
    }
    const tr = pool.find((t) => t.id === st.order[st.idx]);
    if (!tr) { st.idx++; save(); round(); return; }
    if (!st.cur || st.cur.id !== tr.id) st.cur = { id: tr.id, title: null, artist: null, locked: [] };
    const r = st.cur;
    const status = h('p', { class: 'center' });
    const panel = h('div', { class: 'playing' }, h('p', { class: 'disp', style: 'font-size:26px' }, '🎵 Hazır'), h('p', {}, 'Çal\'a basınca şarkı başlar.'));
    const answer = h('div');
    const drawStatus = () => {
      status.textContent = [
        r.title ? `İsim: ${nameOf(ps, r.title)} ✓` : 'İsim: henüz kimse',
        r.artist ? `Sanatçı: ${nameOf(ps, r.artist)} ✓` : 'Sanatçı: henüz kimse',
        r.locked.length ? `Kilitli: ${r.locked.map((i) => nameOf(ps, i)).join(', ')}` : '',
      ].filter(Boolean).join(' · ');
    };
    const play = () => {
      audio.src = tr.previewUrl;
      audio.currentTime = 0;
      audio.play().then(() => {
        clear(panel).append(h('p', { class: 'disp', style: 'font-size:28px' }, '🎵 Çalıyor...'), h('div', { class: 'bars', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'), h('i'), h('i')));
        clearTimeout(stopTimer);
        stopTimer = setTimeout(() => { audio.pause(); clear(panel).append(h('p', { class: 'disp', style: 'font-size:26px' }, '⏸ 30 saniye bitti')); }, LIMIT);
      }).catch(() => toast('Ses çalmadı. Tekrar dene ya da sonraki şarkıya geç.'));
    };
    const award = async (key) => {
      const who = await pickPlayer(ps, key === 'title' ? 'Şarkının adını kim bildi?' : 'Sanatçıyı kim bildi?', { exclude: r.locked });
      if (!who) return;
      r[key] = who; st.sc[who] += 1; save(); confetti(); drawStatus(); scores.replaceWith(scores = scoreStrip(ps, st.sc)); btns();
    };
    const wrong = async () => {
      const who = await pickPlayer(ps, 'Kim yanlış tahmin etti?', { exclude: r.locked });
      if (!who) return;
      r.locked.push(who); save(); drawStatus();
    };
    const btnBox = h('div');
    const btns = () => clear(btnBox).append(
      h('div', { class: 'row' },
        h('button', { class: 'pine', style: 'flex:1', onclick: play }, '▶︎ Çal'),
        h('button', { class: 'cream', style: 'flex:1', onclick: stop }, '■ Durdur')),
      h('div', { class: 'row' },
        h('button', { style: 'flex:1', disabled: !!r.title, onclick: () => award('title') }, 'İsmi bildi'),
        h('button', { style: 'flex:1', disabled: !!r.artist, onclick: () => award('artist') }, 'Sanatçıyı bildi')),
      h('button', { class: 'block cream small', onclick: wrong }, '✗ Yanlış tahmin (o şarkıda kilitlenir)'),
      h('button', { class: 'block sun', onclick: () => clear(answer).append(h('div', { class: 'card center' }, h('p', { class: 'disp', style: 'font-size:26px' }, tr.title), h('p', { style: 'font-weight:800' }, tr.artist))) }, 'Cevabı göster'),
      h('button', { class: 'block pine', onclick: () => { st.idx++; save(); round(); } }, 'Sonraki şarkı'),
    );
    let scores = scoreStrip(ps, st.sc);
    btns();
    drawStatus();
    clear(root).append(scores, h('p', { class: 'muted' }, `Şarkı ${st.idx + 1}/${st.order.length}`), panel, status, answer, btnBox, finishBtn(ctx, () => { stop(); return st.sc; }));
  };

  if (pool.length === 0) {
    clear(root).append(h('p', {}, 'Havuzda çalınabilir şarkı yok.'), h('button', { class: 'block cream', onclick: () => ctx.finish(null) }, 'Geri'));
    return;
  }
  round();
}
