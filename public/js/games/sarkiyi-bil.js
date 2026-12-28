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
  let ended = null; // şarkı 30 saniyeye gelince ne olacağı (duraklatınca süre de durur)
  const stop = () => { audio.pause(); ended = null; };
  const finishSong = () => { audio.pause(); const f = ended; ended = null; f?.(); };
  audio.ontimeupdate = () => { if (ended && audio.currentTime >= LIMIT / 1000) finishSong(); };
  audio.onended = () => { if (ended) finishSong(); };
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
    if (!st.cur || st.cur.id !== tr.id) st.cur = { id: tr.id, title: null, artist: null };
    const r = st.cur;
    const status = h('p', { class: 'center' });
    const panel = h('div', { class: 'playing' }, h('p', { class: 'disp', style: 'font-size:26px' }, '🎵 Hazır'), h('p', {}, 'Çal\'a basınca şarkı başlar.'));
    const answer = h('div');
    const drawStatus = () => {
      status.textContent = [
        r.title ? `İsim: ${nameOf(ps, r.title)} ✓` : 'İsim: henüz kimse',
        r.artist ? `Sanatçı: ${nameOf(ps, r.artist)} ✓` : 'Sanatçı: henüz kimse',
      ].filter(Boolean).join(' · ');
    };
    const play = () => {
      audio.src = tr.previewUrl;
      audio.currentTime = 0;
      audio.play().then(() => {
        clear(panel).append(h('p', { class: 'disp', style: 'font-size:28px' }, '🎵 Çalıyor...'), h('div', { class: 'bars', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'), h('i'), h('i')));
        ended = () => { clear(panel).append(h('p', { class: 'disp', style: 'font-size:26px' }, '⏹ 30 saniye bitti')); drawPause(); };
        drawPause();
      }).catch(() => toast('Ses çalmadı. Tekrar dene ya da sonraki şarkıya geç.'));
    };
    const pauseBtn = h('button', { class: 'cream', style: 'flex:1', onclick: () => {
      if (!ended) return;
      if (audio.paused) { audio.play().catch(() => toast('Ses çalmadı.')); clear(panel).append(h('p', { class: 'disp', style: 'font-size:28px' }, '🎵 Çalıyor...'), h('div', { class: 'bars', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'), h('i'), h('i'))); }
      else { audio.pause(); clear(panel).append(h('p', { class: 'disp', style: 'font-size:26px' }, '⏸ Duraklatıldı'), h('p', {}, 'Devam et deyince kaldığı yerden çalar.')); }
      drawPause();
    } });
    const drawPause = () => { pauseBtn.disabled = !ended; pauseBtn.textContent = ended && audio.paused ? '▶︎ Devam et' : '⏸ Duraklat'; };
    drawPause();
    const award = async (key) => {
      const who = await pickPlayer(ps, key === 'title' ? 'Şarkının adını kim bildi?' : 'Sanatçıyı kim bildi?');
      if (!who) return;
      r[key] = who; st.sc[who] += 1; save(); confetti(); drawStatus(); scores.replaceWith(scores = scoreStrip(ps, st.sc)); btns();
    };
    const btnBox = h('div');
    const btns = () => clear(btnBox).append(
      h('div', { class: 'row' },
        h('button', { class: 'pine', style: 'flex:1', onclick: play }, '▶︎ Baştan çal'),
        pauseBtn),
      h('div', { class: 'row' },
        h('button', { style: 'flex:1', disabled: !!r.title, onclick: () => award('title') }, 'İsmi bildi'),
        h('button', { style: 'flex:1', disabled: !!r.artist, onclick: () => award('artist') }, 'Sanatçıyı bildi')),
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
