import { h, clear } from '../ui.js';
import { catchFlow } from '../catch.js';
import { zeroScores, scoreStrip } from './common.js';

// Only used as a mini game; in the tournament this runs all day from the top bar.
export function mount(root, ctx) {
  const ps = ctx.players;
  const words = ctx.setup.words || {};
  const sc = ctx.progress?.sc || zeroScores(ps);
  const save = () => ctx.save({ sc });
  const panel = () => clear(root).append(
    scoreStrip(ps, sc),
    h('div', { class: 'card' }, h('h3', {}, 'Kelimeler dağıtıldı'), h('p', {}, 'Gün boyu kelimeni fark ettirmeden söylemeye çalış. Birini yakalarsan aşağıya bas. Uygulamayı kapatsan da oyun kaldığı yerden devam eder.')),
    h('button', { class: 'block pine', onclick: async () => {
      const d = await catchFlow(ps, words);
      if (d) { for (const [k, v] of Object.entries(d)) sc[k] = (sc[k] || 0) + v; save(); }
      panel();
    } }, '🤫 Yakaladım'),
    h('button', { class: 'block sun', onclick: dayEnd }, 'Gün sonu'),
  );
  const dayEnd = () => {
    const ins = {};
    clear(root).append(h('div', { class: 'card' }, h('h3', {}, 'Kaç kez fark ettirmeden söyledin?'),
      ps.map((p) => { ins[p.id] = h('input', { type: 'number', min: 0, max: 50, inputmode: 'numeric', value: 0 }); return [h('label', {}, `${p.name} (${words[p.id]?.word ?? '?'})`), ins[p.id]]; })),
    h('button', { class: 'block pine', onclick: () => {
      for (const p of ps) sc[p.id] += Math.max(0, Math.min(50, parseInt(ins[p.id].value, 10) || 0));
      ctx.finish(sc);
    } }, 'Sonuçlar'),
    h('button', { class: 'block cream small', onclick: panel }, 'Geri'));
  };
  panel();
}
