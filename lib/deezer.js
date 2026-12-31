// YouTube'dan gelen şarkıların 30 sn ön dinlemesi Deezer'dan bulunur (ücretsiz, anahtarsız).
// Deezer ön dinleme linkleri ~15 dk geçerli: şarkı çalmadan hemen önce /api/preview ile yenilenir.
const norm = (s) => String(s ?? '').toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/[^a-z0-9]+/g, ' ').trim();

export function bestMatch(results, title, artist) {
  const t = norm(title), a = norm(artist);
  let best = null, bestScore = 0;
  for (const r of results || []) {
    if (!r?.preview) continue;
    const rt = norm(r.title_short || r.title), ra = norm(r.artist?.name);
    let sc = 0;
    if (rt === t) sc += 3; else if (rt.includes(t) || t.includes(rt)) sc += 2;
    if (a && (ra === a || ra.includes(a) || a.includes(ra))) sc += 2;
    if (sc > bestScore) { best = r; bestScore = sc; }
  }
  return bestScore >= 3 ? best : null;
}

// Deezer sınırı: 5 saniyede 50 istek. İstekler arasına 120 ms koyup sınır aşılırsa bekleyip tekrar denenir.
let next = 0;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function search(q, fetchImpl, gap = 120) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const now = Date.now();
    const wait = Math.max(0, next - now);
    next = Math.max(now, next) + gap;
    if (wait) await sleep(wait);
    const res = await fetchImpl('https://api.deezer.com/search?limit=5&q=' + encodeURIComponent(q));
    const d = res.ok ? await res.json().catch(() => ({})) : {};
    if (d?.error?.code === 4 || res.status === 429) { await sleep(1200 * (attempt + 1)); continue; } // kota
    return Array.isArray(d.data) ? d.data : [];
  }
  return [];
}

export async function findPreview({ title, artist }, fetchImpl = fetch) {
  try {
    let hit = bestMatch(await search(`${artist} ${title}`, fetchImpl), title, artist);
    if (!hit) hit = bestMatch(await search(`artist:"${artist}" track:"${title}"`, fetchImpl), title, artist);
    return hit ? { dz: hit.id, previewUrl: hit.preview, title: hit.title_short || hit.title, artist: hit.artist?.name } : null;
  } catch { return null; }
}

// Aynı anda en fazla `n` istek.
export async function mapLimit(items, n, fn) {
  const out = new Array(items.length);
  let i = 0;
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => {
    while (i < items.length) { const k = i++; out[k] = await fn(items[k], k); }
  }));
  return out;
}
