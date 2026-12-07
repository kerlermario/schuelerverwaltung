# Schülerverwaltung

Programm für Klassen, Noten (bayerisches Schema), Stoffverteilungspläne, Stundenplan, Tagebuch und Notizen.
Läuft im Browser und als App auf dem Handy: https://kerlermario.github.io/schuelerverwaltung/

**Datenschutz:** In diesem Repository liegt nur das Programm. Schülerdaten (`schuelerdaten.json`) werden hier nie hochgeladen – sie bleiben auf dem Gerät und im eigenen OneDrive.

## Dateien

| Datei | Inhalt |
|---|---|
| `index.html` | das komplette Programm (Aussehen, Logik, Handy-Ergänzungen) |
| `sw.js` | Offline-Speicher für die App – bei jeder neuen Version die Versionsnummer `V` erhöhen |
| `manifest.webmanifest`, `icon-*.png` | App-Name und Symbole |
| `tests/rauchtest.js` | automatischer Test mit Beispieldaten (keine echten Schüler) |

## Test vor jeder neuen Version

```
python3 -m http.server 8765
CHROME=/pfad/zu/chrome node tests/rauchtest.js
```

Der Test öffnet alle Reiter am PC und in Handy-Größe, probiert Stundenplan-Änderungen, Doppelstunden, Notenberechnung,
den Abgleich zwischen Geräten (Datei-Modus) und den Schuljahreswechsel aus und meldet jeden Programmfehler.

## Änderungen 7. Dezember 2026

- **Kein stiller Datenverlust mehr beim Laden:** Hat der Browser einen neueren Stand als die geladene Datei, fragt das Programm jetzt bei *jeder* Abweichung nach (bisher nur, wenn sich Klassen oder Schüler unterschieden – neuere Noten konnten verloren gehen).
- **Abgleich PC ↔ Handy im Datei-Modus:** Bleibt das Programm am PC offen, während am Handy gearbeitet und nach OneDrive hochgeladen wird, übernimmt der PC den neuen Stand beim Zurückkehren ins Fenster automatisch. Würde der PC eine inzwischen geänderte Datei überschreiben, fragt er nach und lädt den eigenen Stand vorher als Sicherung herunter.
- **Speichern nacheinander:** Schnell aufeinanderfolgende Änderungen werden nicht mehr gleichzeitig in die Datei geschrieben.
- **Schuljahr einstellbar:** Unter *Einstellungen → Schuljahr* lässt sich 2027/28 (Ferien laut bayerischer Ferienordnung) mit einem Klick übernehmen oder jedes Schuljahr selbst bearbeiten.
- **Handy:** Die Speicherleiste oben ist eingeklappt (Status bleibt sichtbar), Antippen zeigt Öffnen/Laden/Speichern/Sicherung. Höchstens drei Hinweise gleichzeitig.
- **Kleinere Fehler:** Fach/Klasse löschen entfernt auch Stundenplan- und Sporteinträge; Häkchen „mündlich“ und Unterrichtszeiten funktionieren auch bei Namen mit Apostroph.
