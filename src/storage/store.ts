import type { Game, Status } from '../game/state';

const KEY = 'music-timeline:game';
type Storage = Pick<globalThis.Storage, 'getItem' | 'setItem' | 'removeItem'>;

/** false = Speichern nicht möglich (z. B. Speicher gesperrt). */
export function saveGame(game: Game, storage?: Storage): boolean {
  try { (storage ?? localStorage).setItem(KEY, JSON.stringify(game)); return true; } catch { return false; }
}

/** Unterbrochene Wiedergabe wird zu READY mit demselben Song (Spec §8). */
const INTERRUPTED: Status[] = ['WAITING_FOR_FLIP', 'PLAYING', 'WAITING_FOR_FLIP_BACK', 'ERROR'];

export function loadGame(storage?: Storage): Game | null {
  try {
    const g = JSON.parse((storage ?? localStorage).getItem(KEY) ?? 'null') as Game | null;
    if (g?.version !== 1 || !Array.isArray(g.players) || g.players.length < 2 || !Array.isArray(g.playedSongs)) return null;
    return INTERRUPTED.includes(g.status) ? { ...g, status: 'READY' } : g;
  } catch { return null; }
}

export function clearGame(storage?: Storage): void {
  try { (storage ?? localStorage).removeItem(KEY); } catch { /* nichts zu löschen */ }
}
