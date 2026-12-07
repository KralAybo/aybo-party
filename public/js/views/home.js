import { h, foot, rulesSheet, confirmSheet } from '../ui.js';
import { CATALOG, MINI_GAMES, IDEAS, NIGHT } from '../catalog.js';
import { setupStatus } from '../setup-validate.js';
import { isIOS, isStandalone } from './guide.js';

function lights() {
  const colors = ['#D7262E', '#17804A', '#FFF8E6', '#D7262E', '#17804A', '#FFF8E6', '#D7262E', '#17804A', '#FFF8E6'];
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 360 40');
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('style', 'display:block;width:calc(100% + 32px);height:40px;margin:-4px -16px 4px');
  const wire = document.createElementNS(ns, 'path');
  wire.setAttribute('d', 'M0 6 Q90 30 180 8 T360 6');
  wire.setAttribute('fill', 'none'); wire.setAttribute('stroke', '#2A1A0C'); wire.setAttribute('stroke-width', '2');
  svg.append(wire);
  colors.forEach((c, i) => {
    const x = 20 + i * 40;
    const y = 6 + Math.abs(Math.sin((x / 360) * Math.PI * 2)) * 14 + 6;
    const b = document.createElementNS(ns, 'ellipse');
    b.setAttribute('cx', x); b.setAttribute('cy', y + 6); b.setAttribute('rx', 6); b.setAttribute('ry', 9);
    b.setAttribute('fill', c); b.setAttribute('stroke', '#2A1A0C'); b.setAttribute('stroke-width', '2');
    svg.append(b);
  });
  return svg;
}

function tournamentCard({ store, go }) {
  const t = store.get().tournament;
  const card = h('div', { class: 'card red' }, h('h2', { style: 'color:var(--cream)' }, '🎆 Yılbaşı Turnuvası'));
  if (!t) {
    card.append(
      h('p', {}, `${NIGHT.length} etkinlik, puan tablosu ve final cezası. Önce hazırlığı yapın.`),
      h('button', { class: 'sun', onclick: () => go('hazirlik') }, 'Hazırlığa başla'),
    );
    return card;
  }
  if (t.status === 'setup') {
    const s = setupStatus(t);
    const done = ['players', 'penalty', 'dj', 'pool', 'words', 'tabu'].filter((k) => s[k]).length;
    card.append(
      h('p', {}, s.ready ? 'Hazırlık tamam. Başlamaya hazırsınız.' : `Hazırlık: ${done}/6 adım tamam.`),
      h('button', { class: 'sun', onclick: () => go('hazirlik') }, 'Hazırlık'),
      h('button', { class: 'pine', disabled: !s.ready, onclick: () => go('turnuva') }, 'Başlat'),
    );
  } else if (t.status === 'running') {
    const cur = CATALOG[t.sequence[t.index]];
    card.append(
      h('p', {}, cur ? `Sıradaki: ${cur.emoji} ${cur.title} (${t.index + 1}/${t.sequence.length})` : 'Gün sonu: gizli kelime puanları'),
      h('button', { class: 'pine', onclick: () => go('turnuva') }, 'Devam et'),
      h('button', { class: 'sun', onclick: () => go('tablo') }, 'Tablo'),
    );
  } else {
    card.append(
      h('p', {}, 'Turnuva bitti.'),
      h('button', { class: 'sun', onclick: () => go('turnuva') }, 'Final ekranı'),
    );
  }
  card.append(h('button', { class: 'small cream', onclick: async () => {
    if (await confirmSheet('Turnuva silinsin mi? Bütün puanlar ve hazırlık gider.', 'Sil')) { store.set({ tournament: null }); go('ana'); }
  } }, 'Sıfırla'));
  return card;
}

export function homeView(root, ctx) {
  const { go } = ctx;
  root.append(
    lights(),
    h('div', { class: 'tree-hero' },
      h('img', { src: '/icons/icon.svg', alt: '', width: 92, height: 92, style: 'border-radius:22px;border:2.5px solid var(--ink);box-shadow:var(--shadow)' }),
      h('div', {}, h('h1', {}, 'Aybo Party'), h('p', { class: 'muted' }, 'Yılbaşı gecesi oyunları')),
    ),
  );
  if (isIOS() && !isStandalone()) {
    root.append(h('div', { class: 'card pine' },
      h('h3', {}, '📲 Ana ekrana ekle'),
      h('p', {}, 'Uygulama gibi tam ekran açılsın.'),
      h('button', { class: 'sun small', onclick: () => go('rehber') }, 'Nasıl eklenir?')));
  }
  root.append(
    tournamentCard(ctx),
    h('div', { class: 'card' },
      h('h2', {}, '🎮 Mini Games'),
      h('p', { class: 'muted' }, 'Turnuvadan bağımsız, tek başına oynanır. Puanları genel tabloya yazılmaz.'),
      h('ul', { class: 'list' }, MINI_GAMES.map((id) => h('li', {},
        h('span', { style: 'font-size:24px' }, CATALOG[id].emoji),
        h('b', { class: 'grow' }, CATALOG[id].title),
        h('button', { class: 'small pine', onclick: () => go('mini', id) }, 'Oyna')))),
    ),
    h('div', { class: 'card' },
      h('h2', {}, '💡 Oyun Fikirleri'),
      h('p', { class: 'muted' }, 'Telefonla oynanmayan, turnuvaya eklenebilecek etkinlikler.'),
      h('ul', { class: 'list' }, IDEAS.map((id) => h('li', {},
        h('span', { style: 'font-size:24px' }, CATALOG[id].emoji),
        h('b', { class: 'grow' }, CATALOG[id].title),
        h('button', { class: 'small cream', onclick: () => rulesSheet(id) }, 'Kurallar')))),
    ),
    h('div', { class: 'card ghost', 'aria-disabled': 'true' },
      h('h2', {}, '🛠️ Kendi Turnuvanı Oluştur'),
      h('p', {}, 'Yakında'),
    ),
    foot(),
  );
}
