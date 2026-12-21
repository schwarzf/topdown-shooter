# topdown-shooter: Grenzposten

Koop-Cyberpunk-Shooter in 3D für den Browser, mit schräger Kamera von oben. Du spielst einen Cyborg, halb Mensch, halb Maschine, und kämpfst dich mit zwei verbündeten Bot-Cyborgs durch fünf Einsätze mit je drei Sektoren und einem Endboss. Nach jedem Sektor wählst du ein Upgrade. Dazu gibt es die **Flaggenjagd**: 3 gegen 3 in einer eigenen Arena. Läuft auf Handy, Tablet und Computer, ohne Installation. Mit ⛶ geht das Spiel in den Vollbildmodus; auf dem iPhone über „Zum Home-Bildschirm“, dann startet es ohne Browserleiste.

**Spielen:** https://schwarzf.github.io/topdown-shooter/

## Steuerung

**Touch**
- Linker Daumen: laufen
- Roter Feuerstick: antippen zielt automatisch, ziehen zeigt die Zielhilfe, loslassen schießt. Zurück in die Mitte ziehen bricht ab.
- Gelber Super-Stick: füllt sich durch Treffer und funktioniert genauso.
- ⇄-Knopf: zwischen deinen zwei Waffen wechseln
- »-Knopf: Ausweichrolle in Laufrichtung (kurz unverwundbar)
- ⤒-Knopf: Sprung über Schächte und Container. Hoch in der Luft fliegen Kugeln unter dir durch.
- ▣-Knopf: Geschütz bauen (kostet 5 Schrott, die Zahl darunter zeigt deinen Vorrat)
- Dauerfeuerwaffen schießen, solange der Feuerstick gezogen ist. Antippen feuert eine kurze Salve mit automatischem Zielen.

**Computer**
- WASD oder Pfeiltasten: laufen
- Linksklick: zum Mauszeiger schießen (Dauerfeuer: gedrückt halten), Leertaste: automatisch zielen
- Umschalt oder F: Ausweichrolle
- Rechtsklick oder E halten: Super-Zielhilfe, loslassen löst aus
- Q, Tab, Mausrad oder 1/2: Waffe wechseln
- C: springen, B: Geschütz bauen
- M: Musik an oder aus

## Ablauf

Fünf Einsätze, jeder mit eigener Karte, eigener Kulisse rund um das Spielfeld, eigenen Höhenebenen und eigenem Endboss. Im Menü kannst du jeden Einsatz direkt wählen; Sterne und Bestwert zeigen, wie gut du ihn geschafft hast. Wer später einsteigt, bekommt die Upgrades der übersprungenen Sektoren zufällig dazu.

| Einsatz | Besonderheit | Endboss |
|---|---|---|
| 1. Neon-Hafen | Container, Hafenbecken, viele Drohnen, viele Sprengfässer, Nieselregen | Schlachter: schwerer Kampfroboter mit Fächersalven |
| 2. Datenfabrik | Abgründe (man kann darüber schießen, aber nicht hineinlaufen), Kanonen, Starkstromfelder, aufsteigende Datenfunken | Belagerungspanzer: Granaten mit Flächenschaden und Spiralen |
| 3. Der Kern | enge Gänge, alle Gegnertypen, roter Reaktor, die meisten Starkstromfelder, Glutfunken | KERN-Koloss: drei Phasen, Kugelringe, Sturmangriff |
| 4. Regenviertel | Starkregen, Neonschilder, Pfützen, Dachgarten, Sprengfässer | Schwarmkönigin: fliegt, Fächer- und Kugelringe, ruft Drohnen und Sprenglinge |
| 5. Himmelsturm | Plattformen über der Stadt, Aufzugschacht, Abgründe, Starkstromfelder, Höhenwind | OMEGA: Mech mit Granaten, Sturmangriff und Verstärkung |

**Kulissen:** Hafenbecken mit Containern und Kränen, Serverhallen mit Förderbändern, ein Reaktor über einem glühenden Abgrund, regennasse Straßenschluchten und Wolken unter dem Himmelsturm.

**Gefahren und Hilfen im Level:**
- **Sprengfässer** (rot mit leuchtendem Band): Ein paar Treffer, dann explodieren sie und reißen Gegner und Container in der Nähe mit, oft in einer Kettenreaktion. Dich und dein Team treffen sie nur abgeschwächt.
- **Starkstromfelder** (Gitter am Boden): Sie takten aus, Warnung (gelbes Flackern) und Strom (hellblau). Unter Strom schaden sie allem am Boden, auch Gegnern; locke sie hinein. Wer springt oder fliegt, bleibt verschont. Die Bots gehen bei der Warnung vom Feld.
- **Reparaturstationen** (grünes Kreuz): Wer draufsteht, wird repariert, bis der Vorrat leer ist; er lädt langsam nach. Angeschlagene Bots gehen selbst hin.

**Höhenebenen:** Erhöhte Plattformen auf bis zu drei Stufen mit Rampen dazwischen. Wer höher steht als sein Ziel, macht je Stufe Unterschied 10 % mehr Schaden, höchstens 30 % (die Anzeige oben zeigt die Stufe).

**Schrott und Geschütze:** Jeder Abschuss bringt dem Team Schrott (Elite-Gegner 3, Rivalen in der Flaggenjagd 2). Für 5 Schrott baust du ein Geschütz, das 30 Sekunden lang auf Gegner in Sicht feuert. Höchstens zwei gleichzeitig.

Jeder Einsatz hat drei Sektoren: zwei mit je drei Gegnerwellen (der zweite mit fest eingebauten Geschützen) und die Boss-Arena. Ist ein Sektor gesäubert, öffnet sich das Energietor zum nächsten. Ein Pfeil zeigt den Weg.

## Flaggenjagd

Du und zwei Bot-Cyborgs (Blau) gegen drei rote Bot-Cyborgs in der Arena „Neonbecken“. Jede Seite hat eine Flagge auf einer erhöhten Basis.
- Lauf über die rote Flagge, um sie aufzunehmen. Bring sie zu deiner blauen Flagge, um einen Punkt zu holen. Das klappt nur, wenn deine eigene Flagge an der Basis steht.
- Wer die Flagge trägt, ist etwas langsamer, nimmt aber 40 % weniger Schaden. Wird der Träger ausgeschaltet, fällt die Flagge. Lauf über deine eigene gefallene Flagge, um sie zurückzubringen; nach 15 Sekunden kehrt sie von selbst zurück.
- Ausgeschaltete steigen nach 4 Sekunden an der eigenen Basis wieder ein.
- Wer zuerst 3 Flaggen erobert, gewinnt. Nach 5 Minuten gewinnt, wer vorn liegt; bei Gleichstand entscheidet die nächste Flagge.
- Die Bots haben Rollen: Angreifer holen die Flagge und begleiten den Träger, Verteidiger bleiben an der Basis, jagen Flaggendiebe und bauen Geschütze. Ein Pfeil zeigt dir dein nächstes Ziel.
- Power-ups erscheinen regelmäßig an festen Punkten in der Arena.

## Fortschritt

Alles wird im Browser gespeichert und gilt für beide Modi.
- **Rang:** Abschüsse, Sektoren, Endbosse, Flaggen und Siege bringen Erfahrung (EP). Jeder Rang gibt 100 Credits.
- **Werkstatt** (Menü, „◈ Werkstatt und Erfolge“): dauerhafte Verbesserungen für deinen Cyborg, egal welche Klasse: Panzerung (+6 % Leben je Stufe), Kaliber (+5 % Schaden), Servos (+3 % Tempo), Kondensator (+8 % schnellerer Super), Baukit (Geschütze halten länger, Start-Schrott).
- **Erfolge:** 16 Ziele mit Credit-Belohnung, zum Beispiel 1000 Abschüsse, alle Einsätze, drei Sterne, 10 Flaggen, 100 Sprünge.
- **Tagesauftrag:** Jeden Tag ein neues Ziel (etwa 60 Abschüsse oder 2 Flaggen) für 250 Credits.

## Upgrades

Nach jedem Sektor wählst du aus drei Upgrades eins aus, die Bots rüsten sich selbst auf. Nach einem Endboss gibt es immer ein Waffen-Upgrade. Jedes Upgrade ist an der Figur zu sehen, und die Symbole stehen unten links. Über **⚙ Ausrüstung** (oder Taste I) siehst du alle Upgrades mit Stufe und Wirkung, deine Waffen und die aktiven Power-ups; das Spiel pausiert dabei.

| Upgrade | Wirkung | sichtbar als |
|---|---|---|
| Überladene Läufe | +20 % Waffenschaden | größere Geschosse, Leuchtringe an der Waffe |
| Schnellkühler | +18 % Feuerrate, schneller nachladen | Leuchtringe an der Waffe |
| Zusatzzelle | +1 Munitionsbalken, Dauerfeuer überhitzt später | Batterie auf dem Rücken |
| Splitterlauf | zwei Seitengeschosse pro Schuss | Fächerschüsse |
| Phasengeschosse | Schüsse durchschlagen einen Gegner mehr | |
| Panzerplatten | +25 % Leben | Schulter- und Brustpanzer |
| Beinservos | +12 % Tempo, Ausweichen lädt schneller | Ringe an den Schienbeinen |
| Nanoblut | heilt auch im Kampf | grünes Leuchten |
| Schildprojektor | alle 8 s ein Schild | kreisender Schildring |
| Begleitdrohne | Kampfdrohne kreist und schießt mit | Drohne |
| Super-Akku | Super lädt 30 % schneller | |

## Koop

- Wer keine Lebenspunkte mehr hat, ist **ausgeschaltet**, nicht tot. Bleibt ein Teammitglied 2,5 Sekunden daneben stehen, ist er mit 40 % Leben wieder dabei. Die Bots machen das von selbst, wenn kein Gegner zu nah ist.
- Das Nanofeld des Supports belebt Ausgeschaltete darin sofort.
- Sind alle drei gleichzeitig ausgeschaltet, ist der Einsatz gescheitert. Dann kannst du ab dem letzten Sektor wiederholen.
- Wer drei Sekunden nicht kämpft, heilt sich selbst. Munition lädt laufend nach (3 Balken).
- Besiegte Gegner und zerstörte Kisten lassen manchmal Power-ups fallen: rot Schaden, blau Tempo, gelb Schild, orange Feuerrate, grün Reparatur. Aktive Power-ups stehen mit Restzeit oben unter der Statusleiste.
- **Elite-Gegner** sind größer, golden umrandet, haben gut doppelt so viel Leben und treffen härter. Dafür lassen sie immer zwei Power-ups fallen.
- **Punkte und Serien:** Abschüsse bringen Punkte, Elite-Gegner mehr. Mehrere Abschüsse kurz hintereinander geben eine Serie (Doppel, Dreifach …) mit Bonuspunkten, Super-Ladung und ab drei kurz mehr Schaden.
- **Sterne pro Einsatz:** ★ geschafft, ★ nie ausgeschaltet, ★ unter der Zielzeit. Bestwert und Sterne stehen im Menü.
- **Ausweichrolle:** kurze Rolle, in der dich nichts trifft. Danach 2,2 Sekunden Abklingzeit (Bogen am Knopf).

## Cyborgs

Sieben Klassen, jede mit eigenem Modell, eigener Farbe und eigener Startwaffe:

| Cyborg | Rolle | Leben | Waffe | Super |
|---|---|---|---|---|
| Vektor | Sturm | 3600 | Pulsgewehr | EMP-Granate: fliegt über Deckung, lähmt Maschinen, sprengt Container |
| Bollwerk | Tank | 5400 | Plasma-Schrot | Rammstoß durch Gegner und Container |
| Optik | Präzision | 2800 | Railgun | Durchschlag durch Wände und Gegner |
| Nano | Support | 3300 | Zwillingsblaster | Nanofeld: heilt und belebt wieder |
| Phantom | Tarnung | 2900 | Hornisse (Dauerfeuer) | Tarnfeld: 4 s unsichtbar, schneller, +60 % Schaden |
| Funke | Elektro | 3200 | Tesla-Bogen | Blitznova: Schaden und Lähmung rundum |
| Bastion | Verteidigung | 4400 | Gatling (Dauerfeuer) | Geschütz aufstellen, kämpft 12 s mit |

Deine beiden Mitstreiter Echo und Kobalt bekommen zufällig zwei der anderen Klassen. Die Figuren halten die Waffe mit beiden Händen; Arme und Beine werden per inverser Kinematik bewegt.

## Waffen

Jeder Cyborg trägt bis zu zwei Waffen: die seiner Klasse und eine aufgehobene. Am Anfang jedes Sektors liegen zwei Waffen bereit, Brecher und manchmal Wächter lassen welche fallen.

- **Aufheben:** Ist der zweite Platz frei, drüberlaufen. Sind beide belegt, kurz draufstehen bleiben: Dann tauschst du die Waffe in der Hand und lässt die alte liegen.
- **Wechseln:** ⇄-Knopf, Q, Tab, Mausrad oder 1/2. Die Bots wechseln selbst auf die Waffe, die zur Entfernung passt.

Dauerfeuerwaffen haben statt Munition eine Hitzeanzeige. Läuft sie voll, ist die Waffe kurz überhitzt.

| Waffe | Art |
|---|---|
| Pulsgewehr | Dreierstoß mit Leuchtspur |
| Plasma-Schrot | sechs Plasmakugeln im Fächer, stark auf kurze Distanz |
| Railgun | ein schwerer, schneller Schuss auf große Distanz |
| Zwillingsblaster | zwei Laserbolzen |
| Gatling | **Dauerfeuer**, schnelle Leuchtspur mit Streuung |
| Hornisse | **Dauerfeuer**, schnelle Maschinenpistole |
| Plasmawerfer | **Dauerfeuer**, kurze Reichweite, Plasmastrom durchdringt Gegner |
| Dauerlaser | **Dauerfeuer**, durchgehender Strahl |
| Laserlanze | sofortiger Strahl, durchschlägt alle Gegner in der Linie |
| Raketenwerfer | Rakete mit Rauchspur, explodiert mit Flächenschaden und sprengt Container |
| Tesla-Bogen | Blitz springt auf bis zu drei weitere Gegner und lähmt Maschinen kurz |

## Klänge

Die Waffen klingen nach echten Aufnahmen: Laserschüsse, Explosionen, Metalltreffer, Kraftfelder und Zaps aus Kenneys **Sci-Fi Sounds** und **63 Digital Sound Effects** (CC0, [kenney.nl](https://www.kenney.nl)), bezogen über die CC0-Sammlung [zuujis-cc0/opengameart-kenney-sound-effect](https://github.com/zuujis-cc0/opengameart-kenney-sound-effect). Jede Waffe mischt zwei bis drei Aufnahmen und spielt sie leicht variiert ab, damit Salven nicht monoton klingen. Ist eine Aufnahme noch nicht geladen, springt ein Synthesizer (WebAudio) ein.

**Mischung:** Klänge kommen von links oder rechts, je nachdem, wo sie im Bild passieren; weit entfernte klingen dumpfer und halliger. Gleiche Schüsse vieler Gegner werden gedrosselt, damit Salven nicht matschen, und Gegnertypen schießen unterschiedlich hoch oder tief. Große Explosionen und der Boss drücken die Musik kurz weg. Bist du ausgeschaltet oder im Ausrüstungsmenü, klingt alles gedämpft. Eigene Signale gibt es für Abschüsse, Serien, neue Wellen, Elite-Gegner, Tore, Wiederbeleben, jedes Power-up und Upgrades; bei wenig Leben schlägt ein Herz.

Dazu kommen Schläge, Explosionen, Waffenwechsel, Nachladen und Power-ups aus dem [SFX Kit by Wyzowl](https://github.com/wyzowl/sfx-kit). Diese stehen ebenfalls unter **CC0**, bezogen über das npm-Paket `@fastmotion/sfx`. Alle Aufnahmen in `sfx/` sind in MP3 umgewandelt (mono, 96 kbit/s).

## Gegner

- **Drohne:** schnell, schwach, einzelne Schüsse
- **Sprengling:** fliegt auf dich zu, blinkt rot und explodiert. Abstand halten oder ausweichen!
- **Wächter:** Feuerstöße aus drei Schüssen, hält Abstand
- **Schütze:** schwerer Roboter mit langen Salven
- **Brecher:** schwerer Nahkämpfer. Vor seinem Sturmangriff leuchtet ein roter Streifen auf dem Boden: rechtzeitig zur Seite!
- **Geschütz:** fest eingebaut, schießt Salven und braucht danach eine Pause
- **Kanone:** fest eingebaut, langsame Granaten mit Flächenschaden
- **Endbosse:** siehe Ablauf. Alle haben drei Phasen und rufen Verstärkung.

Die Schwierigkeit verändert Leben, Schaden und Anzahl der Gegner sowie deren Zielgenauigkeit.

## Grafik

Im Menü gibt es drei Stufen: **Schnell** (ohne Leuchteffekte und Schatten, für ältere Geräte), **Mittel** (Standard auf Touchgeräten: Schatten, aber ohne Bloom-Leuchten) und **Hoch** (Standard am Computer, mit Bloom-Leuchten und weichen Schatten).

Auf Touchgeräten läuft das Spiel mit höchstens 60 Bildern pro Sekunde (auch auf 120-Hz-iPads) und in etwas geringerer Auflösung als die Bildschirmdichte; die Kantenglättung gleicht das aus. Ruckelt es, auf „Schnell“ stellen. Läuft das Spiel längere Zeit unter etwa 40 Bildern pro Sekunde, senkt es zuerst selbst die Auflösung und dann die Grafikstufe.

Damit es flüssig bleibt: Schatten werden nur jedes zweite (Hoch) bzw. dritte Bild neu berechnet, Figuren außerhalb des Bildes werden nicht animiert, Tore und Wetter sind je ein einziges Objekt.

## Musik

Jeder Einsatz hat einen eigenen Hardstyle-Track, der in Schleife läuft (`track` in `LEVELS`); im Bosskampf blendet die Musik zu „Doom Protocol“ über.

| Einsatz | Track | Tempo | Datei |
|---|---|---|---|
| 1. Neon-Hafen | „Relentless Drive“ (Lyria) | 150 BPM | `music.mp3` |
| 2. Datenfabrik | „Assembly Line Riot“: mechanisch, Metallschläge, Screech im zweiten Drop | 152 BPM | `music_lv2.mp3` |
| 3. Der Kern | „Core Meltdown“: dunkler Rawstyle, schwerer Kick | 150 BPM | `music_lv3.mp3` |
| 4. Regenviertel | „Neon Rain“: euphorisch, Arpeggio und Glocken im Break | 150 BPM | `music_lv4.mp3` |
| 5. Himmelsturm | „Skybreaker“: schneller, episch, Rückung im zweiten Drop | 158 BPM | `music_lv5.mp3` |
| alle Bosskämpfe | „Doom Protocol“ (Lyria, Rawstyle) | 155 BPM | `music_boss.mp3` |

Die Tracks 2 bis 5 sind eigene Kompositionen, komplett per Web Audio synthetisiert, ohne Samples und ohne KI-Modell: `tools/musik/komponist.js` beschreibt jeden Track als Notenliste (Akkordfolge, Lead-Motiv, Aufbau aus Intro, zwei Drops, Break und Aufbau) und erzeugt verzerrte Hardstyle-Kick, Reverse-Bass, Supersaw-Lead, Screech, Arpeggio, Pads, Drums, Riser, Hall und Echo. `node tools/musik/render.js [fabrik|kern|regen|himmel]` rendert sie in Chromium (OfflineAudioContext) und wandelt sie mit ffmpeg in MP3 auf -14,5 LUFS. Hall- und Echofahnen am Ende werden auf den Anfang gefaltet, damit die Schleife nahtlos klingt.

## Bilder

Titelbild, Missionsbilder und Bodentextur in `img/` (`key.jpg`, `m1.jpg` bis `m3.jpg`, `floor.jpg`) sind für dieses Spiel mit einem Bildmodell erzeugt. `m4.jpg` und `m5.jpg` sind Bildschirmfotos aus dem Spiel. Die Bodentextur wird per Überlagerung auf die Farbe des jeweiligen Einsatzes gelegt. Die Porträts `img/<klasse>.png` sind Bildschirmfotos aus dem Spiel.

## 3D-Modelle

Alle Modelle in `models/` stammen von [Quaternius](https://quaternius.com) und stehen unter **CC0** (gemeinfrei, keine Namensnennung nötig, wir nennen sie trotzdem gern):

| Datei | Verwendung | Paket |
|---|---|---|
| `Character.glb` | Vektor | Cyberpunk Game Kit |
| `Hero_Swat.glb`, `Hero_Spacesuit.glb`, `Hero_PunkM.glb` | Bollwerk, Nano, Funke | Ultimate Modular Men Pack |
| `Hero_SciFi.glb`, `Hero_PunkW.glb`, `Hero_Soldier.glb` | Optik, Phantom, Bastion | Ultimate Modular Women Pack |
| `Enemy_Flying_Gun.glb`, `Enemy_Flying.glb` | Drohne, Sprengling | Cyberpunk Game Kit |
| `Enemy_2Legs_Gun.glb`, `Enemy_Large.glb`, `Enemy_Large_Gun.glb` | Wächter, Brecher, Schütze und Boss Schlachter | Cyberpunk Game Kit |
| `Turret_GunDouble.glb`, `Turret_Cannon.glb`, `Tank.glb` | Geschütz, Kanone, Boss Belagerungspanzer | Cyberpunk Game Kit |
| `AC`, `Antenna_1/2`, `Sign_1/2`, `Computer`, `TV_1`, `Pipe_1`, `Light_Street_1`, `Lootbox` (`.glb`) | Deko auf den Mauern | Cyberpunk Game Kit |
| `Stan.glb` | Endboss KERN-Koloss | Animated Mech Pack |
| `AR_1/2/3/4/5/6`, `SMG_1/2`, `Sniper_1/3`, `Grenade_1`, `Pistol_3` (`.glb`) | die Waffen | Sci-Fi Modular Gun Pack |

Bezogen über die Sammlung [trebeljahr/quaternius-showcase](https://github.com/trebeljahr/quaternius-showcase). Die Farben werden im Spiel per Code auf den Neon-Stil umgefärbt. Für kurze Ladezeiten sind die Modelle mit glTF-Transform komprimiert (meshopt-Geometrie, WebP-Texturen mit höchstens 512 Pixeln): zusammen etwa 2,7 statt 13 MB. Die Porträts in `img/` sind Bildschirmfotos aus dem Spiel.

## Aufbau

Alle fremden Dateien mit Lizenz und Herkunft stehen in [`LIZENZEN.md`](LIZENZEN.md).


- `index.html`: Oberfläche, Menü, HUD, Stile
- `vendor/three.min.js`: [three.js](https://threejs.org) 0.187 (MIT-Lizenz, siehe `vendor/three-LICENSE.txt`) samt GLTFLoader, SkeletonUtils, Bloom-Nachbearbeitung und MeshoptDecoder (meshoptimizer, MIT), für die 3D-Darstellung
- `js/`: das Spiel, aufgeteilt in klassische Skripte ohne Build-Schritt. Sie teilen sich einen gemeinsamen Gültigkeitsbereich und werden vom kleinen Lader am Ende von `index.html` in fester Reihenfolge geladen:
  - `daten/level.js`: Karten, Wellen, Farben und Bosse der Einsätze (`LEVELS`; `#` Mauer, `x` Container, `~` Abgrund, `=` Tor, `t`/`c` Geschütz/Kanone, `e` Gegner-Startpunkt, `P` Spielerstart, `X` Boss, `b` Sprengfass, `z` Starkstromfeld, `h` Reparaturstation)
  - `daten/arena.js`: Karte der Flaggenjagd (`ARENA`) und Regeln für Flaggenjagd, Bauen und Springen (`CTF`, `BUILD`, `JUMP`)
  - `daten/werte.js`: alle Spielwerte (`CLASSES`, `WEAPONS`, `UPGRADES`, `ENEMIES`, `POWERS`, `DIFF`, `SCORE`), dort auch die Modelldatei jeder Figur
  - `spiel/`: Zustand und Ablauf, Fortschritt (Rang, Werkstatt, Erfolge), Kampf, KI, Eingabe, Spielschleife, Flaggenjagd (`flagge.js`) und Gefahren im Level (`gefahren.js`); die beiden letzten werden nach der Grafik geladen
  - `grafik/`: Boden, Szene, Kulisse, Figuren, Kamera und Zeichnen, Wetter (`wetter.js`)
  - `ui/`: 2D-Ebene über dem Bild, HUD und Menüs
  - `audio/`: Soundeffekte und Musik (die Musik wird gestreamt statt komplett dekodiert, das spart Speicher)
  - `start.js`: Hauptschleife und Test-Schnittstelle `window.__grenzposten`

  Bis die Modelle geladen sind (oder falls das Laden scheitert), zeigt das Spiel einfache Ersatzfiguren aus Grundformen (`buildHero`, `buildEnemy`).
- `tools/test/`: Tests (`smoke.js`, `lauf.js`, `flagge.js`) und Prüfung des Codes (`lint.js`), siehe `CLAUDE.md`
- `tools/musik/`: Komponist für die selbst erzeugten Tracks
- `models/`: 3D-Modelle im glTF-Format (siehe unten)
- `sfx/`: aufgenommene Soundeffekte (siehe Klänge)
- `music*.mp3`: Musik (ein Track pro Einsatz plus Boss-Track)
- `img/`: Porträts, Titel- und Missionsbilder, Bodentextur

Nach jeder Änderung an `js/` die Zahl `V` im Lader am Ende von `index.html` erhöhen, sonst laden Browser womöglich alte Dateien aus dem Zwischenspeicher. Eine neue Datei in `js/` muss dort in die Liste `F` eingetragen werden.
