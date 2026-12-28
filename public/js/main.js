import { createStore } from './store.js';
import { clear, h } from './ui.js';
import { homeView } from './views/home.js';
import { guideView } from './views/guide.js';
import { setupView } from './views/setup.js';
import { tournamentView, scoreboardView } from './views/tournament.js';
import { miniView } from './views/mini.js';
import { setLive } from './games/common.js';

const store = createStore();
const root = document.getElementById('app');

export function parse(hash) {
  const m = String(hash || '').replace(/^#/, '').match(/^([a-z]+)(?:-(.+))?$/);
  return m ? { view: m[1], param: m[2] || null } : { view: 'ana', param: null };
}

export function go(view, param) {
  const next = '#' + view + (param ? '-' + param : '');
  if (location.hash === next) render(); else location.hash = next;
}

const VIEWS = { ana: homeView, rehber: guideView, hazirlik: setupView, turnuva: tournamentView, tablo: scoreboardView, mini: miniView };

function render() {
  const { view, param } = parse(location.hash);
  const fn = VIEWS[view] || homeView;
  try { window.__leave?.(); } catch { /* ignore */ }
  window.__leave = null;
  setLive(null);
  clear(root);
  window.scrollTo(0, 0);
  if (!store.persistent) root.append(h('div', { class: 'warn' }, 'Bu tarayıcı kayıt yapmıyor (gizli sekme olabilir). İlerleme sayfa kapanınca kaybolur.'));
  const box = h('div');
  root.append(box);
  fn(box, { store, go, param });
}

addEventListener('hashchange', render);
render();

// Çevrimdışı kopya: site bir an açılmasa da uygulama telefondan açılır.
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('/sw.js').catch(() => {});
