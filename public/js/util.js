export function seeded(seed = 1) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function shuffle(arr, rng = Math.random) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function sample(arr, n, rng = Math.random) {
  return shuffle(arr, rng).slice(0, Math.min(n, arr.length));
}

export function fairOrder(ids, rounds, rng = Math.random) {
  const out = [];
  for (let r = 0; r < rounds; r++) {
    const round = shuffle(ids, rng);
    if (out.length && round.length > 1 && round[0] === out[out.length - 1]) {
      [round[0], round[1]] = [round[1], round[0]];
    }
    out.push(...round);
  }
  return out;
}

const keyOf = (t) => (t.id ? 'id:' + t.id : 'ta:' + `${t.title}|${t.artist}`.toLocaleLowerCase('tr').replace(/\s+/g, ' ').trim());
const nameKey = (t) => 'ta:' + `${t.title}|${t.artist}`.toLocaleLowerCase('tr').replace(/\s+/g, ' ').trim();

export function mergePool(lists) {
  const seen = new Set();
  const out = [];
  for (const t of lists.flat()) {
    const k1 = keyOf(t), k2 = nameKey(t);
    if (seen.has(k1) || seen.has(k2)) continue;
    seen.add(k1); seen.add(k2);
    out.push(t);
  }
  return out;
}

// Sattolo: a single random cycle, so nobody draws themselves.
export function derangement(ids, rng = Math.random) {
  const a = [...ids];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  const map = {};
  ids.forEach((id, i) => { map[id] = a[i]; });
  return map;
}

export function closest(guesses, answer) {
  const entries = Object.entries(guesses).filter(([, v]) => Number.isFinite(v));
  if (!entries.length) return [];
  const best = Math.min(...entries.map(([, v]) => Math.abs(v - answer)));
  return entries.filter(([, v]) => Math.abs(v - answer) === best).map(([k]) => k);
}

export function djRoundScore(guesses, ownerId) {
  const out = {};
  let anyone = false;
  for (const [pid, g] of Object.entries(guesses)) {
    if (pid === ownerId) continue;
    if (g === ownerId) { out[pid] = 1; anyone = true; }
  }
  if (!anyone) out[ownerId] = 1;
  return out;
}

export const targetBonus = (n) => (n === 1 || n === 2 ? 1 : 0);

export function addScores(into, delta) {
  for (const [k, v] of Object.entries(delta)) into[k] = (into[k] || 0) + v;
  return into;
}

export const uid = () => Math.random().toString(36).slice(2, 10);
