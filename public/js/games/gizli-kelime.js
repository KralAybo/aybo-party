import { h, clear, pickPlayer, sheet, nameOf, confetti } from '../ui.js';
import { zeroScores, scoreStrip } from './common.js';

const norm = (s) => String(s || '').trim().toLocaleLowerCase('tr');

// Only used as a mini game; in the tournament this runs all day from the top bar.
export function mount(root, ctx) {
  const ps = ctx.players;
  const words = ctx.setup.words || {};
  const sc = zeroScores(ps);
  const panel = () => clear(root).append(
    scoreStrip(ps, sc),
    h('div', { class: 'card' }, h('h3', {}, 'Kelimeler dağıtıldı'), h('p', {}, 'Gün boyu kelimeni fark ettirmeden söylemeye çalış. Birini yakalarsan aşağıya bas.')),
    h('button', { class: 'block pine', onclick: catchFlow }, '🤫 Yakaladım'),
    h('button', { class: 'block sun', onclick: dayEnd }, 'Gün sonu'),
  );
  const catchFlow = async () => {
    const catcher = await pickPlayer(ps, 'Kim yakaladı?');
    if (!catcher) return;
    const caught = await pickPlayer(ps, 'Kimi yakaladı?', { exclude: [catcher] });
    if (!caught) return;
    const guess = await sheet(h('h3', {}, 'Hangi kelimeyi söyledi?'), (close) => {
      const inp = h('input', { placeholder: 'Kelime' });
      return h('form', { onsubmit: (e) => { e.preventDefault(); if (inp.value.trim()) close(inp.value); } }, inp, h('button', { class: 'block pine', type: 'submit' }, 'Kontrol et'));
    });
    if (!guess) return;
    const right = norm(guess) === norm(words[caught]?.word);
    if (right) { sc[catcher]++; sc[caught]--; confetti(); } else sc[catcher]--;
    await sheet(h('p', { class: 'big' }, right ? '🎯 Yakaladın!' : '❌ Yanlış'),
      h('p', { class: 'center' }, right ? `${nameOf(ps, catcher)} +1, ${nameOf(ps, caught)} −1` : `${nameOf(ps, catcher)} −1`),
      (close) => h('button', { class: 'block pine', onclick: () => close() }, 'Tamam'));
    panel();
  };
  const dayEnd = () => {
    const ins = {};
    clear(root).append(h('div', { class: 'card' }, h('h3', {}, 'Kaç kez fark ettirmeden söyledin?'),
      ps.map((p) => { ins[p.id] = h('input', { type: 'number', min: 0, max: 50, inputmode: 'numeric', value: 0 }); return [h('label', {}, `${p.name} (${words[p.id]?.word ?? '?'})`), ins[p.id]]; })),
    h('button', { class: 'block pine', onclick: () => {
      for (const p of ps) sc[p.id] += Math.max(0, Math.min(50, parseInt(ins[p.id].value, 10) || 0));
      ctx.finish(sc);
    } }, 'Sonuçlar'));
  };
  panel();
}
