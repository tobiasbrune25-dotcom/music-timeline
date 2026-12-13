import { h, button, screen } from './dom';
import { DEFAULT_SETTINGS, type Game, type Settings } from '../game/state';
import { winner } from '../game/scoring';
import type { Song } from '../music/catalog';

export function startView(saved: Game | null, onNew: () => void, onResume: () => void) {
  screen('Music Timeline',
    ...(saved && saved.status !== 'GAME_FINISHED' ? [button('Partie fortsetzen', onResume)] : []),
    button('Neues Spiel', onNew));
}

export function playersView(names: string[], onNext: (names: string[]) => void, onBack: () => void) {
  const list = h('div');
  const error = h('p', { className: 'error', role: 'alert' });
  const add = (value = '') => list.append(h('input', {
    value, maxLength: 20, placeholder: `Spieler ${list.children.length + 1}`, ariaLabel: 'Spielername',
  }));
  (names.length ? names : ['', '']).forEach(add);
  screen('Spieler', list, button('+ Spieler', () => add(), 'secondary'), error,
    button('Weiter', () => {
      const filled = [...list.querySelectorAll('input')].map(i => i.value.trim()).filter(Boolean);
      if (filled.length < 2) error.textContent = 'Bitte mindestens zwei Namen eingeben.';
      else onNext(filled);
    }),
    button('Zurück', onBack, 'secondary'));
}

export function settingsView(
  decades: number[], onStart: (s: Settings) => string | null, onBack: () => void,
) {
  const target = h('input', { type: 'number', min: '2', max: '30', value: String(DEFAULT_SETTINGS.targetCards), inputMode: 'numeric' });
  const boxes = decades.map(d => h('input', { type: 'checkbox', value: String(d), checked: true }));
  const error = h('p', { className: 'error', role: 'alert' });
  screen('Einstellungen',
    h('label', {}, 'Zielkartenzahl', target),
    h('fieldset', {}, h('legend', {}, 'Jahrzehnte'),
      ...boxes.map(b => h('label', { className: 'check' }, b, `${b.value}er`))),
    error,
    button('Spiel starten', () => {
      const chosen = boxes.filter(b => b.checked).map(b => Number(b.value));
      error.textContent = chosen.length
        ? onStart({ ...DEFAULT_SETTINGS, targetCards: Number(target.value), decades: chosen })
        : 'Bitte mindestens ein Jahrzehnt wählen.';
    }),
    button('Zurück', onBack, 'secondary'));
}

/** Zeigt nie den aktuellen Song (FR-007), nur die Karten der Timelines. */
export function overviewView(game: Game, saved: boolean, onStart: () => void, onHome: () => void, message = '') {
  const current = game.players[game.currentPlayer];
  const start = button('Runde starten', () => { start.disabled = true; onStart(); });
  screen(`Runde ${game.roundNumber}: ${current.name}`,
    ...(saved ? [] : [h('p', { className: 'error' }, 'Der Spielstand kann nicht gespeichert werden.')]),
    ...(message ? [h('p', { className: 'error', role: 'alert' }, message)] : []),
    ...game.players.map(p => h('section', { className: p === current ? 'active' : '' },
      h('h2', {}, `${p.name}: ${p.timeline.length} / ${game.settings.targetCards} Karten, ${p.score} Punkte`),
      h('ol', {}, ...p.timeline.map(s => h('li', {}, `${s.year} · ${s.artist}: ${s.title}`))))),
    start,
    button('Zum Startbildschirm', onHome, 'secondary'));
}

const card = (s: Song) => `${s.year} · ${s.artist}: ${s.title}`;

/** Platzierung ohne jede Angabe zum gesuchten Song (FR-007, UI-003). */
export function placementView(game: Game, onConfirm: (position: number) => void) {
  const player = game.players[game.currentPlayer];
  let chosen = -1;
  const slots: HTMLButtonElement[] = [];
  const confirm = button('Bestätigen', () => { confirm.disabled = true; onConfirm(chosen); });
  confirm.disabled = true;
  const pick = (i: number) => {
    chosen = i;
    slots.forEach((b, n) => { b.className = n === i ? 'slot selected' : 'slot secondary'; b.textContent = n === i ? '✓ Hier einfügen' : 'Hier einfügen'; });
    confirm.disabled = false;
  };
  const items: HTMLElement[] = [];
  for (let i = 0; i <= player.timeline.length; i++) {
    const slot = button('Hier einfügen', () => pick(i), 'slot secondary');
    slots.push(slot); items.push(slot);
    if (i < player.timeline.length) items.push(h('p', { className: 'card' }, card(player.timeline[i])));
  }
  screen(`${player.name}: Wohin gehört der Song?`, ...items, confirm);
}

export function resultView(game: Game, onNext: () => void) {
  const player = game.players[game.currentPlayer];
  const song = game.currentSong!;
  const right = player.timeline.some(s => s.id === song.id);
  screen(right ? 'Richtig!' : 'Leider falsch',
    h('p', { className: 'solution' }, card(song)),
    h('p', {}, right ? `${player.name} bekommt einen Punkt und die Karte.` : 'Die Karte wird verworfen.'),
    h('section', {}, h('h2', {}, `${player.name}: ${player.timeline.length} / ${game.settings.targetCards} Karten`),
      h('ol', {}, ...player.timeline.map(s => h('li', { className: s.id === song.id ? 'active' : '' }, card(s))))),
    button('Weiter', onNext));
}

export function endView(game: Game, onHome: () => void) {
  const w = winner(game.players, game.settings.targetCards);
  screen('Partie beendet',
    h('p', { className: 'solution' }, w ? `Gewinner: ${w.name}` : 'Unentschieden'),
    ...[...game.players].sort((a, b) => b.score - a.score).map(p =>
      h('p', {}, `${p.name}: ${p.score} Punkte, ${p.timeline.length} Karten`)),
    button('Zum Startbildschirm', onHome));
}
