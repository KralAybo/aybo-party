// Oyunlar arası tekrar önleme. Hangi kartın/kelimenin ne zaman gösterildiği cihazda saklanır
// (turnuva ve mini oyunlar ortak). Yeni bir deste önce hiç görülmemişleri karışık verir,
// hepsi görüldüyse en uzun zaman önce görülenlerden başlar.
import { shuffle } from './util.js';

const KEY = 'aybo-seen-v1';
let mem = {};
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return mem; } };
const store = (v) => { mem = v; try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* bellekte kalır */ } };

export function seenAt(name, key) { return load()[name]?.[key] || 0; }
export function markSeen(name, key) {
  const all = load();
  all._last = Math.max(Date.now(), all._last || 0) + 1; // aynı milisaniyede bile sıralı kalsın
  (all[name] ||= {})[key] = all._last;
  store(all);
}
export function resetSeen() { store({}); }

// items: dizi; keyOf: kalıcı anahtar (kelimenin kendisi). Dönen deste kayda yazılabilir.
export function newDeck(name, items, keyOf = (x) => x) {
  const idx = items.map((_, i) => i);
  const fresh = shuffle(idx.filter((i) => !seenAt(name, keyOf(items[i]))));
  const old = idx.filter((i) => seenAt(name, keyOf(items[i]))).sort((a, b) => seenAt(name, keyOf(items[a])) - seenAt(name, keyOf(items[b])));
  return { order: [...fresh, ...old], pos: 0, t0: Math.max(Date.now(), load()._last || 0) };
}

// Sıradaki kart. Deste kurulduktan sonra başka bir oyunda görülmüş olanları atlar.
export function draw(name, deck, items, keyOf = (x) => x) {
  for (let tries = 0; tries < 2; tries++) {
    while (deck.pos < deck.order.length) {
      const item = items[deck.order[deck.pos++]];
      if (item === undefined) continue;
      const k = keyOf(item);
      if (seenAt(name, k) > deck.t0 && tries === 0) continue;
      markSeen(name, k);
      return item;
    }
    Object.assign(deck, newDeck(name, items, keyOf));
  }
  return items[0];
}
