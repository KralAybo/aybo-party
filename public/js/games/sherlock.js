import { h, clear, curtain, sheet, confirmSheet, nameOf, toast } from '../ui.js';
import { fairOrder } from '../util.js';
import { SHERLOCK } from '../data/sherlock.js';
import { AYBO_LOCKED, AYBO_COUNT } from '../data/aybo-locked.js';
import { unlock } from '../locked.js';

let ayboStories = null; // kept only in memory: after a reload the password is asked again

export function mount(root, ctx) {
  const ps = ctx.players;
  const st = ctx.progress || { order: fairOrder(ps.map((p) => p.id), 30), turn: 0, usedR: [], usedA: [] };
  const save = () => ctx.save(st);
  const narrator = () => st.order[st.turn % st.order.length];

  const pick = (list, usedKey) => {
    let free = list.map((_, i) => i).filter((i) => !st[usedKey].includes(i));
    if (!free.length) { st[usedKey] = []; free = list.map((_, i) => i); toast('Bu bölümdeki bütün hikâyeler oynandı, baştan başlıyoruz.'); }
    const i = free[Math.floor(Math.random() * free.length)];
    st[usedKey].push(i);
    save();
    return list[i];
  };

  const lobby = () => clear(root).append(
    h('div', { class: 'card center' },
      h('p', {}, 'Sıradaki anlatıcı'),
      h('p', { class: 'big' }, nameOf(ps, narrator())),
      h('p', { class: 'muted' }, 'Hikâyeyi seçin. Hikâyenin tamamını sadece anlatıcı görecek.')),
    h('button', { class: 'block pine', onclick: () => start(pick(SHERLOCK, 'usedR')) }, `🎲 Rastgele hikâye (${SHERLOCK.length})`),
    h('button', { class: 'block', onclick: ayboGate }, `🔒 Aybo'nun hikâyeleri (${AYBO_COUNT})`),
    h('button', { class: 'block cream small', onclick: async () => { if (await confirmSheet('Sherlock bitsin mi?', 'Bitir')) ctx.finish(null); } }, 'Oyunu bitir'),
  );

  const ayboGate = () => {
    if (ayboStories) { start(pick(ayboStories, 'usedA')); return; }
    const inp = h('input', { type: 'password', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', placeholder: 'Şifre' });
    const err = h('p', { class: 'err', role: 'alert' });
    const btn = h('button', { class: 'block pine', type: 'submit' }, 'Kilidi aç');
    clear(root).append(h('form', { class: 'card', onsubmit: async (e) => {
      e.preventDefault();
      if (!inp.value.trim()) { err.textContent = 'Şifreyi yaz.'; return; }
      btn.disabled = true; btn.textContent = 'Açılıyor...';
      const text = await unlock(inp.value, AYBO_LOCKED);
      btn.disabled = false; btn.textContent = 'Kilidi aç';
      if (text === null) { err.textContent = 'Şifre yanlış.'; inp.select(); return; }
      ayboStories = JSON.parse(text);
      start(pick(ayboStories, 'usedA'));
    } },
    h('h3', {}, '🔒 Aybo\'nun hikâyeleri'),
    h('p', {}, 'Bu bölüm şifreli. Şifreyi bilmiyorsanız rastgele hikâyelerle devam edin.'),
    h('p', { class: 'chip', style: 'display:inline-block' }, 'İpucu: sherlock hocam respect'),
    inp, err, btn,
    h('button', { class: 'block cream small', type: 'button', onclick: lobby }, 'Vazgeç, rastgele hikâyelere dön')));
    inp.focus();
  };

  const start = async (story) => {
    const who = nameOf(ps, narrator());
    clear(root);
    await curtain(who, 'Hikâyenin tamamını sadece sen göreceksin.');
    clear(root).append(
      h('div', { class: 'card' }, h('p', { class: 'muted' }, 'Oyunculara söylenecek ipucu'), h('p', { class: 'disp', style: 'font-size:24px' }, story.clue)),
      h('div', { class: 'card red' }, h('p', {}, 'Gizli çözüm (sadece sen)'), h('p', { style: 'font-weight:700' }, story.solution)),
      h('button', { class: 'block pine', onclick: () => play(story) }, 'Hazırım, ipucunu herkese göster'),
    );
  };

  const play = (story) => {
    const who = nameOf(ps, narrator());
    clear(root).append(
      h('div', { class: 'card center' }, h('p', { class: 'muted' }, `🕵️ ${story.title || 'Hikâye'}`), h('p', { class: 'disp', style: 'font-size:28px' }, story.clue)),
      h('div', { class: 'card' },
        h('p', {}, `Anlatıcı: ${who}. Ona sadece evet/hayır ile cevaplanabilecek sorular sorun.`),
        h('div', { class: 'chips' }, h('span', { class: 'chip on' }, 'Evet'), h('span', { class: 'chip' }, 'Hayır'), h('span', { class: 'chip off' }, 'Önemsiz'))),
      h('button', { class: 'block sun', onclick: async () => {
        await curtain(who, 'Çözüme tekrar bakacaksın.');
        await sheet(h('h3', {}, 'Gizli çözüm'), h('p', {}, story.solution), (close) => h('button', { class: 'block pine', onclick: () => close() }, 'Kapat'));
      } }, '👀 Çözüme tekrar bak (anlatıcı)'),
      h('button', { class: 'block pine', onclick: async () => { if (await confirmSheet('Çözüm herkese gösterilsin mi?', 'Göster')) reveal(story); } }, '✅ Çözümü herkese göster'),
    );
  };

  const reveal = (story) => {
    st.turn++;
    save();
    clear(root).append(
      h('div', { class: 'card' }, h('p', { class: 'muted' }, 'İpucu'), h('p', { class: 'disp', style: 'font-size:22px' }, story.clue)),
      h('div', { class: 'card pine' }, h('h3', {}, 'Ne olmuştu?'), h('p', {}, story.solution)),
      h('button', { class: 'block pine', onclick: lobby }, 'Sonraki hikâye'),
      h('button', { class: 'block cream small', onclick: () => ctx.finish(null) }, 'Oyunu bitir'),
    );
  };

  lobby();
}
