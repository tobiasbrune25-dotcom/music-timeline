import { h, button, screen } from './dom';
import { transition, replaceSong, startRound, type Game } from '../game/state';
import type { Song } from '../music/catalog';
import { createPlayer, playerReady, loadYouTubeApi } from '../music/player';
import { flipDetector, onMotion, requestMotion } from '../device/orientation';
import { keepAwake, allowSleep } from '../device/wakelock';

/** Eine Runde bis ANSWERING. Zeigt nie Angaben zum Song an (FR-007). */
export async function playRound(
  ready: Game, songs: Song[], save: (g: Game) => void,
  done: (g: Game) => void, fail: (g: Game, message: string) => void,
) {
  const allowed = await requestMotion();
  void keepAwake();
  let game = startRound(ready, songs);
  save(game);
  const name = game.players[game.currentPlayer].name;
  let timer = 0, countdown = 0, fallback = 0;
  let removePlayer = () => {};
  let stopMotion = () => {};

  const cleanup = () => {
    clearTimeout(timer); clearTimeout(fallback); clearInterval(countdown);
    stopMotion(); removePlayer(); removePlayer = () => {};
    window.removeEventListener('offline', offline);
  };
  const set = (g: Game) => { game = g; save(g); };
  const abort = (message: string) => {
    cleanup(); allowSleep(); loadYouTubeApi();
    fail(transition(transition(game, 'ERROR'), 'READY'), message);
  };
  const offline = () => abort('Keine Internetverbindung.');
  const stop = () => { cleanup(); set(transition(game, 'ANSWERING')); done(game); };

  const watch = (target: 'down' | 'up', act: () => void) => {
    stopMotion();
    const detect = flipDetector(target);
    stopMotion = onMotion((z, t) => { clearTimeout(fallback); if (detect(z, t)) act(); });
  };

  const load = () => {
    clearTimeout(timer); removePlayer();
    const box = h('div');
    screen('Musik läuft', h('p', {}, 'Zum Stoppen zurückdrehen.'), box, button('Stoppen', stop));
    removePlayer = createPlayer(box, game.currentSong!.sourceId, () => {
      const next = replaceSong(game, songs);
      set(next);
      if (next.status === 'GAME_FINISHED') { cleanup(); allowSleep(); done(next); }
      else setTimeout(load); // nicht im Callback des alten Players zerstören
    }, () => abort('Der Browser hat die Wiedergabe blockiert. Bitte erneut starten.'));
    timer = window.setTimeout(() => {
      removePlayer(); removePlayer = () => {};
      set(transition(game, 'WAITING_FOR_FLIP_BACK'));
      screen('Zeit abgelaufen', h('p', {}, 'Bitte zurückdrehen.'), button('Stoppen', stop));
    }, game.settings.maxPlaySeconds * 1000);
  };

  const play = () => {
    clearTimeout(fallback); clearInterval(countdown);
    if (!playerReady()) return abort('YouTube ist nicht erreichbar. Bitte Verbindung prüfen und erneut versuchen.');
    set(transition(game, 'PLAYING'));
    window.addEventListener('offline', offline);
    watch('up', stop);
    load();
  };

  const status = h('p', {}, 'Lege das Handy mit dem Display nach unten auf den Tisch.');
  const manual = button('Manuell starten', () => {
    manual.disabled = true;
    stopMotion();
    let left = 5;
    status.textContent = `Start in ${left} s. Handy ablegen.`;
    countdown = window.setInterval(() => {
      if (--left > 0) status.textContent = `Start in ${left} s. Handy ablegen.`;
      else play();
    }, 1000);
  }, 'secondary');
  manual.hidden = true;
  screen(`${name} ist dran`, status, manual);

  if (allowed) {
    watch('down', play);
    fallback = window.setTimeout(() => { manual.hidden = false; }, 1500);
  } else {
    status.textContent = 'Kein Zugriff auf den Bewegungssensor. Bitte manuell starten.';
    manual.hidden = false;
  }
}
