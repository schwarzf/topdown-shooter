# topdown-shooter: Grenzposten

Ein taktischer Top-down-Shooter für den Browser, spielbar auf Handy, Tablet und Computer. Team Blau (du und zwei Bots) tritt gegen Team Rot an. Wer zuerst 8 Runden gewinnt, gewinnt das Match.

## Spielen

`index.html` im Browser öffnen. Es braucht keinen Build-Schritt und keine Abhängigkeiten, nur `index.html` und `game.js`.

Lokal mit einem kleinen Server, damit es auch das Handy im selben WLAN erreicht:

```bash
python3 -m http.server 8000
```

## Steuerung

| | Handy / Tablet | Computer |
|---|---|---|
| Laufen | linker Daumen (virtueller Joystick) | WASD oder Pfeiltasten |
| Zielen | rechter Daumen | Maus |
| Schießen | rechten Joystick ganz auslenken | Linksklick (gedrückt halten) |
| Nachladen | Button „Laden“ | R |
| Waffe wechseln | Button „Waffe“ | Q, 1 oder 2 |
| Kaufen | Button „Kaufen“ (nur in der Kaufphase) | B |

## Regeln

- **Runden:** 9 Sekunden Kaufphase (eingefroren), danach 1:55 Kampf. Eine Runde endet, wenn ein Team ausgeschaltet ist. Läuft die Zeit ab, gewinnt das Team mit mehr Überlebenden, bei Gleichstand Rot.
- **Geld:** Startguthaben $800. Pro Abschuss gibt es +$300, für einen Rundensieg $3000, für eine Niederlage $1900. Höchstens $16000.
- **Ausrüstung:** Maschinenpistole $1250, Schrotflinte $1800, Sturmgewehr $2700, Präzisionsgewehr $4200, Schutzweste $650. Wer eine Runde überlebt, behält seine Waffen.
- **Sicht:** Jede Figur sieht nur in einem Kegel von etwa 115° nach vorne, dazu ein kleiner Bereich rundherum. Mauern und Kisten blockieren Sicht und Schüsse.
- **Schwierigkeit:** Leicht, Normal und Schwer bestimmen Anzahl, Reaktionszeit und Treffsicherheit der Gegner-Bots.

## Aufbau

- `index.html`: Oberfläche (HUD, Menüs, Kaufmenü, Touch-Buttons) und Styles
- `game.js`: das ganze Spiel. Karte (obere Hälfte, um 180° gespiegelt), Kollision, Raycasting (DDA) für Sicht und Treffer, Wegfindung per Breitensuche, Bot-KI, Rendering auf Canvas mit Sichtkegel, Touch- und Maussteuerung, Sound per WebAudio.

Die Karte ist das Array `TOP` am Anfang von `game.js`: `#` Mauer, `x` Kiste, `A` Spawn Blau, `.` Boden. Die untere Hälfte und der rote Spawn entstehen automatisch.
