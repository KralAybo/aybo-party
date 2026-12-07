import { h, curtain, pickPlayer, sheet, nameOf, confetti, clear } from './ui.js';

// Gizli kelime "Yakaladım": catcher says the word out loud, the caught person
// sees their own word behind a curtain and confirms honestly. Returns a score delta or null.
export async function catchFlow(players, words) {
  const catcher = await pickPlayer(players, '🤫 Kim yakaladı?');
  if (!catcher) return null;
  const caught = await pickPlayer(players, `${nameOf(players, catcher)} kimi yakaladı?`, { exclude: [catcher] });
  if (!caught) return null;
  const ok = await sheet(
    h('h3', {}, `${nameOf(players, catcher)}, tahmin ettiğin kelimeyi yüksek sesle söyle.`),
    h('p', {}, `Sonra telefonu ${nameOf(players, caught)} alsın ve dürüstçe onaylasın.`),
    (close) => h('button', { class: 'block pine', onclick: () => close(true) }, 'Söyledim'),
    (close) => h('button', { class: 'block cream small', onclick: () => close(false) }, 'Vazgeç'),
  );
  if (!ok) return null;
  await curtain(nameOf(players, caught), 'Kelimeni sadece sen göreceksin.');
  const right = await new Promise((res) => {
    const box = h('div', { class: 'overlay', style: 'background:var(--cream)' },
      h('p', {}, 'Senin kelimen:'),
      h('p', { class: 'big' }, words[caught]?.word ?? '?'),
      h('p', {}, `${nameOf(players, catcher)} bu kelimeyi mi söyledi?`),
      h('div', { class: 'row', style: 'justify-content:center' },
        h('button', { class: 'pine', onclick: () => { box.remove(); res(true); } }, 'Evet, yakalandım'),
        h('button', { onclick: () => { box.remove(); res(false); } }, 'Hayır, yanlış')));
    document.body.append(box);
  });
  const delta = right ? { [catcher]: 1, [caught]: -1 } : { [catcher]: -1 };
  if (right) confetti();
  await sheet(h('p', { class: 'big' }, right ? '🎯 Yakaladın!' : '❌ Yanlış'),
    h('p', { class: 'center' }, right ? `${nameOf(players, catcher)} +1, ${nameOf(players, caught)} −1` : `${nameOf(players, catcher)} −1. Kelime gizli kalıyor.`),
    (close) => h('button', { class: 'block pine', onclick: () => close() }, 'Tamam'));
  void clear;
  return delta;
}
