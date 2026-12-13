import { pickSong, type Song } from '../music/catalog';
import { isCorrectPosition, insertAt } from './timeline';

export type Status = 'IDLE' | 'GAME_SETUP' | 'READY' | 'WAITING_FOR_FLIP' | 'PLAYING'
  | 'WAITING_FOR_FLIP_BACK' | 'ANSWERING' | 'EVALUATING' | 'ROUND_FINISHED' | 'GAME_FINISHED' | 'ERROR';

export interface Player { id: string; name: string; score: number; timeline: Song[] }
export interface Settings { targetCards: number; maxPlaySeconds: number; decades: number[] }
export interface Game {
  version: 1; id: string; players: Player[]; currentPlayer: number; currentSong: Song | null;
  playedSongs: string[]; roundNumber: number; status: Status; settings: Settings;
}

export const DEFAULT_SETTINGS: Settings = { targetCards: 10, maxPlaySeconds: 60, decades: [] };

const TRANSITIONS: Record<Status, Status[]> = {
  IDLE: ['GAME_SETUP'],
  GAME_SETUP: ['READY'],
  READY: ['WAITING_FOR_FLIP'],
  WAITING_FOR_FLIP: ['PLAYING'],
  PLAYING: ['WAITING_FOR_FLIP_BACK', 'ANSWERING', 'GAME_FINISHED'],
  WAITING_FOR_FLIP_BACK: ['ANSWERING'],
  ANSWERING: ['EVALUATING'],
  EVALUATING: ['ROUND_FINISHED'],
  ROUND_FINISHED: ['READY', 'GAME_FINISHED'],
  GAME_FINISHED: ['IDLE'],
  ERROR: ['READY'],
};

const IN_ROUND: Status[] = ['WAITING_FOR_FLIP', 'PLAYING', 'WAITING_FOR_FLIP_BACK', 'ANSWERING', 'EVALUATING'];

export const canTransition = (from: Status, to: Status): boolean =>
  (to === 'ERROR' && IN_ROUND.includes(from)) || TRANSITIONS[from].includes(to);

export function transition(game: Game, to: Status): Game {
  if (!canTransition(game.status, to)) throw new Error(`Unzulässiger Übergang: ${game.status} → ${to}`);
  return { ...game, status: to };
}

export function newGame(names: string[], settings: Settings = DEFAULT_SETTINGS, id = String(Date.now())): Game {
  const clean = names.map(n => n.trim());
  if (clean.length < 2 || clean.some(n => !n)) throw new Error('Mindestens zwei Spieler mit Namen.');
  if (!Number.isInteger(settings.targetCards) || settings.targetCards < 2) throw new Error('Zielkartenzahl mindestens 2.');
  return {
    version: 1, id, currentPlayer: 0, currentSong: null, playedSongs: [], roundNumber: 1,
    status: 'GAME_SETUP', settings,
    players: clean.map((name, i) => ({ id: `p${i + 1}`, name, score: 0, timeline: [] })),
  };
}

const draw = (g: Game, songs: Song[], random?: () => number) =>
  pickSong(songs, new Set(g.playedSongs), g.settings.decades, random);

/** Jeder erhält eine Startkarte (FR-008). */
export function confirmSetup(game: Game, songs: Song[], random?: () => number): Game {
  let g = transition(game, 'READY');
  for (let i = 0; i < g.players.length; i++) {
    const card = draw(g, songs, random);
    if (!card) throw new Error('Zu wenige Songs für diese Auswahl.');
    g = {
      ...g, playedSongs: [...g.playedSongs, card.id],
      players: g.players.map((p, n) => (n === i ? { ...p, timeline: [card] } : p)),
    };
  }
  if (!draw(g, songs, random)) throw new Error('Zu wenige Songs für diese Auswahl.');
  return g;
}

/** Ein vorhandener Song (nach Neuladen oder Fehler) wird weiterverwendet. */
export function startRound(game: Game, songs: Song[], random?: () => number): Game {
  const g = transition(game, 'WAITING_FOR_FLIP');
  const currentSong = g.currentSong ?? draw(g, songs, random);
  if (!currentSong) throw new Error('Keine Songs mehr.');
  return { ...g, currentSong };
}

/** Videofehler: als gespielt markieren, sofort Ersatz; ohne Ersatz endet die Partie. */
export function replaceSong(game: Game, songs: Song[], random?: () => number): Game {
  if (game.status !== 'PLAYING' || !game.currentSong) throw new Error('Kein laufender Song.');
  const g = { ...game, playedSongs: [...game.playedSongs, game.currentSong.id] };
  const currentSong = draw(g, songs, random);
  return { ...g, currentSong, status: currentSong ? 'PLAYING' : 'GAME_FINISHED' };
}

export function confirmPosition(game: Game, position: number): Game {
  const g = transition(game, 'EVALUATING');
  const song = g.currentSong!;
  const players = g.players.map((p, n) =>
    n === g.currentPlayer && isCorrectPosition(p.timeline, song.year, position)
      ? { ...p, score: p.score + 1, timeline: insertAt(p.timeline, song, position) }
      : p);
  return transition({ ...g, players, playedSongs: [...g.playedSongs, song.id] }, 'ROUND_FINISHED');
}

export function nextRound(game: Game, songs: Song[]): Game {
  const over = game.players[game.currentPlayer].timeline.length >= game.settings.targetCards
    || !draw(game, songs);
  if (over) return { ...transition(game, 'GAME_FINISHED'), currentSong: null };
  return {
    ...transition(game, 'READY'), currentSong: null, roundNumber: game.roundNumber + 1,
    currentPlayer: (game.currentPlayer + 1) % game.players.length,
  };
}
