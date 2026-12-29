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

// Turnuvada oyun yalnızca herkes eşit sayıda oynadığında erken bitirilebilir.
// fair: true / false ya da o anı söyleyen bir fonksiyon. Mini oyunlarda her zaman bitirilebilir.
export function finishBtn(ctx, getRaw, label = 'Oyunu bitir', fair = true, why = 'Herkes eşit sayıda oynayınca bitirebilirsiniz.') {
  const ok = ctx.mode !== 'tournament' || (typeof fair === 'function' ? fair() : fair);
  if (!ok) return h('p', { class: 'muted center', style: 'font-size:13px' }, `🔒 ${why}`);
  return h('button', { class: 'block cream small', onclick: async () => {
    const { confirmSheet } = await import('../ui.js');
    if (await confirmSheet('Oyun bitsin mi? Puanlar kaydedilecek.', 'Bitir')) ctx.finish(getRaw());
  } }, label);
}

// Team games with a fixed number of turns per team (Sessiz sinema, Telepati):
// decided once both teams played `perTeam` turns and the score is not tied;
// a tie adds one more turn for each team until it breaks.
export function fixedTurnsWinner(score, turnsPlayed, perTeam) {
  if (turnsPlayed < perTeam * 2 || turnsPlayed % 2 !== 0) return null;
  if (score.red === score.green) return null;
  return score.red > score.green ? 'red' : 'green';
}

// Red top-left, green top-right, something in the middle (target, turn count).
export function teamBoard(score, midLabel, midValue, names) {
  const side = (k) => h('div', { style: `flex:1;text-align:${k === 'red' ? 'left' : 'right'}` },
    h('div', { style: 'font-weight:800;font-size:15px' }, names[k]),
    h('div', { class: 'disp', style: `font-size:40px;color:var(--${k === 'red' ? 'red' : 'pine'})` }, String(score[k])));
  return h('div', { class: 'card', style: 'display:flex;align-items:center;gap:8px;padding:10px 14px;margin-top:6px' },
    side('red'),
    h('div', { class: 'center muted', style: 'font-size:13px' }, midLabel, h('br'), h('b', { class: 'disp', style: 'font-size:20px' }, midValue)),
    side('green'));
}
