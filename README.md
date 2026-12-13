# Music Timeline – Rock Edition

Musikquiz für mehrere Spieler an einem Android-Smartphone. Grundlage: `music-timeline-srs-v1.3.md` und `music-timeline-tech-spec.md`.

## Entwickeln

Voraussetzung: Node.js (LTS).

```powershell
npm ci
npm test
npm run dev
```

`npm run build` erzeugt die fertige App in `dist/`. Der Service Worker ist nur im Build aktiv, nicht in `npm run dev`.

## Veröffentlichen auf GitHub Pages

Einmalig:

1. Git installieren: `winget install --id Git.Git -e`, danach das Terminal neu öffnen.
2. Auf github.com ein neues Repository anlegen, z. B. `music-timeline`, ohne README.
   Mit einem kostenlosen Konto muss es öffentlich sein, damit Pages funktioniert.
3. Im Projektordner:

   ```powershell
   git init -b main
   git add .
   git commit -m "Music Timeline"
   git remote add origin https://github.com/<name>/music-timeline.git
   git push -u origin main
   ```

4. Im Repository unter **Settings → Pages → Build and deployment → Source** „GitHub Actions“ wählen.
5. Unter **Actions** den Lauf „Deploy“ abwarten (bei Bedarf mit „Run workflow“ neu starten).
   Danach ist die App erreichbar unter `https://<name>.github.io/music-timeline/`.

Jede weitere Änderung: `git add .`, `git commit -m "…"`, `git push`. Der Workflow testet, baut und veröffentlicht automatisch; schlägt ein Test fehl, wird nichts veröffentlicht.

## Auf dem Android-Handy installieren

1. Die Adresse in Chrome öffnen.
2. Menü (⋮) → **App installieren** bzw. **Zum Startbildschirm hinzufügen**.
3. Die App vom Startbildschirm starten. Ohne Internet zeigt sie den gespeicherten Spielstand; Musik braucht Internet.

Nach einem Update lädt die App die neue Version beim nächsten Start mit Internetverbindung.

## Gerätetests

Am Handy zu prüfen (SRS Abschnitt 6):

| ID | Prüfen |
|---|---|
| AC-003 | Handy mit Display nach unten ablegen: Musik startet nach kurzer Zeit |
| AC-004 | Zurückdrehen: Musik stoppt, Platzierung ohne Titelangaben |
| AC-012 | Ohne Sensor (z. B. am Laptop): „Manuell starten“ und „Stoppen“ funktionieren |
| AC-014 | App lässt sich installieren und vom Startbildschirm starten |
| AC-015 | 60 Sekunden liegen lassen: Musik stoppt von selbst, keine Titelangaben sichtbar |

Die Schwellen der Lageerkennung stehen in `src/device/orientation.ts`.

## Bekannte Einschränkungen

- Die Vereinbarkeit der Wiedergabe mit Display nach unten mit den YouTube-Richtlinien ist nicht geklärt (SRS Abschnitt 9).
- Die Seite ist öffentlich erreichbar, auch die Songliste mit den YouTube-Links.
- Ohne Sensor kann beim manuellen Stopp kurz der Videotitel sichtbar werden.
