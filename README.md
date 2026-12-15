# Music Timeline – Rock Edition (v0.5)

Musikquiz für mehrere Spieler an einem Android-Smartphone. Eine einzelne HTML-Datei ohne Build, basierend auf der App v0.4, ergänzt um die Umdrehfunktion.

Online: https://tobiasbrune25-dotcom.github.io/music-timeline/

## Ablauf einer Runde

1. Jeder Spieler bekommt zu Beginn eine aufgedeckte Startkarte (zählt nicht als Punkt). Danach zieht die App einen Song.
2. Die Musik startet auf zwei Wegen: Handy 0,7 s mit dem Display nach unten hinlegen oder auf die Fläche „▶ Tippen zum Abspielen“ tippen. Die Fläche verdeckt Titel und Video, auch während der Song läuft.
3. Der Song läuft bis zum Ende. Zurückdrehen (nach dem Hinlegen) oder „Stoppen“ beendet ihn früher.
4. Der Spieler tippt in seiner Zeitleiste (eine Spalte pro Jahrzehnt, waagerecht scrollbar) auf „＋ hier einordnen“; danach erscheinen Titel, Interpret und Jahr.

Auf iPhone und iPad startet Safari Ton nur nach einem Tippen direkt in den Player. Dort gibt es nur den Weg über die Fläche; Umdrehen ist nicht nötig, weil Titel und Video verdeckt bleiben.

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
