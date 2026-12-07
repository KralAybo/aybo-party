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

export const TEAM_MIN_PLAYERS = 4;

// Tabu teams: every player on exactly one team, at least 2 per team.
export function validTeams(players, teams) {
  if (!teams) return false;
  const ids = players.map((p) => p.id);
  const all = [...(teams.red || []), ...(teams.green || [])];
  return (teams.red || []).length >= 2 && (teams.green || []).length >= 2
    && all.length === ids.length && ids.every((id) => all.includes(id));
}

export const playable = (pool) => (pool || []).filter((t) => t.previewUrl);

export function setupStatus(t) {
  const ids = (t?.players || []).map((p) => p.id);
  const players = ids.length >= 3;
  const penalty = !!t?.penalty?.text?.trim();
  const dj = players && ids.every((id) => (t.setup?.djSongs || []).filter((s) => s.ownerId === id).length >= DJ_PER_PLAYER);
  const pool = (t?.setup?.pool || []).length >= MIN_POOL;
  const words = players && ids.every((id) => t.setup?.words?.[id]?.word?.trim());
  const tabu = players && (ids.length < TEAM_MIN_PLAYERS || validTeams(t.players, t.setup?.tabuTeams));
  return { players, penalty, dj, pool, words, tabu, ready: players && penalty && dj && pool && words && tabu };
}
