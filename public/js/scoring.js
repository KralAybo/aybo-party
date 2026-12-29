import { CATALOG, gameInfo } from './catalog.js';

export function rankingPoints(raw) {
  const ids = Object.keys(raw);
  const n = ids.length;
  const out = {};
  for (const id of ids) {
    const better = ids.filter((o) => raw[o] > raw[id]).length;
    out[id] = n - better;
  }
  return out;
}

export function activityPoints(t, id) {
  const r = t.results?.[id];
  if (!gameInfo(id)?.scored || !r?.raw) return null;
  const raw = {};
  for (const p of t.players) raw[p.id] = r.raw[p.id] || 0;
  const pts = rankingPoints(raw);
  for (const pid of r.joker || []) if (pid in pts) pts[pid] *= 2;
  return pts;
}

export function totals(t) {
  const out = {};
  for (const p of t.players) out[p.id] = t.wordScore?.[p.id] || 0;
  for (const id of t.sequence) {
    const pts = activityPoints(t, id);
    if (pts) for (const [pid, v] of Object.entries(pts)) out[pid] += v;
  }
  return out;
}

export function standings(t) {
  const tot = totals(t);
  return t.players
    .map((p) => ({ pid: p.id, name: p.name, total: tot[p.id] }))
    .sort((a, b) => b.total - a.total)
    .map((row, _, all) => ({ ...row, rank: 1 + all.filter((o) => o.total > row.total).length }));
}

export function finalResult(t) {
  const tot = totals(t);
  const vals = Object.values(tot);
  const max = Math.max(...vals), min = Math.min(...vals);
  return {
    champions: Object.keys(tot).filter((k) => tot[k] === max),
    lasts: Object.keys(tot).filter((k) => tot[k] === min),
  };
}
