import { describe, it, expect } from 'vitest';
import type { Song } from '../src/music/catalog';
import { isCorrectPosition } from '../src/game/timeline';
import { winner } from '../src/game/scoring';
import * as s from '../src/game/state';

const song = (id: string, year: number): Song => ({ id, artist: 'A', title: 'T', year, source: 'youtube', sourceId: 'x' });
const songs = [song('a', 1990), song('b', 1995), song('c', 2000), song('d', 2005), song('e', 2010)];
const first = () => 0;
const answering = (g: s.Game) =>
  s.transition(s.transition(s.startRound(g, songs, first), 'PLAYING'), 'ANSWERING');
const start = (targetCards = 3) => s.confirmSetup(
  s.newGame(['Ann', 'Bo'], { ...s.DEFAULT_SETTINGS, targetCards }), songs, first);

describe('Spiellogik', () => {
  it('prüft die Platzierung, auch bei gleichem Jahr', () => {
    const t = [song('a', 1990), song('b', 2000)];
    expect(isCorrectPosition(t, 1995, 1)).toBe(true);
    expect(isCorrectPosition(t, 1995, 0)).toBe(false);
    expect(isCorrectPosition(t, 2000, 1)).toBe(true);
    expect(isCorrectPosition(t, 2000, 2)).toBe(true);
    expect(isCorrectPosition(t, 2000, 3)).toBe(false);
  });
  it('lehnt unzulässige Übergänge ab', () => {
    expect(() => s.transition(start(), 'PLAYING')).toThrow();
    expect(s.canTransition('PLAYING', 'ERROR')).toBe(true);
  });
  it('spielt bis zum Sieg', () => {
    let g = start();
    g = s.confirmPosition(answering(g), 1); // Ann richtig
    expect(g.players[0].score).toBe(1);
    g = s.nextRound(g, songs);
    g = s.confirmPosition(answering(g), 0); // Bo falsch
    expect(g.players[1].timeline).toHaveLength(1);
    g = s.confirmPosition(answering(s.nextRound(g, songs)), 2); // Ann richtig
    g = s.nextRound(g, songs);
    expect(g.status).toBe('GAME_FINISHED');
    expect(winner(g.players, 3)?.name).toBe('Ann');
    expect(new Set(g.playedSongs).size).toBe(g.playedSongs.length);
  });
  it('ersetzt fehlerhafte Videos ohne Nachteil', () => {
    let g = s.transition(s.startRound(start(), songs, first), 'PLAYING');
    const old = g.currentSong!.id;
    g = s.replaceSong(g, songs, first);
    expect(g.currentSong!.id).not.toBe(old);
    expect(g.currentPlayer).toBe(0);
  });
  it('erkennt Unentschieden', () => {
    expect(winner(start().players, 10)).toBeNull();
  });
});
