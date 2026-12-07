import { h, clear } from '../ui.js';
import { shuffle } from '../util.js';
import { GRUBUN_EN } from '../data/grubun-en.js';

export function mount(root, ctx) {
  const deck = shuffle(GRUBUN_EN);
  let i = 0;
  const show = () => {
    const q = deck[i % deck.length];
    const count = h('p', { class: 'big', 'aria-live': 'assertive' }, '');
    clear(root).append(
      h('div', { class: 'card center' }, h('p', { class: 'muted' }, 'Grubun en...'), h('p', { class: 'disp', style: 'font-size:30px' }, q), count),
      h('button', { class: 'block sun', onclick: (e) => {
        e.currentTarget.disabled = true;
        let n = 3;
        count.textContent = n;
        const id = setInterval(() => { n--; count.textContent = n > 0 ? n : '👉 Göster!'; if (n <= 0) clearInterval(id); }, 800);
      } }, '3-2-1 say'),
      h('button', { class: 'block pine', onclick: () => { i++; show(); } }, 'Sonraki soru'),
      h('button', { class: 'block cream small', onclick: () => ctx.finish(null) }, 'Bitir'),
    );
  };
  show();
}
