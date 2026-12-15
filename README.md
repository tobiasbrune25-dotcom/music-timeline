# Music Timeline – Rock Edition (v0.5)

Musikquiz für mehrere Spieler an einem Android-Smartphone. Eine einzelne HTML-Datei ohne Build, basierend auf der App v0.4, ergänzt um die Umdrehfunktion.

Online: https://tobiasbrune25-dotcom.github.io/music-timeline/

## Ablauf einer Runde

1. Jeder Spieler bekommt zu Beginn eine aufgedeckte Startkarte (zählt nicht als Punkt). Danach zieht die App einen Song und fordert auf, das Handy mit dem Display nach unten abzulegen.
2. Liegt das Display 0,7 s stabil unten, startet der YouTube-Player (`youtube-nocookie.com`).
3. Zurückdrehen stoppt den Song, sonst läuft er bis zum Ende.
4. Der Spieler tippt in seiner Zeitleiste (eine Spalte pro Jahrzehnt, waagerecht scrollbar) auf „＋ hier einordnen“; danach erscheinen Titel, Interpret und Jahr.

Ohne Bewegungssensor: „Manuell starten (5 s)“ und „Stoppen“.

Auf iPhone und iPad startet Safari Ton nur nach einem Tippen. Dort erscheint der Player sofort, verdeckt von „▶ Tippen zum Abspielen“; der Tipp geht direkt an YouTube. Weil Titel und Video verdeckt bleiben, muss das Handy nicht umgedreht werden: Der Song läuft bis zum Ende, bis „Stoppen“ oder bis er eingeordnet wird.

Die Schwellen stehen in `index.html` (`DOWN_Z`, `DOWN_MS`, `UP_Z`, `UP_MS`).

## Dateien

| Datei | Inhalt |
|---|---|
| `index.html` | Die ganze App mit beiden eingebauten Playlists (800 Titel mit YouTube-Links) |
| `sw.js` | Service Worker: Seite erst aus dem Netz, sonst aus dem Speicher; nie YouTube |
| `manifest.webmanifest`, `icon-vinyl-*.png`, `apple-touch-icon-vinyl.png` | Installation als App |
| `docs/` | Anforderungen (SRS 1.3) und die technische Spezifikation der früheren TypeScript-Version (in der Git-Historie bis Commit `fead45b`) |

## Ändern und veröffentlichen

Dateien bearbeiten, dann:

```powershell
git add -A
git commit -m "…"
git push
```

Der Workflow `Deploy` veröffentlicht die Dateien unverändert auf GitHub Pages.

## Auf dem Android-Handy installieren

1. Die Adresse in Chrome öffnen.
2. Menü (⋮) → **App installieren** bzw. **Zum Startbildschirm hinzufügen**.

Nach einem Update: App schließen und mit Internet neu starten.

## Bekannte Einschränkungen

- Die Vereinbarkeit der Wiedergabe mit Display nach unten mit den YouTube-Richtlinien ist nicht geklärt.
- Nicht abspielbare Videos werden nicht automatisch erkannt; „Song überspringen“ hilft.
- Eine laufende Partie wird nicht gespeichert.

## Playlists

Beim Spielstart wählt man eine oder mehrere Playlists (und Jahrzehnte). Eingebaut sind „Rock Edition“ (500 Songs) und „Deutsche Charts 70er–heute“ (300 Songs). Unter „Playlists und Songs verwalten“ lassen sich weitere Playlists als JSON importieren (eine Datei = eine neue Playlist), exportieren, umbenennen und löschen. Songs, die in mehreren gewählten Playlists stehen, kommen im Spiel nur einmal vor.

`playlists/charts-deutschland-70er-bis-heute.json` ist die Quelle der eingebauten Chart-Playlist und zeigt das Importformat (`artist`, `title`, `year`, `video`).
