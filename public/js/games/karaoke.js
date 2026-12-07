import { h, clear, curtain, nameOf, confetti } from '../ui.js';
import { fairOrder, sample } from '../util.js';
import { zeroScores, scoreStrip, finishBtn } from './common.js';

export function mount(root, ctx) {
  const ps = ctx.players;
  const pool = ctx.setup.pool || [];
  const st = ctx.progress || { order: fairOrder(ps.map((p) => p.id), 10), turn: 0, perf: {}, pen: zeroScores(ps) };
  const save = () => ctx.save(st);
  const raw = () => Object.fromEntries(ps.map((p) => {
    const list = st.perf[p.id] || [];
    const avg = list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0;
    return [p.id, Math.round((avg - (st.pen[p.id] || 0)) * 100) / 100];
  }));

  const lobby = () => {
    const singer = st.order[st.turn % st.order.length];
    let chosen = '';
    const chosenEl = h('p', { class: 'disp', style: 'font-size:22px;min-height:1.2em' });
    const sugg = h('div', { class: 'pill-pick' });
    const refresh = () => clear(sugg).append(...sample(pool, 10).map((t) => h('button', { class: 'cream small', onclick: () => { chosen = `${t.title} – ${t.artist}`; chosenEl.textContent = '🎤 ' + chosen; } }, `${t.title} – ${t.artist}`)));
    const own = h('input', { placeholder: 'Listede yoksa şarkıyı yaz' });
    refresh();
    clear(root).append(
      scoreStrip(ps, raw()),
      h('div', { class: 'card center' }, h('p', {}, 'Sıradaki'), h('p', { class: 'big' }, nameOf(ps, singer)),
        h('p', { class: 'muted' }, 'Şarkısını diğerleri seçsin.')),
      pool.length ? h('div', { class: 'card' }, h('h3', {}, 'Şarkı önerileri'), sugg,
        h('button', { class: 'sun small', onclick: refresh }, '🔄 Yeni öner')) : null,
      h('div', { class: 'card' }, own, h('button', { class: 'cream small', onclick: () => { if (own.value.trim()) { chosen = own.value.trim(); chosenEl.textContent = '🎤 ' + chosen; } } }, 'Bunu seç'), chosenEl),
      h('button', { class: 'block pine', onclick: () => rate(singer, chosen) }, 'Performans bitti, puanla'),
      h('button', { class: 'block cream small', onclick: () => { st.pen[singer] = (st.pen[singer] || 0) + 1; st.turn++; save(); lobby(); } }, 'Yarıda bıraktı (−1)'),
      finishBtn(ctx, raw),
    );
  };

  const rate = async (singer, song) => {
    const votes = [];
    for (const p of ps.filter((x) => x.id !== singer)) {
      clear(root);
      await curtain(p.name, `${nameOf(ps, singer)} performansına gizlice puan ver.`);
      votes.push(await new Promise((res) => clear(root).append(h('div', { class: 'card center' },
        h('h3', {}, `${nameOf(ps, singer)}${song ? ` · ${song}` : ''}`),
        h('div', { class: 'pill-pick' }, Array.from({ length: 10 }, (_, i) => h('button', { class: 'cream', onclick: () => res(i + 1) }, String(i + 1))))))));
    }
    const avg = votes.reduce((a, b) => a + b, 0) / votes.length;
    (st.perf[singer] ||= []).push(Math.round(avg * 100) / 100);
    st.turn++;
    save();
    confetti();
    clear(root).append(
      h('div', { class: 'card pine center' }, h('p', {}, nameOf(ps, singer)), h('p', { class: 'big' }, avg.toFixed(1)), h('p', {}, 'ortalama puan')),
      h('button', { class: 'block pine', onclick: lobby }, 'Sıradaki şarkıcı'),
      finishBtn(ctx, raw),
    );
  };
  lobby();
}
