# Grenzposten – Hinweise für Claude

3D-Koop-Shooter im Browser (three.js, kein Build-Schritt). Läuft als GitHub Page aus `main`.
Sprache mit dem Nutzer: Deutsch. Er testet auf dem iPad mit Safari (Touch!).

## Regeln
- Direkt auf `main` committen und pushen, keine Pull Requests.
- Nach jeder Änderung an `js/` die Zahl `V` im Lader am Ende von `index.html` erhöhen (Cache-Busting).
- Neue Skriptdatei → in die Liste `F` im Lader eintragen (Reihenfolge = Ladereihenfolge).
- Jede fremde Datei (Modell, Sound, Schrift, Bild) mit Lizenz in `LIZENZEN.md` eintragen. Nur CC0/MIT/OFL o. ä.
- Kein Nachbau bestehender Spiele (Namen, Figuren, Optik).

## Wo steht was (zuerst hier nachsehen, statt alles zu lesen)
Alle Skripte sind klassische Skripte mit `'use strict'` und teilen einen globalen Gültigkeitsbereich:
top-level `const`/`let`/`function` einer Datei sind in allen späteren Dateien sichtbar. `T3` = three.js.

| Datei | Inhalt |
|---|---|
| `js/daten/level.js` | `LEVELS`: Karten (ASCII), Wellen, Stil, Farben, Boss, Track je Einsatz |
| `js/daten/arena.js` | `ARENA` (Flaggenjagd-Karte, `F`/`G` Flaggen, `R` rote Starts), `CTF`, `BUILD`, `JUMP` |
| `js/daten/werte.js` | `CLASSES`, `WEAPONS`, `UPGRADES`, `ENEMIES`, `POWERS`, `DIFF`, `SCORE` – Balancing nur hier |
| `js/spiel/zustand.js` | Spielzustand (`units`, `phase`, `level`, `sector`, `now` …), Karte parsen, Sektoren, Wellen, Upgrade-Menü, Effekte, `later(sec, fn)` (Spielzeit-Timer, pausiert mit) |
| `js/spiel/fortschritt.js` | Profil in localStorage: Rang/EP, Credits, Werkstatt (`PERM`, `applyPerm`), Erfolge (`ACH`), Tagesauftrag; `stat(k)`, `gainXP(n)` |
| `js/spiel/kampf.js` | Schießen, Treffer, `kill`, Punkte, Serien, Sterne, Kisten/Drops, `jump`, `build`, `placeSentry` |
| `js/spiel/ki.js` | Bots (Helden) und Gegner-KI |
| `js/spiel/eingabe.js` | Touch-Sticks, Maus, Tastatur |
| `js/spiel/schleife.js` | `update(dt)`: ein Simulationsschritt |
| `js/grafik/boden.js` | Bodentextur pro Stil (`paintGround`) |
| `js/grafik/szene.js` | Renderer, Licht, Bloom, Hilfen (`part`, `box`, `neon`, `glowSprite`, `disposeTree`), Mauern, `buildLevel3D` |
| `js/grafik/kulisse.js` | Höhenebenen, Rampen, Kulisse je Stil |
| `js/grafik/figuren.js` | Modelle laden, Rigs, Animationen, Waffenmodelle, Upgrade-Optik |
| `js/grafik/bild.js` | Kamera, `draw()`, Partikel, Projektile |
| `js/grafik/wetter.js` | Wetter/Atmosphäre je Stil (`WEATHER`, `buildWeather`, `drawWeather`) – ein Draw Call |
| `js/spiel/gefahren.js` | Sprengfässer (`b`, Gitterwert 3), Starkstromfelder (`z`), Reparaturstationen (`h`): Werte `HAZ`, Logik, Bot-Hilfen, 3D. Lädt nach der Grafik |
| `js/spiel/flagge.js` | Flaggenjagd: `startCTF`, `ctfUpdate`, Bot-Ziele `ctfGoal`, Flaggen-3D (`drawFlags`). Lädt nach der Grafik |
| `js/ui/overlay.js` | 2D-Canvas über dem Bild (Lebensbalken, Zahlen, Sticks) |
| `js/ui/hud.js` | HUD, Menü, Ausrüstung, Buff-Anzeige |
| `js/audio/klang.js` | Soundeffekte (Samples + Synth), `sfx()`, `cue()`, Hall, Ducking |
| `js/audio/musik.js` | Musik-Streaming über zwei `<audio>`-Decks mit Überblendung |
| `js/start.js` | Hauptschleife, Test-API `window.__grenzposten` |

Teams: `team` 'A' = Blau (Spieler), 'B' = Gegner bzw. Rot. `heroes()` = nur blaue Helden, `allHeroes()` = alle, `opps(u)`/`mates(u)` teamneutral. `mode` = 'koop' | 'ctf'.

Typische Aufgaben:
- Neue Waffe/Klasse/Gegner/Upgrade → Eintrag in `werte.js` (+ ggf. Modell in `models/`, Sound in `klang.js`).
- Neuer Einsatz → Eintrag in `LEVELS` (`level.js`), Stil ggf. in `boden.js`/`kulisse.js`, Bild in `img/`, Track `music_lvN.mp3`.
- Objekte, die zur Laufzeit entfernt werden, mit `disposeTree()` freigeben (Materialien werden oft geklont).
- Spiellogik-Verzögerungen mit `later()` statt `setTimeout` (läuft mit Pause und Neustart korrekt).
- Leistung: Schatten werden in `draw()` nur jedes 2./3. Bild neu berechnet (`shadowMap.autoUpdate = false`); Einheiten außerhalb von `viewR` werden nicht animiert. Bloom nur auf `gfx === 2`; Touch: 60-fps-Deckel (`start.js`), geringere Pixeldichte (`resize()` in `bild.js`). Pro Bild keine neuen Arrays: `prune()` statt `filter`, `heroes()`/`allHeroes()` sind zwischengespeichert (nur lesen). Viele gleiche Objekte als `InstancedMesh`. Messen: Draw Calls mit `renderer.info` (siehe `tools/test/`-Skripte als Vorlage).

## Prüfen
Einmalig im Repo: `npm i --no-save eslint@9 globals` (Playwright + Chromium sind in der Cloud-Umgebung vorinstalliert).
- `node tools/test/lint.js` – alle Skripte gemeinsam: undefinierte Namen, ungenutzte Variablen. Muss 0 Fehler, 0 Hinweise ergeben.
- `node tools/test/smoke.js` – jeden Einsatz starten, kurz spielen, Boss-Arena (~1 min).
- `node tools/test/lauf.js <einsatz 0–4>` – Bots spielen einen ganzen Einsatz samt Boss (mehrere Minuten).
- `node tools/test/flagge.js` – Bots spielen eine ganze Flaggenjagd (lange, im Hintergrund starten).
Die Tests starten selbst einen lokalen Server und beschleunigen die Spielzeit. Auf echten Geräten ist nichts getestet – das dem Nutzer so sagen.

## Musik
`tools/musik/` erzeugt die Tracks für Einsatz 2–5 synthetisch (siehe Kopf von `komponist.js`).
