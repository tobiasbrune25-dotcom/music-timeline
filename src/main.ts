import './style.css';
import { parseCatalog, decadeOf, type Song } from './music/catalog';
import { newGame, confirmSetup, confirmPosition, nextRound, type Game } from './game/state';
import { saveGame, loadGame, clearGame } from './storage/store';
import { startView, playersView, settingsView, overviewView, placementView, resultView, endView } from './ui/views';
import { h, screen } from './ui/dom';
import { playRound } from './ui/round';
import { loadYouTubeApi } from './music/player';
import { allowSleep } from './device/wakelock';

let songs: Song[] = [];
let names: string[] = [];

const home = (): void => { allowSleep(); startView(loadGame(), () => {
  const saved = loadGame();
  if (saved && saved.status !== 'GAME_FINISHED' && !confirm('Die gespeicherte Partie wird beim Start ersetzt. Fortfahren?')) return;
  players();
}, () => overview(loadGame()!)); };

const players = (): void => playersView(names, n => { names = n; settings(); }, home);

const settings = (): void => settingsView(
  [...new Set(songs.map(s => decadeOf(s.year)))].sort((a, b) => a - b),
  chosen => {
    try {
      overview(confirmSetup(newGame(names, chosen), songs));
      return null;
    } catch (e) {
      return (e as Error).message;
    }
  },
  players,
);

/** Zeigt die Ansicht zum gespeicherten Zustand; nach jedem Wechsel wird gespeichert. */
function overview(game: Game, message = ''): void {
  const saved = saveGame(game);
  switch (game.status) {
    case 'ANSWERING':
      return placementView(game, pos => overview(confirmPosition(game, pos)));
    case 'ROUND_FINISHED':
      return resultView(game, () => overview(nextRound(game, songs)));
    case 'GAME_FINISHED':
      return endView(game, () => { clearGame(); home(); });
    default:
      return overviewView(game, saved, () => void playRound(game, songs, saveGame, overview, overview), home, message);
  }
}

loadYouTubeApi();

// Offline-Betrieb (NFR-005); im Entwicklungsserver aus, damit kein alter Stand hängen bleibt.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => { /* App läuft auch ohne */ });
}

try {
  const res = await fetch('./songs.json');
  if (!res.ok) throw new Error();
  songs = parseCatalog(await res.json()).songs;
  home();
} catch {
  screen('Music Timeline', h('p', {}, 'Die Songliste konnte nicht geladen werden. Bitte Verbindung prüfen und neu laden.'));
}
