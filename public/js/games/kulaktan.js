import { h, clear } from '../ui.js';
import { KULAKTAN } from '../data/cumleler.js';
import { newDeck, draw as drawFresh } from '../seen.js';

let deck;
export function mount(root, ctx) {
  const start = () => {
    const ta = h('textarea', { placeholder: 'Fısıldanacak cümle', maxlength: 200 });
    const err = h('p', { class: 'err', role: 'alert' });
    clear(root).append(
      h('div', { class: 'card' },
        h('h3', {}, 'İlk kişi cümleyi yazsın'),
        h('p', { class: 'muted' }, 'Diğerleri ekrana bakmasın.'),
        ta,
        h('button', { class: 'sun small', onclick: () => { ta.value = drawFresh('kulaktan', (deck ||= newDeck('kulaktan', KULAKTAN)), KULAKTAN); } }, '🎲 Rastgele cümle'),
        err),
      h('button', { class: 'block pine', onclick: () => {
        const s = ta.value.trim();
        if (!s) { err.textContent = 'Bir cümle yaz ya da rastgele cümle al.'; return; }
        hidden(s);
      } }, 'Gizle ve başla'),
      h('button', { class: 'block cream small', onclick: () => ctx.finish(null) }, 'Bitir'),
    );
  };
  const hidden = (s) => {
    clear(root).append(
      h('div', { class: 'card center' }, h('p', { style: 'font-size:54px' }, '👂'), h('h3', {}, 'Fısıldamaya başlayın'),
        h('p', {}, 'Son kişi duyduğunu yüksek sesle söylesin.')),
      h('button', { class: 'block pine', onclick: () => {
        clear(root).append(
          h('div', { class: 'card center' }, h('p', { class: 'muted' }, 'Orijinal cümle'), h('p', { class: 'disp', style: 'font-size:28px' }, s)),
          h('button', { class: 'block sun', onclick: start }, 'Yeni tur'),
          h('button', { class: 'block cream small', onclick: () => ctx.finish(null) }, 'Bitir'));
      } }, 'Orijinali göster'),
    );
  };
  start();
}
