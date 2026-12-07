import { h, clear } from '../ui.js';

export function mount(root, ctx) {
  const saved = ctx.progress || {};
  const rows = ctx.players.map((p) => ({
    p,
    skor: h('input', { type: 'number', inputmode: 'numeric', min: 0, max: 300, placeholder: 'Skor', value: saved[p.id]?.skor ?? '' }),
    strike: saved[p.id]?.strike || 0,
    kanal: saved[p.id]?.kanal || 0,
  }));
  const persist = () => ctx.save(Object.fromEntries(rows.map((r) => [r.p.id, { skor: r.skor.value, strike: r.strike, kanal: r.kanal }])));
  rows.forEach((r) => r.skor.addEventListener('input', persist));
  const err = h('p', { class: 'err', role: 'alert' });
  const counter = (r, key, label) => {
    const out = h('b', {}, String(r[key]));
    return h('div', { class: 'row', style: 'margin-top:6px' }, h('span', { class: 'grow' }, label),
      h('button', { class: 'icon cream small', type: 'button', 'aria-label': label + ' azalt', onclick: () => { r[key] = Math.max(0, r[key] - 1); out.textContent = r[key]; persist(); } }, '−'),
      out,
      h('button', { class: 'icon cream small', type: 'button', 'aria-label': label + ' artır', onclick: () => { r[key]++; out.textContent = r[key]; persist(); } }, '+'));
  };
  clear(root).append(
    h('p', {}, 'Oyun bitince herkesin toplam skorunu girin.'),
    rows.map((r) => h('div', { class: 'card' }, h('h3', {}, r.p.name), r.skor,
      counter(r, 'strike', 'Strike (+1)'), counter(r, 'kanal', 'İki atışta da kanal (−1)'))),
    err,
    h('button', { class: 'block pine', onclick: () => {
      const vals = rows.map((r) => parseInt(r.skor.value, 10));
      if (vals.some((v) => !Number.isFinite(v) || v < 0 || v > 300)) { err.textContent = 'Herkes için 0 ile 300 arasında bir skor gir.'; return; }
      ctx.finish(Object.fromEntries(rows.map((r, i) => [r.p.id, vals[i] + r.strike - r.kanal])));
    } }, 'Puanları kaydet'),
  );
}
