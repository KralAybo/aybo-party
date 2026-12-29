import { CATALOG } from './catalog.js';

// Let every append() take nested arrays and skip null/false, like h() does.
if (typeof Element !== 'undefined' && !Element.prototype.append.__flat) {
  const native = Element.prototype.append;
  const flatAppend = function (...kids) { return native.apply(this, kids.flat(Infinity).filter((k) => k != null && k !== false)); };
  flatAppend.__flat = true;
  Element.prototype.append = flatAppend;
}

export function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v; // only for trusted static markup
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat(Infinity)) {
    if (kid == null || kid === false) continue;
    el.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
  }
  return el;
}

export const clear = (el) => { el.replaceChildren(); return el; };

export const foot = () => h('p', { class: 'foot' }, 'made by Aybo');

export function header(title, { back, help } = {}) {
  return h('div', { class: 'top' },
    back ? h('button', { class: 'icon cream', 'aria-label': 'Geri', onclick: back }, '‹') : null,
    h('h2', {}, title),
    help ? h('button', { class: 'icon sun', 'aria-label': 'Nasıl oynanır', onclick: () => rulesSheet(help) }, '?') : null,
  );
}

export function sheet(...content) {
  return new Promise((resolve) => {
    const close = (v) => { bg.remove(); resolve(v); };
    const box = h('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true' }, ...content.map((c) => (typeof c === 'function' ? c(close) : c)));
    const bg = h('div', { class: 'sheet-bg', onclick: (e) => { if (e.target === bg) close(null); } }, box);
    document.body.append(bg);
  });
}

export function rulesSheet(gameId) {
  const g = CATALOG[gameId];
  return sheet(
    h('h2', {}, `${g.emoji} ${g.title}`),
    g.scored ? null : h('p', { class: 'chip off', style: 'display:inline-block' }, 'Bu etkinlik puansızdır'),
    h('ul', {}, g.rules.map((r) => h('li', {}, r))),
    (close) => h('button', { class: 'block pine', onclick: () => close(true) }, 'Anladım'),
  );
}

export function curtain(name, sub = '') {
  return new Promise((resolve) => {
    const ov = h('div', { class: 'overlay curtain', role: 'dialog', 'aria-modal': 'true' },
      h('div', { style: 'font-size:64px' }, '🙈'),
      h('h2', {}, `Telefonu ${name} alsın`),
      sub ? h('p', {}, sub) : null,
      h('button', { class: 'sun', style: 'margin-top:22px', onclick: () => { ov.remove(); resolve(); } }, `Ben ${name}, aç`),
    );
    document.body.append(ov);
  });
}

export function pickPlayer(players, title, { exclude = [], allowNone = false } = {}) {
  return sheet(
    h('h3', {}, title),
    (close) => h('div', { class: 'pill-pick' },
      players.filter((p) => !exclude.includes(p.id)).map((p) => h('button', { class: 'cream', onclick: () => close(p.id) }, p.name)),
      allowNone ? h('button', { class: 'sun', onclick: () => close('') }, 'Kimse') : null,
    ),
    (close) => h('button', { class: 'block cream small', onclick: () => close(null) }, 'Vazgeç'),
  );
}

export function confirmSheet(text, yes = 'Evet', no = 'Vazgeç') {
  return sheet(
    h('h3', {}, text),
    (close) => h('div', { class: 'row' },
      h('button', { class: 'pine', onclick: () => close(true) }, yes),
      h('button', { class: 'cream', onclick: () => close(false) }, no)),
  );
}

export function toast(msg) {
  const t = h('div', { class: 'toast', role: 'status' }, msg);
  document.body.append(t);
  setTimeout(() => t.remove(), 2200);
}

export function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const colors = ['#FFC94A', '#E23A63', '#1FA874', '#5CE1FF', '#8B5CF6', '#FFF3DC'];
  const box = h('div', { class: 'confetti', 'aria-hidden': 'true' });
  for (let i = 0; i < 46; i++) {
    box.append(h('i', { style: `left:${Math.random() * 100}%;background:${colors[i % 4]};animation-delay:${Math.random() * 0.4}s;transform:rotate(${Math.random() * 180}deg)` }));
  }
  document.body.append(box);
  setTimeout(() => box.remove(), 2000);
}

// Geri sayım. Her sayacın yanında "Duraklat" var: süre durur, ekranı bir perde kapatır
// (konuşurken kart görünmesin), "Devam et" ile kalan süreden devam eder.
export function timer(el, seconds, onEnd, { hidden = false, onTick } = {}) {
  let left = seconds, id = null, ov = null;
  const txt = h('span');
  const btn = h('button', { class: 'cream small', type: 'button', style: 'margin-left:10px;vertical-align:middle', onclick: () => pause() }, '⏸ Duraklat');
  el.replaceChildren(txt, btn);
  const draw = () => { txt.textContent = hidden ? '💣 tik tak…' : `${left} sn`; el.classList.toggle('low', !hidden && left <= 10); };
  const tick = () => { left--; draw(); onTick?.(left); if (left <= 0) { clearInterval(id); id = null; ov?.remove(); onEnd?.(); } };
  const resume = () => { ov?.remove(); ov = null; if (!id && left > 0) id = setInterval(tick, 1000); };
  const pause = () => {
    if (!id) return;
    clearInterval(id); id = null;
    ov = h('div', { class: 'overlay curtain', role: 'dialog', 'aria-modal': 'true' },
      h('div', { style: 'font-size:64px' }, '⏸'),
      h('h2', {}, 'Süre durdu'),
      hidden ? null : h('p', {}, `Kalan süre: ${left} sn`),
      h('button', { class: 'sun', style: 'margin-top:22px', onclick: resume }, '▶︎ Devam et'));
    document.body.append(ov);
  };
  draw();
  resume();
  return { stop: () => { clearInterval(id); id = null; ov?.remove(); ov = null; }, pause, resume };
}
export function askInputs(root, { title, fields, submit = 'Tamam', note, validate }) {
  return new Promise((resolve) => {
    const inputs = fields.map((f) => (f.type === 'textarea'
      ? h('textarea', { placeholder: f.placeholder || '', maxlength: 300 })
      : h('input', { type: f.type || 'text', placeholder: f.placeholder || '', inputmode: f.inputmode, maxlength: 120, value: f.value ?? '' })));
    const err = h('p', { class: 'err', role: 'alert' });
    const form = h('form', { class: 'card', onsubmit: (e) => {
      e.preventDefault();
      const vals = inputs.map((i) => i.value.trim());
      const msg = validate ? validate(vals) : (vals.some((v, i) => !fields[i].optional && !v) ? 'Boş bırakma.' : '');
      if (msg) { err.textContent = msg; return; }
      resolve(vals);
    } },
    title ? h('h3', {}, title) : null,
    note ? h('p', { class: 'muted' }, note) : null,
    fields.map((f, i) => [f.label ? h('label', {}, f.label) : null, inputs[i]]),
    err,
    h('button', { class: 'block pine', type: 'submit' }, submit));
    clear(root).append(form);
    inputs[0]?.focus();
  });
}

export const nameOf = (players, id) => players.find((p) => p.id === id)?.name ?? '?';
