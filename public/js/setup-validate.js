export const MIN_POOL = 10;
export const DJ_PER_PLAYER = 5;

export function validatePlayers(names) {
  const clean = names.map((n) => String(n ?? '').trim());
  if (clean.some((n) => !n)) return { ok: false, error: 'Boş isim bırakma.' };
  if (clean.length < 3) return { ok: false, error: 'En az 3 oyuncu gerekiyor.' };
  const seen = new Set();
  for (const n of clean) {
    const k = n.toLocaleLowerCase('tr');
    if (seen.has(k)) return { ok: false, error: `"${n}" iki kez yazılmış.` };
    seen.add(k);
  }
  return { ok: true };
}

export const playable = (pool) => (pool || []).filter((t) => t.previewUrl);

export function setupStatus(t) {
  const ids = (t?.players || []).map((p) => p.id);
  const players = ids.length >= 3;
  const penalty = !!t?.penalty?.text?.trim();
  const dj = players && ids.every((id) => (t.setup?.djSongs || []).filter((s) => s.ownerId === id).length >= DJ_PER_PLAYER);
  const pool = playable(t?.setup?.pool).length >= MIN_POOL;
  const words = players && ids.every((id) => t.setup?.words?.[id]?.word?.trim());
  return { players, penalty, dj, pool, words, ready: players && penalty && dj && pool && words };
}
