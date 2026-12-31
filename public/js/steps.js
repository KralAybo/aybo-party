import { h, clear, curtain, askInputs, sheet, toast } from './ui.js';
import { validatePlayers, MIN_POOL, DJ_PER_PLAYER, playable } from './setup-validate.js';
import { AYBO_PENALTY } from './catalog.js';
import { mergePool, uid } from './util.js';

export function playersStep(root, initial = []) {
  return new Promise((resolve) => {
    const names = initial.length ? initial.map((p) => p.name) : ['', '', '', ''];
    const err = h('p', { class: 'err', role: 'alert' });
    const listBox = h('div');
    const draw = () => {
      clear(listBox);
      names.forEach((n, i) => {
        const inp = h('input', { value: n, placeholder: `${i + 1}. oyuncu`, maxlength: 20, oninput: (e) => { names[i] = e.target.value; } });
        listBox.append(h('div', { class: 'row', style: 'margin-top:8px' }, inp,
          names.length > 3 ? h('button', { class: 'icon cream', type: 'button', 'aria-label': 'Sil', onclick: () => { names.splice(i, 1); draw(); } }, '×') : null));
      });
    };
    draw();
    clear(root).append(h('form', { class: 'card', onsubmit: (e) => {
      e.preventDefault();
      const v = validatePlayers(names);
      if (!v.ok) { err.textContent = v.error; return; }
      const prev = Object.fromEntries(initial.map((p) => [p.name.trim().toLocaleLowerCase('tr'), p.id]));
      resolve(names.map((n) => ({ id: prev[n.trim().toLocaleLowerCase('tr')] || uid(), name: n.trim() })));
    } },
    h('h3', {}, 'Oyuncular'),
    h('p', { class: 'muted' }, 'Oturma sırasıyla yazın. Gizli kelimede herkes sağındakine kelime seçer.'),
    listBox,
    h('button', { class: 'cream small', type: 'button', onclick: () => { if (names.length < 12) { names.push(''); draw(); } } }, '+ Oyuncu ekle'),
    err,
    h('button', { class: 'block pine', type: 'submit' }, 'Kaydet')));
  });
}

export function penaltyStep(root, current = '') {
  return new Promise((resolve) => {
    const ta = h('textarea', { placeholder: 'Sonuncunun yapacağı ceza', maxlength: 300 });
    ta.value = current;
    const err = h('p', { class: 'err', role: 'alert' });
    const tip = () => sheet(
      h('h3', {}, '💡 Aybo\'nun önerisi'),
      h('p', {}, AYBO_PENALTY),
      (close) => h('button', { class: 'block pine', onclick: () => { ta.value = AYBO_PENALTY; close(); } }, 'Bu cezayı seç'),
      (close) => h('button', { class: 'block cream small', onclick: () => close() }, 'Vazgeç'),
    );
    clear(root).append(h('form', { class: 'card', onsubmit: (e) => {
      e.preventDefault();
      if (!ta.value.trim()) { err.textContent = 'Cezayı yaz ya da Aybo\'nun önerisini seç.'; return; }
      resolve(ta.value.trim());
    } },
    h('h3', {}, 'Final cezası'),
    h('p', { class: 'muted' }, 'Turnuva başlayınca ceza kilitlenir, değiştirilemez.'),
    ta,
    h('button', { class: 'sun small', type: 'button', onclick: tip }, '💡 Aybo\'nun önerisi'),
    err,
    h('button', { class: 'block pine', type: 'submit' }, 'Kaydet')));
  });
}

export async function djEntry(root, players) {
  const songs = [];
  for (const p of players) {
    clear(root).append(h('p', { class: 'center muted' }, 'Sıradaki kişiye ver...'));
    await curtain(p.name, `${DJ_PER_PLAYER} şarkını gizlice yaz. 2026'da en çok dinlediğin şarkılar içinden olmalı!`);
    const fields = [];
    for (let i = 1; i <= DJ_PER_PLAYER; i++) {
      fields.push({ label: `${i}. şarkı`, placeholder: 'Şarkı adı' }, { placeholder: 'Sanatçı' });
    }
    const vals = await askInputs(root, { title: `${p.name}, şarkıların`, note: "2026'da en çok dinlediğin şarkılar içinden olmalı.", fields, submit: 'Bitti, gizle' });
    for (let i = 0; i < vals.length; i += 2) songs.push({ id: uid(), title: vals[i], artist: vals[i + 1], ownerId: p.id });
  }
  clear(root);
  return songs;
}

async function fetchPlaylist(link) {
  const res = await fetch('/api/playlist?id=' + encodeURIComponent(link));
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'HATA');
  return data;
}

export function poolEntry(root, initial = { pool: [], playlists: [] }) {
  return new Promise((resolve) => {
    let pool = [...initial.pool];
    let playlists = [...initial.playlists];
    const linkIn = h('input', { placeholder: 'Spotify ya da YouTube Music playlist linki', inputmode: 'url' });
    const msg = h('p', { role: 'status' });
    const listBox = h('ul', { class: 'list' });
    const count = h('p', { class: 'score' });
    const doneBtn = h('button', { class: 'block pine', type: 'button', onclick: () => resolve({ pool, playlists }) }, 'Kaydet');
    const draw = () => {
      const n = playable(pool).length;
      count.textContent = `Havuzda ${pool.length} şarkı (${n} tanesi Şarkıyı Bil'de çalabilir)`;
      doneBtn.disabled = pool.length < MIN_POOL;
      doneBtn.textContent = pool.length < MIN_POOL ? `En az ${MIN_POOL} şarkı lazım` : 'Kaydet';
      clear(listBox).append(...playlists.map((pl, i) => h('li', {}, h('span', { class: 'grow' }, `${pl.name} · ${pl.count} şarkı`),
        h('button', { class: 'small cream', onclick: () => {
          playlists.splice(i, 1);
          pool = pool.filter((t) => t.from !== pl.key);
          draw();
        } }, 'Çıkar'))));
    };
    const add = async (e) => {
      e.preventDefault();
      const link = linkIn.value.trim();
      if (!link) return;
      msg.textContent = /youtu/.test(link) ? 'YouTube playlist okunuyor, şarkılar eşleştiriliyor (10 saniye kadar sürebilir)...' : 'Şarkılar çekiliyor...';
      try {
        const data = await fetchPlaylist(link);
        const key = uid();
        pool = mergePool([pool, data.tracks.map((t) => ({ ...t, from: key }))]);
        playlists.push({ key, name: data.name || 'Playlist', count: data.tracks.length });
        const n = data.tracks.filter((t) => t.previewUrl).length;
        msg.textContent = data.source === 'youtube' ? `"${data.name}" eklendi: ${data.tracks.length} şarkı, ${n} tanesi Şarkıyı Bil'de çalabilir.` : `"${data.name}" eklendi.`;
        linkIn.value = '';
        draw();
      } catch (err) {
        msg.textContent = err.message === 'BAD_ID'
          ? 'Bu bir Spotify ya da YouTube Music playlist linki değil. Uygulamada playlist\'te Paylaş > Linki kopyala de.'
          : 'Bu playlist okunamadı. Herkese açık olduğundan emin ol ya da şarkıları elle ekle.';
      }
    };
    const manTitle = h('input', { placeholder: 'Şarkı adı' });
    const manArtist = h('input', { placeholder: 'Sanatçı' });
    clear(root).append(
      h('form', { class: 'card', onsubmit: add },
        h('h3', {}, 'Şarkı havuzu'),
        h('p', { class: 'muted' }, 'Herkes Spotify ya da YouTube Music\'ten bir playlist linki yapıştırsın (ikisi karışık olabilir). Şarkıyı Bil ve Karaoke bu havuzu kullanır. Playlist herkese açık ya da liste dışı olmalı, gizli olmamalı.'),
        linkIn,
        h('button', { class: 'pine small', type: 'submit' }, 'Playlist ekle'),
        msg, listBox, count),
      h('form', { class: 'card', onsubmit: (e) => {
        e.preventDefault();
        if (!manTitle.value.trim() || !manArtist.value.trim()) return;
        pool = mergePool([pool, [{ id: null, title: manTitle.value.trim(), artist: manArtist.value.trim(), previewUrl: null, from: 'elle' }]]);
        manTitle.value = ''; manArtist.value = '';
        toast('Eklendi');
        draw();
      } },
      h('h3', {}, 'Elle şarkı ekle'),
      h('p', { class: 'muted' }, 'Elle eklenen şarkılar karaoke önerilerinde çıkar. Şarkıyı Bil\'de çalamaz, çünkü ses dosyası yok.'),
      manTitle, manArtist,
      h('button', { class: 'cream small', type: 'submit' }, 'Ekle')),
      doneBtn,
    );
    draw();
  });
}

export async function wordsEntry(root, players) {
  const words = {};
  const n = players.length;
  for (let i = 0; i < n; i++) {
    const chooser = players[i], target = players[(i + 1) % n];
    clear(root);
    await curtain(chooser.name, `${target.name} için gizli kelime seçeceksin.`);
    const [word] = await askInputs(root, {
      title: `Gizli kelime → ${target.name}`,
      note: 'Gün içinde fark ettirmeden söylemesi zor ama imkânsız olmayan bir kelime seç.',
      fields: [{ placeholder: 'penguen, muhasebe, salata...' }],
      submit: 'Kaydet ve gizle',
    });
    words[target.id] = { word, chooserId: chooser.id };
  }
  for (const p of players) {
    clear(root);
    await curtain(p.name, 'Kendi gizli kelimeni göreceksin.');
    await new Promise((res) => clear(root).append(h('div', { class: 'card center' },
      h('p', {}, 'Senin gizli kelimen:'),
      h('p', { class: 'big' }, words[p.id].word),
      h('p', { class: 'muted' }, 'Unutma, kimseye gösterme.'),
      h('button', { class: 'block pine', onclick: res }, 'Gördüm, gizle'))));
  }
  clear(root);
  return words;
}

export const TEAM_NAMES = { red: '🔴 Kırmızı', green: '🟢 Yeşil' };

export function teamsStep(root, players, initial = null) {
  return new Promise((resolve) => {
    const side = {};
    for (const p of players) side[p.id] = initial?.red?.includes(p.id) ? 'red' : initial?.green?.includes(p.id) ? 'green' : null;
    const err = h('p', { class: 'err', role: 'alert' });
    const box = h('ul', { class: 'list' });
    const draw = () => clear(box).append(...players.map((p) => h('li', {},
      h('b', { class: 'grow' }, p.name),
      ...['red', 'green'].map((k) => h('button', { class: 'small ' + (side[p.id] === k ? (k === 'red' ? '' : 'pine') : 'cream'), type: 'button', 'aria-pressed': String(side[p.id] === k), onclick: () => { side[p.id] = k; draw(); } }, TEAM_NAMES[k])))));
    const shuffleTeams = () => {
      const ids = players.map((p) => p.id).sort(() => Math.random() - 0.5);
      ids.forEach((id, i) => { side[id] = i % 2 ? 'green' : 'red'; });
      draw();
    };
    draw();
    clear(root).append(h('div', { class: 'card' },
      h('h3', {}, 'Takımlar'),
      h('p', { class: 'muted' }, 'Tabu, Sessiz sinema ve Telepati bu takımlarla oynanır. Herkesi bir takıma koyun, her takımda en az 2 kişi olmalı.'),
      h('button', { class: 'sun small', type: 'button', onclick: shuffleTeams }, '🎲 Rastgele dağıt'),
      box, err,
      h('button', { class: 'block pine', type: 'button', onclick: () => {
        const red = players.filter((p) => side[p.id] === 'red').map((p) => p.id);
        const green = players.filter((p) => side[p.id] === 'green').map((p) => p.id);
        if (red.length + green.length < players.length) { err.textContent = 'Herkesi bir takıma koy.'; return; }
        if (red.length < 2 || green.length < 2) { err.textContent = 'Her takımda en az 2 kişi olmalı.'; return; }
        resolve({ red, green });
      } }, 'Kaydet')));
  });
}
