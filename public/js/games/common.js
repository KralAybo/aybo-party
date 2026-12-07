import { h } from '../ui.js';

export const zeroScores = (players) => Object.fromEntries(players.map((p) => [p.id, 0]));

export function scoreStrip(players, sc) {
  return h('div', { class: 'chips', 'aria-label': 'Puanlar' },
    players.map((p) => h('span', { class: 'chip' }, `${p.name} ${Math.round((sc[p.id] || 0) * 10) / 10}`)));
}

export function finishBtn(ctx, getRaw, label = 'Oyunu bitir') {
  return h('button', { class: 'block cream small', onclick: async () => {
    const { confirmSheet } = await import('../ui.js');
    if (await confirmSheet('Oyun bitsin mi? Puanlar kaydedilecek.', 'Bitir')) ctx.finish(getRaw());
  } }, label);
}
