# topdown-shooter: Grenzposten

Ein taktischer 3-gegen-3-Arena-Shooter für den Browser in schräger Draufsicht, spielbar auf Handy, Tablet und Computer. Du und zwei Bots (Blau) kämpft gegen drei Bots (Rot) im Knockout-Modus.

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
| Angriff, automatisch zielen | roten Feuerstick antippen | Leertaste |
| Angriff, gezielt | Feuerstick ziehen (Zielhilfe erscheint), loslassen | Linksklick zum Mauszeiger |
| Super | gelben Super-Stick antippen oder ziehen und loslassen | Rechtsklick oder E halten, loslassen |

Wer einen gezogenen Stick zurück in die Mitte führt und dann loslässt, bricht den Angriff ab.

## Regeln

- **Modus:** Knockout 3 gegen 3, ohne Respawn. Das Team, das in einer Runde übrig bleibt, holt den Punkt, zwei Punkte gewinnen das Match.
- **Giftgas:** Nach 40 Sekunden zieht Gas von den Rändern heran und kostet 900 Leben pro Sekunde.
- **Munition:** drei Ladungen, die sich laufend wieder auffüllen. Es gibt kein Magazin und kein Nachladen per Taste.
- **Heilung:** Wer drei Sekunden weder schießt noch getroffen wird, heilt sich selbst.
- **Super:** lädt sich durch Treffer auf und wird dann über den Super-Stick ausgelöst.
- **Büsche:** Im Busch bist du für Gegner unsichtbar, außer einer steht ganz nah oder du hast gerade geschossen.
- **Kisten:** Granate und Sturmangriff zerstören sie. Zu jeder Runde stehen sie wieder.
- **Schwierigkeit:** Leicht, Normal und Schwer bestimmen Reaktionszeit, Treffsicherheit und Vorhalt der Gegner-Bots.

## Klassen

| Klasse | Leben | Angriff | Super |
|---|---|---|---|
| Sturmschütze | 3600 | Feuerstoß, 3 Kugeln | Granate, fliegt über Mauern |
| Breacher | 5000 | Schrotladung, 6 Kugeln, kurze Reichweite | Sturmangriff, rammt Gegner und Kisten |
| Scharfschütze | 2700 | einzelner harter Schuss, große Reichweite | Durchschlag, geht durch Mauern und Gegner |
| Sanitäter | 3200 | Doppelschuss | Heilfeld für das eigene Team |

Die verbündeten und gegnerischen Bots bekommen zufällige Klassen.

## Aufbau

- `index.html`: Oberfläche (Punktestand, Menü mit Klassenwahl, Endbildschirm) und Styles
- `game.js`: das ganze Spiel. Karte (obere Hälfte, um 180° gespiegelt), Kollision, Projektile, Klassen und Supers, Wegfindung per Breitensuche, Bot-KI, zeilenweises Rendering auf Canvas für die 3/4-Perspektive, Touch- und Maussteuerung, Sound per WebAudio.

Die Karte ist das Array `TOP` am Anfang von `game.js`: `#` Mauer, `x` Kiste, `b` Busch, `B` Spawn Rot, `.` Boden. Die untere Hälfte und der blaue Spawn entstehen automatisch. Klassenwerte stehen im Objekt `CLASSES`.
