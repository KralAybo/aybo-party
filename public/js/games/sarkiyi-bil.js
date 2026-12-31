import { h, clear, toast, confetti } from '../ui.js';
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
    if (!st.cur || st.cur.id !== tr.id || !st.cur.marks) st.cur = { id: tr.id, revealed: false, marks: {} };
    const r = st.cur;
    const panel = h('div', { class: 'playing' }, h('p', { class: 'disp', style: 'font-size:26px' }, '🎵 Hazır'), h('p', {}, 'Çal\'a basınca şarkı başlar.'));
    const answer = h('div');
    // YouTube playlistinden gelen şarkıların Deezer ön dinlemesi ~15 dk geçerli:
    // ekran açılınca (ve açık kaldıkça 10 dk'da bir) taze link alınır, Çal'a basınca hazır olur.
    let src = tr.previewUrl;
    const refresh = () => {
      if (!tr.dz) return;
      fetch('/api/preview?dz=' + encodeURIComponent(tr.dz)).then((r) => r.json()).then((d) => { if (d.previewUrl) src = d.previewUrl; }).catch(() => {});
    };
    refresh();
    const refreshId = tr.dz ? setInterval(refresh, 10 * 60 * 1000) : null;
    ctx.onLeave?.(() => clearInterval(refreshId));
    const play = () => {
      audio.src = src;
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
    // Cevap açıldıktan sonra herkes için: isim doğru/yanlış, sanatçı doğru/yanlış.
    // Aynı turda birden fazla kişi doğru ya da yanlış işaretlenebilir. Doğru +1, yanlış puan değiştirmez.
    const marksBox = h('div');
    const drawMarks = () => {
      if (!r.revealed) { clear(answer); clear(marksBox); return; }
      clear(answer).append(h('div', { class: 'card center' }, h('p', { class: 'disp', style: 'font-size:26px' }, tr.title), h('p', { style: 'font-weight:800' }, tr.artist)));
      const pill = (pid, key, val, label) => {
        const on = r.marks[pid]?.[key] === val;
        return h('button', { class: 'small ' + (on ? (val === 'ok' ? 'pine' : '') : 'cream'), 'aria-pressed': String(on), style: 'flex:1;padding:4px 4px;font-size:14px;white-space:nowrap;margin:0', onclick: () => {
          const m = (r.marks[pid] ||= {});
          if (m[key] === 'ok') st.sc[pid] -= 1;
          m[key] = m[key] === val ? null : val;
          if (m[key] === 'ok') { st.sc[pid] += 1; confetti(); }
          save(); scores.replaceWith(scores = scoreStrip(ps, st.sc)); drawMarks();
        } }, label);
      };
      clear(marksBox).append(h('div', { class: 'card' },
        h('h3', {}, 'Kim ne bildi?'),
        h('p', { class: 'muted' }, 'Doğru bilen +1. Yanlış bilen sadece işaretlenir, puanı değişmez. Aynı anda birden fazla kişiyi işaretleyebilirsin.'),
        h('ul', { class: 'list' }, ps.map((p) => h('li', { style: 'flex-wrap:wrap' },
          h('b', { style: 'width:100%' }, p.name),
          h('div', { class: 'row', style: 'width:100%;flex-wrap:nowrap;gap:5px' },
            pill(p.id, 'title', 'ok', 'İsim ✓'), pill(p.id, 'title', 'no', 'İsim ✗'),
            pill(p.id, 'artist', 'ok', 'Sanatçı ✓'), pill(p.id, 'artist', 'no', 'Sanatçı ✗')))))));
    };
    const btnBox = h('div');
    const btns = () => clear(btnBox).append(
      h('div', { class: 'row' },
        h('button', { class: 'pine', style: 'flex:1', onclick: play }, '▶︎ Baştan çal'),
        pauseBtn),
      r.revealed ? null : h('button', { class: 'block sun', onclick: () => { r.revealed = true; save(); btns(); drawMarks(); } }, 'Cevabı göster'),
      marksBox,
      h('button', { class: 'block pine', onclick: () => { clearInterval(refreshId); st.idx++; save(); round(); } }, 'Sonraki şarkı'),
    );
    let scores = scoreStrip(ps, st.sc);
    btns();
    drawMarks();
    clear(root).append(scores, h('p', { class: 'muted' }, `Şarkı ${st.idx + 1}/${st.order.length}`), panel, answer, btnBox, finishBtn(ctx, () => { stop(); return st.sc; }));
  };

  if (pool.length === 0) {
    clear(root).append(h('p', {}, 'Havuzda çalınabilir şarkı yok.'), h('button', { class: 'block cream', onclick: () => ctx.finish(null) }, 'Geri'));
    return;
  }
  round();
}
