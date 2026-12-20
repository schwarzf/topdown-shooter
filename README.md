# topdown-shooter: Grenzposten

Ein taktischer 3-gegen-3-Arena-Shooter für den Browser in schräger Draufsicht, spielbar auf Handy, Tablet und Computer. Du und zwei Bots (Blau) kämpft gegen drei Bots (Rot), im Modus Nachschub oder Knockout.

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

## Modi

- **Nachschub** (Standard): Wiedereinstieg 3 Sekunden nach dem Ausschalten. In der Kartenmitte erscheinen laufend Nachschubkisten. Wer ausgeschaltet wird, lässt alle seine Kisten fallen. Hält ein Team mindestens 10 Kisten und mehr als der Gegner 15 Sekunden lang, gewinnt es das Match.
- **Knockout:** ohne Wiedereinstieg. Das Team, das übrig bleibt, holt die Runde, zwei Runden gewinnen. Nach 40 Sekunden zieht Giftgas von den Rändern heran und kostet 900 Leben pro Sekunde.

## Regeln

- **Munition:** drei Ladungen, die sich laufend wieder auffüllen. Es gibt kein Magazin und kein Nachladen per Taste.
- **Projektile** fliegen sichtbar und so langsam, dass man ihnen ausweichen kann. Auf Distanz muss man vorhalten.
- **Heilung:** Wer drei Sekunden weder schießt noch getroffen wird, heilt sich selbst.
- **Super:** lädt sich durch Treffer auf und wird dann über den Super-Stick ausgelöst.
- **Power-ups** erscheinen alle 12 Sekunden an festen Plätzen: rot Schaden +35 %, blau Tempo +30 % (je 8 Sekunden), gelb ein Schild über 1500 Leben (10 Sekunden).
- **Büsche:** Im Busch bist du für Gegner unsichtbar, außer einer steht ganz nah oder du hast gerade geschossen.
- **Kisten aus Holz:** Granate und Sturmangriff zerstören sie. Zu jeder Runde stehen sie wieder.
- **Schwierigkeit:** Leicht, Normal und Schwer bestimmen Reaktionszeit, Treffsicherheit, Vorhalt und wie taktisch die Gegner-Bots spielen.

## Bots

Die Bots nehmen geschwächte Gegner und Kistenträger bevorzugt und gemeinsam ins Visier, verfolgen fast besiegte Gegner, suchen ohne Munition oder mit wenig Leben Deckung, lauern in Büschen, holen sich Power-ups und sammeln Kisten. Mit vielen Kisten ziehen sie sich zurück.

## Spielgefühl

Treffer-Blitz und Rückstoß, Treffersounds, Bildschirmwackeln (aus bei „Bewegung reduzieren“), Mündungsfeuer, Patronenhülsen, Splitter und Staub, kurze Zeitlupe beim eigenen Super, roter Bildrand bei wenig Leben und eine Statistik am Ende des Matches.

## Klassen

| Klasse | Leben | Angriff | Super |
|---|---|---|---|
| Sturmschütze | 3600 | Feuerstoß, 3 Kugeln | Granate, fliegt über Mauern |
| Breacher | 5000 | Schrotladung, 6 Kugeln, kurze Reichweite | Sturmangriff, rammt Gegner und Kisten |
| Scharfschütze | 2700 | einzelner harter Schuss, große Reichweite | Durchschlag, geht durch Mauern und Gegner |
| Sanitäter | 3200 | Doppelschuss | Heilfeld für das eigene Team |

Die verbündeten und gegnerischen Bots bekommen zufällige Klassen.

## Musik

Der Hardstyle-Track „Relentless Drive“ (`music.mp3`, 150 BPM, instrumental, rund 68 Sekunden) wurde mit Googles Musikmodell Lyria 4 erzeugt. Er startet mit dem Match, läuft nahtlos in Schleife und lässt sich oben rechts über „Musik“ oder am Computer mit der Taste M ein- und ausschalten. Die Einstellung bleibt gespeichert.

## Aufbau

- `index.html`: Oberfläche (Punktestand, Menü mit Klassen-, Modus- und Gegnerwahl, Endbildschirm) und Styles
- `music.mp3`: Hintergrundmusik
- `game.js`: das ganze Spiel. Karte (obere Hälfte, um 180° gespiegelt), Kollision, Projektile, Klassen und Supers, Wegfindung per Breitensuche, Bot-KI, zeilenweises Rendering auf Canvas für die 3/4-Perspektive, Touch- und Maussteuerung, Sound per WebAudio.

Die Karte ist das Array `TOP` am Anfang von `game.js`: `#` Mauer, `x` Kiste, `b` Busch, `B` Spawn Rot, `.` Boden. Die untere Hälfte und der blaue Spawn entstehen automatisch. Klassenwerte stehen im Objekt `CLASSES`, Power-ups in `POWERS`, Modi in `MODES`. Wird `game.js` geändert, muss die Versionsnummer in `index.html` (`game.js?v=…`) erhöht werden, damit Browser keine alte Fassung aus dem Cache laden.
