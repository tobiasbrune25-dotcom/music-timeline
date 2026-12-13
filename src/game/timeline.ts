import type { Song } from '../music/catalog';

/** Position i = vor der i-ten Karte. Gleiche Jahre zählen als richtig (FR-008). */
export function isCorrectPosition(timeline: readonly Song[], year: number, i: number): boolean {
  if (!Number.isInteger(i) || i < 0 || i > timeline.length) return false;
  return (i === 0 || timeline[i - 1].year <= year) && (i === timeline.length || timeline[i].year >= year);
}

export const insertAt = (timeline: readonly Song[], song: Song, i: number): Song[] =>
  [...timeline.slice(0, i), song, ...timeline.slice(i)];
