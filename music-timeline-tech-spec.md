# Technische Spezifikation: Music Timeline – Rock Edition

**Version:** 0.6 (Entwurf), Grundlage: SRS 1.3

## 1. Technik

- TypeScript und Vite, ohne UI-Framework
- PWA mit eigenem Service Worker (`public/sw.js`) und Manifest, ohne zusätzliches Paket; Tests mit Vitest
- Statisches Hosting per HTTPS auf GitHub Pages, kein Server. Ein GitHub-Actions-Workflow (`.github/workflows/deploy.yml`) testet, baut und veröffentlicht bei jedem Push auf `main`. Alle Pfade sind relativ (`base: './'`), damit die App unter `https://<name>.github.io/<repo>/` läuft.
- Speicherung in LocalStorage (Spielstand ist klein)

## 2. Module (`src/`)

| Modul | Aufgabe |
|---|---|
| `game/state.ts` | Zustandsautomat und erlaubte Übergänge |
| `game/timeline.ts` | Platzierung prüfen |
| `game/scoring.ts` | Punkte, Zielkartenzahl, Gewinner |
| `music/catalog.ts` | Laden, Prüfen, Filtern, Zufallsauswahl |
| `music/player.ts` | YouTube-Player erzeugen und entfernen |
| `device/orientation.ts` | Lageerkennung |
| `device/wakelock.ts` | Display eingeschaltet halten |
| `storage/store.ts` | Speichern und Wiederherstellen |
| `ui/` | Ansichten nach UI-002 |

Die Module unter `game/` greifen weder auf DOM noch Browser-APIs zu.

## 3. Daten

```ts
interface CatalogEntry { id: string; artist: string; title: string; year: number; video: string; featured50?: boolean; genre?: string }
interface Song { id: string; artist: string; title: string; year: number; genre?: string; source: 'youtube'; sourceId: string }
interface Player { id: string; name: string; score: number; timeline: Song[] }
interface Settings { targetCards: number; maxPlaySeconds: number; decades: number[] }
interface Game { version: 1; id: string; players: Player[]; currentPlayer: number; currentSong: Song | null; playedSongs: string[]; roundNumber: number; status: Status; settings: Settings }
```

- Quelle ist `public/songs.json` im Format der gelieferten Liste.
- `sourceId` ist der Parameter `v` aus `video`.
- Einträge ohne `id`, `artist`, `title`, ganzzahliges `year` oder gültige Video-ID werden übersprungen.
- Standard: `targetCards` 10, `maxPlaySeconds` 60.

## 4. Zustände

| Von | Ereignis | Nach |
|---|---|---|
| IDLE | Neues Spiel | GAME_SETUP |
| GAME_SETUP | Bestätigen (Startkarten ziehen) | READY |
| READY | „Runde starten“ (Song ziehen) | WAITING_FOR_FLIP |
| WAITING_FOR_FLIP | Display unten oder manueller Start | PLAYING |
| PLAYING | Zeit abgelaufen (Player entfernen) | WAITING_FOR_FLIP_BACK |
| PLAYING, WAITING_FOR_FLIP_BACK | Display oben oder manueller Stopp | ANSWERING |
| ANSWERING | Position bestätigen | EVALUATING |
| EVALUATING | Bewertung gespeichert | ROUND_FINISHED |
| ROUND_FINISHED | Weiter | READY oder GAME_FINISHED |
| GAME_FINISHED | Zum Start | IDLE |

ERROR ist nur während einer laufenden Runde erreichbar (WAITING_FOR_FLIP bis EVALUATING) und führt nach READY zurück. Findet sich bei einem Videofehler in PLAYING kein Ersatzsong, folgt GAME_FINISHED. Alle anderen Übergänge werden abgelehnt.

## 5. Lageerkennung

Quelle ist `devicemotion`, Wert `accelerationIncludingGravity.z`.

- **Display unten:** `z < -8` für 700 ms.
- **Zurückgedreht:** `z > -3` für 200 ms. Der Player wird so entfernt, bevor das Display lesbar ist. Dieser Wert weicht vom Prototyp ab und muss am Gerät getestet werden.
- Jeder Zustand reagiert nur einmal auf ein Lageereignis.
- Kommt nach „Runde starten“ 1,5 s lang kein Sensorwert, erscheinen die manuellen Knöpfe.
- Die Schwellen stehen als Konstanten an einer Stelle.

## 6. Wiedergabe

- Der Player ist ein einfaches eingebettetes `<iframe>` (`https://www.youtube-nocookie.com/embed/<id>?autoplay=1&playsinline=1&rel=0`), ohne IFrame-API. Er (mindestens 200 × 200 px, unverdeckt) entsteht erst bei PLAYING und wird danach aus dem DOM entfernt.
- Der Player läuft im erweiterten Datenschutzmodus (`youtube-nocookie.com`). Ohne Cookies zeigt YouTube keine personalisierte Werbung; ganz ausschließen lässt sich Werbung nicht.
- Ohne IFrame-API meldet der Player weder Videofehler noch blockierte Wiedergabe. Ein automatischer Ersatzsong findet nicht statt (siehe Abschnitt 10).
- Keine Internetverbindung: verständliche Meldung, zurück nach READY, der Song bleibt ungespielt.
- Manueller Start: Countdown von 5 s, damit das Handy vorher abgelegt werden kann.

## 7. Spiellogik

- Einfügen an Position `i` ist richtig, wenn das Jahr links davon `<=` und das Jahr rechts davon `>=` dem Songjahr ist.
- Songs werden gleichverteilt aus den ungespielten Einträgen der gewählten Jahrzehnte gezogen.
- Gewinner ist, wer zuerst `targetCards` Karten hat. Sind keine Songs mehr übrig, gewinnt der höchste Punktestand, bei Gleichstand unentschieden.

## 8. Speicherung und Offline

- Nach jedem Zustandswechsel wird `Game` gespeichert.
- Nach einem Neuladen: PLAYING, WAITING_FOR_FLIP und WAITING_FOR_FLIP_BACK werden zu READY mit demselben `currentSong`.
- Der Service Worker speichert App und `songs.json`, nicht YouTube.
- Seite und `songs.json`: erst Netz, sonst Cache. Gebaute Dateien unter `assets/` (Name mit Hash): erst Cache.
- Beim Installieren werden Seite, `songs.json`, Manifest, Icons und die von der Seite verwendeten gebauten Dateien gespeichert. Nicht mehr verwendete gebaute Dateien werden nach einem Update entfernt.
- Der Service Worker wird nur im Build registriert, nicht im Entwicklungsserver.
- Manifest: `display: standalone`, Hochformat, Icons 192 und 512 px (auch maskierbar).

## 9. Tests

- **Unit:** Zustandsübergänge, Platzierung (auch gleiche Jahre), Gewinner, Songauswahl ohne Wiederholung, Katalogprüfung, Lageerkennung mit simulierten Werten.
- **Integration:** Speichern und Wiederherstellen. `replaceSong` (Ersatzsong) ist getestet, wird aber derzeit nicht ausgelöst.
- **Am Gerät:** AC-003, AC-004, AC-012, AC-014, AC-015.

## 10. Offen

- Ohne Sensor kann beim manuellen Stopp der Videotitel sichtbar werden (FR-007 nicht vollständig erfüllbar).
- Vereinbarkeit mit den YouTube-Richtlinien ist rechtlich nicht geklärt.
- Einfaches iframe statt IFrame-API (gewählt, weil die IFrame-API-Einbindung am Gerät Werbung zeigte): nicht abspielbare Videos werden nicht erkannt, FR-005 (Ersatzsong) und AC-011 sind derzeit nicht erfüllt.
