import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parsePlaylistId, extractTracks } from '../lib/spotify.js';

const fixture = readFileSync(new URL('./fixtures/embed-sample.html', import.meta.url), 'utf8');

test('parsePlaylistId reads share links, URIs and bare ids', () => {
  assert.equal(parsePlaylistId('https://open.spotify.com/playlist/4aUQ8sjHUIjwAHG4WOUTXm?si=1NzwgLdUTb'), '4aUQ8sjHUIjwAHG4WOUTXm');
  assert.equal(parsePlaylistId('  https://open.spotify.com/intl-tr/playlist/4aUQ8sjHUIjwAHG4WOUTXm  '), '4aUQ8sjHUIjwAHG4WOUTXm');
  assert.equal(parsePlaylistId('spotify:playlist:4aUQ8sjHUIjwAHG4WOUTXm'), '4aUQ8sjHUIjwAHG4WOUTXm');
  assert.equal(parsePlaylistId('4aUQ8sjHUIjwAHG4WOUTXm'), '4aUQ8sjHUIjwAHG4WOUTXm');
});

test('parsePlaylistId rejects other input', () => {
  assert.equal(parsePlaylistId('merhaba'), null);
  assert.equal(parsePlaylistId('https://open.spotify.com/track/3n3Ppam7vgaVa1iaRUc9Lp'), null);
  assert.equal(parsePlaylistId(''), null);
});

test('extractTracks reads name, ids, titles, artists and previews', () => {
  const r = extractTracks(fixture);
  assert.equal(r.name, 'ARABAM');
  assert.equal(r.tracks.length, 2);
  assert.deepEqual(r.tracks[0], {
    id: '3n3Ppam7vgaVa1iaRUc9Lp', title: 'Cevapsız Sorular', artist: 'maNga',
    previewUrl: 'https://p.scdn.co/mp3-preview/abc123',
  });
  assert.equal(r.tracks[1].artist, 'Anıl Piyancı, Zeynep Bastık');
  assert.equal(r.tracks[1].previewUrl, null);
});

test('extractTracks throws NO_TRACKS without page data', () => {
  assert.throws(() => extractTracks('<html><body>yok</body></html>'), /NO_TRACKS/);
});
