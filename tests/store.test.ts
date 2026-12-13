import { describe, it, expect } from 'vitest';
import { newGame, canTransition } from '../src/game/state';
import { saveGame, loadGame, clearGame } from '../src/storage/store';

const fake = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) };
};

describe('Speicherung', () => {
  const game = newGame(['Ann', 'Bo']);
  it('speichert, lädt und löscht', () => {
    const s = fake();
    saveGame({ ...game, status: 'ANSWERING' }, s);
    expect(loadGame(s)?.status).toBe('ANSWERING');
    clearGame(s);
    expect(loadGame(s)).toBeNull();
  });
  it('setzt unterbrochene Wiedergabe auf READY', () => {
    const s = fake();
    saveGame({ ...game, status: 'PLAYING' }, s);
    expect(loadGame(s)?.status).toBe('READY');
  });
  it('ignoriert kaputte Daten', () => {
    const s = fake();
    s.setItem('music-timeline:game', '{kaputt');
    expect(loadGame(s)).toBeNull();
  });
  it('erlaubt ERROR nur in der Runde', () => {
    expect(canTransition('PLAYING', 'ERROR')).toBe(true);
    expect(canTransition('ROUND_FINISHED', 'ERROR')).toBe(false);
    expect(canTransition('PLAYING', 'GAME_FINISHED')).toBe(true);
  });
});
