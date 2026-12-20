# Lizenzen und Quellen

Alle fremden Dateien in diesem Spiel, mit Lizenz und Herkunft. Stand: 20.12.2026.

| Was | Dateien | Urheber | Lizenz | Bezogen über |
|---|---|---|---|---|
| 3D-Engine | `vendor/three.min.js` (samt GLTFLoader, SkeletonUtils, Bloom-Nachbearbeitung) | three.js authors | MIT (Hinweis in `vendor/three-LICENSE.txt` und im Kopf der Datei) | npm-Paket `three` 0.187 |
| Modell-Dekompression | in `vendor/three.min.js`: MeshoptDecoder | Arseny Kapoulkine, meshoptimizer | MIT (Hinweis im Kopf der Datei) | npm-Paket `three` 0.187 (`examples/jsm/libs`) |
| Cyborg Vektor, Gegner, Geschütze, Panzer, Deko | `models/Character.glb`, `Enemy_*.glb`, `Turret_*.glb`, `Tank.glb`, `AC.glb`, `Antenna_*.glb`, `Sign_*.glb`, `Computer.glb`, `TV_1.glb`, `Pipe_1.glb`, `Light_Street_1.glb`, `Lootbox.glb` | Quaternius, Cyberpunk Game Kit | CC0 1.0 | [trebeljahr/quaternius-showcase](https://github.com/trebeljahr/quaternius-showcase), Original: [quaternius.com](https://quaternius.com/packs/cyberpunkgamekit.html) |
| Cyborgs Bollwerk, Nano, Funke | `models/Hero_Swat.glb`, `Hero_Spacesuit.glb`, `Hero_PunkM.glb` | Quaternius, Ultimate Modular Men Pack | CC0 1.0 | wie oben, Original: [quaternius.com](https://quaternius.com/packs/ultimatemodularmen.html) |
| Cyborgs Optik, Phantom, Bastion | `models/Hero_SciFi.glb`, `Hero_PunkW.glb`, `Hero_Soldier.glb` | Quaternius, Ultimate Modular Women Pack | CC0 1.0 | wie oben, Original: [quaternius.com](https://quaternius.com/packs/ultimatemodularwomen.html) |
| Endboss | `models/Stan.glb` | Quaternius, Animated Mech Pack | CC0 1.0 | wie oben, Original: [quaternius.com](https://quaternius.com/packs/animatedmech.html) |
| Waffen | `models/AR_*.glb`, `Sniper_*.glb`, `SMG_*.glb`, `Grenade_1.glb`, `Pistol_3.glb` | Quaternius, Sci-Fi Modular Gun Pack | CC0 1.0 | wie oben, Original: [quaternius.com](https://quaternius.com/packs/scifimodularguns.html) |
| Laser, Explosionen, Treffer, Kraftfelder, Triebwerk | `sfx/ls*`, `ll*`, `lr*`, `ex*`, `im*`, `lf*`, `ff*`, `thr` | Kenney (kenney.nl), Sci-Fi Sounds | CC0 1.0 | [zuujis-cc0/opengameart-kenney-sound-effect](https://github.com/zuujis-cc0/opengameart-kenney-sound-effect), Original: [kenney.nl](https://www.kenney.nl/assets/sci-fi-sounds) |
| Zaps, Gegner-Phaser | `sfx/zp*`, `pd*` | Kenney (kenney.nl), 63 Digital Sound Effects | CC0 1.0 (laut OpenGameArt; Readme: frei für private und kommerzielle Nutzung, Nennung freiwillig) | wie oben, Original: [OpenGameArt](https://opengameart.org/content/63-digital-sound-effects-lasers-phasers-space-etc) |
| Schläge, Booms, Mechanik, Power-up | `sfx/boom*`, `slam`, `kill`, `thump`, `punch`, `tick`, `whoosh`, `slide`, `latch`, `ratchet`, `lock`, `static`, `interf`, `thunder`, `powerup` | Wyzowl, SFX Kit | CC0 1.0 | npm-Paket `@fastmotion/sfx` 0.7.0, Original: [wyzowl.com/sfx-kit](https://wyzowl.com/sfx-kit/) |
| Musik „Relentless Drive“ und „Doom Protocol“ | `music.mp3`, `music_boss.mp3` | erzeugt mit Google Lyria (Gemini API) | keine Lizenz im klassischen Sinn; es gelten die Nutzungsbedingungen der Gemini API, siehe unten | eigene Erzeugung |
| Musik „Assembly Line Riot“, „Core Meltdown“, „Neon Rain“, „Skybreaker“ | `music_lv2.mp3`–`music_lv5.mp3` | eigene Komposition, per Web Audio synthetisiert (`tools/musik/`) | gehört zum Spiel, keine fremden Rechte (keine Samples, kein KI-Modell) | eigene Erzeugung |
| Titelbild, Missionsbilder, Bodentextur | `img/key.jpg`, `img/m1.jpg`–`m3.jpg`, `img/floor.jpg` | erzeugt mit Google Gemini (Bildmodell) | wie bei der Musik: keine Lizenz im klassischen Sinn, es gelten die Nutzungsbedingungen der Gemini API | eigene Erzeugung |
| Missionsbilder 4 und 5 | `img/m4.jpg`, `img/m5.jpg` | Bildschirmfotos aus dem Spiel (zeigen die CC0-Modelle oben) | wie das Spiel selbst | eigene Aufnahme |
| Schrift | `fonts/chakra-petch-latin-*.woff2` | The Chakra Petch Project Authors (Cadson Demak) | SIL Open Font License 1.1 (Text in `fonts/OFL.txt`) | npm-Paket `@fontsource/chakra-petch` 5.3.1 |

Die Porträts in `img/` sind Bildschirmfotos aus dem Spiel und zeigen nur die oben genannten Modelle. Alle Sounds sind auf Mono und MP3 (96 kbit/s) umgewandelt. Die Modelle sind mit glTF-Transform verlustarm komprimiert (Geometrie mit meshopt, Texturen als WebP mit höchstens 512 Pixeln), sonst unverändert. Die Kenney- und Quaternius-Modelle werden im Spiel per Code eingefärbt.

## Hinweise

- **CC0** bedeutet: gemeinfrei. Nutzung, Veränderung und Weitergabe sind erlaubt, auch kommerziell, ohne Namensnennung. Kenney und Quaternius freuen sich trotzdem über eine Nennung.
- **Musik (Lyria) und erzeugte Bilder (Gemini):** Google beansprucht laut den Gemini-API-Bedingungen kein Eigentum an erzeugten Inhalten, die Verantwortung für die Nutzung liegt beim Kontoinhaber. Ob öffentliches Verbreiten oder kommerzielle Nutzung ausdrücklich erlaubt ist, ist in den Bedingungen nicht eindeutig geregelt. Für ein privates Spiel unkritisch; vor einer kommerziellen Veröffentlichung prüfen oder durch CC0-Musik und -Bilder ersetzen.
- **Schrift:** Wird mit dem Spiel ausgeliefert, es gibt keine Verbindung zu Google Fonts. Das Spiel lädt nur Dateien von seiner eigenen Adresse.
