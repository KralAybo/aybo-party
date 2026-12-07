import { h, clear, curtain, confirmSheet } from '../ui.js';
import { derangement, shuffle } from '../util.js';

export function mount(root, ctx) {
  const ps = ctx.players;
  const santa = ctx.santa?.() || null;

  if (ctx.mode === 'mini') {
    const draw = async () => {
      if (santa && !(await confirmSheet('Kayıtlı bir kura var. Yeniden çekilsin mi?', 'Yeniden çek'))) return show();
      const map = derangement(ps.map((p) => p.name));
      ctx.saveSanta(map);
      for (const p of ps) {
        clear(root);
        await curtain(p.name, 'Kime hediye alacağını göreceksin.');
        await new Promise((res) => clear(root).append(h('div', { class: 'card center' },
          h('p', {}, 'Sen hediyeyi şu kişiye alacaksın:'),
          h('p', { class: 'big' }, map[p.name]),
          h('p', { class: 'muted' }, 'Kimseye söyleme!'),
          h('button', { class: 'block pine', onclick: res }, 'Gördüm, gizle'))));
      }
      clear(root).append(h('div', { class: 'card center' }, h('h3', {}, '🎁 Kura tamam!'), h('p', {}, 'Kura bu telefona kaydedildi. Hediye açarken kimin kimden aldığını gösterebilirsiniz.')),
        h('button', { class: 'block pine', onclick: () => ctx.finish(null) }, 'Bitti'));
    };
    const show = () => clear(root).append(
      h('div', { class: 'card' }, h('h3', {}, 'Gizli Noel Baba kurası'),
        h('p', {}, 'Herkes kime hediye alacağını gizlice görecek. Kimse kendine çıkmaz.'),
        santa ? h('p', { class: 'muted' }, 'Bu telefonda kayıtlı bir kura var.') : null),
      h('button', { class: 'block pine', onclick: draw }, santa ? 'Yeniden kura çek' : 'Kurayı çek'),
      h('button', { class: 'block cream small', onclick: () => ctx.finish(null) }, 'Geri'),
    );
    show();
    return;
  }

  const order = shuffle(ps);
  let i = 0;
  const step = () => {
    if (i >= order.length) {
      clear(root).append(h('div', { class: 'card center' }, h('h3', {}, '🎁 Bütün hediyeler açıldı!')), h('button', { class: 'block pine', onclick: () => ctx.finish(null) }, 'Bitir'));
      return;
    }
    const p = order[i];
    const giverBox = h('div');
    const giver = santa ? Object.keys(santa).find((g) => santa[g] === p.name) : null;
    clear(root).append(
      h('div', { class: 'card center' }, h('p', {}, `Hediye ${i + 1}/${order.length}`), h('p', { class: 'big' }, p.name), h('p', {}, 'hediyesini açıyor!')),
      giver ? h('button', { class: 'block sun', onclick: () => clear(giverBox).append(h('p', { class: 'big' }, `🎅 ${giver}`)) }, 'Kimden geldi?') : null,
      giverBox,
      h('button', { class: 'block pine', onclick: () => { i++; step(); } }, 'Sıradaki'),
    );
  };
  step();
}
