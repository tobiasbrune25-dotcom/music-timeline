import { describe, it, expect } from 'vitest';
import { parseCatalog, pickSong, videoId } from '../src/music/catalog';
import data from '../public/songs.json';

const ok = { id: 'a', artist: 'A', title: 'T', year: 1999, video: 'https://www.youtube.com/watch?v=TAqZb52sgpU' };

describe('catalog', () => {
  it('liest die Video-ID', () => {
    expect(videoId(ok.video)).toBe('TAqZb52sgpU');
    expect(videoId('https://youtu.be/TAqZb52sgpU')).toBe('TAqZb52sgpU');
    expect(videoId('https://example.com/watch?v=TAqZb52sgpU')).toBeNull();
  });
  it('überspringt fehlerhafte und doppelte Einträge', () => {
    const r = parseCatalog([ok, ok, null, { ...ok, id: 'b', year: '1999' }, { ...ok, id: 'c', video: '' }]);
    expect(r.songs).toHaveLength(1);
    expect(r.skipped).toBe(4);
  });
  it('lädt die ganze Liste', () => {
    expect(parseCatalog(data).songs).toHaveLength(500);
  });
  it('wählt nie gespielte Songs und filtert Jahrzehnte', () => {
    const { songs } = parseCatalog([ok, { ...ok, id: 'b', year: 2005 }]);
    expect(pickSong(songs, new Set(['a']))?.id).toBe('b');
    expect(pickSong(songs, new Set(), [1990])?.id).toBe('a');
    expect(pickSong(songs, new Set(['a', 'b']))).toBeNull();
  });
});
