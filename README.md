# topdown-shooter: Grenzposten

Koop-Cyberpunk-Shooter in 3D für den Browser, mit schräger Kamera von oben. Du spielst einen Cyborg, halb Mensch, halb Maschine, und kämpfst dich mit zwei verbündeten Bot-Cyborgs durch ein Level aus drei Sektoren bis zum Endboss. Läuft auf Handy, Tablet und Computer, ohne Installation.

**Spielen:** https://schwarzf.github.io/topdown-shooter/

## Steuerung

**Touch**
- Linker Daumen: laufen
- Roter Feuerstick: antippen zielt automatisch, ziehen zeigt die Zielhilfe, loslassen schießt. Zurück in die Mitte ziehen bricht ab.
- Gelber Super-Stick: füllt sich durch Treffer und funktioniert genauso.

**Computer**
- WASD oder Pfeiltasten: laufen
- Linksklick: zum Mauszeiger schießen, Leertaste: automatisch zielen
- Rechtsklick oder E halten: Super-Zielhilfe, loslassen löst aus
- M: Musik an oder aus

## Ablauf

1. **Sektor 1: Zugang.** Drei Gegnerwellen.
2. **Sektor 2: Anlage.** Drei Wellen plus fest eingebaute Geschütztürme.
3. **Sektor 3: Der Kern.** Endboss KERN-Koloss.

Ist ein Sektor gesäubert, öffnet sich das Energietor zum nächsten. Ein Pfeil zeigt den Weg. Der nächste Sektor startet, sobald jemand aus dem Team durchs Tor geht.

## Koop

- Wer keine Lebenspunkte mehr hat, ist **ausgeschaltet**, nicht tot. Bleibt ein Teammitglied 2,5 Sekunden daneben stehen, ist er mit 40 % Leben wieder dabei. Die Bots machen das von selbst, wenn kein Gegner zu nah ist.
- Das Nanofeld des Supports belebt Ausgeschaltete darin sofort.
- Sind alle drei gleichzeitig ausgeschaltet, ist der Einsatz gescheitert. Dann kannst du ab dem letzten Sektor wiederholen.
- Wer drei Sekunden nicht kämpft, heilt sich selbst. Munition lädt laufend nach (3 Balken).
- Besiegte Gegner lassen manchmal Power-ups fallen: rot Schaden, blau Tempo, gelb Schild.

## Cyborgs

| Cyborg | Rolle | Leben | Angriff | Super |
|---|---|---|---|---|
| Vektor | Sturm | 3600 | Pulsgewehr, Dreierstoß | EMP-Granate: fliegt über Deckung, lähmt Maschinen, sprengt Container |
| Bollwerk | Tank | 5400 | Plasma-Schrot | Rammstoß durch Gegner und Container |
| Optik | Präzision | 2800 | Railgun | Durchschlag durch Wände und Gegner |
| Nano | Support | 3300 | Doppelschuss | Nanofeld: heilt und belebt wieder |

Deine beiden Mitstreiter Echo und Kobalt bekommen zufällig zwei der anderen Klassen.

## Gegner

- **Drohne:** schnell, schwach, einzelne Schüsse
- **Wächter:** Feuerstöße aus drei Schüssen, hält Abstand
- **Brecher:** schwerer Nahkämpfer. Vor seinem Sturmangriff leuchtet ein roter Streifen auf dem Boden: rechtzeitig zur Seite!
- **Geschütz:** fest eingebaut, schießt Salven und braucht danach eine Pause
- **KERN-Koloss:** Endboss mit drei Phasen. Gezielte Salven und Kugelringe, ab Phase 2 Spiralen und Verstärkung, in Phase 3 zusätzlich ein Sturmangriff.

Die Schwierigkeit verändert Leben, Schaden und Anzahl der Gegner sowie deren Zielgenauigkeit.

## Musik

„Relentless Drive“, ein Hardstyle-Track mit 150 BPM, erzeugt mit Lyria (`music.mp3`). Läuft in Schleife über WebAudio.

## 3D-Modelle

Alle Modelle in `models/` stammen von [Quaternius](https://quaternius.com) und stehen unter **CC0** (gemeinfrei, keine Namensnennung nötig, wir nennen sie trotzdem gern):

| Datei | Verwendung | Paket |
|---|---|---|
| `Character.glb` | Cyborgs (Spieler und Bots) | Cyberpunk Game Kit |
| `Enemy_Flying_Gun.glb` | Drohne | Cyberpunk Game Kit |
| `Enemy_2Legs_Gun.glb` | Wächter | Cyberpunk Game Kit |
| `Enemy_Large.glb` | Brecher | Cyberpunk Game Kit |
| `Turret_GunDouble.glb` | Geschützturm | Cyberpunk Game Kit |
| `Stan.glb` | Endboss KERN-Koloss | Animated Mech Pack |
| `AR_1.glb`, `AR_4.glb`, `Sniper_1.glb`, `SMG_1.glb` | Waffen der vier Klassen | Sci-Fi Modular Gun Pack |

Bezogen über die Sammlung [trebeljahr/quaternius-showcase](https://github.com/trebeljahr/quaternius-showcase). Die Farben werden im Spiel per Code auf den Neon-Stil umgefärbt.

## Aufbau

- `index.html`: Oberfläche, Menü, HUD, Stile
- `vendor/three.min.js`: [three.js](https://threejs.org) 0.187 (MIT-Lizenz, siehe `vendor/three-LICENSE.txt`) samt GLTFLoader, für die 3D-Darstellung
- `game.js`: das ganze Spiel. Die Karte ist das Array `MAP` am Anfang, Wellen stehen in `WAVES`, Werte in `CLASSES`, `ENEMIES` und `DIFF`. Welche Modelldatei zu welcher Figur gehört, steht in `MODEL_FILES`. Bis die Modelle geladen sind (oder falls das Laden scheitert), zeigt das Spiel einfache Ersatzfiguren aus Grundformen (`buildHero`, `buildEnemy`).
- `models/`: 3D-Modelle im glTF-Format (siehe unten)
- `music.mp3`: Musik

Nach jeder Änderung an `game.js` die Zahl in `<script src="game.js?v=…">` in `index.html` erhöhen, sonst laden Browser womöglich eine alte Version aus dem Zwischenspeicher.
