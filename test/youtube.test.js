import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseYtPlaylistId, splitTitle, extractYtTracks } from '../lib/youtube.js';
import { bestMatch } from '../lib/deezer.js';
import { parsePlaylistId } from '../lib/spotify.js';

test('YouTube ve YouTube Music playlist linkleri tanınır, Spotify linkleri karışmaz', () => {
  assert.equal(parseYtPlaylistId('https://music.youtube.com/playlist?list=PLDIoUOhQQPlVr3qepMVRsDe4T8vNQsvno&si=x'), 'PLDIoUOhQQPlVr3qepMVRsDe4T8vNQsvno');
  assert.equal(parseYtPlaylistId('https://www.youtube.com/watch?v=abc&list=PL9faRedFTjIKlcLjmAhvmhZnoCggPqro1&index=2'), 'PL9faRedFTjIKlcLjmAhvmhZnoCggPqro1');
  assert.equal(parseYtPlaylistId('https://youtu.be/abc?list=RDCLAK5uy_kmPRjHDECIcuVwnKsx2Ng7fyNgFKWNJFs'), 'RDCLAK5uy_kmPRjHDECIcuVwnKsx2Ng7fyNgFKWNJFs');
  assert.equal(parseYtPlaylistId('https://music.youtube.com/browse/VLPL4fGSI1pDJn6puJdseH2Rt9sMvt9E2M4i?list=VLPL4fGSI1pDJn6puJdseH2Rt9sMvt9E2M4i'), 'PL4fGSI1pDJn6puJdseH2Rt9sMvt9E2M4i');
  assert.equal(parseYtPlaylistId('https://open.spotify.com/playlist/4aUQ8sjHUIjwAHG4WOUTXm'), null);
  assert.equal(parseYtPlaylistId('https://example.com/?list=PLxxxxxxxxxxxxxxxx'), null);
  assert.equal(parsePlaylistId('https://music.youtube.com/playlist?list=PLDIoUOhQQPlVr3qepMVRsDe4T8vNQsvno'), null);
});

test('Video adından şarkı ve sanatçı ayrılır', () => {
  assert.deepEqual(splitTitle('Tarkan - Şımarık (Official Video)', 'TarkanVEVO'), { artist: 'Tarkan', title: 'Şımarık' });
  assert.deepEqual(splitTitle('Kuzu Kuzu', 'Tarkan - Topic'), { artist: 'Tarkan', title: 'Kuzu Kuzu' });
  assert.deepEqual(splitTitle('Sezen Aksu - Firuze [Lyrics] | Akustik', 'x'), { artist: 'Sezen Aksu', title: 'Firuze' });
});

test('Sayfa verisinden şarkılar okunur (eski ve yeni YouTube biçimi)', () => {
  const data = { metadata: { playlistMetadataRenderer: { title: 'Bizim liste' } }, contents: [
    { playlistVideoRenderer: { videoId: 'a1', title: { runs: [{ text: 'Hadise - Düm Tek Tek (Official Video)' }] }, shortBylineText: { runs: [{ text: 'Hadise' }] } } },
    { lockupViewModel: { contentId: 'b2', contentType: 'LOCKUP_CONTENT_TYPE_VIDEO', metadata: { lockupMetadataViewModel: { title: { content: 'Yolla' },
      metadata: { contentMetadataViewModel: { metadataRows: [{ metadataParts: [{ text: { content: 'Tarkan - Topic' } }] }] } } } } } },
  ] };
  const html = `<script>var ytInitialData = ${JSON.stringify(data)};</script>`;
  const r = extractYtTracks(html);
  assert.equal(r.name, 'Bizim liste');
  assert.deepEqual(r.tracks.map((t) => [t.id, t.artist, t.title]), [['yt:a1', 'Hadise', 'Düm Tek Tek'], ['yt:b2', 'Tarkan', 'Yolla']]);
  assert.throws(() => extractYtTracks('<html></html>'), /NO_TRACKS/);
});

test('Deezer eşleşmesi: ad ve sanatçı tutmalı, ön dinlemesiz sonuç alınmaz', () => {
  const res = [
    { id: 1, title: 'Şımarık (Remix)', title_short: 'Şımarık', artist: { name: 'Başkası' }, preview: 'u1' },
    { id: 2, title: 'Şımarık', title_short: 'Şımarık', artist: { name: 'Tarkan' }, preview: 'u2' },
    { id: 3, title: 'Şımarık', artist: { name: 'Tarkan' }, preview: '' },
  ];
  assert.equal(bestMatch(res, 'Şımarık', 'Tarkan').id, 2);
  assert.equal(bestMatch(res, 'Kuzu Kuzu', 'Tarkan'), null);
});
