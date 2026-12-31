// Deezer ön dinleme linkini tazeler: /api/preview?dz=16412330 → { previewUrl }
const json = (status, body) => new Response(JSON.stringify(body), {
  status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
});
export async function GET(req) {
  const dz = new URL(req.url).searchParams.get('dz');
  if (!/^\d{1,15}$/.test(dz || '')) return json(400, { error: 'BAD_ID' });
  try {
    const res = await fetch(`https://api.deezer.com/track/${dz}`);
    const d = await res.json();
    if (!d?.preview) return json(404, { error: 'NO_PREVIEW' });
    return json(200, { previewUrl: d.preview });
  } catch { return json(502, { error: 'FETCH_FAILED' }); }
}
