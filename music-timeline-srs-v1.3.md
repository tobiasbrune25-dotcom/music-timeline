# Requirements Specification
## Music Timeline – Rock Edition

**Dokumenttyp:** Software Requirements Specification (SRS)
**Entwicklungsansatz:** Spec-Driven Development (SDD)
**Version:** 1.3
**Status:** Entwurf als Entwicklungsgrundlage

## Änderungen in Version 1.3

- Genre ist vorerst optional, gefiltert wird nach Jahrzehnten (FR-002, FR-003). Das Feld `featured50` wird ignoriert.

## Änderungen in Version 1.2

- 1980er-Titel werden zunächst nicht benötigt (FR-004).

## Änderungen in Version 1.1

- Ablauf korrigiert: erst platzieren, dann Auflösung (FR-006, FR-007, FR-009, FR-010, UI-003, ARCH-003, AC-004).
- Gewertet wird nur die Position; das exakte Jahr muss nicht genannt werden (FR-009).
- Jeder Spieler erhält eine Startkarte (FR-008).
- Spielende bei Erreichen der Zielkartenzahl, Standard 10 (FR-002, FR-011).
- Wiedergabe höchstens 60 Sekunden (FR-005).
- Player wird nur während der Wiedergabe erzeugt (FR-005).

---

# 1. Projektbeschreibung

## 1.1 Zielsetzung

Entwicklung einer webbasierten Musikquiz-App, die das Spielprinzip einer chronologischen Musik-Timeline umsetzt.

Die Anwendung orientiert sich am Spielprinzip von HITSTER, ist jedoch eine eigenständige Implementierung mit eigener Benutzeroberfläche, eigener Musikauswahl und eigener Spiellogik.

Die Spieler müssen anhand eines abgespielten Musiktitels dessen Erscheinungszeit einschätzen und ihn an der richtigen chronologischen Position in ihrer persönlichen Musik-Timeline platzieren.

## 1.2 Zielplattform

- Primärplattform: Android-Smartphones
- Nutzung über einen mobilen Browser
- Installierbarkeit als Progressive Web App (PWA)
- Optimierung für die gemeinsame Nutzung eines Smartphones durch mehrere Spieler
- Keine native Android-App erforderlich

## 1.3 Grundprinzip

Ein Smartphone wird von mehreren Spielern gemeinsam verwendet.

Während der Musikwiedergabe liegt das Smartphone mit dem Display nach unten auf dem Tisch. Dadurch können die Spieler keine Titelinformationen sehen.

Die Wiedergabe wird durch das Erkennen der Display-nach-unten-Position gestartet.

Nach dem Zurückdrehen stoppt die Musik. Der Spieler platziert den Titel, ohne Titelinformationen zu sehen. Erst nach der Bestätigung wird die Lösung angezeigt.

---

# 2. Funktionale Anforderungen

## FR-001: Spielmodus

Die Anwendung muss einen lokalen Mehrspielermodus bereitstellen.

- Mindestens zwei Spieler.
- Spieleranzahl darf bei Spielbeginn festgelegt werden.
- Spielernamen müssen individuell eingegeben werden können.
- Gespielt wird reihum auf einem gemeinsamen Smartphone.
- Der aktuelle Spieler muss jederzeit erkennbar sein.
- Spielstand und Spielergebnisse müssen während der Partie erhalten bleiben.

## FR-002: Spielstart

Vor Spielbeginn muss eine Konfiguration möglich sein.

- Spielernamen
- Anzahl der Spieler
- Zielkartenzahl (Standard: 10)
- Musikepochen (Jahrzehnte)
- Optional: Schwierigkeitsgrad

Nach Bestätigung wird eine neue Partie gestartet.

## FR-003: Musikauswahl

Die App muss zufällig einen Titel aus einem hinterlegten Musikkatalog auswählen.

Für jeden Musiktitel müssen mindestens folgende Daten verfügbar sein:

- Eindeutige Song-ID
- Interpret
- Titel
- Erscheinungsjahr
- YouTube-Video-ID beziehungsweise geeignete Audioquelle
- Optional: Genre, Album und weitere Metadaten

Ein Titel darf innerhalb einer Partie nicht erneut ausgewählt werden. Das gilt auch für Startkarten.

Die Musikauswahl muss unabhängig von der Reihenfolge des Musikkatalogs erfolgen.

## FR-004: Musikdatenbank

Die Anwendung muss eine erweiterbare Musikdatenbank unterstützen.

- Mindestens 500 Musiktitel als Ausgangsbasis.
- Schwerpunkt auf Rock, Alternative, Indie und verwandten Genres.
- Besonders berücksichtigt werden die 1990er- und 2000er-Jahre. 1980er-Titel werden zunächst nicht benötigt.
- Erweiterbarkeit auf weitere Musikrichtungen und Erscheinungsjahre.

Die Musikdatenbank muss unabhängig vom Programmcode gepflegt werden können, beispielsweise über JSON oder CSV.

Die Anwendung muss fehlerhafte oder unvollständige Datensätze erkennen und überspringen können.

## FR-005: Musikquelle und Wiedergabe

Primäre vorgesehene Musikquelle ist YouTube über einen offiziellen eingebetteten Player.

- Die Musik muss innerhalb der App abgespielt werden.
- Der Spieler darf vor der Auflösung keine Titelinformationen sehen.
- Die Wiedergabe muss über eine eindeutige Song-ID dem jeweiligen Datenbankeintrag zugeordnet sein.
- Der Player wird erst nach erkannter Display-nach-unten-Position (oder manuellem Start) erzeugt.
- Beim Zurückdrehen (oder manuellen Stopp) wird der Player vollständig entfernt.
- Die Wiedergabe endet spätestens nach 60 Sekunden (konfigurierbar).
- Die Wiedergabe muss manuell abgebrochen werden können.
- Fehlerhafte oder nicht verfügbare Videos müssen erkannt werden.
- Bei einem Wiedergabefehler muss ein anderer Titel ausgewählt werden, ohne Nachteil für den Spieler.

**Technische Einschränkung:** Die Einbindung muss die offiziellen YouTube-Player- und Entwicklerbedingungen einhalten. Der Player darf nicht verdeckt, überlagert oder außerhalb des sichtbaren App-Bereichs versteckt werden. Ob die Wiedergabe mit dem Display nach unten zulässig ist, ist offen (siehe Abschnitt 9).

Die App darf keine nicht autorisierte Hintergrund-Audiowiedergabe implementieren.

## FR-006: Lageerkennung des Smartphones

Die Anwendung muss die Lage des Smartphones mithilfe der verfügbaren Bewegungssensoren erkennen.

Zielverhalten:

1. Die App zeigt den aktuellen Spieler und die Aufforderung zum Umdrehen.
2. Das Smartphone wird mit dem Display nach unten auf den Tisch gelegt.
3. Die Anwendung erkennt die Display-nach-unten-Position.
4. Die Musikwiedergabe startet automatisch.
5. Die Wiedergabe läuft bis zum Zurückdrehen, höchstens 60 Sekunden.
6. Das Smartphone wird wieder umgedreht.
7. Die Anwendung erkennt die neue Lage, stoppt die Wiedergabe und zeigt die Platzierungsansicht ohne Titelinformationen.

Technische Anforderungen:

- Verwendung der verfügbaren Device-Orientation- beziehungsweise Device-Motion-Schnittstellen.
- Berücksichtigung der Sensorverfügbarkeit und Browserberechtigungen.
- Berücksichtigung unterschiedlicher Geräteausrichtungen.
- Vermeidung mehrfacher Startbefehle durch schwankende Sensorwerte.
- Konfigurierbare Erkennungsschwelle.
- Kurze Stabilitätszeit, bevor eine Lageänderung als gültig erkannt wird.

Die Anwendung muss einen manuellen Start und Stopp anbieten, falls die Sensorerkennung nicht verfügbar ist.

## FR-007: Verbergen der Titelinformationen

Vom Beginn der Runde bis zur Bestätigung der Platzierung dürfen folgende Informationen nicht sichtbar sein:

- Interpret
- Songtitel
- Erscheinungsjahr
- Album
- Cover
- Sonstige Hinweise auf den gesuchten Titel

Die Anwendung muss sicherstellen, dass diese Informationen nicht versehentlich in der Spieloberfläche, in Tooltips oder Benachrichtigungen erscheinen.

## FR-008: Chronologische Timeline

Jeder Spieler erhält eine eigene chronologische Timeline.

- Zu Beginn erhält jeder Spieler eine zufällige Startkarte mit sichtbarem Interpret, Titel und Jahr. Sie wird nicht abgespielt.
- Die Startkarte zählt zur Zielkartenzahl.
- Der Spieler wählt für jeden neuen Titel eine Position vor, zwischen oder nach den vorhandenen Karten.
- Die Wahl muss vor der Bestätigung geändert werden können.
- Die App muss die Einordnung überprüfen.
- Bei Titeln aus demselben Jahr gilt jede Position innerhalb dieses Jahres als richtig.
- Richtig platzierte Titel bleiben in der Timeline, falsch platzierte werden verworfen.
- Die richtige chronologische Position muss nachvollziehbar angezeigt werden.

## FR-009: Antwort und Bewertung

Erst nach Bestätigung der Platzierung wird die Lösung angezeigt.

- Richtige Position: ein Punkt, die Karte wird Teil der Timeline.
- Falsche Position: kein Punkt, die Karte wird nicht übernommen.
- Das exakte Erscheinungsjahr muss nicht genannt werden.

Das Ergebnis wird dem aktuellen Spieler zugeordnet.

## FR-010: Spielablauf

1. Anzeige des aktuellen Spielers.
2. Auswahl eines zufälligen Titels.
3. Aufforderung, das Smartphone umzudrehen.
4. Erkennung der Display-nach-unten-Position.
5. Start der Musikwiedergabe.
6. Zurückdrehen, Ende der Wiedergabe.
7. Spieler wählt die Position in seiner Timeline und bestätigt.
8. Anzeige der Lösung.
9. Bewertung und Aktualisierung des Spielstands.
10. Übergabe an den nächsten Spieler.

## FR-011: Spielende

Die Partie endet sofort, wenn ein Spieler die Zielkartenzahl erreicht (Standard: 10, einschließlich Startkarte). Sie endet auch, wenn keine ungespielten Titel mehr verfügbar sind.

Die App zeigt:

- Endstand aller Spieler
- Punkte je Spieler
- Gewinner
- Optional: vollständige Spielhistorie

Gehen die Titel aus und mehrere Spieler führen punktgleich, wird ein Unentschieden ausgewiesen.

---

# 3. Benutzeroberfläche und Bedienung

## UI-001: Mobile First

- Große Bedienelemente
- Gut lesbare Schrift
- Einfache Bedienung mit einer Hand
- Keine unnötigen Navigationsebenen
- Klare Anzeige des aktuellen Spielzustands

## UI-002: Spielansichten

1. Startbildschirm
2. Spielerkonfiguration
3. Spielkonfiguration
4. Spielübersicht
5. Wiedergabeaufforderung
6. Wiedergabestatus
7. Platzierungsansicht
8. Ergebnisansicht
9. Spielabschluss

## UI-003: Wiedergabe- und Platzierungsansicht

Weder während der Wiedergabe noch während der Platzierung darf die App Hinweise auf den gesuchten Titel anzeigen.

Nach dem Zurückdrehen führt die Oberfläche den Spieler zur Platzierung.

## UI-004: Fehlerbehandlung

Verständliche Fehlermeldungen bei:

- Fehlender Internetverbindung
- Fehlender Sensorberechtigung
- Nicht verfügbarer Musikquelle
- Fehler beim Laden eines Titels
- Nicht unterstützter Browserfunktion

---

# 4. Nichtfunktionale Anforderungen

## NFR-001: Performance

- Schneller Start der Anwendung.
- Möglichst kurze Ladezeit zwischen zwei Runden.
- Musikdaten sollen vorab geladen beziehungsweise vorbereitet werden, soweit technisch zulässig.
- Keine unnötigen Netzwerkzugriffe während einer laufenden Runde.

## NFR-002: Zuverlässigkeit

- Ein Musiktitel darf pro Partie nur einmal vorkommen.
- Spielstände dürfen durch versehentliche Seitenaktualisierung nicht verloren gehen.
- Sensorbedingte Mehrfachauslösungen müssen verhindert werden.
- Wiedergabefehler dürfen nicht zum Abbruch der Partie führen.

## NFR-003: Speicherung

- Spielkonfiguration, laufende Partie und Spielergebnisse lokal speichern.
- Keine Registrierung erforderlich.
- Keine Cloud-Anbindung erforderlich.

## NFR-004: Datenschutz

Die Anwendung soll ohne personenbezogene Benutzerkonten auskommen. Spielernamen werden ausschließlich lokal gespeichert und verwendet.

## NFR-005: PWA

Erforderlich:

- Web App Manifest
- Service Worker
- App-Icons
- HTTPS-Betrieb
- Installierbarkeit auf Android

Die App muss ohne Internetverbindung zumindest die lokal gespeicherten Spiel- und Konfigurationsdaten anzeigen können. Die Online-Musikwiedergabe ist davon ausgenommen.

---

# 5. Technische Architektur

## ARCH-001: Frontend

Browserbasierte, modular aufgebaute Anwendung.

Empfohlene Module: Game Engine, Player Management, Music Database, Music Playback, Device Orientation, Timeline Management, Score Management, Local Storage, User Interface.

## ARCH-002: Datenmodell

**Song:** id, artist, title, year, genre, source, sourceId

**Player:** id, name, score, timeline

**Game:** id, players, currentPlayer, currentSong, playedSongs, roundNumber, status, settings

## ARCH-003: Zustandsmodell

Zustände:

- IDLE
- GAME_SETUP
- READY
- WAITING_FOR_FLIP
- PLAYING
- WAITING_FOR_FLIP_BACK (Wiedergabezeit abgelaufen)
- ANSWERING
- EVALUATING
- ROUND_FINISHED
- GAME_FINISHED
- ERROR

Regulärer Rundenverlauf: READY → WAITING_FOR_FLIP → PLAYING → (WAITING_FOR_FLIP_BACK) → ANSWERING → EVALUATING → ROUND_FINISHED → READY oder GAME_FINISHED.

Unzulässige Zustandsübergänge müssen verhindert werden.

## ARCH-004: Persistenz

Lokale Speicherung vorzugsweise über IndexedDB oder LocalStorage. Für größere Musikdatenbanken und erweiterte Spielstände ist IndexedDB zu bevorzugen.

---

# 6. Akzeptanzkriterien

| ID | Testfall | Erwartetes Ergebnis |
|---|---|---|
| AC-001 | Neue Partie starten | Spieler und Konfiguration werden übernommen, jeder erhält eine Startkarte |
| AC-002 | Song auswählen | Zufälliger, noch nicht gespielter Titel wird geladen |
| AC-003 | Smartphone umdrehen | Wiedergabe startet nach stabiler Lageerkennung |
| AC-004 | Smartphone zurückdrehen | Wiedergabe stoppt, Platzierungsansicht ohne Titelinformationen |
| AC-005 | Titelinformationen prüfen | Bis zur Bestätigung keine Informationen sichtbar |
| AC-006 | Song platzieren | Chronologische Position wird korrekt geprüft, auch bei gleichem Jahr |
| AC-007 | Richtige Position | Punkt wird vergeben, Karte bleibt in der Timeline |
| AC-008 | Falsche Position | Kein Punkt, Karte wird verworfen |
| AC-009 | Nächster Spieler | Spielerwechsel erfolgt korrekt |
| AC-010 | Seite aktualisieren | Laufende Partie bleibt erhalten |
| AC-011 | Song nicht verfügbar | Fehler wird erkannt und Ersatzsong geladen |
| AC-012 | Sensor nicht verfügbar | Manueller Start und Stopp sind möglich |
| AC-013 | Zielkartenzahl erreicht | Partie endet, Ergebnis und Gewinner werden korrekt angezeigt |
| AC-014 | PWA installieren | App lässt sich auf Android installieren |
| AC-015 | 60 Sekunden ohne Zurückdrehen | Wiedergabe stoppt, keine Titelinformationen sichtbar |

---

# 7. Entwicklungsphasen nach Spec-Driven Development

| Phase | Inhalt | Ergebnis |
|---|---|---|
| 1 Requirements | Anforderungen analysieren, Unklarheiten klären, priorisieren | Freigegebene SRS |
| 2 Technical Specification | Architektur, Datenmodelle, Schnittstellen, Zustandsmodell, Sensorerkennung, Musikquelle | Technische Spezifikation |
| 3 Implementation Plan | Arbeitspakete, Abhängigkeiten, Testfälle, Reihenfolge | Umsetzungsplan |
| 4 Implementation | Ausschließlich nach freigegebenen Spezifikationen; keine nicht spezifizierten Funktionen | Anwendung |
| 5 Verification | Unit-, Integrations-, Funktions-, Geräte-, Sensor-, Wiedergabe- und PWA-Tests | Nachweis aller Akzeptanzkriterien |
| 6 Release | Bereitstellung, PWA-Build, Installationsanleitung, bekannte Einschränkungen | Release |

---

# 8. Priorisierung

**MUST HAVE:** Lokaler Mehrspielermodus, Musikdatenbank, zufällige Songauswahl, Audio-Wiedergabe, Verbergen der Titelinformationen, Lageerkennung, chronologische Timeline, Antwortprüfung, Punktestand, lokale Speicherung, Android-PWA

**SHOULD HAVE:** Mindestens 500 Songs, Zeitepochenfilter, konfigurierbare Zielkartenzahl, Spielhistorie, manuelle Wiedergabesteuerung, automatische Fehlerbehandlung

**COULD HAVE:** Weitere Musikgenres, erweiterte Spielmodi, individuelle Schwierigkeitsgrade, Import eigener Musikdatenbanken, Export von Spielergebnissen

---

# 9. Offene Punkte vor Implementierungsbeginn

1. **Musikquelle:** Vereinbarkeit der Wiedergabe mit Display nach unten mit den YouTube-Richtlinien klären. Der Umdreh-Prototyp funktioniert technisch auf einem realen Gerät.
2. **Datenprüfung:** Videolinks, Einbettbarkeit und Erscheinungsjahre aller Titel prüfen.
3. **Musikdatenbank:** Sind die 500 Titel die feste Ausgangsbasis, die später erweitert wird?

---

# 10. Definition of Done

Eine Funktion gilt erst dann als abgeschlossen, wenn:

- die zugehörige Anforderung eindeutig erfüllt ist,
- die Implementierung der technischen Spezifikation entspricht,
- die zugeordneten Akzeptanztests erfolgreich sind,
- keine kritischen Fehler bestehen,
- sie auf einem realen Android-Smartphone getestet wurde, sofern sie geräteabhängig ist,
- die Dokumentation aktualisiert wurde.

**Grundsatz:** Die Spezifikation ist die verbindliche Grundlage der Implementierung. Änderungen an Anforderungen müssen zuerst in der Spezifikation dokumentiert und anschließend umgesetzt und getestet werden.
