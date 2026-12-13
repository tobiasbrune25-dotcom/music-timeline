export interface Song {
  id: string; artist: string; title: string; year: number;
  genre?: string; source: 'youtube'; sourceId: string;
}

export interface Catalog { songs: Song[]; skipped: number }

const text = (v: unknown): string => (typeof v === 'string' ? v.trim() : '');

export function videoId(url: string): string | null {
  try {
    const u = new URL(url);
    const id = u.hostname === 'youtu.be' ? u.pathname.slice(1)
      : /(^|\.)youtube\.com$/.test(u.hostname) ? u.searchParams.get('v') : null;
    return id && /^[\w-]{11}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

/** Ungültige Einträge und doppelte IDs werden übersprungen (FR-004). */
export function parseCatalog(data: unknown): Catalog {
  if (!Array.isArray(data)) throw new Error('Songliste ist keine Liste.');
  const songs: Song[] = [];
  const seen = new Set<string>();
  for (const e of data) {
    const id = text(e?.id), artist = text(e?.artist), title = text(e?.title);
    const sourceId = videoId(text(e?.video));
    if (!id || !artist || !title || !Number.isInteger(e?.year) || !sourceId || seen.has(id)) continue;
    seen.add(id);
    const genre = text(e.genre);
    songs.push({ id, artist, title, year: e.year, source: 'youtube', sourceId, ...(genre && { genre }) });
  }
  return { songs, skipped: data.length - songs.length };
}

export const decadeOf = (year: number): number => Math.floor(year / 10) * 10;

/** Zufälliger ungespielter Song aus den Jahrzehnten; leere Auswahl = alle. */
export function pickSong(
  songs: Song[], played: ReadonlySet<string>, decades: number[] = [], random: () => number = Math.random,
): Song | null {
  const open = songs.filter(s => !played.has(s.id) && (!decades.length || decades.includes(decadeOf(s.year))));
  return open[Math.floor(random() * open.length)] ?? null;
}
