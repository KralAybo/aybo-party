// YouTube / YouTube Music playlist: şarkı adlarını oynatma listesi sayfasından okur.
const LIST = /^(PL|OL|RD|UU|FL|LL|VL)[A-Za-z0-9_-]{10,}$/;

export function parseYtPlaylistId(input) {
  const s = String(input ?? '').trim();
  if (LIST.test(s)) return s.replace(/^VL/, '');
  if (!/(^|\.|\/)(youtube\.com|youtu\.be)\b/.test(s)) return null;
  const m = s.match(/[?&]list=([A-Za-z0-9_-]+)/);
  if (!m) return null;
  const id = m[1].replace(/^VL/, '');
  return LIST.test(id) || id.length >= 12 ? id : null;
}

const clean = (t) => String(t ?? '').replace(/\s+/g, ' ').trim();
// "Tarkan - Şımarık (Official Video)" → ad ve sanatçı. Kanal adı "X - Topic" ise sanatçı X.
const NOISE = /\s*[([](?:[^)\]]*?(?:official|resmi|video|klip|audio|lyrics?|lyric|sözler|şarkı sözü|visuali?zer|hd|4k|remaster(?:ed)?|live|canlı|mv|m\/v)[^)\]]*)[)\]]/gi;
export function splitTitle(raw, channel = '') {
  let t = clean(raw).replace(NOISE, '').replace(/\s*\|.*$/, '').replace(/\s*(?:official\s+(?:music\s+)?video|official\s+audio)\s*$/i, '');
  let ch = clean(channel).replace(/\s*-\s*Topic$/i, '').replace(/VEVO$/i, '').replace(/\s*Official$/i, '').trim();
  const dash = t.match(/^(.+?)\s+[-–—]\s+(.+)$/);
  if (dash && !/ - Topic$/i.test(channel)) return { artist: clean(dash[1]), title: clean(dash[2].replace(/\s*(?:ft\.?|feat\.?)\s.*$/i, '') || dash[2]) };
  return { artist: ch, title: clean(t) };
}

function* walk(n) {
  if (!n || typeof n !== 'object') return;
  if (Array.isArray(n)) { for (const v of n) yield* walk(v); return; }
  if (n.playlistVideoRenderer) yield { kind: 'old', v: n.playlistVideoRenderer };
  if (n.lockupViewModel && n.lockupViewModel.contentType === 'LOCKUP_CONTENT_TYPE_VIDEO') yield { kind: 'new', v: n.lockupViewModel };
  for (const [k, v] of Object.entries(n)) if (k !== 'playlistVideoRenderer' && k !== 'lockupViewModel') yield* walk(v);
}

export function extractYtTracks(html) {
  const m = String(html).match(/var ytInitialData\s*=\s*(\{[\s\S]*?\});\s*<\/script>/);
  if (!m) throw new Error('NO_TRACKS');
  let data;
  try { data = JSON.parse(m[1]); } catch { throw new Error('NO_TRACKS'); }
  const seen = new Set();
  const tracks = [];
  for (const { kind, v } of walk(data)) {
    let id, title, channel;
    if (kind === 'old') {
      id = v.videoId; title = v.title?.runs?.[0]?.text ?? v.title?.simpleText; channel = v.shortBylineText?.runs?.[0]?.text;
    } else {
      id = v.contentId;
      const md = v.metadata?.lockupMetadataViewModel;
      title = md?.title?.content;
      channel = md?.metadata?.contentMetadataViewModel?.metadataRows?.[0]?.metadataParts?.[0]?.text?.content;
    }
    if (!id || !title || seen.has(id)) continue;
    seen.add(id);
    const st = splitTitle(title, channel);
    if (!st.title) continue;
    tracks.push({ id: 'yt:' + id, title: st.title, artist: st.artist || clean(channel), previewUrl: null });
  }
  if (!tracks.length) throw new Error('NO_TRACKS');
  const name = data.metadata?.playlistMetadataRenderer?.title || data.header?.pageHeaderRenderer?.pageTitle || 'YouTube playlist';
  return { name: clean(name), tracks };
}
