import { h } from '../ui.js';

export const zeroScores = (players) => Object.fromEntries(players.map((p) => [p.id, 0]));

// In the tournament a live standings bar replaces per-game score chips:
// games keep calling scoreStrip() and the bar is fed the current raw scores.
let live = null;
export const setLive = (fn) => { live = fn; };
export const isLive = () => !!live;

export function scoreStrip(players, sc) {
  if (live) { live(sc); return h('span', { hidden: true }); }
  return h('div', { class: 'livebar', 'aria-label': 'Puanlar' },
    [...players].sort((a, b) => (sc[b.id] || 0) - (sc[a.id] || 0))
      .map((p) => h('span', { class: 'chip' }, `${p.name} ${Math.round((sc[p.id] || 0) * 10) / 10}`)));
}

export function finishBtn(ctx, getRaw, label = 'Oyunu bitir') {
  return h('button', { class: 'block cream small', onclick: async () => {
    const { confirmSheet } = await import('../ui.js');
    if (await confirmSheet('Oyun bitsin mi? Puanlar kaydedilecek.', 'Bitir')) ctx.finish(getRaw());
  } }, label);
}
