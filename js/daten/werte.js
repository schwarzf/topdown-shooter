// Grenzposten · Spielwerte: Cyborg-Klassen, Waffen, Power-ups, Upgrades, Gegner
'use strict';

// ---------- Cyborgs ----------
// model: Figur aus den Quaternius-Paketen (CC0), weapon: Startwaffe
const CLASSES = {
  vektor: {
    name: 'Vektor', role: 'Sturm', accent: '#00e5ff', model: 'Character', weapon: 'puls',
    desc: 'Pulsgewehr mit Dreierstoß. Super: EMP-Granate, fliegt über Deckung, lähmt Maschinen und sprengt Container.',
    hp: 3600, speed: 190, fill: 3400,
    sup: { type: 'grenade', range: 520, radius: 120, dmg: 1900, flight: .75 },
  },
  bollwerk: {
    name: 'Bollwerk', role: 'Tank', accent: '#ffb020', model: 'Hero_Swat', weapon: 'schrot',
    desc: 'Plasma-Schrot und schwere Panzerung. Super: Rammstoß durch Gegner und Container.',
    hp: 5400, speed: 186, fill: 3000,
    sup: { type: 'dash', range: 340, dmg: 1600 },
  },
  optik: {
    name: 'Optik', role: 'Präzision', accent: '#b6ff3b', model: 'Hero_SciFi', weapon: 'rail',
    desc: 'Railgun mit großer Reichweite, gut vorhalten. Super: Durchschlag, geht durch Wände und Gegner.',
    hp: 2800, speed: 192, fill: 2900,
    sup: { type: 'pierce', range: 1300, dmg: 2400, speed: 1500 },
  },
  nano: {
    name: 'Nano', role: 'Support', accent: '#ff5fd2', model: 'Hero_Spacesuit', weapon: 'zwilling',
    desc: 'Zwillingsblaster. Super: Nanofeld heilt das Team und belebt Ausgeschaltete darin sofort.',
    hp: 3300, speed: 194, fill: 2400,
    sup: { type: 'heal', range: 480, radius: 130, heal: 900, dur: 4, flight: .55 },
  },
  phantom: {
    name: 'Phantom', role: 'Tarnung', accent: '#a66bff', model: 'Hero_PunkW', weapon: 'hornisse',
    desc: 'Hornisse mit Dauerfeuer. Super: Tarnfeld, 4 s unsichtbar, schneller und mit 60 % mehr Schaden.',
    hp: 2900, speed: 206, fill: 2600,
    sup: { type: 'cloak', range: 0, dur: 4 },
  },
  funke: {
    name: 'Funke', role: 'Elektro', accent: '#8fa8ff', model: 'Hero_PunkM', weapon: 'tesla',
    desc: 'Tesla-Bogen springt zwischen Gegnern. Super: Blitznova rund um dich, lähmt alles in der Nähe.',
    hp: 3200, speed: 196, fill: 2800,
    sup: { type: 'nova', range: 0, radius: 230, dmg: 1500 },
  },
  bastion: {
    name: 'Bastion', role: 'Verteidigung', accent: '#ff7a1a', model: 'Hero_Soldier', weapon: 'gatling',
    desc: 'Gatling mit Dauerfeuer. Super: stellt ein Geschütz auf, das 12 s lang mitkämpft.',
    hp: 4400, speed: 182, fill: 3000,
    sup: { type: 'sentry', range: 160, dur: 12 },
  },
};
const CLASS_IDS = Object.keys(CLASSES);
// ---------- Waffen ----------
// fx: Aussehen der Geschosse, snd: Klang. auto: Dauerfeuer, solange gedrückt wird; heat: Hitze pro Schuss (bei 100 % überhitzt die Waffe)
const WEAPONS = {
  puls:     { name: 'Pulsgewehr', model: 'AR_1', len: 34, col: 0x00e5ff, snd: 'rifle', fx: 'tracer', reload: 1.3, cd: .42, type: 'burst', n: 3, gap: .08, dmg: 400, range: 620, speed: 820, spread: .045, kick: 2 },
  schrot:   { name: 'Plasma-Schrot', model: 'AR_4', len: 32, col: 0xffb020, snd: 'shotgun', fx: 'plasma', reload: 1.6, cd: .5, type: 'spread', n: 6, cone: .42, dmg: 330, range: 340, speed: 760, kick: 5 },
  rail:     { name: 'Railgun', model: 'Sniper_1', len: 42, col: 0xb6ff3b, snd: 'rail', fx: 'rail', reload: 1.9, cd: .6, type: 'single', dmg: 1400, range: 980, speed: 1150, spread: 0, kick: 6 },
  zwilling: { name: 'Zwillingsblaster', model: 'SMG_1', len: 26, col: 0xff5fd2, snd: 'laser', fx: 'bolt', reload: 1.2, cd: .42, type: 'burst', n: 2, gap: .09, dmg: 420, range: 560, speed: 780, spread: .05, kick: 2 },
  lanze:    { name: 'Laserlanze', model: 'Sniper_3', len: 40, col: 0xff2b6b, snd: 'beam', fx: 'beam', reload: 1.7, cd: .55, type: 'beam', dmg: 1050, range: 760, kick: 3 },
  rakete:   { name: 'Raketenwerfer', model: 'Grenade_1', len: 34, col: 0xff7a1a, snd: 'rocket', fx: 'rocket', reload: 2.2, cd: .7, type: 'rocket', dmg: 950, splash: 100, range: 720, speed: 540, spread: 0, kick: 7 },
  tesla:    { name: 'Tesla-Bogen', model: 'Pistol_3', len: 24, col: 0x8fa8ff, snd: 'tesla', fx: 'arc', reload: 1.4, cd: .45, type: 'chain', dmg: 620, range: 430, jumps: 3, hop: 200, kick: 2 },
  gatling:  { name: 'Gatling', model: 'AR_6', len: 36, col: 0xffd24a, snd: 'gatling', fx: 'tracer', auto: true, heat: .028, cd: .075, type: 'single', dmg: 165, range: 560, speed: 920, spread: .09, kick: 1.2 },
  hornisse: { name: 'Hornisse', model: 'SMG_2', len: 26, col: 0xa66bff, snd: 'smg', fx: 'bolt', auto: true, heat: .032, cd: .09, type: 'single', dmg: 175, range: 500, speed: 860, spread: .07, kick: 1 },
  plasma:   { name: 'Plasmawerfer', model: 'AR_3', len: 32, col: 0x3cff7a, snd: 'flame', fx: 'flame', auto: true, heat: .03, cd: .065, type: 'flame', dmg: 95, range: 270, speed: 520, spread: .2, kick: .6 },
  dauerlaser: { name: 'Dauerlaser', model: 'AR_5', len: 34, col: 0x47ffd1, snd: 'ray', fx: 'ray', auto: true, heat: .026, cd: .08, type: 'ray', dmg: 125, range: 640, kick: .4 },
};
const WEAPON_IDS = Object.keys(WEAPONS);
const wpn = u => WEAPONS[u.ws[u.wi]];
const hexCss = c => '#' + c.toString(16).padStart(6, '0');
const rgbStr = c => `${c >> 16 & 255},${c >> 8 & 255},${c & 255}`;
const MAX_AMMO = 3;
const POWERS = {
  dmg:    { name: 'Schaden +35 %', col: '#ff3b6b', dur: 10 },
  speed:  { name: 'Tempo +30 %',   col: '#00e5ff', dur: 10 },
  shield: { name: 'Schild',        col: '#ffe14d', dur: 12, amount: 1800 },
  rapid:  { name: 'Feuerrate +40 %', col: '#ff8a2a', dur: 10 },
  heal:   { name: 'Reparatur +35 %', col: '#3cff7a', dur: 0 },
};
// Punkte pro Abschuss
const SCORE = { drone: 60, sprengling: 70, guard: 110, schuetze: 150, brute: 220, turret: 180, cannon: 240, boss: 5000 };
const POWER_IDS = Object.keys(POWERS);
// ---------- Upgrades (dauerhaft für den ganzen Einsatz, sichtbar an Figur und Waffe) ----------
const UPGRADES = {
  dmg:    { name: 'Überladene Läufe', desc: '+20 % Waffenschaden, größere Geschosse', icon: '✦', col: '#ff3b6b', max: 5, weapon: true },
  rate:   { name: 'Schnellkühler', desc: '+18 % Feuerrate, schnelleres Nachladen', icon: '⟳', col: '#ffd24a', max: 4, weapon: true },
  mag:    { name: 'Zusatzzelle', desc: '+1 Munitionsbalken, Dauerfeuer überhitzt später', icon: '▮', col: '#ffb020', max: 2, weapon: true },
  multi:  { name: 'Splitterlauf', desc: 'Jeder Schuss feuert 2 Seitengeschosse mit', icon: '⋔', col: '#ff8a2a', max: 2, weapon: true },
  pierce: { name: 'Phasengeschosse', desc: 'Geschosse durchschlagen einen Gegner mehr', icon: '➶', col: '#b6ff3b', max: 2, weapon: true },
  hp:     { name: 'Panzerplatten', desc: '+25 % Lebenspunkte, Schulterpanzer', icon: '⬢', col: '#c8d2e4', max: 3 },
  speed:  { name: 'Beinservos', desc: '+12 % Tempo, Ausweichen lädt schneller', icon: '»', col: '#00e5ff', max: 2 },
  regen:  { name: 'Nanoblut', desc: 'Heilt auch im Kampf langsam', icon: '+', col: '#3cff7a', max: 2 },
  shieldgen: { name: 'Schildprojektor', desc: 'Alle 8 s ein Schild von 15 % deiner Lebenspunkte', icon: '◎', col: '#ffe14d', max: 2 },
  drone:  { name: 'Begleitdrohne', desc: 'Eine Kampfdrohne kreist um dich und schießt mit', icon: '✈', col: '#7defff', max: 2 },
  super:  { name: 'Super-Akku', desc: 'Super lädt 30 % schneller', icon: '⚡', col: '#ffe14d', max: 2 },
};
const UPGRADE_IDS = Object.keys(UPGRADES);
const upLvl = u => u.up ? Object.keys(UPGRADES).filter(k => UPGRADES[k].weapon).reduce((a, k) => a + u.up[k], 0) : 0;
const maxAmmo = u => MAX_AMMO + (u.up ? u.up.mag : 0);

// ---------- Gegner ----------
const ENEMIES = {
  drone:  { name: 'Drohne', file: 'Enemy_Flying_Gun', h: 40, hp: 900, speed: 215, r: 12, want: 260, atk: { dmg: 170, speed: 560, range: 520, cd: 1.1, n: 1, gap: 0, spread: .08 } },
  guard:  { name: 'Wächter', file: 'Enemy_2Legs_Gun', h: 50, hp: 2200, speed: 150, r: 15, want: 420, atk: { dmg: 240, speed: 620, range: 600, cd: 1.7, n: 3, gap: .12, spread: .06 } },
  brute:  { name: 'Brecher', file: 'Enemy_Large', h: 78, hp: 6000, speed: 132, r: 21, melee: { dmg: 850, cd: 1.1 }, charge: { speed: 560, range: 430, dmg: 1200, cd: 5 } },
  sprengling: { name: 'Sprengling', file: 'Enemy_Flying', h: 34, hp: 650, speed: 265, r: 12, blast: { dmg: 950, radius: 85, fuse: .45 } },
  schuetze: { name: 'Schütze', file: 'Enemy_Large_Gun', h: 70, hp: 4200, speed: 110, r: 20, want: 400, atk: { dmg: 200, speed: 600, range: 650, cd: 2.6, n: 6, gap: .1, spread: .08 } },
  turret: { name: 'Geschütz', file: 'Turret_GunDouble', h: 36, hp: 3600, speed: 0, r: 18, turn: 1.7, burstN: 6, rest: 2.2, atk: { dmg: 220, speed: 520, range: 720, cd: .16, n: 1, spread: .04 } },
  cannon: { name: 'Kanone', file: 'Turret_Cannon', h: 40, hp: 4200, speed: 0, r: 18, turn: 1.1, burstN: 1, rest: 2.6, atk: { dmg: 700, speed: 380, range: 760, cd: .1, n: 1, spread: .02, splash: 75 } },
  sentry: { name: 'Geschütz', file: 'Turret_GunDouble', h: 30, hp: 2500, speed: 0, r: 16, turn: 6, atk: { dmg: 240, speed: 820, range: 620, cd: .2, spread: .05 } },
};
const DIFF = [
  { name: 'Leicht', hp: .75, dmg: .65, count: .7, aim: .16 },
  { name: 'Normal', hp: 1, dmg: 1, count: 1, aim: .09 },
  { name: 'Schwer', hp: 1.3, dmg: 1.35, count: 1.35, aim: .05 },
];
const ALLY = { react: .35, aim: .07, lead: .7, super: .9 };
const ALLY_NAMES = ['Echo', 'Kobalt'];
