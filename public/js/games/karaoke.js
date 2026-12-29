import { h, clear, nameOf, confetti } from '../ui.js';
import { fairOrder } from '../util.js';
import { zeroScores, scoreStrip, finishBtn } from './common.js';

export function mount(root, ctx) {
  const ps = ctx.players;
  const pool = ctx.setup.pool || [];
  const st = ctx.progress || { order: fairOrder(ps.map((p) => p.id), 10), turn: 0, perf: {}, pen: zeroScores(ps), used: [] };
  st.used ||= [];
  const save = () => ctx.save(st);
  const raw = () => Object.fromEntries(ps.map((p) => {
    const list = st.perf[p.id] || [];
    const avg = list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0;
    return [p.id, Math.round((avg - (st.pen[p.id] || 0)) * 100) / 100];
  }));
  const label = (t) => `${t.title} – ${t.artist}`;

  // A song nobody has sung this game; starts over once the pool runs out.
  const nextSong = () => {
    if (!pool.length) return null;
    let free = pool.filter((t) => !st.used.includes(label(t)));
    if (!free.length) { st.used = []; free = pool; }
    const t = free[Math.floor(Math.random() * free.length)];
    st.used.push(label(t));
    save();
    return label(t);
  };

  const lobby = () => {
    const singer = st.order[st.turn % st.order.length];
    let song = st.cur?.turn === st.turn ? st.cur.song : nextSong();
    st.cur = { turn: st.turn, song };
    save();
    const songEl = h('p', { class: 'disp', style: 'font-size:26px;min-height:1.2em' });
    const drawSong = () => { songEl.textContent = song ? `🎤 ${song}` : 'Havuzda şarkı yok, aşağıya şarkı yaz.'; };
    drawSong();
    const own = h('input', { placeholder: 'Şarkı adı – sanatçı', maxlength: 120 });
    clear(root).append(
      scoreStrip(ps, raw()),
      h('div', { class: 'card center' },
        h('p', {}, 'Sahnede'),
        h('p', { class: 'big' }, nameOf(ps, singer)),
        songEl,
        pool.length ? h('button', { class: 'sun small', onclick: () => {
          song = nextSong(); st.cur = { turn: st.turn, song }; save(); drawSong();
        } }, '🔄 Pas: yeni şarkı') : null),
      h('div', { class: 'card' },
        h('h3', {}, 'Ya da kendi şarkını yaz'),
        own,
        h('button', { class: 'cream small', onclick: () => {
          if (!own.value.trim()) return;
          song = own.value.trim(); st.cur = { turn: st.turn, song }; save(); drawSong(); own.value = '';
        } }, 'Bu şarkıyı söyleyeceğim')),
      h('button', { class: 'block pine', onclick: () => rate(singer, song) }, 'Performans bitti, puanla'),
      h('button', { class: 'block cream small', onclick: () => { st.pen[singer] = (st.pen[singer] || 0) + 1; st.turn++; save(); lobby(); } }, 'Yarıda bıraktı (−1)'),
      finishBtn(ctx, raw, undefined, () => st.turn % ps.length === 0, 'Herkes eşit sayıda şarkı söyleyince bitirebilirsiniz.'),
    );
  };

  // Open voting: everyone sees every score on one screen.
  const rate = (singer, song) => {
    const voters = ps.filter((p) => p.id !== singer);
    const votes = {};
    const err = h('p', { class: 'err', role: 'alert' });
    const rows = voters.map((v) => {
      const pick = h('div', { class: 'pill-pick', role: 'group', 'aria-label': `${v.name} puanı` });
      const draw = () => clear(pick).append(...Array.from({ length: 10 }, (_, i) => h('button', {
        class: 'small ' + (votes[v.id] === i + 1 ? 'sel' : 'cream'), 'aria-pressed': String(votes[v.id] === i + 1),
        onclick: () => { votes[v.id] = i + 1; draw(); err.textContent = ''; },
      }, String(i + 1))));
      draw();
      return h('li', { style: 'display:block' }, h('b', {}, v.name), pick);
    });
    clear(root).append(
      h('div', { class: 'card' },
        h('h3', {}, `${nameOf(ps, singer)} için puanlar`),
        song ? h('p', { class: 'muted' }, `🎤 ${song}`) : null,
        h('p', { class: 'muted' }, 'Herkes açıkça 1-10 arası puan versin. Puanlar herkesin gözü önünde.'),
        h('ul', { class: 'list' }, rows), err),
      h('button', { class: 'block pine', onclick: () => {
        if (voters.some((v) => !votes[v.id])) { err.textContent = 'Herkes puan versin.'; return; }
        const avg = voters.reduce((a, v) => a + votes[v.id], 0) / voters.length;
        (st.perf[singer] ||= []).push(Math.round(avg * 100) / 100);
        st.turn++;
        save();
        confetti();
        clear(root).append(
          h('div', { class: 'card pine center' }, h('p', {}, nameOf(ps, singer)), h('p', { class: 'big' }, avg.toFixed(1)), h('p', {}, 'ortalama puan')),
          h('div', { class: 'card' }, h('h3', {}, 'Kim kaç verdi?'),
            h('ul', { class: 'list' }, voters.map((v) => h('li', {}, h('span', { class: 'grow' }, v.name), h('span', { class: 'score' }, votes[v.id]))))),
          h('button', { class: 'block pine', onclick: lobby }, 'Sıradaki şarkıcı'),
          finishBtn(ctx, raw, undefined, () => st.turn % ps.length === 0, 'Herkes eşit sayıda şarkı söyleyince bitirebilirsiniz.'),
        );
      } }, 'Puanları kaydet'),
    );
  };
  lobby();
}
