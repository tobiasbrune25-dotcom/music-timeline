# Music Timeline (v2.2)

Musikquiz für mehrere Spieler an einem Smartphone: Titel, Interpret und Erscheinungsjahr raten. Eine einzelne HTML-Datei ohne Build, basierend auf der App v0.4, ergänzt um die Umdrehfunktion.

Online: https://tobiasbrune25-dotcom.github.io/music-timeline/

## Punkte pro Song

- Titel richtig: 1 Punkt
- Interpret richtig: 1 Punkt
- Jahr: 5 Punkte, pro Jahr Abweichung 1 Punkt weniger (ab 5 Jahren daneben 0)

Das geschätzte Jahr wird vor dem Aufdecken eingetippt; die App rechnet die Jahrespunkte aus. Titel und Interpret bestätigt die Gruppe nach dem Aufdecken mit zwei Schaltern. Wer zuerst die „Punkte zum Sieg“ (2–50) erreicht, gewinnt.

## Spielmodi

- **Reihum:** Wer dran ist, hört den Song, sagt Titel, Interpret und Jahr laut und tippt das Jahr ein. Dann aufdecken, bestätigen, verbuchen – der Nächste ist dran.
- **Schnellraten:** Der Song läuft für alle. Wer es zuerst weiß, meldet sich; sein Name wird angetippt, dann sein Jahr. Ist nichts richtig (Titel falsch, Interpret falsch und das Jahr 5 oder mehr Jahre daneben), gibt es 5 Punkte Abzug. „Keiner weiß es“ geht ohne Punkte zum nächsten Song.

## Abspielen

Die Musik startet auf zwei Wegen: Handy 0,7 s mit dem Display nach unten hinlegen oder auf die Fläche „▶ Tippen zum Abspielen“ tippen. Die Fläche verdeckt Titel und Video. Der Song läuft bis zum Ende; Zurückdrehen oder „Stoppen“ beendet ihn früher. Auf iPhone und iPad startet Safari Ton nur nach einem Tippen, dort gibt es nur den Weg über die Fläche.

Auf Android spielt die Seite während des Songs zusätzlich einen stillen Ton ab und setzt eigene Medien-Angaben („Music Timeline – Song läuft“), damit Statusleiste und Benachrichtigung nicht den YouTube-Titel zeigen. Ob Chrome diese Angaben statt der des YouTube-Players anzeigt, ist nur auf echten Geräten prüfbar.

## Bedienung (Layout „ein Schritt pro Bildschirm“)

Oben stehen die Punkte als Kacheln und ein Balken mit drei Schritten (Hören, Jahr, Auflösung). Der Hauptknopf sitzt fest unten: „Aufdecken“, danach „+X Punkte · weiter zu …“ (verbucht und wechselt in einem Schritt). „Gespielte Songs“ klappt auf Wunsch auf. Während des Spiels sind Verwaltung und Fußzeile ausgeblendet. Unter `…netlify.app` bleibt unten rechts Platz für das Netlify-Schild des Free-Plans (Klasse `netlify` am `body`).

Die Schwellen stehen in `index.html` (`DOWN_Z`, `DOWN_MS`, `UP_Z`, `UP_MS`). Die Versionsnummer steht oben in der App (`appVersion` in `index.html`) und im Cache-Namen in `sw.js`.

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
- Nicht abspielbare Videos werden nicht automatisch erkannt; „Video geht nicht“ zieht einen neuen Song.
- Eine laufende Partie wird nicht gespeichert.

## Playlists

Beim Spielstart wählt man eine oder mehrere Playlists (und Jahrzehnte). Eingebaut sind „Rock Edition“ (500 Songs) und „Deutsche Charts 70er–heute“ (300 Songs). Unter „Playlists und Songs verwalten“ lassen sich weitere Playlists als JSON importieren (eine Datei = eine neue Playlist), exportieren, umbenennen und löschen. Songs, die in mehreren gewählten Playlists stehen, kommen im Spiel nur einmal vor.

`playlists/charts-deutschland-70er-bis-heute.json` ist die Quelle der eingebauten Chart-Playlist und zeigt das Importformat (`artist`, `title`, `year`, `video`).
