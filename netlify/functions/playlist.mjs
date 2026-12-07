import { parsePlaylistId, extractTracks } from '../../lib/spotify.js';

const json = (status, body) => new Response(JSON.stringify(body), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=600' },
});

export default async (req) => {
  const id = parsePlaylistId(new URL(req.url).searchParams.get('id'));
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
};
