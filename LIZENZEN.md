# Lizenzen und Quellen

Alle fremden Dateien in diesem Spiel, mit Lizenz und Herkunft. Stand: 20.12.2026.

| Was | Dateien | Urheber | Lizenz | Bezogen über |
|---|---|---|---|---|
| 3D-Engine | `vendor/three.min.js` | three.js authors | MIT (Hinweis in `vendor/three-LICENSE.txt` und im Kopf der Datei) | npm-Paket `three` 0.187 |
| Cyborgs, Gegner, Geschütz | `models/Character.glb`, `Enemy_*.glb`, `Turret_GunDouble.glb` | Quaternius, Cyberpunk Game Kit | CC0 1.0 | [trebeljahr/quaternius-showcase](https://github.com/trebeljahr/quaternius-showcase), Original: [quaternius.com](https://quaternius.com/packs/cyberpunkgamekit.html) |
| Endboss | `models/Stan.glb` | Quaternius, Animated Mech Pack | CC0 1.0 | wie oben, Original: [quaternius.com](https://quaternius.com/packs/animatedmech.html) |
| Waffen | `models/AR_*.glb`, `Sniper_*.glb`, `SMG_1.glb`, `Grenade_1.glb`, `Pistol_3.glb` | Quaternius, Sci-Fi Modular Gun Pack | CC0 1.0 | wie oben, Original: [quaternius.com](https://quaternius.com/packs/scifimodularguns.html) |
| Laser, Explosionen, Treffer, Kraftfelder, Triebwerk | `sfx/ls*`, `ll*`, `lr*`, `ex*`, `im*`, `lf*`, `ff*`, `thr` | Kenney (kenney.nl), Sci-Fi Sounds | CC0 1.0 | [zuujis-cc0/opengameart-kenney-sound-effect](https://github.com/zuujis-cc0/opengameart-kenney-sound-effect), Original: [kenney.nl](https://www.kenney.nl/assets/sci-fi-sounds) |
| Zaps, Gegner-Phaser | `sfx/zp*`, `pd*` | Kenney (kenney.nl), 63 Digital Sound Effects | CC0 1.0 (laut OpenGameArt; Readme: frei für private und kommerzielle Nutzung, Nennung freiwillig) | wie oben, Original: [OpenGameArt](https://opengameart.org/content/63-digital-sound-effects-lasers-phasers-space-etc) |
| Schläge, Booms, Mechanik, Power-up | `sfx/boom*`, `slam`, `kill`, `thump`, `punch`, `tick`, `whoosh`, `slide`, `latch`, `ratchet`, `lock`, `static`, `interf`, `thunder`, `powerup` | Wyzowl, SFX Kit | CC0 1.0 | npm-Paket `@fastmotion/sfx` 0.7.0, Original: [wyzowl.com/sfx-kit](https://wyzowl.com/sfx-kit/) |
| Musik „Relentless Drive“ | `music.mp3` | erzeugt mit Google Lyria (Gemini API) | keine Lizenz im klassischen Sinn; es gelten die Nutzungsbedingungen der Gemini API, siehe unten | eigene Erzeugung |
| Schrift | Chakra Petch (wird von Google Fonts geladen) | Cadson Demak | SIL Open Font License 1.1 | Google Fonts |

Alle Sounds sind auf Mono und MP3 (96 kbit/s) umgewandelt, Modelle unverändert. Die Kenney- und Quaternius-Modelle werden im Spiel per Code eingefärbt.

## Hinweise

- **CC0** bedeutet: gemeinfrei. Nutzung, Veränderung und Weitergabe sind erlaubt, auch kommerziell, ohne Namensnennung. Kenney und Quaternius freuen sich trotzdem über eine Nennung.
- **Musik (Lyria):** Google beansprucht laut den Gemini-API-Bedingungen kein Eigentum an erzeugten Inhalten, die Verantwortung für die Nutzung liegt beim Kontoinhaber. Ob öffentliches Verbreiten oder kommerzielle Nutzung ausdrücklich erlaubt ist, ist in den Bedingungen nicht eindeutig geregelt. Für ein privates Spiel unkritisch; vor einer kommerziellen Veröffentlichung prüfen oder durch CC0-Musik ersetzen.
- **Google Fonts:** Die Schrift wird beim Öffnen von Googles Servern geladen. Dabei wird die IP-Adresse an Google übertragen. Für eine öffentliche Seite in der EU ist es datenschutzrechtlich sicherer, die Schrift selbst mitzuliefern.
