import { parsePlaylistId, extractTracks } from '../lib/spotify.js';
import { parseYtPlaylistId, extractYtTracks } from '../lib/youtube.js';
import { findPreview, mapLimit } from '../lib/deezer.js';

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const MAX_YT = 100;

// YouTube / YouTube Music: adları YouTube'dan, 30 sn ön dinlemeyi Deezer'dan.
async function youtube(id) {
  let html;
  try {
    const res = await fetch(`https://www.youtube.com/playlist?list=${encodeURIComponent(id)}&hl=tr`, {
      headers: { 'user-agent': UA, 'accept-language': 'tr-TR,tr;q=0.9', cookie: 'CONSENT=YES+1; SOCS=CAI' },
    });
    if (!res.ok) return json(502, { error: 'FETCH_FAILED' });
    html = await res.text();
  } catch { return json(502, { error: 'FETCH_FAILED' }); }
  let data;
  try { data = extractYtTracks(html); } catch { return json(502, { error: 'NO_TRACKS' }); }
  const tracks = data.tracks.slice(0, MAX_YT);
  const found = await mapLimit(tracks, 6, (t) => findPreview(t));
  data.tracks = tracks.map((t, i) => (found[i] ? { ...t, dz: found[i].dz, previewUrl: found[i].previewUrl } : t));
  data.source = 'youtube';
  return json(200, data);
}

const json = (status, body) => new Response(JSON.stringify(body), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=600' },
});

export async function GET(req) {
  const raw = new URL(req.url).searchParams.get('id');
  const yt = parseYtPlaylistId(raw);
  if (yt) return youtube(yt);
  const id = parsePlaylistId(raw);
  if (!id) return json(400, { error: 'BAD_ID' });
  let html;
  try {
    const res = await fetch(`https://open.spotify.com/embed/playlist/${id}`, {
      headers: { 'user-agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1', 'accept-language': 'tr-TR,tr;q=0.9' },
    });
    if (!res.ok) return json(502, { error: 'FETCH_FAILED' });
    html = await res.text();
  } catch {
    return json(502, { error: 'FETCH_FAILED' });
  }
  try {
    return json(200, extractTracks(html));
  } catch {
    return json(502, { error: 'NO_TRACKS' });
  }
}
