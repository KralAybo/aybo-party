import { h, clear } from '../ui.js';
import { catchFlow, wordBonus, WORD_TARGET } from '../catch.js';
import { zeroScores, scoreStrip } from './common.js';

// Only used as a mini game; in the tournament this runs all day from the top bar.
export function mount(root, ctx) {
  const ps = ctx.players;
  const words = ctx.setup.words || {};
  const sc = ctx.progress?.sc || zeroScores(ps);
  const caught = ctx.progress?.caught || [];
  const save = () => ctx.save({ sc, caught });
  const panel = () => clear(root).append(
    scoreStrip(ps, sc),
    h('div', { class: 'card' }, h('h3', {}, 'Kelimeler dağıtıldı'), h('p', {}, 'Gün boyu kelimeni fark ettirmeden söylemeye çalış. Birini yakalarsan aşağıya bas. Uygulamayı kapatsan da oyun kaldığı yerden devam eder.')),
    h('button', { class: 'block pine', onclick: async () => {
      const r = await catchFlow(ps, words, caught);
      if (r) { for (const [k, v] of Object.entries(r.delta)) sc[k] = (sc[k] || 0) + v; if (r.caught) caught.push(r.caught); save(); }
      panel();
    } }, '🤫 Yakaladım'),
    h('button', { class: 'block sun', onclick: dayEnd }, 'Gün sonu'),
  );
  const dayEnd = () => {
    const said = {};
    clear(root).append(h('div', { class: 'card' }, h('h3', {}, `Kim kelimesini ${WORD_TARGET} kez fark ettirmeden söyledi?`),
      h('p', { class: 'muted' }, 'Söyleyen +1 alır (en fazla 1). Yakalananlar alamaz.'),
      h('ul', { class: 'list' }, ps.map((p) => {
        const out = caught.includes(p.id);
        const btn = h('button', { class: 'small cream', disabled: out, onclick: () => {
          said[p.id] = !said[p.id];
          btn.className = 'small ' + (said[p.id] ? 'pine' : 'cream');
          btn.textContent = said[p.id] ? `✓ ${WORD_TARGET} kez söyledi` : `${WORD_TARGET} kez söyledi mi?`;
        } }, out ? 'Yakalandı' : `${WORD_TARGET} kez söyledi mi?`);
        return h('li', {}, h('span', { class: 'grow' }, `${p.name} (${words[p.id]?.word ?? '?'})`), btn);
      }))),
    h('button', { class: 'block pine', onclick: () => {
      const b = wordBonus(ps, said, caught);
      for (const p of ps) sc[p.id] += b[p.id];
      ctx.finish(sc);
    } }, 'Sonuçlar'),
    h('button', { class: 'block cream small', onclick: panel }, 'Geri'));
  };
  panel();
}
