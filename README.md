# topdown-shooter: Grenzposten

Koop-Cyberpunk-Shooter in 3D für den Browser, mit schräger Kamera von oben. Du spielst einen Cyborg, halb Mensch, halb Maschine, und kämpfst dich mit zwei verbündeten Bot-Cyborgs durch ein Level aus drei Sektoren bis zum Endboss. Läuft auf Handy, Tablet und Computer, ohne Installation.

**Spielen:** https://schwarzf.github.io/topdown-shooter/

## Steuerung

**Touch**
- Linker Daumen: laufen
- Roter Feuerstick: antippen zielt automatisch, ziehen zeigt die Zielhilfe, loslassen schießt. Zurück in die Mitte ziehen bricht ab.
- Gelber Super-Stick: füllt sich durch Treffer und funktioniert genauso.
- ⇄-Knopf: zwischen deinen zwei Waffen wechseln

**Computer**
- WASD oder Pfeiltasten: laufen
- Linksklick: zum Mauszeiger schießen, Leertaste: automatisch zielen
- Rechtsklick oder E halten: Super-Zielhilfe, loslassen löst aus
- Q, Tab, Mausrad oder 1/2: Waffe wechseln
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

## Waffen

Jeder Cyborg trägt bis zu zwei Waffen: die seiner Klasse und eine aufgehobene. Am Anfang jedes Sektors liegen zwei Waffen bereit, Brecher und manchmal Wächter lassen welche fallen.

- **Aufheben:** Ist der zweite Platz frei, drüberlaufen. Sind beide belegt, kurz draufstehen bleiben: Dann tauschst du die Waffe in der Hand und lässt die alte liegen.
- **Wechseln:** ⇄-Knopf, Q, Tab, Mausrad oder 1/2. Die Bots wechseln selbst auf die Waffe, die zur Entfernung passt.

| Waffe | Art |
|---|---|
| Pulsgewehr | Dreierstoß mit Leuchtspur |
| Plasma-Schrot | sechs Plasmakugeln im Fächer, stark auf kurze Distanz |
| Railgun | ein schwerer, schneller Schuss auf große Distanz |
| Zwillingsblaster | zwei Laserbolzen |
| Gatling | acht schnelle Schüsse mit Streuung |
| Laserlanze | sofortiger Strahl, durchschlägt alle Gegner in der Linie |
| Raketenwerfer | Rakete mit Rauchspur, explodiert mit Flächenschaden und sprengt Container |
| Tesla-Bogen | Blitz springt auf bis zu drei weitere Gegner und lähmt Maschinen kurz |

## Klänge

Die Waffen klingen nach echten Aufnahmen: Laserschüsse, Explosionen, Metalltreffer, Kraftfelder und Zaps aus Kenneys **Sci-Fi Sounds** und **63 Digital Sound Effects** (CC0, [kenney.nl](https://www.kenney.nl)), bezogen über die CC0-Sammlung [zuujis-cc0/opengameart-kenney-sound-effect](https://github.com/zuujis-cc0/opengameart-kenney-sound-effect). Jede Waffe mischt zwei bis drei Aufnahmen und spielt sie leicht variiert ab, damit Salven nicht monoton klingen. Ist eine Aufnahme noch nicht geladen, springt ein Synthesizer (WebAudio) ein.

Dazu kommen Schläge, Explosionen, Waffenwechsel, Nachladen und Power-ups aus dem [SFX Kit by Wyzowl](https://github.com/wyzowl/sfx-kit). Diese stehen ebenfalls unter **CC0**, bezogen über das npm-Paket `@fastmotion/sfx`. Alle Aufnahmen in `sfx/` sind in MP3 umgewandelt (mono, 96 kbit/s).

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
| `AR_1.glb`, `AR_4.glb`, `AR_6.glb`, `Sniper_1.glb`, `Sniper_3.glb`, `SMG_1.glb`, `Grenade_1.glb`, `Pistol_3.glb` | die acht Waffen | Sci-Fi Modular Gun Pack |

Bezogen über die Sammlung [trebeljahr/quaternius-showcase](https://github.com/trebeljahr/quaternius-showcase). Die Farben werden im Spiel per Code auf den Neon-Stil umgefärbt.

## Aufbau

Alle fremden Dateien mit Lizenz und Herkunft stehen in [`LIZENZEN.md`](LIZENZEN.md).


- `index.html`: Oberfläche, Menü, HUD, Stile
- `vendor/three.min.js`: [three.js](https://threejs.org) 0.187 (MIT-Lizenz, siehe `vendor/three-LICENSE.txt`) samt GLTFLoader, für die 3D-Darstellung
- `game.js`: das ganze Spiel. Die Karte ist das Array `MAP` am Anfang, Wellen stehen in `WAVES`, Werte in `CLASSES`, `ENEMIES` und `DIFF`. Welche Modelldatei zu welcher Figur gehört, steht in `MODEL_FILES`. Bis die Modelle geladen sind (oder falls das Laden scheitert), zeigt das Spiel einfache Ersatzfiguren aus Grundformen (`buildHero`, `buildEnemy`).
- `models/`: 3D-Modelle im glTF-Format (siehe unten)
- `sfx/`: aufgenommene Soundeffekte (siehe Klänge)
- `music.mp3`: Musik

Nach jeder Änderung an `game.js` die Zahl in `<script src="game.js?v=…">` in `index.html` erhöhen, sonst laden Browser womöglich eine alte Version aus dem Zwischenspeicher.
