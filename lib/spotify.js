const ID = /^[A-Za-z0-9]{22}$/;

export function parsePlaylistId(input) {
  const s = String(input ?? '').trim();
  if (ID.test(s)) return s;
  const uri = s.match(/^spotify:playlist:([A-Za-z0-9]{22})$/);
  if (uri) return uri[1];
  const url = s.match(/open\.spotify\.com\/(?:[a-z-]+\/)?(?:embed\/)?playlist\/([A-Za-z0-9]{22})/);
  return url ? url[1] : null;
}

const clean = (t) => String(t ?? '').replace(/\s+/g, ' ').trim();

function findTrackList(node) {
  if (!node || typeof node !== 'object') return null;
  if (Array.isArray(node.trackList) && node.trackList.some(isTrack)) return node;
  for (const v of Object.values(node)) {
    const hit = findTrackList(v);
    if (hit) return hit;
  }
  return null;
}

function isTrack(t) {
  return t && typeof t.uri === 'string' && t.uri.startsWith('spotify:track:');
}

export function extractTracks(html) {
  const m = String(html).match(/<script[^>]*id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  if (!m) throw new Error('NO_TRACKS');
  let data;
  try { data = JSON.parse(m[1]); } catch { throw new Error('NO_TRACKS'); }
  const entity = findTrackList(data);
  if (!entity) throw new Error('NO_TRACKS');
  const tracks = entity.trackList.filter(isTrack).map((t) => ({
    id: t.uri.slice('spotify:track:'.length),
    title: clean(t.title),
    artist: clean(t.subtitle),
    previewUrl: t.audioPreview?.url || null,
  }));
  if (!tracks.length) throw new Error('NO_TRACKS');
  return { name: clean(entity.name || entity.title), tracks };
}
