import { h, header, foot } from '../ui.js';

export const isStandalone = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
export const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

export function guideView(root, { go }) {
  root.append(
    header('Ana ekrana ekle', { back: () => go('ana') }),
    h('p', {}, 'Aybo Party\'yi ana ekrana eklersen uygulama gibi tam ekran açılır.'),
    h('div', { class: 'card' },
      h('h3', {}, 'iPhone'),
      h('ol', { class: 'steps' },
        h('li', {}, h('div', {}, h('b', {}, 'Safari\'de aç. '), 'Linki WhatsApp gibi bir uygulamanın içinde açtıysan sağ alttaki pusula ya da "Safari\'de aç" düğmesine bas.')),
        h('li', {}, h('div', {}, h('b', {}, 'Paylaş düğmesine bas. '), 'Alt çubuktaki, içinden yukarı ok çıkan kare simge.')),
        h('li', {}, h('div', {}, h('b', {}, '"Ana Ekrana Ekle"yi seç. '), 'Listede görünmüyorsa biraz aşağı kaydır.')),
        h('li', {}, h('div', {}, h('b', {}, 'Sağ üstteki "Ekle"ye bas. '), 'Ana ekranda Aybo Party simgesi belirir.')),
      ),
    ),
    h('div', { class: 'card' },
      h('h3', {}, 'Android'),
      h('p', {}, 'Chrome\'da sağ üstteki üç nokta menüsünden "Ana ekrana ekle"yi seç.'),
    ),
    h('button', { class: 'block pine', onclick: () => go('ana') }, 'Ana sayfaya dön'),
    foot(),
  );
}
