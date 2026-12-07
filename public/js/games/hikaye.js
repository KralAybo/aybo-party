import { h, clear } from '../ui.js';
import { shuffle } from '../util.js';
import { HIKAYE } from '../data/cumleler.js';

export function mount(root, ctx) {
  const draw = () => {
    const start = HIKAYE[Math.floor(Math.random() * HIKAYE.length)];
    const order = shuffle(ctx.players).map((p) => p.name);
    clear(root).append(
      h('div', { class: 'card' }, h('p', { class: 'muted' }, 'Başlangıç'), h('p', { class: 'disp', style: 'font-size:26px' }, start)),
      h('div', { class: 'card' }, h('h3', {}, 'Konuşma sırası'), h('p', {}, order.join(' → ')),
        h('p', { class: 'muted' }, 'Sırayla birer kelime ekleyin. Takılan baştan başlatabilir.')),
      h('button', { class: 'block sun', onclick: draw }, '🎲 Yeni başlangıç'),
      h('button', { class: 'block pine', onclick: () => ctx.finish(null) }, 'Bitir'),
    );
  };
  draw();
}
