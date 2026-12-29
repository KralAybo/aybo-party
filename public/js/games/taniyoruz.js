import { h, clear, curtain, nameOf, confetti } from '../ui.js';
import { fairOrder, shuffle, closest, targetBonus, addScores } from '../util.js';
import { SORULAR, TYPE_LABEL } from '../data/sorular.js';
import { zeroScores, scoreStrip, finishBtn } from './common.js';

const NUMERIC = new Set(['sayi', 'kanitli', 'kendine']);
const MANUAL = new Set(['acik', 'senaryo']);
const norm = (s) => String(s).trim().toLocaleLowerCase('tr');

// Renders an answer form for one question type; resolves with the value.
function answerForm(root, q, { title, statements, accept }) {
  return new Promise((resolve) => {
    const card = h('div', { class: 'card' }, h('h3', {}, title), h('p', { class: 'disp', style: 'font-size:22px' }, q.text));
    const err = h('p', { class: 'err', role: 'alert' });
    if (q.type === 'ikisi') {
      card.append(h('div', { class: 'pill-pick' }, q.options.map((o) => h('button', { class: 'cream', onclick: () => resolve(o) }, o))));
    } else if (NUMERIC.has(q.type)) {
      const inp = h('input', { type: 'number', inputmode: 'decimal', placeholder: q.type === 'kendine' ? '1-10' : 'Sayı' });
      card.append(inp, err, h('button', { class: 'block pine', onclick: () => {
        const v = Number(String(inp.value).replace(',', '.'));
        if (inp.value === '' || !Number.isFinite(v)) { err.textContent = 'Bir sayı yaz.'; return; }
        if (q.type === 'kendine' && (v < 1 || v > 10)) { err.textContent = '1 ile 10 arasında olsun.'; return; }
        resolve(v);
      } }, 'Kaydet'));
    } else if (q.type === 'ikidogru' && !statements) {
      const ins = [1, 2, 3].map((i) => h('input', { placeholder: `${i}. cümle`, maxlength: 120 }));
      let lie = null;
      const pick = h('div', { class: 'pill-pick' }, [1, 2, 3].map((i) => h('button', { class: 'cream', onclick: (e) => {
        lie = i - 1; pick.querySelectorAll('button').forEach((b) => b.classList.remove('sel')); e.currentTarget.classList.add('sel');
      } }, `${i}. yalan`)));
      card.append(h('p', { class: 'muted' }, 'Kendin hakkında 3 cümle yaz: 2 doğru, 1 yalan. Sonra hangisi yalan seç.'), ...ins, pick, err,
        h('button', { class: 'block pine', onclick: () => {
          if (ins.some((i) => !i.value.trim())) { err.textContent = '3 cümleyi de yaz.'; return; }
          if (lie == null) { err.textContent = 'Hangisinin yalan olduğunu seç.'; return; }
          resolve({ statements: ins.map((i) => i.value.trim()), lie });
        } }, 'Kaydet'));
    } else if (q.type === 'ikidogru') {
      card.append(h('p', {}, 'Hangisi yalan?'), h('div', {}, statements.map((s, i) => h('button', { class: 'block cream', onclick: () => resolve(i) }, `${i + 1}. ${s}`))));
    } else if (q.type === 'siralama') {
      const order = [];
      const out = h('ol', {});
      const pool = h('div', { class: 'pill-pick' });
      const draw = () => {
        clear(out).append(...order.map((x) => h('li', {}, x)));
        clear(pool).append(...q.items.filter((x) => !order.includes(x)).map((x) => h('button', { class: 'cream', onclick: () => { order.push(x); draw(); } }, x)));
      };
      draw();
      card.append(h('p', { class: 'muted' }, 'En önemliden başlayarak sırayla dokun.'), pool, out,
        h('button', { class: 'cream small', onclick: () => { order.length = 0; draw(); } }, 'Sıfırla'), err,
        h('button', { class: 'block pine', onclick: () => {
          if (order.length !== q.items.length) { err.textContent = 'Hepsini sırala.'; return; }
          resolve([...order]);
        } }, 'Kaydet'));
    } else {
      const ta = h('textarea', { placeholder: 'Cevap', maxlength: 200 });
      card.append(ta, err, h('button', { class: 'block pine', onclick: () => {
        if (!ta.value.trim()) { err.textContent = 'Bir şey yaz.'; return; }
        if (accept && !accept.includes(key(ta.value))) { err.textContent = 'Doğruyu söyle 😏 Bu cevap kabul edilmiyor.'; return; }
        resolve(ta.value.trim());
      } }, 'Kaydet'));
    }
    clear(root).append(card);
  });
}

// Names and answers compare without case, spaces or İ/I differences.
const key = (s) => String(s ?? '').replace(/\s+/g, '').toLocaleLowerCase('tr').replace(/ı/g, 'i');
const ATMACA = ['atmaca'];
const MALI = ['mali', 'mehmet', 'mehmetali', 'memo'];

export const SPECIAL = {
  dream: { id: 'dream', type: 'acik', points: 1, text: '{ad}, gerçekleşmesi en zor olan hayalin ne?' },
  bsinif: { id: 'bsinif', type: 'acik', points: 1, text: '{ad}, B sınıfından biriyle çıkacak olsaydın o kim olurdu?' },
  bsinifAtmaca: {
    id: 'bsinif', type: 'acik', points: 1, noPass: true,
    text: '{ad}, B sınıfından biriyle çıkacak olsaydın o kim olurdu? (Renata hariç)',
    accept: ['elif', 'elifirem', 'ece', 'sahra', 'sahraece'],
  },
  mali: { id: 'mali', type: 'acik', points: 1, noPass: true, text: "{ad}, kız olsan ACAL'dan kimle sevgili olurdun?" },
};

// Turn order plus the fixed questions. Special players go first in the first two rounds,
// so their 2nd question lands early. The other fixed questions take random slots among turns 2-5.
export function buildPlan(players, rng = Math.random) {
  const ids = players.map((p) => p.id);
  const atmaca = players.find((p) => ATMACA.includes(key(p.name)))?.id || null;
  const mali = players.find((p) => p.id !== atmaca && MALI.includes(key(p.name)))?.id || null;
  const specials = [atmaca, mali].filter(Boolean);
  let targets;
  if (specials.length) {
    const others = ids.filter((id) => !specials.includes(id));
    targets = [...specials, ...shuffle(others, rng), ...specials, ...shuffle(others, rng)];
    const rest = fairOrder(ids, 18, rng);
    if (rest[0] === targets[targets.length - 1] && rest.length > 1) [rest[0], rest[1]] = [rest[1], rest[0]];
    targets.push(...rest);
  } else {
    targets = fairOrder(ids, 20, rng);
  }
  const script = {};
  const second = (id) => targets.indexOf(id, targets.indexOf(id) + 1);
  if (atmaca) script[second(atmaca)] = 'bsinifAtmaca';
  if (mali) script[second(mali)] = 'mali';
  const slots = shuffle([1, 2, 3, 4].filter((i) => !(i in script)), rng);
  script[slots[0]] = 'dream';
  if (!atmaca) script[slots[1]] = 'bsinif';
  return { targets, script };
}

const show = (q, v, statements) => {
  if (q.type === 'siralama') return v.join(' > ');
  if (q.type === 'ikidogru') return `${v + 1}. cümle${statements ? `: ${statements[v]}` : ''}`;
  return String(v);
};

export function mount(root, ctx) {
  const ps = ctx.players;
  const st = ctx.progress || (() => {
    const plan = buildPlan(ps);
    return { sc: zeroScores(ps), targets: plan.targets, script: plan.script, scriptDone: [], turn: 0, deck: shuffle(SORULAR.map((_, i) => i)), pos: 0 };
  })();
  st.script ||= {};
  st.scriptDone ||= [];
  const save = () => ctx.save(st);
  const draw = () => {
    if (st.pos >= st.deck.length) { st.deck = shuffle(SORULAR.map((_, i) => i)); st.pos = 0; }
    return SORULAR[st.deck[st.pos++]];
  };

  const lobby = () => {
    const target = st.targets[st.turn % st.targets.length];
    const sk = st.script[st.turn];
    let q;
    if (sk && !st.scriptDone.includes(st.turn)) { q = SPECIAL[sk]; st.scriptDone.push(st.turn); } else q = draw();
    save();
    const tName = nameOf(ps, target);
    clear(root).append(
      scoreStrip(ps, st.sc),
      h('div', { class: 'card' },
        h('div', { class: 'chips' }, h('span', { class: 'chip' }, TYPE_LABEL[q.type]), h('span', { class: 'chip on' }, `${q.points} puan`)),
        h('p', { class: 'muted', style: 'margin-top:10px' }, `Soru ${tName} için`),
        h('p', { class: 'disp', style: 'font-size:26px' }, q.text.replaceAll('{ad}', tName))),
      h('button', { class: 'block pine', onclick: () => run(target, { ...q, text: q.text.replaceAll('{ad}', tName) }) }, 'Başla'),
      q.noPass ? h('p', { class: 'center muted' }, 'Bu soruda pas yok 😏') : h('button', { class: 'block sun small', onclick: lobby }, `Pas (${tName} başka soru alır)`),
      finishBtn(ctx, () => st.sc, undefined, () => st.turn % ps.length === 0, 'Herkes hakkında eşit sayıda soru sorulunca bitirebilirsiniz.'),
    );
  };

  const run = async (target, q) => {
    let truth = null, statements = null;
    if (q.type !== 'kanitli') {
      clear(root);
      await curtain(nameOf(ps, target), 'Kendi cevabını gizlice gir.');
      const a = await answerForm(root, q, { title: 'Senin cevabın', accept: q.accept });
      if (q.type === 'ikidogru') { statements = a.statements; truth = a.lie; } else truth = a;
    }
    const guesses = {};
    for (const p of ps.filter((x) => x.id !== target)) {
      clear(root);
      await curtain(p.name, `${nameOf(ps, target)} hakkında tahminini gizlice gir.`);
      guesses[p.id] = await answerForm(root, q, { title: `Tahminin (${nameOf(ps, target)})`, statements });
    }
    if (q.type === 'kanitli') {
      clear(root);
      truth = await answerForm(root, { ...q, type: 'sayi' }, { title: `${nameOf(ps, target)}, telefonundan kontrol et ve gerçek sayıyı yaz` });
    }
    reveal(target, q, truth, guesses, statements);
  };

  const reveal = (target, q, truth, guesses, statements) => {
    const finalize = (winners) => {
      const delta = {};
      for (const w of winners) delta[w] = q.points;
      const bonus = !['sayi', 'kanitli'].includes(q.type) && targetBonus(winners.length);
      if (bonus) delta[target] = (delta[target] || 0) + 1;
      addScores(st.sc, delta);
      st.turn++;
      save();
      if (winners.length) confetti();
      clear(root).append(
        h('div', { class: 'card pine' }, h('h3', {}, winners.length ? `Kazananlar: ${winners.map((w) => nameOf(ps, w)).join(', ')} (+${q.points})` : 'Kimse bilemedi'),
          bonus ? h('p', {}, `${nameOf(ps, target)} +1 (sadece ${winners.length} kişi bildi)`) : null),
        scoreStrip(ps, st.sc),
        h('button', { class: 'block pine', onclick: lobby }, 'Sonraki soru'),
        finishBtn(ctx, () => st.sc, undefined, () => st.turn % ps.length === 0, 'Herkes hakkında eşit sayıda soru sorulunca bitirebilirsiniz.'));
    };
    let winners = [];
    if (q.type === 'ikisi') winners = Object.keys(guesses).filter((k) => guesses[k] === truth);
    else if (q.type === 'ikidogru') winners = Object.keys(guesses).filter((k) => guesses[k] === truth);
    else if (q.type === 'siralama') winners = Object.keys(guesses).filter((k) => guesses[k].join('|') === truth.join('|'));
    else if (NUMERIC.has(q.type)) winners = closest(guesses, truth);
    const list = h('ul', { class: 'list' });
    const marked = new Set();
    for (const [pid, g] of Object.entries(guesses)) {
      const auto = !MANUAL.has(q.type);
      const ok = winners.includes(pid);
      list.append(h('li', {}, h('b', {}, nameOf(ps, pid)), h('span', { class: 'grow' }, show(q, g, statements)),
        auto ? h('span', { class: 'chip ' + (ok ? 'on' : 'off') }, ok ? '✓' : '✗')
          : h('button', { class: 'small cream', 'aria-pressed': 'false', onclick: (e) => {
            const on = !marked.has(pid);
            if (on) marked.add(pid); else marked.delete(pid);
            e.currentTarget.classList.toggle('sel', on);
            e.currentTarget.textContent = on ? '✓ Doğru' : 'Doğru mu?';
            e.currentTarget.setAttribute('aria-pressed', String(on));
          } }, 'Doğru mu?')));
    }
    clear(root).append(
      h('div', { class: 'card red' }, h('p', {}, `Cevap (${nameOf(ps, target)})`), h('p', { class: 'disp', style: 'font-size:26px' }, show(q, truth, statements))),
      h('div', { class: 'card' }, h('h3', {}, 'Tahminler'), MANUAL.has(q.type) ? h('p', { class: 'muted' }, `${nameOf(ps, target)}, doğru bilenleri işaretle.`) : null,
        NUMERIC.has(q.type) ? h('p', { class: 'muted' }, 'En yakın tahmin kazanır.') : null, list),
      h('button', { class: 'block pine', onclick: () => finalize(MANUAL.has(q.type) ? [...marked] : winners) }, 'Puanları ver'),
    );
  };
  lobby();
  void norm;
}
