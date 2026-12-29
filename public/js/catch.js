import { h, curtain, pickPlayer, sheet, nameOf, confetti, clear } from './ui.js';

// Gizli kelime "Yakaladım": catcher says the word out loud, the caught person
// sees their own word behind a curtain and confirms honestly.
// Returns { delta, caught } (caught: who was caught, null if the guess was wrong) or null.
// Someone already caught can't be caught again: everyone heard their word.
export const WORD_TARGET = 5;

// Gün sonu: kelimesini 5 kez fark ettirmeden söyleyen +1 alır (en fazla 1). Yakalanan alamaz.
export function wordBonus(players, said, caught = []) {
  return Object.fromEntries(players.map((p) => [p.id, said[p.id] && !caught.includes(p.id) ? 1 : 0]));
}

export async function catchFlow(players, words, caughtList = []) {
  const catcher = await pickPlayer(players, '🤫 Kim yakaladı?');
  if (!catcher) return null;
  const caught = await pickPlayer(players, `${nameOf(players, catcher)} kimi yakaladı?`, { exclude: [catcher, ...caughtList] });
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
    const box = h('div', { class: 'overlay', style: 'background:var(--panel)' },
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
    h('p', { class: 'center' }, right ? `${nameOf(players, catcher)} +1, ${nameOf(players, caught)} −1. ${nameOf(players, caught)} artık gün sonu puanını alamaz.` : `${nameOf(players, catcher)} −1. Kelime gizli kalıyor.`),
    (close) => h('button', { class: 'block pine', onclick: () => close() }, 'Tamam'));
  void clear;
  return { delta, caught: right ? caught : null };
}
