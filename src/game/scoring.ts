import type { Player } from './state';

/** Zuerst bei der Zielkartenzahl; sonst höchster Punktestand, Gleichstand = null (unentschieden). */
export function winner(players: readonly Player[], targetCards: number): Player | null {
  const done = players.find(p => p.timeline.length >= targetCards);
  if (done) return done;
  const best = Math.max(...players.map(p => p.score));
  const top = players.filter(p => p.score === best);
  return top.length === 1 ? top[0] : null;
}
