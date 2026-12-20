// Grenzposten: Koop-Cyberpunk-Shooter in 3D (three.js), schräge Kamera von oben.
// Du und zwei Cyborg-Bots kämpft euch durch drei Sektoren bis zum Endboss.
// Ein einziges Skript ohne Build-Schritt.
{
'use strict';

// ---------- Level ----------
// Drei Sektoren von unten nach oben, getrennt durch Energietore (=).
// '#' Wand, 'x' Container (zerstörbar), '=' Energietor, 'P' Start, 'e' Gegner-Teleporter, 't' Geschützturm, 'X' Endboss
const MAP = [
  '##############################', // 0
  '#............................#', // 1   Sektor 3: Kern
  '#..e......................e..#',
  '#............................#',
  '#....###............###......#',
  '#....###............###......#',
  '#............................#',
  '#.........x........x.........#',
  '#............................#',
  '#..............X.............#',
  '#............................#', // 10
  '#.........x........x.........#',
  '#............................#',
  '#....###............###......#',
  '#....###............###......#',
  '#............................#',
  '#..e......................e..#',
  '#............................#',
  '#.......xx..........xx.......#',
  '#............................#',
  '#............................#', // 20
  '############======############', // 21  Tor 2
  '#............................#', // 22  Sektor 2: Anlage
  '#..e......................e..#',
  '#....#######......#######....#',
  '#..........#......#..........#',
  '#...t......#......#......t...#',
  '#..........#......#..........#',
  '#............................#',
  '#...xx........e.........xx...#',
  '#...xx..................xx...#', // 30
  '#............................#',
  '#..######............######..#',
  '#............................#',
  '#.e.......x........x......e..#',
  '#............................#',
  '#.....####..........####.....#',
  '#.....#................#.....#',
  '#.....#.......t........#.....#',
  '#............................#',
  '#...x....................x...#', // 40
  '#............................#',
  '#............................#',
  '############======############', // 43  Tor 1
  '#............................#', // 44  Sektor 1: Zugang
  '#...e.........e..........e...#',
  '#............................#',
  '#.....xx..............xx.....#',
  '#.....xx..............xx.....#',
  '#............................#',
  '#..#####....######....#####..#', // 50
  '#............................#',
  '#.......e.........e..........#',
  '#............................#',
  '#....x........##........x....#',
  '#....x........##........x....#',
  '#............................#',
  '#..####................####..#',
  '#..#......................#..#',
  '#............................#',
  '#............................#', // 60
  '#............PPP.............#',
  '#............PPP.............#',
  '#............................#',
  '#............................#',
  '##############################', // 65
];
const W = 30, H = MAP.length, TS = 40, R = 15;
const WALL_H = 26, CRATE_H = 18;
const GATES = [43, 21];                       // Torzeile nach Sektor 1 und 2
const sectorOfRow = ty => ty > 43 ? 0 : ty > 21 ? 1 : 2;
const baseGrid = [], enemyPts = [[], [], []], turretPts = [[], [], []];
let bossPt = { x: 15 * TS, y: 9 * TS };
{
  const rows = MAP.map(r => (r + '.'.repeat(W)).slice(0, W));
  for (let y = 0; y < H; y++) {
    baseGrid.push([]);
    for (let x = 0; x < W; x++) {
      let c = rows[y][x];
      if (x === 0 || y === 0 || x === W - 1 || y === H - 1) c = '#';
      baseGrid[y].push(c === '#' ? 1 : c === 'x' ? 2 : c === '=' ? 4 : 0);
      const p = { x: (x + .5) * TS, y: (y + .5) * TS };
      if (c === 'e') enemyPts[sectorOfRow(y)].push(p);
      if (c === 't') turretPts[sectorOfRow(y)].push(p);
      if (c === 'X') bossPt = p;
    }
  }
}
const SECTOR_START = [
  { x: 15 * TS, y: 61.5 * TS },
  { x: 15 * TS, y: 41.5 * TS },
  { x: 15 * TS, y: 19.5 * TS },
];
let grid = baseGrid.map(r => r.slice()), gridVer = 0;
const solid = (tx, ty) => { if (tx < 0 || ty < 0 || tx >= W || ty >= H) return true; const v = grid[ty][tx]; return v === 1 || v === 2 || v === 4; };
const solidAt = (x, y) => solid(Math.floor(x / TS), Math.floor(y / TS));

function hitsWall(x, y, r) {
  const x0 = Math.floor((x - r) / TS), x1 = Math.floor((x + r) / TS);
  const y0 = Math.floor((y - r) / TS), y1 = Math.floor((y + r) / TS);
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
    if (!solid(tx, ty)) continue;
    const cx = Math.max(tx * TS, Math.min(x, tx * TS + TS)), cy = Math.max(ty * TS, Math.min(y, ty * TS + TS));
    const dx = x - cx, dy = y - cy;
    if (dx * dx + dy * dy < r * r) return true;
  }
  return false;
}
// Strahl durchs Raster (DDA): Abstand bis zum ersten festen Feld
function cast(x, y, dx, dy, max) {
  let tx = Math.floor(x / TS), ty = Math.floor(y / TS);
  const sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1;
  const ddx = Math.abs(TS / dx), ddy = Math.abs(TS / dy);
  let tmx = dx > 0 ? ((tx + 1) * TS - x) / dx : dx < 0 ? (tx * TS - x) / dx : Infinity;
  let tmy = dy > 0 ? ((ty + 1) * TS - y) / dy : dy < 0 ? (ty * TS - y) / dy : Infinity;
  let t = 0;
  for (let i = 0; i < 300 && t < max; i++) {
    if (tmx < tmy) { t = tmx; tmx += ddx; tx += sx; } else { t = tmy; tmy += ddy; ty += sy; }
    if (solid(tx, ty)) return Math.min(t, max);
  }
  return max;
}
function los(a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
  if (d < 1) return true;
  return cast(a.x, a.y, dx / d, dy / d, d) >= d - 2;
}
const angDiff = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
const rnd = (a, b) => a + Math.random() * (b - a);
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const pick = a => a[Math.floor(Math.random() * a.length)];

// Wegfindung per Breitensuche (8 Richtungen, keine Eckenabkürzung)
function findPath(sx, sy, gx, gy) {
  if (solid(gx, gy) || solid(sx, sy)) return [];
  const prev = new Int32Array(W * H).fill(-1), q = [sy * W + sx];
  prev[sy * W + sx] = sy * W + sx;
  const dirs = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
  for (let h = 0; h < q.length; h++) {
    const c = q[h], cx = c % W, cy = (c / W) | 0;
    if (cx === gx && cy === gy) break;
    for (const [dx, dy] of dirs) {
      const nx = cx + dx, ny = cy + dy, n = ny * W + nx;
      if (solid(nx, ny) || prev[n] !== -1) continue;
      if (dx && dy && (solid(cx + dx, cy) || solid(cx, cy + dy))) continue;
      prev[n] = c; q.push(n);
    }
  }
  const goal = gy * W + gx;
  if (prev[goal] === -1) return [];
  const path = [];
  for (let c = goal; c !== sy * W + sx; c = prev[c]) path.push({ x: (c % W + .5) * TS, y: (((c / W) | 0) + .5) * TS });
  return path.reverse();
}

// ---------- Cyborgs ----------
const CLASSES = {
  vektor: {
    name: 'Vektor', role: 'Sturm', accent: '#00e5ff', desc: 'Pulsgewehr mit Dreierstoß. Super: EMP-Granate, fliegt über Deckung, lähmt Maschinen und sprengt Container.',
    hp: 3600, speed: 190, reload: 1.3, cd: .42, fill: 3400, gun: 22,
    atk: { type: 'burst', n: 3, gap: .08, dmg: 400, range: 620, speed: 820, spread: .045 },
    sup: { type: 'grenade', range: 520, radius: 120, dmg: 1900, flight: .75 },
  },
  bollwerk: {
    name: 'Bollwerk', role: 'Tank', accent: '#ffb020', desc: 'Plasma-Schrot aus dem Maschinenarm, schwere Panzerung. Super: Rammstoß durch Gegner und Container.',
    hp: 5400, speed: 198, reload: 1.6, cd: .5, fill: 3000, gun: 18,
    atk: { type: 'spread', n: 6, cone: .42, dmg: 330, range: 340, speed: 760 },
    sup: { type: 'dash', range: 340, dmg: 1600 },
  },
  optik: {
    name: 'Optik', role: 'Präzision', accent: '#b6ff3b', desc: 'Railgun mit großer Reichweite, gut vorhalten. Super: Durchschlag, geht durch Wände und Gegner.',
    hp: 2800, speed: 184, reload: 1.9, cd: .6, fill: 2900, gun: 28,
    atk: { type: 'single', dmg: 1400, range: 980, speed: 1150, spread: 0 },
    sup: { type: 'pierce', range: 1300, dmg: 2400, speed: 1500 },
  },
  nano: {
    name: 'Nano', role: 'Support', accent: '#ff5fd2', desc: 'Doppelschuss auf mittlere Distanz. Super: Nanofeld heilt das Team und belebt Ausgeschaltete darin sofort.',
    hp: 3300, speed: 194, reload: 1.2, cd: .42, fill: 2400, gun: 16,
    atk: { type: 'burst', n: 2, gap: .09, dmg: 420, range: 560, speed: 780, spread: .05 },
    sup: { type: 'heal', range: 480, radius: 130, heal: 900, dur: 4, flight: .55 },
  },
};
const CLASS_IDS = Object.keys(CLASSES);
// ---------- Waffen ----------
// fx: Aussehen der Geschosse, snd: Klang. Jede Klasse startet mit ihrer Waffe, eine zweite lässt sich aufheben.
const WEAPONS = {
  puls:     { name: 'Pulsgewehr', model: 'AR_1', len: 34, col: 0x00e5ff, snd: 'rifle', fx: 'tracer', reload: 1.3, cd: .42, type: 'burst', n: 3, gap: .08, dmg: 400, range: 620, speed: 820, spread: .045, kick: 2 },
  schrot:   { name: 'Plasma-Schrot', model: 'AR_4', len: 32, col: 0xffb020, snd: 'shotgun', fx: 'plasma', reload: 1.6, cd: .5, type: 'spread', n: 6, cone: .42, dmg: 330, range: 340, speed: 760, kick: 5 },
  rail:     { name: 'Railgun', model: 'Sniper_1', len: 42, col: 0xb6ff3b, snd: 'rail', fx: 'rail', reload: 1.9, cd: .6, type: 'single', dmg: 1400, range: 980, speed: 1150, spread: 0, kick: 6 },
  zwilling: { name: 'Zwillingsblaster', model: 'SMG_1', len: 26, col: 0xff5fd2, snd: 'laser', fx: 'bolt', reload: 1.2, cd: .42, type: 'burst', n: 2, gap: .09, dmg: 420, range: 560, speed: 780, spread: .05, kick: 2 },
  gatling:  { name: 'Gatling', model: 'AR_6', len: 36, col: 0xffd24a, snd: 'gatling', fx: 'tracer', reload: 1.5, cd: .55, type: 'burst', n: 8, gap: .055, dmg: 190, range: 560, speed: 900, spread: .11, kick: 1.5 },
  lanze:    { name: 'Laserlanze', model: 'Sniper_3', len: 40, col: 0xff2b6b, snd: 'beam', fx: 'beam', reload: 1.7, cd: .55, type: 'beam', dmg: 1050, range: 760, kick: 3 },
  rakete:   { name: 'Raketenwerfer', model: 'Grenade_1', len: 34, col: 0xff7a1a, snd: 'rocket', fx: 'rocket', reload: 2.2, cd: .7, type: 'rocket', dmg: 950, splash: 100, range: 720, speed: 540, spread: 0, kick: 7 },
  tesla:    { name: 'Tesla-Bogen', model: 'Pistol_3', len: 24, col: 0x8fa8ff, snd: 'tesla', fx: 'arc', reload: 1.4, cd: .45, type: 'chain', dmg: 620, range: 430, jumps: 3, hop: 200, kick: 2 },
};
const WEAPON_IDS = Object.keys(WEAPONS);
const CLASS_WEAPON = { vektor: 'puls', bollwerk: 'schrot', optik: 'rail', nano: 'zwilling' };
const wpn = u => WEAPONS[u.ws[u.wi]];
const hexCss = c => '#' + c.toString(16).padStart(6, '0');
const rgbStr = c => `${c >> 16 & 255},${c >> 8 & 255},${c & 255}`;
const MAX_AMMO = 3;
const POWERS = {
  dmg:    { name: 'Schaden +35 %', col: '#ff3b6b', dur: 10 },
  speed:  { name: 'Tempo +30 %',   col: '#00e5ff', dur: 10 },
  shield: { name: 'Schild',        col: '#ffe14d', dur: 12, amount: 1800 },
};
const POWER_IDS = Object.keys(POWERS);

// ---------- Gegner ----------
const ENEMIES = {
  drone:  { name: 'Drohne', hp: 900, speed: 215, r: 12, want: 260, atk: { dmg: 170, speed: 560, range: 520, cd: 1.1, n: 1, gap: 0, spread: .08 } },
  guard:  { name: 'Wächter', hp: 2200, speed: 150, r: 15, want: 420, atk: { dmg: 240, speed: 620, range: 600, cd: 1.7, n: 3, gap: .12, spread: .06 } },
  brute:  { name: 'Brecher', hp: 6000, speed: 132, r: 21, melee: { dmg: 850, cd: 1.1 }, charge: { speed: 560, range: 430, dmg: 1200, cd: 5 } },
  turret: { name: 'Geschütz', hp: 3600, speed: 0, r: 18, turn: 1.7, burstN: 6, rest: 2.2, atk: { dmg: 220, speed: 520, range: 720, cd: .16, n: 1, spread: .04 } },
  boss:   { name: 'KERN-Koloss', hp: 55000, speed: 95, r: 38 },
};
const WAVES = [
  [['drone', 'drone', 'drone', 'guard'], ['guard', 'guard', 'drone', 'drone'], ['brute', 'guard', 'guard', 'drone']],
  [['guard', 'guard', 'drone', 'drone', 'drone'], ['brute', 'guard', 'guard', 'drone', 'drone'], ['brute', 'brute', 'guard', 'guard', 'drone']],
];
const DIFF = [
  { name: 'Leicht', hp: .75, dmg: .65, count: .7, aim: .16 },
  { name: 'Normal', hp: 1, dmg: 1, count: 1, aim: .09 },
  { name: 'Schwer', hp: 1.3, dmg: 1.35, count: 1.35, aim: .05 },
];
const ALLY = { react: .35, aim: .07, lead: .7, super: .9 };
const ALLY_NAMES = ['Echo', 'Kobalt'];

// ---------- Zustand ----------
let units = [], player = null, diff = 1, myClass = 'vektor';
let phase = 'menu', phaseT = 0, now = 0, missionStart = 0;
let sector = 0, sectorActive = false, waveIdx = 0, waveDelay = 0, checkpoint = 0, boss = null, failT = 0;
let shots = [], lobs = [], zones = [], fx = [], parts = [], nums = [], decals = [], feed = [], powerups = [], beams = [], drops = [];
let cam = { x: W * TS / 2, y: H * TS - 300 };
let shake = 0, slowT = 0, hurtT = 0;

function makeHero(cls, name, isPlayer) {
  const c = CLASSES[cls];
  return { team: 'A', kind: 'hero', name, cls, c, isPlayer, r: R, x: 0, y: 0, a: -Math.PI / 2, hp: c.hp, max: c.hp, alive: true, downed: false, reviveP: 0,
    ammo: MAX_AMMO, ammoP: 0, cd: 0, sup: 0, lastCombat: -9, faceT: 0, burst: null, dash: null, vx: 0, vy: 0, ws: [CLASS_WEAPON[cls], null], wi: 0, kick: 0, pickP: 0,
    kills: 0, downs: 0, dealt: 0, revives: 0, flashT: 0, prot: 0, buffs: { dmg: 0, speed: 0 }, shield: 0, shieldT: 0,
    bot: isPlayer ? null : { path: [], repath: 0, see: null, react: 0, strafe: 1, strafeT: 0, cover: null, slot: 0 } };
}
function makeEnemy(kind, x, y) {
  const e = ENEMIES[kind], hp = Math.round(e.hp * DIFF[diff].hp);
  return { team: 'B', kind, e, name: e.name, r: e.r, x, y, a: Math.PI / 2, hp, max: hp, alive: true, vx: 0, vy: 0,
    cd: rnd(.6, 1.6), flashT: 0, prot: .7, buffs: { dmg: 0, speed: 0 }, shield: 0, shieldT: 0, lastCombat: -9, faceT: 0,
    ai: { path: [], repath: rnd(0, .5), strafe: Math.random() < .5 ? 1 : -1, strafeT: 0, burst: 0, burstT: 0, ang: 0,
      charge: null, windup: 0, chargeCd: rnd(2, 4), stun: 0, ringT: 2, aimT: 1, spinT: 6, spin: 0, spinA: 0, summonT: 9, phase: 1 } };
}
const heroes = () => units.filter(u => u.team === 'A');
const foes = () => units.filter(u => u.team === 'B' && u.alive);

function newMission(from = 0) {
  feed = [];
  const others = CLASS_IDS.filter(c => c !== myClass).sort(() => Math.random() - .5);
  player = makeHero(myClass, 'Du', true);
  units = [player, makeHero(others[0], ALLY_NAMES[0]), makeHero(others[1], ALLY_NAMES[1])];
  units[1].bot.slot = -1; units[2].bot.slot = 1;
  missionStart = now;
  startSector(from);
}
function startSector(s) {
  sector = s; checkpoint = s; sectorActive = false; boss = null; failT = 0;
  units = heroes();
  shots = []; lobs = []; zones = []; fx = []; parts = []; nums = []; decals = []; powerups = []; beams = []; drops = [];
  grid = baseGrid.map(r => r.slice()); gridVer++;
  for (let i = 0; i < s; i++) openGate(i, true);
  const st = SECTOR_START[s];
  units.forEach((u, i) => {
    Object.assign(u, { x: st.x + (i - 1) * 44, y: st.y + (i === 1 ? 0 : 20) - (i === 0 ? 20 : 0), a: -Math.PI / 2, hp: u.max, alive: true, downed: false, reviveP: 0,
      ammo: MAX_AMMO, ammoP: 0, cd: 0, burst: null, dash: null, vx: 0, vy: 0, flashT: 0, prot: 0, buffs: { dmg: 0, speed: 0 }, shield: 0, shieldT: 0, lastCombat: -9 });
    if (u.bot) Object.assign(u.bot, { path: [], repath: 0, see: null, cover: null });
  });
  // zwei Waffen liegen am Sektoranfang bereit
  const wl = WEAPON_IDS.filter(w => !units.some(u => u.ws.includes(w))).sort(() => Math.random() - .5);
  [-1, 1].forEach((side, i) => { const p = freeSpot(st.x + side * 110, st.y - 150); if (p && wl[i]) drops.push({ x: p.x, y: p.y, id: wl[i], t0: now }); });
  cam.x = player.x; cam.y = player.y;
  phase = 'start'; phaseT = 2;
  showMsg(['Sektor 1: Zugang', 'Sektor 2: Anlage', 'Sektor 3: Der Kern'][s], 1.8);
}
function freeSpot(x, y) {
  for (let r = 0; r < 200; r += 20) for (let a = 0; a < 6.28; a += .8) { const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; if (!hitsWall(px, py, 18)) return { x: px, y: py }; }
  return null;
}
function activateSector(s) {
  sector = s; checkpoint = s; sectorActive = true; waveIdx = 0; waveDelay = 1.2;
  for (const p of turretPts[s]) spawnEnemy('turret', p.x, p.y);
  if (s === 2) {
    boss = spawnEnemy('boss', bossPt.x, bossPt.y);
    boss.prot = 2;
    showMsg('Der KERN-Koloss erwacht!', 2.4, 'B');
    addShake(10);
  } else if (s > 0) showMsg(`Sektor ${s + 1}: Säubert die Anlage!`, 2);
}
function waveList(s, i) {
  const base = WAVES[s][i].slice(), n = Math.max(2, Math.round(base.length * DIFF[diff].count));
  while (base.length < n) base.push(pick(['drone', 'guard', 'drone']));
  return base.slice(0, n);
}
function spawnEnemy(kind, x, y) {
  const e = makeEnemy(kind, x, y);
  units.push(e);
  fx.push({ x, y, r: e.r * 3, t: .5, T: .5, col: '255,43,214', ring: true });
  burst(x, y - 10, 14, '#ff2bd6', 220, 3, .5);
  return e;
}
function spawnWave() {
  const list = waveList(sector, waveIdx), pts = enemyPts[sector].slice();
  const hs = heroes().filter(h => h.alive);
  const near = p => hs.length ? Math.min(...hs.map(h => dist(h, p))) : 0;
  pts.sort((a, b) => near(b) - near(a));   // weit weg vom Team zuerst
  const use = Math.max(1, Math.min(pts.length, 4));
  list.forEach((k, i) => { const p = pts[i % use]; spawnEnemy(k, p.x + rnd(-14, 14), p.y + rnd(-14, 14)); });
  waveIdx++;
  showMsg(`Welle ${waveIdx}/${WAVES[sector].length}`, 1.4, 'B');
}
function openGate(i, silent) {
  const y = GATES[i];
  for (let x = 0; x < W; x++) if (grid[y][x] === 4) {
    grid[y][x] = 5; gridVer++;  // offenes Tor: begehbar
    if (!silent) burst((x + .5) * TS, (y + .5) * TS, 6, '#00e5ff', 200, 3, .6);
  }
  if (!silent) { addShake(5); sound(0, { x: W * TS / 2, y: y * TS }); }
}
function sectorCleared() {
  sectorActive = false;
  openGate(sector);
  for (const h of heroes()) if (h.downed) revive(h, .5);
  showMsg('Sektor gesichert! Das Tor ist offen.', 2.4, 'A');
}

// ---------- Effekte ----------
function burst(x, y, n, col, speed, size, life) {
  for (let i = 0; i < n; i++) {
    const a = rnd(0, Math.PI * 2), s = rnd(speed * .3, speed);
    parts.push({ x, y, z: rnd(0, 10), vx: Math.cos(a) * s, vy: Math.sin(a) * s * .7, vz: rnd(60, 220), t: life * rnd(.6, 1), T: life, col, size: rnd(size * .6, size) });
  }
}
function addShake(amount, x, y) {
  const v = viewUnit();
  const f = v && x != null ? Math.max(0, 1 - Math.hypot(x - v.x, y - v.y) / 700) : 1;
  shake = Math.min(18, shake + amount * f);
}

// ---------- Kampf ----------
function spawnShot(u, ang, k, pierce, opts = {}) {
  u.shotT = now;
  const dx = Math.cos(ang), dy = Math.sin(ang), off = u.r + 4;
  shots.push({ x: u.x + dx * off, y: u.y + dy * off, dx, dy, speed: k.speed, dmg: k.dmg, range: k.range, k: k.fx ? k : null, splash: k.splash || 0,
    d: 0, team: u.team, owner: u, pierce: !!pierce, hits: pierce ? new Set() : null, r: opts.r || (pierce ? 9 : k.type === 'rocket' ? 8 : 5), big: opts.big });
}
// Mündungsfeuer, Hülsen, Rückstoß
function muzzle(u, ang, k) {
  const dx = Math.cos(ang), dy = Math.sin(ang), L = R + k.len * .8, mx = u.x + dx * L, my = u.y + dy * L, c = rgbStr(k.col);
  const big = k.type === 'spread' || k.type === 'rocket' || k.fx === 'rail';
  fx.push({ x: mx, y: my, r: big ? 22 : 14, t: .07, T: .07, col: '255,255,255', flash: true, h: 32 });
  fx.push({ x: mx, y: my, r: big ? 34 : 22, t: .1, T: .1, col: c, flash: true, h: 32 });
  if (k.snd === 'rifle' || k.snd === 'gatling') {
    const s = Math.random() < .5 ? 1 : -1;
    parts.push({ x: u.x + dx * 10, y: u.y + dy * 10, z: 18, vx: -dy * s * rnd(70, 130) - dx * 20, vy: dx * s * rnd(70, 130) - dy * 20, vz: rnd(90, 170), t: .6, T: .6, col: '#ffcf6a', size: 2.6 });
  }
  if (k.type === 'spread' || k.type === 'rocket') for (let i = 0; i < 5; i++) parts.push({ x: mx, y: my, z: 16, vx: dx * rnd(40, 120) + rnd(-40, 40), vy: dy * rnd(40, 120) + rnd(-40, 40), vz: rnd(10, 60), t: .5, T: .5, col: '#5b6178', size: 5 });
  u.kick = Math.max(u.kick || 0, k.kick);
  if (u.isPlayer) { muzzleT = .06; muzzleCol = k.col; }
}
let muzzleT = 0, muzzleCol = 0xffffff;
// Laserlanze: sofortiger Strahl, durchschlägt Gegner, stoppt an Wänden
function fireBeam(u, ang, k) {
  const dx = Math.cos(ang), dy = Math.sin(ang), L = cast(u.x, u.y, dx, dy, k.range), x0 = u.x + dx * (R + k.len * .8), y0 = u.y + dy * (R + k.len * .8);
  for (const o of units) {
    if (!o.alive || o.team === u.team) continue;
    const t = (o.x - u.x) * dx + (o.y - u.y) * dy; if (t < 0 || t > L + o.r) continue;
    if (Math.abs((o.y - u.y) * dx - (o.x - u.x) * dy) < o.r + 7) { damage(o, k.dmg, u, dx, dy); burst(o.x, o.y - 6, 8, hexCss(k.col), 220, 3, .4); }
  }
  const x1 = u.x + dx * L, y1 = u.y + dy * L;
  beams.push({ x0, y0, x1, y1, t: .2, T: .2, col: k.col, w: 9 });
  burst(x1, y1, 10, hexCss(k.col), 200, 3, .45);
  fx.push({ x: x1, y: y1, r: 16, t: .25, T: .25, col: rgbStr(k.col) });
}
// Tesla-Bogen: springt vom ersten Ziel auf weitere Gegner in der Nähe
function fireChain(u, ang, k) {
  const dx = Math.cos(ang), dy = Math.sin(ang), x0 = u.x + dx * (R + k.len * .8), y0 = u.y + dy * (R + k.len * .8);
  let first = null, bs = 1e9;
  for (const o of units) {
    if (!o.alive || o.team === u.team) continue;
    const d = dist(u, o), da = Math.abs(angDiff(ang, Math.atan2(o.y - u.y, o.x - u.x)));
    if (d > k.range + o.r || da > .5 || !los(u, o)) continue;
    const sc = d * (1 + da * 2); if (sc < bs) { bs = sc; first = o; }
  }
  if (!first) {
    const L = Math.min(k.range * .6, cast(u.x, u.y, dx, dy, k.range * .6));
    beams.push({ x0, y0, x1: u.x + dx * L, y1: u.y + dy * L, t: .15, T: .15, col: k.col, w: 3, arc: true });
    return;
  }
  const hit = new Set(); let cur = first, from = { x: x0, y: y0 }, dmg = k.dmg;
  for (let j = 0; j <= k.jumps && cur; j++) {
    hit.add(cur);
    beams.push({ x0: from.x, y0: from.y, x1: cur.x, y1: cur.y, t: .22, T: .22, col: k.col, w: 3.5, arc: true });
    damage(cur, Math.round(dmg), u, (cur.x - from.x) / (dist(cur, from) || 1), (cur.y - from.y) / (dist(cur, from) || 1));
    burst(cur.x, cur.y - 8, 7, '#cfe0ff', 240, 3, .35);
    if (cur.ai && cur.kind !== 'boss') cur.ai.stun = Math.max(cur.ai.stun, .25);
    from = cur; dmg *= .7;
    let nx = null, nd = k.hop;
    for (const o of units) if (o.alive && o.team !== u.team && !hit.has(o)) { const d = dist(o, cur); if (d < nd && los(cur, o)) { nd = d; nx = o; } }
    cur = nx;
  }
}
// Raketen und andere Flächentreffer
function splashAt(x, y, s) {
  const r = s.splash;
  fx.push({ x, y, r, t: .4, T: .4, col: '255,140,40' });
  fx.push({ x, y, r: r * 1.25, t: .45, T: .45, col: '255,220,160', ring: true });
  burst(x, y, 22, '#ff8a2a', 300, 5, .7); burst(x, y, 10, '#ffe2a0', 240, 3, .45); burst(x, y, 8, '#4a4f63', 120, 8, .9);
  for (const o of units) if (o.alive && o.team !== s.team && Math.hypot(o.x - x, o.y - y) < r + o.r) {
    const a = Math.atan2(o.y - y, o.x - x), f = 1 - .4 * Math.min(1, Math.hypot(o.x - x, o.y - y) / r);
    damage(o, s.dmg * f, s.owner, Math.cos(a) * 2, Math.sin(a) * 2);
  }
  destroyCrates(x, y, r * .6);
  decals.push({ x, y, r: r * .45, t: now });
  addShake(9, x, y);
  gunSound('boom', { x, y });
}
function attack(u, ang) {
  if (phase !== 'live' || !u.alive || u.cd > 0 || u.ammo < 1 || u.dash) return false;
  const k = wpn(u);
  u.ammo--; u.cd = k.cd; u.a = ang; u.faceT = .45; u.lastCombat = now; u.shotT = now;
  if (k.type === 'burst') { u.burst = { n: k.n, t: 0, ang, k }; return true; }
  if (k.type === 'spread') for (let i = 0; i < k.n; i++) spawnShot(u, ang + (i / (k.n - 1) - .5) * k.cone + rnd(-.03, .03), k);
  else if (k.type === 'beam') fireBeam(u, ang, k);
  else if (k.type === 'chain') fireChain(u, ang, k);
  else spawnShot(u, ang, k);
  muzzle(u, ang, k); gunSound(k.snd, u);
  if (u.isPlayer) addShake(k.kick * .7);
  return true;
}
function switchWeapon(u) {
  if (!u || !u.alive || !u.ws[1] || u.dash || now - (u.swT || -9) < .25) return false;
  u.swT = now;
  u.wi = 1 - u.wi; u.burst = null; u.cd = Math.max(u.cd, .22);
  if (u.isPlayer) nums.push({ x: u.x, y: u.y, h: 92, txt: wpn(u).name, t: .9, col: hexCss(wpn(u).col) });
  gunSound('switch', u);
  return true;
}
function takeDrop(u, d) {
  const free = u.ws[1] ? -1 : 1;
  if (free === 1) { u.ws[1] = d.id; u.wi = 1; }
  else { const old = u.ws[u.wi]; u.ws[u.wi] = d.id; drops.push({ x: d.x + rnd(-6, 6), y: d.y + rnd(-6, 6), id: old, t0: now }); }
  d.taken = true; u.pickP = 0; u.burst = null; u.cd = Math.max(u.cd, .2);
  const k = WEAPONS[d.id];
  nums.push({ x: u.x, y: u.y, h: 92, txt: k.name, t: 1.2, col: hexCss(k.col) });
  fx.push({ x: u.x, y: u.y, r: 55, t: .4, T: .4, col: rgbStr(k.col), ring: true });
  burst(u.x, u.y - 10, 12, hexCss(k.col), 200, 4, .6);
  gunSound('switch', u);
}
function useSuper(u, ang, d) {
  if (phase !== 'live' || !u.alive || u.sup < 1 || u.dash) return false;
  const s = u.c.sup;
  u.sup = 0; u.a = ang; u.faceT = .5; u.lastCombat = now;
  const dx = Math.cos(ang), dy = Math.sin(ang);
  if (s.type === 'grenade' || s.type === 'heal') {
    const L = Math.max(60, Math.min(s.range, d == null ? s.range : d));
    lobs.push({ x0: u.x, y0: u.y, x1: u.x + dx * L, y1: u.y + dy * L, t: 0, T: s.flight, team: u.team, owner: u, kind: s.type });
  } else if (s.type === 'dash') u.dash = { dx, dy, left: s.range, hit: new Set() };
  else if (s.type === 'pierce') spawnShot(u, ang, s, true);
  fx.push({ x: u.x, y: u.y, r: 70, t: .35, T: .35, col: '255,225,77', ring: true });
  if (u.isPlayer) { slowT = .28; addShake(6); }
  sound(6, u);
  return true;
}
function damage(o, dmg, by, dx, dy) {
  if (!o.alive || (phase !== 'live' && phase !== 'won') || o.prot > 0) return;
  if (by && by.team === 'B') dmg *= DIFF[diff].dmg;
  if (by && by.buffs && by.buffs.dmg > 0) dmg *= 1.35;
  dmg = Math.round(dmg);
  let taken = dmg;
  if (o.shield > 0) { const a = Math.min(o.shield, taken); o.shield -= a; taken -= a; }
  o.hp -= taken; o.lastCombat = now; o.flashT = .12;
  if (by && by.kind === 'hero') { by.sup = Math.min(1, by.sup + dmg / by.c.fill); by.lastCombat = now; by.dealt += dmg; }
  const heavy = o.kind === 'boss' || o.kind === 'turret' || o.kind === 'brute';
  if (dx != null && !heavy) { const kx = o.x + dx * 7, ky = o.y + dy * 7; if (!hitsWall(kx, ky, o.r)) { o.x = kx; o.y = ky; } }
  const big = dmg >= 1000;
  nums.push({ x: o.x + rnd(-10, 10), y: o.y, h: 70 + o.r, txt: String(dmg), t: .9, col: o.team === 'B' ? '#e6fbff' : '#ff8fb1', big });
  burst(o.x, o.y - 10, big ? 10 : 4, o.team === 'B' ? '#ff2bd6' : o.shield > 0 ? '#ffe14d' : '#00e5ff', 160, 3.5, .45);
  if (o === viewUnit()) { addShake(big ? 9 : 4); if (o.isPlayer) hurtT = .35; }
  if (by && by.isPlayer) { sound(8, o); if (big) addShake(3); }
  else if (o.isPlayer) sound(9, o);
  if (o.hp <= 0) kill(o, by);
}
function kill(o, by) {
  o.alive = false; o.hp = 0; o.dash = null; o.burst = null;
  fx.push({ x: o.x, y: o.y, r: 40 + o.r, t: .45, T: .45, col: o.team === 'A' ? '120,240,255' : '255,120,220' });
  burst(o.x, o.y - 10, 18 + o.r, o.team === 'A' ? '#00e5ff' : '#ff2bd6', 260, 5, .8);
  burst(o.x, o.y - 10, 10, '#c9d6ea', 200, 3, .6);
  addShake(o.kind === 'boss' ? 18 : 6, o.x, o.y);
  sound(7, o);
  if (by && by !== o) { if (by.kills != null) by.kills++; feed.push({ t: now, by: by.name, bt: by.team, o: o.name, ot: o.team }); }
  if (o.team === 'A') {
    o.downed = true; o.reviveP = 0; o.downs++;
    if (o.isPlayer) showMsg('Du bist ausgeschaltet! Dein Team kann dich wiederbeleben.', 2.4, 'B');
  } else {
    decals.push({ x: o.x, y: o.y, r: o.r, t: now });
    if (o.kind !== 'turret' && o.kind !== 'boss' && Math.random() < .2) powerups.push({ x: o.x, y: o.y, type: pick(POWER_IDS) });
    else if (drops.length < 5 && (o.kind === 'brute' ? Math.random() < .45 : o.kind === 'guard' && Math.random() < .12)) drops.push({ x: o.x, y: o.y, id: pick(WEAPON_IDS), t0: now });
    if (o.kind === 'boss') {
      slowT = 1.2;
      for (let i = 0; i < 5; i++) burst(o.x + rnd(-40, 40), o.y + rnd(-40, 40), 20, pick(['#ff2bd6', '#00e5ff', '#ffe14d']), 360, 6, 1.2);
      for (const e of foes()) kill(e, null);
      phase = 'won'; phaseT = 3;
      showMsg('KERN-Koloss zerstört!', 3, 'A');
    }
  }
}
function revive(h, frac = .4) {
  if (!h.downed) return;
  h.alive = true; h.downed = false; h.reviveP = 0; h.hp = Math.round(h.max * frac); h.prot = 1.5; h.lastCombat = now;
  fx.push({ x: h.x, y: h.y, r: 60, t: .5, T: .5, col: '120,240,255', ring: true });
  burst(h.x, h.y - 10, 14, '#00e5ff', 200, 4, .6);
  sound(0, h);
  if (h.isPlayer) showMsg('Wiederbelebt!', 1.2, 'A');
}
function heal(o, amt) { if (o.alive && o.hp < o.max) o.hp = Math.min(o.max, o.hp + amt); }
function destroyCrates(x, y, r) {
  const x0 = Math.floor((x - r) / TS), x1 = Math.floor((x + r) / TS), y0 = Math.floor((y - r) / TS), y1 = Math.floor((y + r) / TS);
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
    if (tx < 1 || ty < 1 || tx >= W - 1 || ty >= H - 1 || grid[ty][tx] !== 2) continue;
    if (Math.hypot((tx + .5) * TS - x, (ty + .5) * TS - y) > r + TS * .5) continue;
    grid[ty][tx] = 0; gridVer++;
    burst((tx + .5) * TS, (ty + .5) * TS, 12, '#ffe14d', 220, 4, .7);
    burst((tx + .5) * TS, (ty + .5) * TS, 8, '#5a4a9a', 180, 7, .8);
    addShake(3, x, y);
  }
}
function explode(l) {
  const s = l.owner.c.sup;
  if (l.kind === 'grenade') {
    fx.push({ x: l.x1, y: l.y1, r: s.radius, t: .45, T: .45, col: '120,240,255' });
    fx.push({ x: l.x1, y: l.y1, r: s.radius * 1.2, t: .5, T: .5, col: '200,250,255', ring: true });
    burst(l.x1, l.y1, 24, '#00e5ff', 300, 5, .8);
    burst(l.x1, l.y1, 12, '#ffffff', 260, 3, .5);
    for (const o of units) if (o.alive && o.team !== l.team && Math.hypot(o.x - l.x1, o.y - l.y1) < s.radius + o.r) {
      const a = Math.atan2(o.y - l.y1, o.x - l.x1); damage(o, s.dmg, l.owner, Math.cos(a) * 3, Math.sin(a) * 3);
      if (o.ai && o.kind !== 'boss') o.ai.stun = Math.max(o.ai.stun, 1);   // EMP lähmt Maschinen kurz
    }
    destroyCrates(l.x1, l.y1, s.radius * .8);
    addShake(12, l.x1, l.y1);
    sound(7, { x: l.x1, y: l.y1 });
  } else {
    zones.push({ x: l.x1, y: l.y1, r: s.radius, t: s.dur, team: l.team, heal: s.heal });
    burst(l.x1, l.y1, 16, '#ff5fd2', 180, 4, .7);
    sound(0, { x: l.x1, y: l.y1 });
  }
}

const spd = u => (u.c ? u.c.speed : u.e.speed) * (u.buffs.speed > 0 ? 1.3 : 1);
function moveUnit(u, vx, vy, dt) {
  u.vx = vx; u.vy = vy;
  const dx = vx * dt, dy = vy * dt;
  if (!hitsWall(u.x + dx, u.y, u.r)) u.x += dx;
  if (!hitsWall(u.x, u.y + dy, u.r)) u.y += dy;
}
function turnTo(u, target, rate, dt) {
  const d = angDiff(u.a, target), m = rate * dt;
  u.a += Math.abs(d) < m ? d : Math.sign(d) * m;
}
function nearest(list, u, max) {
  let best = null, bd = max;
  for (const o of list) { const d = dist(o, u); if (d < bd) { bd = d; best = o; } }
  return best;
}
// Ziel für Auto-Zielen: nächster Gegner in Reichweite, mit Vorhalt
function autoAim(u, range, speed, lead = .8, only) {
  let best = only || null, bd = 1e9;
  if (!only) for (const o of units) {
    if (!o.alive || o.team === u.team) continue;
    const d = dist(u, o), sc = d + (los(u, o) ? 0 : 400);
    if (d < range * 1.1 + o.r && sc < bd) { bd = sc; best = o; }
  }
  if (!best) return null;
  const d = dist(u, best), t = speed ? d / speed * lead : 0;
  const px = best.x + best.vx * t, py = best.y + best.vy * t;
  return { a: Math.atan2(py - u.y, px - u.x), d: Math.hypot(px - u.x, py - u.y), o: best };
}
function followPath(u, speed, dt, path) {
  while (path.length && Math.hypot(path[0].x - u.x, path[0].y - u.y) < 12) path.shift();
  if (!path.length) { moveUnit(u, 0, 0, dt); return false; }
  const n = path[0], dx = n.x - u.x, dy = n.y - u.y, d = Math.hypot(dx, dy);
  moveUnit(u, dx / d * speed, dy / d * speed, dt);
  return true;
}
function pathTo(st, u, x, y, every) {
  if (st.repath > 0 && st.path.length) return;
  st.path = findPath(Math.floor(u.x / TS), Math.floor(u.y / TS), Math.floor(x / TS), Math.floor(y / TS));
  st.repath = every;
}

// ---------- Verbündete Bots ----------
function findCover(u, t) {
  const tx = Math.floor(u.x / TS), ty = Math.floor(u.y / TS);
  let best = null, bd = 1e9;
  for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
    const x = tx + dx, y = ty + dy;
    if (solid(x, y)) continue;
    const c = { x: (x + .5) * TS, y: (y + .5) * TS };
    if (los(c, t)) continue;
    const d = dx * dx + dy * dy;
    if (d < bd) { bd = d; best = c; }
  }
  return best;
}
function allyUpdate(u, dt) {
  const b = u.bot, p = ALLY, c = u.c, speed = spd(u);
  b.repath -= dt;
  let target = null, sc0 = 1e9, best = 0;
  for (const o of foes()) {
    const d = dist(u, o); if (d > 800) continue;
    const sc = d - (1 - o.hp / o.max) * 200 + (los(u, o) ? 0 : 300) - (o.kind === 'boss' ? 100 : 0);
    if (sc < sc0) { sc0 = sc; target = o; best = d; }
  }
  const down = nearest(heroes().filter(h => h.downed), u, 1200);
  const danger = target && best < 240;
  const leader = player.alive ? player : heroes().find(h => h.alive && h !== u) || player;
  let moved = false;
  if (down && !danger) {
    // Wiederbeleben hat Vorrang
    if (dist(u, down) > 34) { pathTo(b, u, down.x, down.y, .5); followPath(u, speed, dt, b.path); }
    else moveUnit(u, 0, 0, dt);
    moved = true;
  }
  if (target) {
    if (b.see !== target) { b.see = target; b.react = p.react * rnd(.7, 1.3); }
    b.react -= dt;
    const clear = los(u, target), ang = Math.atan2(target.y - u.y, target.x - u.x);
    if (!moved) {
      const low = u.hp < u.max * .35 && u.sup < 1;
      botWeapon(u, best);
      const K = wpn(u), want = K.type === 'spread' ? 170 : K.type === 'chain' ? K.range * .6 : K.range * .7;
      if (u.ammo < 1 || low) {
        if (!b.cover || los(b.cover, target) || b.repath <= 0) {
          b.cover = findCover(u, target); b.repath = .6;
          b.path = b.cover ? findPath(Math.floor(u.x / TS), Math.floor(u.y / TS), Math.floor(b.cover.x / TS), Math.floor(b.cover.y / TS)) : [];
        }
        if (!(b.cover && followPath(u, speed, dt, b.path))) moveUnit(u, -Math.cos(ang) * speed, -Math.sin(ang) * speed, dt);
      } else if (!clear || best > want) {
        b.cover = null; pathTo(b, u, target.x, target.y, .6); followPath(u, speed, dt, b.path);
      } else {
        b.cover = null; b.strafeT -= dt;
        if (b.strafeT <= 0) { b.strafe = Math.random() < .5 ? -1 : 1; b.strafeT = rnd(.35, 1); }
        const back = best < want * .5 && K.type !== 'spread' ? -.6 : 0;
        const sx = (-Math.sin(ang) * b.strafe + Math.cos(ang) * back) * speed * .85, sy = (Math.cos(ang) * b.strafe + Math.sin(ang) * back) * speed * .85;
        if (hitsWall(u.x + sx * .15, u.y + sy * .15, u.r)) b.strafe *= -1;
        moveUnit(u, sx, sy, dt);
      }
    }
    const K2 = wpn(u);
    if (b.react <= 0 && clear && best < K2.range * .97 + target.r && (u.ammo >= 2 || best < K2.range * .6 || Math.random() < dt * 2)) {
      const aim = autoAim(u, K2.range, K2.speed || 0, p.lead, target);
      attack(u, aim.a + rnd(-p.aim, p.aim));
    }
    if (u.sup >= 1 && b.react <= 0 && Math.random() < p.super * dt * 3) allySuper(u, target, best, clear);
  } else {
    b.see = null; b.cover = null;
    if (!moved) {
      const pw = nearest(powerups, u, 420) || (!u.ws[1] && nearest(drops.filter(d => !d.taken), u, 380));
      const gx = leader.x + b.slot * 60, gy = leader.y + 50;
      if (pw) { pathTo(b, u, pw.x, pw.y, .5); followPath(u, speed, dt, b.path); }
      else if (Math.hypot(u.x - gx, u.y - gy) > 110 && !solidAt(gx, gy)) { pathTo(b, u, gx, gy, .6); followPath(u, speed, dt, b.path); }
      else if (dist(u, leader) > 170) { pathTo(b, u, leader.x, leader.y, .6); followPath(u, speed, dt, b.path); }
      else moveUnit(u, 0, 0, dt);
    }
  }
  if (u.sup >= 1 && c.sup.type === 'heal' && heroes().some(h => h !== u && (h.downed || (h.alive && h.hp < h.max * .5)) && dist(h, u) < c.sup.range)) allySuper(u, null, 0, false);
  if (u.faceT <= 0) {
    const m = Math.hypot(u.vx, u.vy);
    if (target) turnTo(u, Math.atan2(target.y - u.y, target.x - u.x), 9, dt);
    else if (m > 5) turnTo(u, Math.atan2(u.vy, u.vx), 9, dt);
  }
}
// Bots nehmen die Waffe, die auf diese Entfernung am meisten Schaden macht
function botWeapon(u, d) {
  if (!u.ws[1] || u.burst || u.cd > .1) return;
  const score = id => { const k = WEAPONS[id]; if (d > k.range * .95) return 0; const per = (k.n || 1) * k.dmg * (k.type === 'spread' && d > 220 ? .4 : 1) * (k.type === 'chain' ? 1.6 : 1); return per / k.reload; };
  const other = 1 - u.wi;
  if (score(u.ws[other]) > score(u.ws[u.wi]) * 1.25) switchWeapon(u);
}
function allySuper(u, target, d, clear) {
  const s = u.c.sup;
  if (s.type === 'heal') {
    let best = null, bs = 1e9;
    for (const h of heroes()) {
      if (dist(u, h) > s.range) continue;
      const sc = h.downed ? -1 : h.alive && h.hp < h.max * .6 ? h.hp / h.max : 1e9;
      if (sc < bs) { bs = sc; best = h; }
    }
    if (best && bs < 1e9) useSuper(u, Math.atan2(best.y - u.y, best.x - u.x), dist(u, best));
    return;
  }
  if (!target || d > s.range) return;
  if (s.type === 'dash' && !clear) return;
  const aim = autoAim(u, s.range, s.type === 'pierce' ? s.speed : 0, ALLY.lead, target);
  useSuper(u, aim.a, aim.d);
}

// ---------- Gegner-KI ----------
function enemyTarget(u) {
  let t = null, bd = 1e9;
  for (const o of heroes()) if (o.alive) { const s = dist(u, o) + (los(u, o) ? 0 : 350); if (s < bd) { bd = s; t = o; } }
  return t;
}
function enemyUpdate(u, dt) {
  const e = u.e, ai = u.ai;
  u.cd -= dt;
  if (ai.stun > 0) { ai.stun -= dt; moveUnit(u, 0, 0, dt); return; }
  const t = enemyTarget(u);
  if (!t) { moveUnit(u, 0, 0, dt); return; }
  const d = dist(u, t), clear = los(u, t), ang = Math.atan2(t.y - u.y, t.x - u.x);
  ai.repath -= dt;
  if (u.kind === 'boss') return bossUpdate(u, t, d, clear, ang, dt);
  if (u.kind === 'turret') {
    turnTo(u, ang, e.turn, dt);
    if (ai.burst <= 0 && u.cd <= 0 && clear && d < e.atk.range && Math.abs(angDiff(u.a, ang)) < .2) { ai.burst = e.burstN; ai.burstT = 0; }
    if (ai.burst > 0) {
      ai.burstT -= dt;
      if (ai.burstT <= 0) { spawnShot(u, u.a + rnd(-e.atk.spread, e.atk.spread), e.atk); ai.burst--; ai.burstT = e.atk.cd; sound(11, u); if (ai.burst === 0) u.cd = e.rest; }
    }
    return;
  }
  if (u.kind === 'brute') {
    if (ai.windup > 0) {
      ai.windup -= dt; moveUnit(u, 0, 0, dt);
      if (ai.windup <= 0) ai.charge = { dx: Math.cos(ai.ang), dy: Math.sin(ai.ang), left: e.charge.range + 60, hit: new Set() };
      return;
    }
    if (ai.charge) {
      const ch = ai.charge, step = Math.min(ch.left, e.charge.speed * dt), nx = u.x + ch.dx * step, ny = u.y + ch.dy * step;
      if (Math.random() < .5) parts.push({ x: u.x, y: u.y, z: 2, vx: rnd(-30, 30), vy: rnd(-30, 30), vz: rnd(20, 60), t: .5, T: .5, col: '#ff2b55', size: 5 });
      if (hitsWall(nx, ny, u.r)) { destroyCrates(nx + ch.dx * u.r, ny + ch.dy * u.r, u.r); ai.charge = null; ai.stun = .7; ai.chargeCd = e.charge.cd; addShake(6, u.x, u.y); return; }
      u.x = nx; u.y = ny; ch.left -= step; u.vx = ch.dx * e.charge.speed; u.vy = ch.dy * e.charge.speed;
      for (const h of heroes()) if (h.alive && !ch.hit.has(h) && dist(h, u) < u.r + h.r + 6) { ch.hit.add(h); damage(h, e.charge.dmg, u, ch.dx * 7, ch.dy * 7); }
      if (ch.left <= 0) { ai.charge = null; ai.chargeCd = e.charge.cd * rnd(.8, 1.2); }
      return;
    }
    ai.chargeCd -= dt;
    if (ai.chargeCd <= 0 && clear && d < e.charge.range && d > 90 && u.prot <= 0) {
      ai.windup = diff === 2 ? .6 : .75; ai.ang = ang; u.a = ang; sound(12, u);
      return;
    }
    turnTo(u, ang, 5, dt);
    if (d > u.r + t.r + 8) { pathTo(ai, u, t.x, t.y, .5); followPath(u, spd(u), dt, ai.path); }
    else {
      moveUnit(u, 0, 0, dt);
      if (u.cd <= 0) { u.cd = e.melee.cd; damage(t, e.melee.dmg, u, Math.cos(ang) * 3, Math.sin(ang) * 3); fx.push({ x: t.x, y: t.y, r: 30, t: .2, T: .2, col: '255,43,85', ring: true }); }
    }
    return;
  }
  // Drohne und Wächter: Abstand halten, seitlich ausweichen, Feuerstöße
  const speed = spd(u);
  if (!clear || d > e.atk.range * .9) { pathTo(ai, u, t.x, t.y, .7); followPath(u, speed, dt, ai.path); }
  else {
    ai.strafeT -= dt;
    if (ai.strafeT <= 0) { ai.strafe = Math.random() < .5 ? -1 : 1; ai.strafeT = rnd(.5, 1.4); }
    const back = d < e.want * .7 ? -.7 : d > e.want * 1.2 ? .5 : 0;
    const sx = (-Math.sin(ang) * ai.strafe + Math.cos(ang) * back) * speed * .7, sy = (Math.cos(ang) * ai.strafe + Math.sin(ang) * back) * speed * .7;
    if (hitsWall(u.x + sx * .15, u.y + sy * .15, u.r)) ai.strafe *= -1;
    moveUnit(u, sx, sy, dt);
  }
  turnTo(u, ang, 8, dt);
  if (ai.burst <= 0 && u.cd <= 0 && clear && d < e.atk.range && u.prot <= 0) { ai.burst = e.atk.n; ai.burstT = 0; u.cd = e.atk.cd * rnd(.85, 1.2); }
  if (ai.burst > 0) {
    ai.burstT -= dt;
    if (ai.burstT <= 0) {
      const lead = d / e.atk.speed * .5, aim = Math.atan2(t.y + t.vy * lead - u.y, t.x + t.vx * lead - u.x);
      spawnShot(u, aim + rnd(-DIFF[diff].aim, DIFF[diff].aim) + rnd(-e.atk.spread, e.atk.spread), e.atk);
      ai.burst--; ai.burstT = e.atk.gap; sound(11, u);
    }
  }
}
// Endboss mit drei Phasen
function bossUpdate(u, t, d, clear, ang, dt) {
  const ai = u.ai, frac = u.hp / u.max, ph = frac > .66 ? 1 : frac > .33 ? 2 : 3;
  if (ph !== ai.phase) {
    ai.phase = ph; addShake(10); slowT = .3;
    showMsg(ph === 2 ? 'Der Koloss ruft Verstärkung!' : 'Der Koloss wird wütend!', 2, 'B');
    summon(u, ph);
  }
  if (ai.charge) {
    const ch = ai.charge, step = Math.min(ch.left, 480 * dt), nx = u.x + ch.dx * step, ny = u.y + ch.dy * step;
    if (hitsWall(nx, ny, u.r)) { ai.charge = null; addShake(10, u.x, u.y); ring(u, 20, 0, 340); return; }
    u.x = nx; u.y = ny; ch.left -= step; u.vx = ch.dx * 480; u.vy = ch.dy * 480;
    for (const h of heroes()) if (h.alive && !ch.hit.has(h) && dist(h, u) < u.r + h.r + 6) { ch.hit.add(h); damage(h, 1400, u, ch.dx * 9, ch.dy * 9); }
    if (ch.left <= 0) { ai.charge = null; ring(u, 20, 0, 340); }
    return;
  }
  if (ai.windup > 0) { ai.windup -= dt; moveUnit(u, 0, 0, dt); if (ai.windup <= 0) ai.charge = { dx: Math.cos(ai.ang), dy: Math.sin(ai.ang), left: 520, hit: new Set() }; return; }
  // langsam nachrücken, Abstand halten
  if (d > 260 || !clear) { pathTo(ai, u, t.x, t.y, 1); followPath(u, spd(u) * (ph === 3 ? 1.3 : 1), dt, ai.path); }
  else moveUnit(u, -Math.cos(ang) * 40, -Math.sin(ang) * 40, dt);
  turnTo(u, ang, 2, dt);
  if (u.prot > 0) return;
  // gezielte Salve
  ai.aimT -= dt;
  if (ai.aimT <= 0 && clear) {
    ai.aimT = [0, 1.3, 1.05, .8][ph];
    const n = ph === 3 ? 5 : 3;
    for (let i = 0; i < n; i++) spawnShot(u, ang + (i / (n - 1) - .5) * .5, { dmg: 300, speed: 560, range: 900 }, false, { r: 7, big: true });
    sound(11, u);
  }
  // Kugelring
  ai.ringT -= dt;
  if (ai.ringT <= 0) { ai.ringT = [0, 3.2, 2.6, 2.1][ph]; ring(u, [0, 14, 18, 22][ph], ai.spinA, 360); ai.spinA += .2; }
  // Spirale und Verstärkung ab Phase 2
  if (ph >= 2) {
    ai.spinT -= dt;
    if (ai.spinT <= 0) { ai.spin = 2.4; ai.spinT = 8; }
    if (ai.spin > 0) {
      ai.spin -= dt; ai.burstT -= dt;
      if (ai.burstT <= 0) {
        ai.burstT = .1; ai.spinA += .33;
        const arms = ph === 3 ? 3 : 2;
        for (let k = 0; k < arms; k++) spawnShot(u, ai.spinA + k * Math.PI * 2 / arms, { dmg: 240, speed: 400, range: 900 }, false, { r: 7, big: true });
      }
    }
    ai.summonT -= dt;
    if (ai.summonT <= 0) { ai.summonT = 14; summon(u, ph); }
  }
  // Sturmangriff in Phase 3
  if (ph === 3) {
    ai.chargeCd -= dt;
    if (ai.chargeCd <= 0 && clear && d < 480) { ai.chargeCd = 7; ai.windup = .9; ai.ang = ang; sound(12, u); }
  }
}
function ring(u, n, off, speed) {
  for (let i = 0; i < n; i++) spawnShot(u, off + i * Math.PI * 2 / n, { dmg: 260, speed, range: 900 }, false, { r: 8, big: true });
  fx.push({ x: u.x, y: u.y, r: 80, t: .3, T: .3, col: '255,43,214', ring: true });
  sound(7, u);
}
function summon(u, ph) {
  if (foes().length > 9) return;
  const kinds = ph === 3 ? ['guard', 'drone', 'drone'] : ['drone', 'drone'];
  kinds.forEach((k, i) => { const a = i * 2.1 + rnd(0, 1), x = u.x + Math.cos(a) * 90, y = u.y + Math.sin(a) * 90; if (!hitsWall(x, y, 15)) spawnEnemy(k, x, y); });
}

// ---------- Eingabe ----------
const keys = {}, mouse = { x: 0, y: 0, down: false, right: false, seen: false };
const sticks = { move: null, atk: null, sup: null };
const STICK = 60, DEAD = .28;
let touchMode = matchMedia('(pointer: coarse)').matches;
const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
const atkPos = () => ({ x: cw - 105, y: ch - 100 });
const supPos = () => cw < 560 ? { x: cw - 105, y: ch - 215 } : { x: cw - 225, y: ch - 62 };
const swPos = () => cw < 560 ? { x: cw / 2, y: ch - 205 } : { x: cw - 215, y: ch - 168 };

addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (keys[k]) return;
  keys[k] = true;
  if (!player || phase === 'menu' || phase === 'over') return;
  if (k === ' ') { e.preventDefault(); playerAuto(); }
  if (k === 'q' || k === 'tab' || k === '1' || k === '2') { e.preventDefault(); if (k === '1' ? player.wi !== 0 : k === '2' ? player.wi !== 1 : true) switchWeapon(player); }
});
addEventListener('wheel', () => { if (player && phase !== 'menu' && phase !== 'over') switchWeapon(player); }, { passive: true });
addEventListener('keyup', e => {
  const k = e.key.toLowerCase(); keys[k] = false;
  if (k === 'e' && player && !touchMode) playerSuperAtCursor();
});
addEventListener('blur', () => { for (const k in keys) keys[k] = false; mouse.down = mouse.right = false; sticks.move = sticks.atk = sticks.sup = null; });

cv.addEventListener('pointerdown', e => {
  initAudio();
  if (e.pointerType === 'touch') {
    touchMode = true;
    const sp = supPos(), x = e.clientX, y = e.clientY;
    const st = { id: e.pointerId, ox: x, oy: y, x, y, max: 0 }, sw = swPos();
    if (player && Math.hypot(x - sw.x, y - sw.y) < 34) { switchWeapon(player); return; }
    if (!sticks.sup && Math.hypot(x - sp.x, y - sp.y) < 52) sticks.sup = st;
    else if (!sticks.atk && x > cw * .5) sticks.atk = st;
    else if (!sticks.move && x <= cw * .5) sticks.move = st;
  } else {
    touchMode = false;
    mouse.x = e.clientX; mouse.y = e.clientY; mouse.seen = true;
    if (e.button === 0) mouse.down = true;
    if (e.button === 2) mouse.right = true;
  }
  try { cv.setPointerCapture(e.pointerId); } catch {}
});
cv.addEventListener('pointermove', e => {
  for (const k in sticks) {
    const s = sticks[k];
    if (s && s.id === e.pointerId) { s.x = e.clientX; s.y = e.clientY; s.max = Math.max(s.max, stickVec(s).m); }
  }
  if (e.pointerType !== 'touch') { mouse.x = e.clientX; mouse.y = e.clientY; mouse.seen = true; }
});
const release = e => {
  const cancel = e.type === 'pointercancel';
  for (const k of ['atk', 'sup']) {
    const s = sticks[k];
    if (!s || s.id !== e.pointerId) continue;
    sticks[k] = null;
    if (cancel || !player) continue;
    const v = stickVec(s);
    const range = k === 'atk' ? wpn(player).range : player.c.sup.range;
    if (s.max < DEAD) k === 'atk' ? playerAuto() : playerSuperAuto();
    else if (v.m >= DEAD) k === 'atk' ? attack(player, Math.atan2(v.y, v.x)) : useSuper(player, Math.atan2(v.y, v.x), v.m * range);
  }
  if (sticks.move && sticks.move.id === e.pointerId) sticks.move = null;
  if (e.pointerType !== 'touch') {
    if (e.button === 2 && mouse.right) { mouse.right = false; if (!cancel) playerSuperAtCursor(); }
    if (e.button === 0) mouse.down = false;
  }
};
cv.addEventListener('pointerup', release);
cv.addEventListener('pointercancel', release);
cv.addEventListener('contextmenu', e => e.preventDefault());

function stickVec(s) {
  if (!s) return { x: 0, y: 0, m: 0 };
  let dx = (s.x - s.ox) / STICK, dy = (s.y - s.oy) / STICK;
  const m = Math.hypot(dx, dy);
  if (m > 1) { dx /= m; dy /= m; }
  return { x: dx, y: dy, m: Math.min(1, m) };
}
function playerAuto() {
  if (!player.alive) return;
  const k = wpn(player), aim = autoAim(player, k.range, k.speed || 0);
  attack(player, aim ? aim.a : player.a);
}
function playerSuperAuto() {
  if (!player.alive || player.sup < 1) return;
  const s = player.c.sup;
  if (s.type === 'heal') {
    const h = heroes().filter(o => o !== player && (o.downed || o.hp < o.max * .7) && dist(o, player) < s.range)
      .sort((a, b) => (a.downed ? -1 : a.hp / a.max) - (b.downed ? -1 : b.hp / b.max))[0];
    useSuper(player, h ? Math.atan2(h.y - player.y, h.x - player.x) : player.a, h ? dist(h, player) : 0); return;
  }
  const aim = autoAim(player, s.range, s.type === 'pierce' ? s.speed : 0, s.type === 'grenade' ? 0 : .8);
  useSuper(player, aim ? aim.a : player.a, aim ? aim.d : s.range);
}
function playerSuperAtCursor() {
  if (!player || !player.alive || !mouse.seen) return;
  const w = cursorWorld();
  useSuper(player, Math.atan2(w.y - player.y, w.x - player.x), Math.hypot(w.x - player.x, w.y - player.y));
}

function playerUpdate(dt) {
  const u = player;
  if (!u.alive || u.dash) return;
  let mx = 0, my = 0;
  if (keys.w || keys.arrowup) my -= 1;
  if (keys.s || keys.arrowdown) my += 1;
  if (keys.a || keys.arrowleft) mx -= 1;
  if (keys.d || keys.arrowright) mx += 1;
  const L = stickVec(sticks.move);
  if (L.m > .12) { const f = Math.min(1, (L.m - .12) / .38); mx = L.x / L.m * f; my = L.y / L.m * f; }   // voller Lauf ab halbem Weg, auch am Bildschirmrand
  const m = Math.hypot(mx, my);
  if (m > 1) { mx /= m; my /= m; }
  if (phase === 'start') { mx = 0; my = 0; }
  moveUnit(u, mx * spd(u), my * spd(u), dt);
  const A = stickVec(sticks.atk), S = stickVec(sticks.sup);
  if (A.m >= DEAD) u.a = Math.atan2(A.y, A.x);
  else if (S.m >= DEAD) u.a = Math.atan2(S.y, S.x);
  else if (!touchMode && mouse.seen && (mouse.down || mouse.right || keys.e)) { const w = cursorWorld(); u.a = Math.atan2(w.y - u.y, w.x - u.x); }
  else if (u.faceT <= 0 && m > .1) turnTo(u, Math.atan2(my, mx), 14, dt);
  if (!touchMode && mouse.down && mouse.seen) { const w = cursorWorld(); attack(u, Math.atan2(w.y - u.y, w.x - u.x)); }
}

// ---------- Spielschleife ----------
function update(dt) {
  if (slowT > 0) { slowT -= dt; dt *= .35; }
  now += dt;
  shake *= Math.exp(-dt * 9); hurtT = Math.max(0, hurtT - dt);
  if (phase === 'menu' || phase === 'over') return;
  for (const u of units) {
    if (!u.alive) continue;
    u.faceT -= dt; u.flashT -= dt; u.prot -= dt;
    u.buffs.dmg -= dt; u.buffs.speed -= dt;
    if (u.shieldT > 0) { u.shieldT -= dt; if (u.shieldT <= 0) u.shield = 0; }
    if (u.kind !== 'hero') continue;
    u.cd = Math.max(0, u.cd - dt);
    u.kick = Math.max(0, u.kick - dt * 30);
    if (u.ammo < MAX_AMMO) { u.ammoP += dt / wpn(u).reload; if (u.ammoP >= 1) { u.ammo++; u.ammoP = 0; } } else u.ammoP = 0;
    if (now - u.lastCombat > 3 && phase === 'live') heal(u, u.max * .13 * dt);
    if (u.burst) {
      u.burst.t -= dt;
      if (u.burst.t <= 0) {
        const k = u.burst.k, a = u.burst.ang + rnd(-k.spread, k.spread);
        spawnShot(u, a, k); muzzle(u, a, k); gunSound(k.snd, u); if (u.isPlayer) addShake(k.kick * .5);
        u.burst.n--; u.burst.t = k.gap; if (u.burst.n <= 0) u.burst = null;
      }
    }
    if (u.dash) {
      const step = Math.min(u.dash.left, 950 * dt);
      const nx = u.x + u.dash.dx * step, ny = u.y + u.dash.dy * step;
      destroyCrates(nx + u.dash.dx * R, ny + u.dash.dy * R, R);
      if (hitsWall(nx, ny, R)) u.dash.left = 0; else { u.x = nx; u.y = ny; u.dash.left -= step; }
      if (Math.random() < .6) parts.push({ x: u.x, y: u.y, z: 2, vx: rnd(-30, 30), vy: rnd(-30, 30), vz: rnd(20, 60), t: .5, T: .5, col: '#ffb020', size: 5 });
      for (const o of units) if (o.alive && o.team !== u.team && !u.dash.hit.has(o) && dist(o, u) < R + o.r + 8) {
        u.dash.hit.add(o); damage(o, u.c.sup.dmg, u, u.dash.dx * 7, u.dash.dy * 7); addShake(6, o.x, o.y);
        if (o.ai && o.kind !== 'boss') o.ai.stun = Math.max(o.ai.stun, .6);
        if (!u.dash) break;
      }
      if (u.dash && u.dash.left <= 0) u.dash = null;
    }
    for (const pu of powerups) if (!pu.taken && Math.hypot(pu.x - u.x, pu.y - u.y) < R + 16) {
      pu.taken = true; const P = POWERS[pu.type];
      if (pu.type === 'shield') { u.shield = P.amount; u.shieldT = P.dur; } else u.buffs[pu.type] = P.dur;
      nums.push({ x: u.x, y: u.y, h: 90, txt: P.name, t: 1.2, col: P.col });
      fx.push({ x: u.x, y: u.y, r: 60, t: .4, T: .4, col: '255,255,255', ring: true });
      burst(u.x, u.y - 10, 14, P.col, 200, 4, .6);
      sound(0, u);
    }
  }
  powerups = powerups.filter(p => !p.taken);
  // Waffen aufheben: freier Platz sofort, sonst kurz draufstehen (tauscht die gehaltene Waffe)
  for (const u of heroes()) {
    if (!u.alive) continue;
    const d = drops.find(o => !o.taken && now - o.t0 > .8 && Math.hypot(o.x - u.x, o.y - u.y) < R + 18 && !u.ws.includes(o.id));
    if (!d) { u.pickP = 0; continue; }
    if (!u.ws[1]) takeDrop(u, d);
    else if (u.isPlayer) { u.pickP += dt / .7; if (u.pickP >= 1) takeDrop(u, d); }
  }
  drops = drops.filter(d => !d.taken);
  for (const b of beams) b.t -= dt;
  beams = beams.filter(b => b.t > 0);
  muzzleT -= dt;
  // Wiederbeleben: ein Teammitglied steht 2,5 s daneben
  for (const d of heroes()) {
    if (!d.downed) continue;
    const helper = heroes().find(h => h !== d && h.alive && dist(h, d) < 60);
    if (helper && phase === 'live') {
      d.reviveP += dt / 2.5;
      if (d.reviveP >= 1) { helper.revives++; revive(d); }
    } else d.reviveP = Math.max(0, d.reviveP - dt * .4);
  }
  if (phase === 'start' || phase === 'live' || phase === 'won') {
    playerUpdate(dt);
    if (phase !== 'start') for (const u of units) if (u.alive && !u.dash) { if (u.bot) allyUpdate(u, dt); else if (u.ai) enemyUpdate(u, dt); }
    for (let i = 0; i < units.length; i++) for (let j = i + 1; j < units.length; j++) {
      const a = units[i], b = units[j];
      if (!a.alive || !b.alive) continue;
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), rr = a.r + b.r;
      if (d > 0 && d < rr) {
        const wa = a.kind === 'turret' || a.kind === 'boss' ? 0 : 1, wb = b.kind === 'turret' || b.kind === 'boss' ? 0 : 1;
        if (!wa && !wb) continue;
        const push = (rr - d) / (wa + wb), nx = dx / d * push, ny = dy / d * push;
        if (wa && !hitsWall(a.x - nx, a.y - ny, a.r)) { a.x -= nx; a.y -= ny; }
        if (wb && !hitsWall(b.x + nx, b.y + ny, b.r)) { b.x += nx; b.y += ny; }
      }
    }
  }
  // Projektile
  for (const s of shots) {
    const len = s.speed * dt, n = Math.ceil(len / 8);
    for (let i = 0; i < n && !s.dead; i++) {
      s.x += s.dx * len / n; s.y += s.dy * len / n; s.d += len / n;
      if (s.d > s.range) { s.dead = true; if (s.splash) splashAt(s.x, s.y, s); break; }
      if (!s.pierce && solidAt(s.x, s.y)) {
        s.dead = true;
        if (s.splash) { splashAt(s.x - s.dx * 6, s.y - s.dy * 6, s); break; }
        const hc = s.k ? hexCss(s.k.col) : s.team === 'A' ? '#7defff' : '#ff6bd6';
        fx.push({ x: s.x, y: s.y, r: s.k && s.k.fx === 'plasma' ? 14 : 9, t: .18, T: .18, col: s.k ? rgbStr(s.k.col) : s.team === 'A' ? '120,240,255' : '255,80,200' });
        burst(s.x - s.dx * 4, s.y - s.dy * 4, s.k ? 7 : 4, hc, 160, 3, .4);
        if (s.k && s.k.fx === 'tracer') burst(s.x - s.dx * 4, s.y - s.dy * 4, 3, '#fff2c0', 260, 2, .25);
        break;
      }
      for (const o of units) {
        if (!o.alive || o.team === s.team) continue;
        if (Math.hypot(o.x - s.x, o.y - s.y) > o.r + s.r) continue;
        if (s.pierce) { if (s.hits.has(o)) continue; s.hits.add(o); damage(o, s.dmg, s.owner, s.dx, s.dy); }
        else { s.dead = true; if (s.splash) splashAt(s.x, s.y, s); else damage(o, s.dmg, s.owner, s.dx, s.dy); break; }
      }
    }
  }
  for (const s of shots) if (s.splash && !s.dead && Math.random() < .9) parts.push({ x: s.x - s.dx * 12, y: s.y - s.dy * 12, z: 12, vx: rnd(-20, 20), vy: rnd(-20, 20), vz: rnd(20, 50), t: .55, T: .55, col: Math.random() < .3 ? '#ff9a3a' : '#5b6178', size: rnd(4, 7) });
  shots = shots.filter(s => !s.dead);
  for (const l of lobs) { l.t += dt; if (l.t >= l.T) { l.dead = true; explode(l); } }
  lobs = lobs.filter(l => !l.dead);
  for (const z of zones) {
    z.t -= dt;
    for (const o of heroes()) if (Math.hypot(o.x - z.x, o.y - z.y) < z.r) { if (o.downed) revive(o, .5); else heal(o, z.heal * dt); }
  }
  zones = zones.filter(z => z.t > 0);
  for (const f of fx) f.t -= dt;
  fx = fx.filter(f => f.t > 0);
  for (const q of parts) {
    q.t -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.vz -= 600 * dt;
    if (q.z < 0) { q.z = 0; q.vz *= -.35; q.vx *= .6; q.vy *= .6; }
  }
  parts = parts.filter(q => q.t > 0);
  if (parts.length > 500) parts.splice(0, parts.length - 500);
  for (const n of nums) { n.t -= dt; n.h += 40 * dt; }
  nums = nums.filter(n => n.t > 0);
  units = units.filter(u => u.team === 'A' || u.alive);
  if (decals.length > 40) decals.shift();
  feed = feed.filter(f => now - f.t < 6);

  phaseT -= dt;
  if (phase === 'start' && phaseT <= 0) {
    phase = 'live';
    activateSector(sector);
  } else if (phase === 'live') {
    if (sectorActive && sector < 2) {
      const left = foes();
      if (waveIdx < WAVES[sector].length) {
        if (left.filter(f => f.kind !== 'turret').length <= 1) { waveDelay -= dt; if (waveDelay <= 0) { spawnWave(); waveDelay = 2.5; } }
      } else if (!left.length) sectorCleared();
    } else if (!sectorActive && sector < 2) {
      // Nächster Sektor beginnt, sobald jemand vom Team durchs Tor geht
      if (heroes().some(h => h.alive && h.y < GATES[sector] * TS)) {
        for (const h of heroes()) if (h.downed) { revive(h, .5); h.x = player.alive ? player.x : h.x; h.y = GATES[sector] * TS - 10; }
        activateSector(sector + 1);
      }
    }
    if (!heroes().some(h => h.alive)) { failT += dt; if (failT > 1.6) missionOver(false); }
  } else if (phase === 'won' && phaseT <= 0) missionOver(true);
}

// ---------- Darstellung ----------
const hash2 = (x, y) => { const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return s - Math.floor(s); };
// Boden einmal vorzeichnen: dunkle Metallplatten, Leiterbahnen, Neonmarkierungen
const ground = document.createElement('canvas');
{
  ground.width = W * TS; ground.height = H * TS;
  const g = ground.getContext('2d');
  g.fillStyle = '#0a0c18'; g.fillRect(0, 0, ground.width, ground.height);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const h = hash2(x, y), px = x * TS, py = y * TS;
    g.fillStyle = `hsl(${228 + h * 10},${26 + h * 8}%,${9 + h * 3}%)`;
    g.fillRect(px + 1, py + 1, TS - 2, TS - 2);
    g.fillStyle = 'rgba(255,255,255,.03)'; g.fillRect(px + 1, py + 1, TS - 2, 2);
    if (h > .86) { g.fillStyle = 'rgba(0,229,255,.06)'; g.fillRect(px + 6, py + 6, TS - 12, TS - 12); }
    if (h < .05) { g.fillStyle = 'rgba(255,43,214,.5)'; g.fillRect(px + TS - 8, py + 6, 3, 3); }
  }
  // Leiterbahnen
  g.lineWidth = 2;
  for (let i = 0; i < 80; i++) {
    let x = Math.floor(hash2(i, 3) * W) * TS + TS / 2, y = Math.floor(hash2(7, i) * H) * TS + TS / 2;
    const col = i % 3 ? 'rgba(0,229,255,.12)' : 'rgba(255,43,214,.12)';
    g.strokeStyle = col; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 4; k++) {
      const L = (2 + Math.floor(hash2(k, i) * 4)) * TS * (hash2(i + k, 9) > .5 ? 1 : -1);
      if (hash2(i, k) > .5) x += L; else y += L;
      g.lineTo(x, y);
    }
    g.stroke();
    g.fillStyle = col; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill();
  }
  // Startplattform
  g.strokeStyle = 'rgba(0,229,255,.55)'; g.lineWidth = 3;
  g.strokeRect(12.6 * TS, 60.6 * TS, 4.8 * TS, 2.8 * TS);
  g.fillStyle = 'rgba(0,229,255,.06)'; g.fillRect(12.6 * TS, 60.6 * TS, 4.8 * TS, 2.8 * TS);
  // Kern-Arena
  g.strokeStyle = 'rgba(255,43,214,.25)'; g.lineWidth = 2;
  for (const r of [120, 190, 260]) {
    g.beginPath();
    for (let k = 0; k <= 6; k++) { const a = k * Math.PI / 3 + Math.PI / 6; g[k ? 'lineTo' : 'moveTo'](bossPt.x + Math.cos(a) * r, bossPt.y + Math.sin(a) * r * .8); }
    g.stroke();
  }
  // Teleporter der Gegner
  for (const s of enemyPts) for (const p of s) {
    g.fillStyle = 'rgba(255,43,214,.12)'; g.beginPath(); g.arc(p.x, p.y, 16, 0, 7); g.fill();
    g.strokeStyle = 'rgba(255,43,214,.45)'; g.lineWidth = 2; g.stroke();
  }
}
// leichte Scanlines
const scanPat = (() => { const c = document.createElement('canvas'); c.width = 2; c.height = 4; const g = c.getContext('2d'); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, 0, 2, 1); return ctx.createPattern(c, 'repeat'); })();

// ---------- 3D-Szene (three.js) ----------
// Die Spiellogik rechnet in Kartenpixeln (x, y). In 3D: x bleibt, y wird z, die Höhe ist y.
const T3 = window.THREE;
const WALL3 = 62, CRATE3 = 34;
const glc = document.createElement('canvas'); glc.id = 'gl';
cv.parentNode.insertBefore(glc, cv);
let renderer = null;
try {
  renderer = new T3.WebGLRenderer({ canvas: glc, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T3.PCFShadowMap;
  renderer.toneMapping = T3.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  renderer.outputColorSpace = T3.SRGBColorSpace;
} catch (e) {
  const p = document.getElementById('err'); if (p) { p.hidden = false; p.textContent = 'Dein Browser unterstützt kein WebGL, das 3D-Spiel kann nicht laufen.'; }
}
const scene = new T3.Scene();
scene.background = new T3.Color(0x05060d);
scene.fog = new T3.Fog(0x05060d, 1200, 2600);
const camera = new T3.PerspectiveCamera(36, 1, 20, 5000);
scene.add(new T3.HemisphereLight(0x9aa8ff, 0x2a1640, 2.2));
const sun = new T3.DirectionalLight(0xd6e2ff, 2.2);
sun.castShadow = true;
sun.shadow.mapSize.set(touchMode ? 1024 : 2048, touchMode ? 1024 : 2048);
sun.shadow.bias = -.0015; sun.shadow.normalBias = 1.5;
scene.add(sun, sun.target);
const playerLight = new T3.PointLight(0x00e5ff, 2.5, 320, 1.4);
scene.add(playerLight);

const geoCache = {};
const geo = (k, f) => geoCache[k] || (geoCache[k] = f());
const box = (w, h, d) => geo(`b${w},${h},${d}`, () => new T3.BoxGeometry(w, h, d));
const sph = (r, a = 0, l = Math.PI * 2) => geo(`s${r},${a},${l}`, () => new T3.SphereGeometry(r, 18, 12, a, l));
const cyl = (rt, rb, h, n) => geo(`c${rt},${rb},${h},${n}`, () => new T3.CylinderGeometry(rt, rb, h, n));
const tor = (r, t) => geo(`t${r},${t}`, () => new T3.TorusGeometry(r, t, 8, 32));
const std = (col, o) => { const m = new T3.MeshStandardMaterial(Object.assign({ color: col, roughness: .5, metalness: .5 }, o)); m.metalness *= .45; return m; };
const neon = col => new T3.MeshBasicMaterial({ color: col, toneMapped: false });
function part(g, m, x, y, z, parent, shadow = true) { const me = new T3.Mesh(g, m); me.position.set(x, y, z); me.castShadow = shadow; parent.add(me); return me; }

const glowTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.22, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return new T3.CanvasTexture(c);
})();
function glowSprite(col, size) {
  const s = new T3.Sprite(new T3.SpriteMaterial({ map: glowTex, color: col, blending: T3.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false }));
  s.scale.set(size, size, 1); return s;
}
// flache Formen auf dem Boden
const flatGeo = {
  ring: new T3.RingGeometry(.84, 1, 48).rotateX(-Math.PI / 2),
  disc: new T3.CircleGeometry(1, 40).rotateX(-Math.PI / 2),
  rect: new T3.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(.5, 0, 0),
};
const sectorGeo = cone => geo(`sec${cone}`, () => new T3.CircleGeometry(1, 24, -cone / 2, cone).rotateX(-Math.PI / 2));
const flatMat = (col, op, add) => new T3.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false, toneMapped: false, blending: add ? T3.AdditiveBlending : T3.NormalBlending, polygonOffset: true, polygonOffsetFactor: -2 });
function flat(kind, col, op, add) { const m = new T3.Mesh(flatGeo[kind], flatMat(col, op, add)); m.renderOrder = 2; return m; }

// Pools für alles, was pro Bild neu verteilt wird
function pool(make) {
  const arr = []; let n = 0;
  return {
    begin() { n = 0; },
    next() { if (n >= arr.length) { const o = make(); scene.add(o); arr.push(o); } const o = arr[n++]; o.visible = true; return o; },
    end() { for (let i = n; i < arr.length; i++) arr[i].visible = false; },
  };
}
const P = {
  glow: pool(() => glowSprite(0xffffff, 10)),
  ringA: pool(() => flat('ring', 0xffffff, 1, true)),
  discA: pool(() => flat('disc', 0xffffff, 1, true)),
  discN: pool(() => flat('disc', 0x000000, 1, false)),
  rectN: pool(() => flat('rect', 0xffffff, 1, false)),
  rectA: pool(() => flat('rect', 0xffffff, 1, true)),
  sector: pool(() => { const m = new T3.Mesh(sectorGeo(.5), flatMat(0xffffff, 1, false)); m.renderOrder = 2; return m; }),
  gem: pool(() => { const m = new T3.Mesh(geo('oct', () => new T3.OctahedronGeometry(9)), std(0xffffff, { emissive: 0xffffff, emissiveIntensity: 1.2 })); m.castShadow = true; return m; }),
};
const pools = Object.values(P);
function setCol(o, col, op) { o.material.color.set(col); if (op != null) o.material.opacity = op; }

// ---------- Boden, Wände, Container ----------
const floorTex = new T3.CanvasTexture(ground);
floorTex.colorSpace = T3.SRGBColorSpace;
floorTex.anisotropy = renderer ? Math.min(8, renderer.capabilities.getMaxAnisotropy()) : 1;
const floor = new T3.Mesh(new T3.PlaneGeometry(W * TS, H * TS), new T3.MeshStandardMaterial({ map: floorTex, roughness: .75, metalness: .35, emissive: 0xffffff, emissiveMap: floorTex, emissiveIntensity: .35 }));
floor.rotation.x = -Math.PI / 2; floor.position.set(W * TS / 2, 0, H * TS / 2); floor.receiveShadow = true;
scene.add(floor);

function canvasTex(w, h, paint) { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h); const t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; return t; }
const wallSide = canvasTex(64, 100, (g, w, h) => {
  g.fillStyle = '#121528'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#181c33'; g.fillRect(3, 3, w - 6, h * .45); g.fillRect(3, h * .55, w - 6, h * .42);
  g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(0, h * .5, w, 2); g.fillRect(w - 2, 0, 2, h);
  for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(255,255,255,.04)'; g.fillRect(8, h * .62 + i * 7, w - 16, 3); }
});
const wallSideGlow = canvasTex(64, 100, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.fillRect(0, h * .2, w, 3); g.fillRect(0, h - 3, w, 3); });
const wallTop = canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#1b2038'; g.fillRect(0, 0, w, h); g.fillStyle = '#232a48'; g.fillRect(6, 6, w - 12, h - 12); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(14, 14, w - 28, 3); });
const wallTopGlow = canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, h - 2); });
for (const t of [wallSideGlow, wallTopGlow]) t.colorSpace = T3.NoColorSpace;
function wallMats(col) {
  const side = new T3.MeshStandardMaterial({ map: wallSide, emissiveMap: wallSideGlow, emissive: col, emissiveIntensity: 1.6, roughness: .6, metalness: .5 });
  const top = new T3.MeshStandardMaterial({ map: wallTop, emissiveMap: wallTopGlow, emissive: 0x00e5ff, emissiveIntensity: .35, roughness: .6, metalness: .5 });
  return [side, side, top, top, side, side];
}
{
  const groups = [[], []];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (baseGrid[y][x] === 1) groups[hash2(x, y) > .5 ? 1 : 0].push([x, y]);
  const m4 = new T3.Matrix4();
  [0x00e5ff, 0xff2bd6].forEach((col, i) => {
    const im = new T3.InstancedMesh(new T3.BoxGeometry(TS, WALL3, TS), wallMats(col), groups[i].length);
    groups[i].forEach(([x, y], k) => im.setMatrixAt(k, m4.makeTranslation((x + .5) * TS, WALL3 / 2, (y + .5) * TS)));
    im.castShadow = true; im.receiveShadow = true;
    scene.add(im);
  });
}
const crateSide = canvasTex(64, 56, (g, w, h) => {
  g.fillStyle = '#231c45'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#2e2560'; g.fillRect(4, 4, w - 8, h - 14);
  g.fillStyle = 'rgba(0,0,0,.45)'; for (let i = 0; i < 4; i++) g.fillRect(10, 10 + i * 7, w - 26, 3);
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#141029' : '#ffd23d'; g.fillRect(i * 8, h - 8, 8, 6); }
});
const crateGlow = canvasTex(64, 56, (g, w, h) => {
  g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#b6ff3b'; g.fillRect(w - 12, 10, 4, 4); g.fillStyle = '#00e5ff'; g.fillRect(w - 12, 18, 4, 4); g.fillStyle = '#ff2bd6'; g.fillRect(w - 12, 26, 4, 4);
});
const crateTop = canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#2b2350'; g.fillRect(0, 0, w, h); g.fillStyle = '#382e6b'; g.fillRect(5, 5, w - 10, h - 10); g.fillStyle = 'rgba(0,0,0,.4)'; for (let i = 0; i < 5; i++) g.fillRect(12, 14 + i * 8, w - 24, 3); });
const crateMatSide = new T3.MeshStandardMaterial({ map: crateSide, emissiveMap: crateGlow, emissive: 0xffffff, emissiveIntensity: 1.4, roughness: .55, metalness: .4 });
const crateMatTop = new T3.MeshStandardMaterial({ map: crateTop, roughness: .55, metalness: .4 });
const crates = new T3.InstancedMesh(new T3.BoxGeometry(TS - 4, CRATE3, TS - 4), [crateMatSide, crateMatSide, crateMatTop, crateMatTop, crateMatSide, crateMatSide], W * H);
crates.castShadow = true; crates.receiveShadow = true; crates.count = 0;
scene.add(crates);
// Energietore: senkrechte Felder, die flackern
const gateMeshes = [];
const gateMat = () => new T3.MeshBasicMaterial({ color: 0xff2b55, transparent: true, opacity: .35, side: T3.DoubleSide, depthWrite: false, blending: T3.AdditiveBlending, toneMapped: false });
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (baseGrid[y][x] === 4) {
  const field = new T3.Mesh(geo('gate', () => new T3.PlaneGeometry(TS, WALL3)), gateMat());
  field.position.set((x + .5) * TS, WALL3 / 2, (y + .5) * TS);
  const lines = [];
  for (let i = 0; i < 3; i++) { const l = part(box(TS, 2, 2), neon(0xff4d7a), (x + .5) * TS, 12 + i * 18, (y + .5) * TS, scene, false); lines.push(l); }
  const openGlow = flat('rect', 0x00e5ff, .22, true); openGlow.scale.set(TS, 1, TS); openGlow.position.set(x * TS, .6, (y + .5) * TS);
  scene.add(field, openGlow);
  gateMeshes.push({ x, y, field, lines, openGlow });
}
let gridSeen = -1;
function syncGrid() {
  if (gridSeen === gridVer) return;
  gridSeen = gridVer;
  const m4 = new T3.Matrix4(); let n = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (grid[y][x] === 2) crates.setMatrixAt(n++, m4.makeTranslation((x + .5) * TS, CRATE3 / 2, (y + .5) * TS));
  crates.count = n; crates.instanceMatrix.needsUpdate = true;
}

// ---------- Figuren ----------
function finish(v) { v.mats = v.mats || []; v.base = v.mats.map(m => m.emissive.getHex()); return v; }
function buildHero(u) {
  const root = new T3.Group(), body = new T3.Group(), pose = new T3.Group();
  root.add(body); body.add(pose);
  const acc = new T3.Color(u.c.accent);
  const armor = std(0x3a4670, { metalness: .65, roughness: .35 }), chrome = std(0xc3d0e0, { metalness: .95, roughness: .2 });
  const skin = std(0xc99a74, { metalness: 0, roughness: .75 }), dark = std(0x1c2130, { metalness: .6, roughness: .4 }), hair = std(0x2b1d14, { metalness: 0, roughness: .9 });
  const legs = [];
  for (const z of [-5, 5]) {
    const hip = new T3.Group(); hip.position.set(0, 18, z); pose.add(hip);
    part(box(7, 18, 6), z < 0 ? chrome : armor, 0, -9, 0, hip);
    part(box(9, 4, 7), dark, 1, -17, 0, hip);
    legs.push(hip);
  }
  part(box(12, 20, 20), armor, 0, 28, 0, pose);
  part(box(1, 12, 3), neon(acc), 6.2, 29, 4, pose, false);
  part(box(1, 3, 10), neon(acc), 6.2, 34, -2, pose, false);
  const head = new T3.Group(); head.position.set(1, 44, 0); pose.add(head);
  part(sph(7.5, 0, Math.PI), skin, 0, 0, 0, head);          // menschliche Hälfte
  part(sph(7.6, Math.PI, Math.PI), chrome, 0, 0, 0, head);  // Chrom-Hälfte
  part(box(11, 3, 8), hair, -1, 6.2, 3.5, head);
  part(sph(2.2), neon(acc), 6.6, 1, -3, head, false);
  const eye = glowSprite(acc, 24); eye.position.set(7.5, 1, -3); head.add(eye);
  // Maschinenarm mit Waffe auf der Chromseite
  const gl = u.c.gun + 8;
  part(box(9, 9, 8), chrome, 0, 35, -14, pose);
  part(box(10, 6, 6), chrome, 6, 28, -14, pose);
  part(box(gl, 7, 7), dark, 11 + gl / 2, 28, -14, pose);
  part(box(gl - 2, 2, 2.5), neon(acc), 11 + gl / 2, 32, -14, pose, false);
  // menschlicher Arm
  part(box(7, 5, 8), armor, 1, 36, 13, pose);
  part(box(5, 15, 5), skin, 2, 27, 13, pose);
  const ring = flat('ring', u.isPlayer ? 0xb6ff3b : 0x00e5ff, u.isPlayer ? .9 : .55, true); ring.scale.setScalar(20); ring.position.y = 1; root.add(ring);
  return finish({ root, body, pose, legs, eye, ring, mats: [armor, chrome, skin, dark, hair], h: 62 });
}
function buildEnemy(u) {
  const root = new T3.Group(), body = new T3.Group(), pose = new T3.Group();
  root.add(body); body.add(pose);
  const v = { root, body, pose, legs: [], mats: [] };
  const red = 0xff2b55;
  if (u.kind === 'drone') {
    const shell = std(0x1a1d33, { metalness: .8, roughness: .3 }), rim = std(0x4a4f70, { metalness: .9, roughness: .3 });
    part(sph(11), shell, 0, 0, 0, pose);
    v.spin = part(tor(17, 1.8), rim, 0, 0, 0, pose); v.spin.rotation.x = Math.PI / 2;
    part(sph(3.5), neon(red), 9.5, 0, 0, pose, false);
    const g = glowSprite(red, 30); g.position.set(11, 0, 0); pose.add(g);
    v.hover = 30; v.mats = [shell, rim]; v.h = 62;
  } else if (u.kind === 'guard') {
    const armor = std(0xd5dbe6, { metalness: .5, roughness: .35 }), joint = std(0x5d6680, { metalness: .8 }), dark = std(0x10131f);
    for (const z of [-5, 5]) { const hip = new T3.Group(); hip.position.set(0, 18, z); pose.add(hip); part(box(7, 18, 7), joint, 0, -9, 0, hip); v.legs.push(hip); }
    part(box(13, 21, 21), armor, 0, 29, 0, pose);
    part(box(12, 11, 12), armor, 1, 45, 0, pose);
    part(box(2, 3, 10), neon(red), 7.2, 46, 0, pose, false);
    const g = glowSprite(red, 22); g.position.set(8, 46, 0); pose.add(g);
    part(box(26, 6, 6), dark, 14, 28, -14, pose);
    part(box(8, 8, 8), joint, 0, 34, -14, pose);
    v.mats = [armor, joint, dark]; v.h = 64;
  } else if (u.kind === 'brute') {
    const plate = std(0x4a1426, { metalness: .6, roughness: .4 }), dark = std(0x24080f, { metalness: .5 }), steel = std(0x6b7487, { metalness: .9, roughness: .3 });
    for (const z of [-9, 9]) { const hip = new T3.Group(); hip.position.set(0, 22, z); pose.add(hip); part(box(12, 22, 11), steel, 0, -11, 0, hip); v.legs.push(hip); }
    part(box(24, 28, 36), plate, 0, 38, 0, pose);
    part(box(18, 12, 14), plate, -2, 56, -20, pose); part(box(18, 12, 14), plate, -2, 56, 20, pose);
    part(box(16, 14, 12), dark, 16, 32, -22, pose); part(box(16, 14, 12), dark, 16, 32, 22, pose);
    part(box(10, 9, 12), dark, 6, 56, 0, pose);
    part(sph(5), neon(red), 12.5, 40, 0, pose, false);
    v.core = glowSprite(red, 44); v.core.position.set(14, 40, 0); pose.add(v.core);
    v.mats = [plate, dark, steel]; v.h = 80;
  } else if (u.kind === 'turret') {
    const base = std(0x161a30, { metalness: .7 }), headM = std(0x3a3f63, { metalness: .8, roughness: .3 }), dark = std(0x0a0c18);
    part(cyl(19, 23, 16, 6), base, 0, 8, 0, root);
    part(cyl(19.5, 19.5, 2, 6), neon(0xff2bd6), 0, 16.5, 0, root, false);
    part(sph(12), headM, 0, 26, 0, pose);
    part(box(30, 6, 6), dark, 18, 26, 0, pose);
    v.eye = glowSprite(0xff2bd6, 26); v.eye.position.set(10, 28, 0); pose.add(v.eye);
    v.mats = [base, headM, dark]; v.h = 52;
  } else {
    const hull = std(0x1d1030, { metalness: .7, roughness: .3 }), core = std(0x2a1640, { metalness: .6 }), dark = std(0x0a0c18);
    v.base3 = part(cyl(46, 52, 30, 6), hull, 0, 15, 0, root);
    v.trim = part(cyl(47, 47, 3, 6), neon(0xff2bd6), 0, 31, 0, root, false);
    part(sph(26), core, 0, 56, 0, pose);
    part(box(36, 10, 10), dark, 30, 52, -18, pose); part(box(36, 10, 10), dark, 30, 52, 18, pose);
    v.core = glowSprite(0xff2bd6, 90); v.core.position.set(0, 56, 0); pose.add(v.core);
    v.orbs = [0, 1, 2].map(() => { const g = glowSprite(0xff2bd6, 22); root.add(g); return g; });
    v.mats = [hull, core, dark]; v.h = 0;
  }
  if (u.kind !== 'boss') { const ring = flat('ring', 0xff2b6b, .35, true); ring.scale.setScalar(u.r + 6); ring.position.y = 1; root.add(ring); }
  v.warn = flat('rect', red, .3, true); v.warn.visible = false; root.add(v.warn);
  return finish(v);
}
// ---------- Quaternius-Modelle (CC0) ----------
// Held, Gegner und Türme aus dem Cyberpunk Game Kit, der Endboss aus dem Mech Pack, Waffen aus dem Sci-Fi Gun Pack.
// Bis sie geladen sind (oder falls das Laden scheitert), stehen die einfachen Ersatzfiguren oben im Spiel.
const MODEL_FILES = { hero: 'Character', drone: 'Enemy_Flying_Gun', guard: 'Enemy_2Legs_Gun', brute: 'Enemy_Large', turret: 'Turret_GunDouble', boss: 'Stan' };
for (const id of WEAPON_IDS) MODEL_FILES['w_' + id] = WEAPONS[id].model;
const MODEL_H = { hero: 66, drone: 40, guard: 50, brute: 78, turret: 36, boss: 175 };
// Waffenmodell in Waffenfarbe, Lauf zeigt nach +x
function makeGun(id) {
  const k = WEAPONS[id], gm = models['w_' + id]; if (!gm) return null;
  const gun = gm.scene.clone(), gs = k.len / gm.norm.size.x;
  gun.scale.setScalar(gs);
  gun.traverse(o => { if (o.isMesh) { o.castShadow = true; o.material = o.material.clone(); if (o.material.name === 'Main' && o.material.emissive) { o.material.color.set(k.col); o.material.emissive.set(k.col); o.material.emissiveIntensity = .7; } } });
  gun.position.set(-gm.norm.c.x * gs + k.len * .3, -gm.norm.c.y * gs, -gm.norm.c.z * gs);
  const g = new T3.Group(); g.add(gun); return g;
}
const models = {};
let modelsReady = false;
if (renderer) {
  const loader = new T3.GLTFLoader();
  // .glb zuerst; wo der Server keine .glb ausliefert, dieselben Modelle als glTF-JSON
  const loadAny = (f, ok, fail) => loader.load(`models/${f}.glb?v=1`, ok, undefined, () => loader.load(`models/${f}.json?v=1`, ok, undefined, fail));
  Promise.all(Object.entries(MODEL_FILES).map(([k, f]) => new Promise(res => loadAny(f, g => {
    const lights = []; g.scene.traverse(o => { if (o.isLight) lights.push(o); }); lights.forEach(l => l.parent.remove(l));
    const b = new T3.Box3().setFromObject(g.scene), size = b.getSize(new T3.Vector3()), c = b.getCenter(new T3.Vector3());
    g.norm = { size, c, min: b.min.clone() };
    models[k] = g; res();
  }, () => res())))).then(() => {
    if (!models.hero) return;
    modelsReady = true;
    for (const u of [...visUnits]) dropUnit(u);   // mit den echten Modellen neu aufbauen
  });
}
// Farben im Neon-Stil: Gegner dunkel mit Magenta-Kanten, Helden in ihrer Klassenfarbe
function restyle(m, key, u) {
  if (!m.color) return;
  const n = m.name, set = (c, e, ei) => { m.color.set(c); if (e != null && m.emissive) { m.emissive.set(e); m.emissiveIntensity = ei; } };
  if (m.metalness != null) m.metalness = Math.min(m.metalness, .5);
  if (key === 'hero') {
    const acc = u.c.accent;
    if (n === 'Main') set(0xc8d2e4);
    else if (n === 'Accent') set(acc, acc, .55);
    else if (n === 'Accent_Dark') set(new T3.Color(acc).multiplyScalar(.45));
    else if (n === 'Material') set(0x111522, acc, 1.2);
    else if (n === 'Black') set(0x1a1e2c);
  } else if (key === 'boss') {
    set(0xa892d0, 0x2a0a3a, .4);
  } else if (key === 'turret') {
    if (n === 'Orange') set(0xff2bd6, 0xff2bd6, 1.1);
    else if (n === 'Grey') set(0x3a3f58);
    else if (n === 'LightGrey') set(0x6b7290);
    else set(0x0d0f1a);
  } else {
    if (n === 'Eye') set(0xff2b55, 0xff2b55, 2);
    else if (n === 'Edge') set(0xff2bd6, 0xff2bd6, 1.2);
    else if (n === 'Main') set(key === 'brute' ? 0x5a1428 : 0x2a1638);
    else if (n === 'Main2') set(0x3b4058);
    else if (n === 'Grey') set(0x2a2e40);
    else if (n === 'LightGrey') set(0x55607a);
    else if (n === 'Dark') set(0x0d0f1a);
    else if (/^Material/.test(n)) set(0xff2b55, 0xff2b55, 1.4);
  }
}
function buildModel(u) {
  const key = u.kind === 'hero' ? 'hero' : u.kind, g = models[key];
  if (!g) return null;
  const root = new T3.Group(), body = new T3.Group(), pose = new T3.Group(), turn = new T3.Group();
  root.add(body); body.add(pose); pose.add(turn);
  turn.rotation.y = Math.PI / 2;   // Modelle schauen nach +z, das Spiel rechnet mit +x als vorne
  const obj = T3.SkeletonUtils.clone(g.scene), N = g.norm, s = MODEL_H[key] / N.size.y;
  obj.scale.setScalar(s);
  obj.position.set(-N.c.x * s, -N.min.y * s, -N.c.z * s);
  turn.add(obj);
  const mats = [];
  obj.traverse(o => {
    if (!o.isMesh) return;
    if (key === 'hero' && /^Sword/.test(o.name)) { o.visible = false; return; }
    o.castShadow = true; o.frustumCulled = false;
    o.material = Array.isArray(o.material) ? o.material.map(m => m.clone()) : o.material.clone();
    for (const m of [].concat(o.material)) { restyle(m, key, u); if (m.emissive) mats.push(m); }
  });
  const v = { root, body, pose, legs: [], mats, h: MODEL_H[key] + 6, model: true };
  if (g.animations.length) {
    v.mixer = new T3.AnimationMixer(obj); v.acts = {};
    for (const clip of g.animations) {
      const n = clip.name.split('|').pop();
      // Schuss-Posen drehen den ganzen Körper zur Seite: Körper- und Rumpfdrehung herausnehmen, damit die Figur in Zielrichtung bleibt
      if (key === 'hero' && /Gun/.test(n) && !clip._flat) { clip.tracks = clip.tracks.filter(t => !/^(Body|Torso|Hips)\.(quaternion|position)$/.test(t.name)); clip._flat = true; }
      v.acts[n] = v.mixer.clipAction(clip);
    }
    for (const k of ['Death', 'Dead']) if (v.acts[k]) { v.acts[k].setLoop(T3.LoopOnce); v.acts[k].clampWhenFinished = true; }
  }
  if (key === 'hero') {
    v.hand = (obj.getObjectByName('HandR') || obj.getObjectByName('Hand.R'));
    if (v.hand) { v.gun = new T3.Group(); body.add(v.gun); }
    v.ring = flat('ring', u.isPlayer ? 0xb6ff3b : 0x00e5ff, u.isPlayer ? .9 : .55, true); v.ring.scale.setScalar(20); v.ring.position.y = 1; root.add(v.ring);
    v.eye = glowSprite(u.c.accent, 18); root.add(v.eye); v.eye.visible = false;
  } else {
    if (key === 'drone') v.hover = 22;
    if (key !== 'boss') { const ring = flat('ring', 0xff2b6b, .35, true); ring.scale.setScalar(u.r + 6); ring.position.y = 1; root.add(ring); }
    else { v.core = glowSprite(0xff2bd6, 110); v.core.position.set(0, 110, 0); root.add(v.core); }
    v.warn = flat('rect', 0xff2b55, .3, true); v.warn.visible = false; root.add(v.warn);
  }
  return finish(v);
}
const _wp = new T3.Vector3();
function animateModel(u, v, dt, move) {
  if (!v.mixer) return;
  const ai = u.ai, shooting = now - (u.shotT || -9) < .35;
  let a;
  if (u.kind === 'hero') a = u.downed ? 'Death' : move > .2 ? 'Run' : u.faceT > 0 ? 'Idle_Gun_Pointing' : 'Idle_Neutral';
  else if (u.kind === 'brute') a = ai.windup > 0 ? 'Attack' : ai.charge ? 'Run' : u.cd > u.e.melee.cd - .45 && move < .2 ? 'Attack' : move > .2 ? 'Walk' : 'Idle';
  else if (u.kind === 'boss') a = ai.charge ? 'Run' : ai.windup > 0 ? 'Punch' : shooting ? 'Shoot' : move > .2 ? 'Walk' : 'Idle';
  else a = shooting ? 'Shoot' : move > .2 ? 'Run' : 'Idle';
  if (!v.acts[a]) a = Object.keys(v.acts).find(k => /Idle/.test(k)) || Object.keys(v.acts)[0];
  if (a !== v.cur) {
    const next = v.acts[a]; next.reset().fadeIn(.15).play();
    if (v.cur) v.acts[v.cur].fadeOut(.15);
    v.cur = a;
  }
  v.mixer.update(dt);
  if (v.gun) {
    const id = u.ws[u.wi];
    if (v.gunId !== id) { if (v.gunMesh) v.gun.remove(v.gunMesh); v.gunMesh = makeGun(id); if (v.gunMesh) v.gun.add(v.gunMesh); v.gunId = id; }
    v.gun.visible = !u.downed;
    if (v.hand && !u.downed) {
      v.root.updateMatrixWorld(true);
      v.hand.getWorldPosition(_wp); v.body.worldToLocal(_wp);
      v.gun.position.set(Math.max(4, _wp.x) - (u.kick || 0) * 1.6, 34 + (u.kick || 0) * .4, Math.max(-16, Math.min(-6, _wp.z)));
      v.gun.rotation.z = (u.kick || 0) * .03;
    }
  }
}

const visUnits = new Set(), dropVis = new Set();
function syncUnit(u, dt) {
  let v = u.vis;
  if (!v) { v = u.vis = (modelsReady && buildModel(u)) || (u.kind === 'hero' ? buildHero(u) : buildEnemy(u)); scene.add(v.root); visUnits.add(u); }
  v.root.position.set(u.x, 0, u.y);
  v.body.rotation.y = -u.a;
  v.root.visible = u.downed || !(u.prot > 0 && Math.sin(now * 30) > 0);
  // Treffer: kurz weiß aufblitzen
  const fl = u.flashT > 0;
  if (fl !== v.fl) { v.fl = fl; v.mats.forEach((m, i) => { m.emissive.setHex(fl ? 0xffffff : v.base[i]); m.emissiveIntensity = fl ? .9 : 1; }); }
  // Laufanimation
  const sp = Math.hypot(u.vx, u.vy), move = Math.min(1, sp / 150);
  v.walk = (v.walk || 0) + dt * sp * .07;
  v.legs.forEach((l, i) => { l.rotation.z = Math.sin(v.walk + i * Math.PI) * .7 * move; });
  v.pose.position.y = (v.hover || 0) + (v.hover ? Math.sin(now * 5 + u.x) * 3 : Math.abs(Math.sin(v.walk)) * 1.5 * move);
  if (v.model) { v.pose.position.y = v.hover ? v.hover + Math.sin(now * 5 + u.x) * 3 : 0; animateModel(u, v, dt, move); }
  if (u.kind === 'hero' && !v.model) {
    v.pose.rotation.z = u.downed ? Math.PI / 2 : 0;
    if (u.downed) v.pose.position.y = 7;
    v.ring.visible = !u.downed;
  }
  if (u.kind === 'hero' && v.model) v.ring.visible = !u.downed;
  if (v.spin) v.spin.rotation.z += dt * 9;
  if (v.eye && u.kind === 'turret' && !v.model) v.eye.material.color.set(u.ai.burst > 0 ? 0xff2b55 : 0xff2bd6);
  if (u.kind === 'boss' && v.model) { const c = u.ai.phase === 3 ? 0xff2b55 : 0xff2bd6; v.core.material.color.set(c); v.core.scale.setScalar(110 + Math.sin(now * 6) * 14); }
  else if (u.kind === 'boss') {
    v.base3.rotation.y = now * .35; v.trim.rotation.y = now * .35;
    const c = u.ai.phase === 3 ? 0xff2b55 : 0xff2bd6;
    v.trim.material.color.set(c); v.core.material.color.set(c);
    v.core.scale.setScalar(90 + Math.sin(now * 6) * 12);
    v.orbs.forEach((o, k) => { const t = now * 2 + k * 2.09; o.position.set(Math.cos(t) * 44, 60 + Math.sin(t * 1.3) * 8, Math.sin(t) * 44); });
  }
  if (v.core && u.kind === 'brute' && !v.model) v.core.scale.setScalar(44 + Math.sin(now * 8) * 6);
  // Ankündigung eines Sturmangriffs
  const ai = u.ai;
  if (ai && ai.windup > 0) {
    v.warn.visible = true;
    const L = u.kind === 'boss' ? 520 : u.e.charge.range + 60;
    v.warn.scale.set(L, 1, u.r * 2); v.warn.rotation.y = -ai.ang; v.warn.position.y = 1;
    v.warn.material.opacity = .25 + .2 * Math.sin(now * 25);
  } else if (v.warn) v.warn.visible = false;
  // Schild
  if (u.shield > 0) {
    if (!v.shield) { v.shield = new T3.Mesh(sph(u.r + 10), new T3.MeshBasicMaterial({ color: 0xffe14d, transparent: true, opacity: .18, depthWrite: false, blending: T3.AdditiveBlending, toneMapped: false })); v.shield.position.y = 26; v.root.add(v.shield); }
    v.shield.visible = true; v.shield.material.opacity = .15 + .06 * Math.sin(now * 8);
  } else if (v.shield) v.shield.visible = false;
}
function dropUnit(u) { if (u.vis) { scene.remove(u.vis.root); u.vis.mats.forEach(m => m.dispose()); u.vis = null; } visUnits.delete(u); }

// ---------- Kamera und Bild ----------
let dpr = 1, cw = 0, ch = 0, scale = 1;
function resize() {
  dpr = Math.min(2, devicePixelRatio || 1);
  cw = innerWidth; ch = innerHeight;
  cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
  scale = Math.max(.45, Math.min(Math.max(cw, ch) / 1100, Math.min(cw, ch) / 500));
  if (renderer) { renderer.setPixelRatio(Math.min(dpr, touchMode ? 1.5 : 2)); renderer.setSize(cw, ch, false); }
  camera.aspect = cw / Math.max(1, ch); camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();
const TILT = .98;
let camZoom = 1;   // etwa 56° von oben
const _v3 = new T3.Vector3();
function toScreen(x, h, y) { _v3.set(x, h, y).project(camera); return { x: (_v3.x + 1) / 2 * cw, y: (1 - _v3.y) / 2 * ch, ok: _v3.z < 1 }; }
const ray = new T3.Raycaster(), aimPlane = new T3.Plane(new T3.Vector3(0, 1, 0), -24), _hit = new T3.Vector3();
function cursorWorld() {
  ray.setFromCamera(new T3.Vector2(mouse.x / cw * 2 - 1, -(mouse.y / ch) * 2 + 1), camera);
  return ray.ray.intersectPlane(aimPlane, _hit) ? { x: _hit.x, y: _hit.z } : { x: cam.x, y: cam.y };
}
const colCache = new Map();
const colOf = s => { let c = colCache.get(s); if (!c) { c = new T3.Color(s); colCache.set(s, c); } return c; };
const MAXP = 700;
const partGeo = new T3.BufferGeometry();
partGeo.setAttribute('position', new T3.BufferAttribute(new Float32Array(MAXP * 3), 3));
partGeo.setAttribute('color', new T3.BufferAttribute(new Float32Array(MAXP * 3), 3));
const partPts = new T3.Points(partGeo, new T3.PointsMaterial({ size: 9, map: glowTex, vertexColors: true, transparent: true, depthWrite: false, blending: T3.AdditiveBlending, toneMapped: false }));
partPts.frustumCulled = false;
scene.add(partPts);

function viewUnit() {
  if (!player) return null;
  if (player.alive) return player;
  return heroes().find(u => u.alive) || player;
}
function aim3(u, kind, ang, m) {
  const k = kind === 'atk' ? wpn(u) : u.c.sup, dx = Math.cos(ang), dy = Math.sin(ang);
  const col = kind === 'atk' ? k.col : 0xffe14d, op = kind === 'atk' ? .22 : .3;
  if (k.type === 'grenade' || k.type === 'heal') {
    const L = Math.max(60, k.range * m), tx = u.x + dx * L, ty = u.y + dy * L;
    const line = P.rectN.next(); setCol(line, col, op); line.scale.set(L, 1, 3); line.rotation.y = -ang; line.position.set(u.x, 1.2, u.y);
    const d = P.discA.next(); setCol(d, col, op * .8); d.scale.setScalar(k.radius); d.position.set(tx, 1.2, ty);
    const r = P.ringA.next(); setCol(r, col, .8); r.scale.setScalar(k.radius); r.position.set(tx, 1.4, ty);
  } else if (k.type === 'spread') {
    const s = P.sector.next(); s.geometry = sectorGeo(k.cone + .06); setCol(s, col, op); s.scale.setScalar(k.range); s.rotation.y = -ang; s.position.set(u.x, 1.2, u.y);
  } else {
    const wd = k.type === 'dash' ? 30 : k.type === 'pierce' ? 18 : 12;
    const L = k.type === 'pierce' ? k.range : Math.min(k.range, cast(u.x, u.y, dx, dy, k.range) + (k.type === 'dash' ? 0 : 4));
    const r = P.rectN.next(); setCol(r, col, op); r.scale.set(Math.max(1, L - R), 1, wd); r.rotation.y = -ang; r.position.set(u.x + dx * R, 1.2, u.y + dy * R);
  }
}

function draw(dt) {
  const v = player ? viewUnit() : null;
  let tx = W * TS / 2 + Math.cos(now * .1) * 260, ty = H * TS * .55 + Math.sin(now * .06) * 1000;
  if (v) { tx = v.x; ty = v.y - (touchMode ? 75 : 95); }   // Blick nach vorn (oben): die Figur steht unter der Bildmitte
  const k = phase === 'menu' ? .02 : .12;
  cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sx = reduce ? 0 : (Math.random() - .5) * shake, sy = reduce ? 0 : (Math.random() - .5) * shake;
  const hh = ch / 2 / scale, D = Math.max(520, hh * 1.75, 230 / (Math.tan(camera.fov * Math.PI / 360) * camera.aspect)) * camZoom * 1.15;
  camera.position.set(cam.x + sx, Math.sin(TILT) * D, cam.y + Math.cos(TILT) * D + sy);
  camera.lookAt(cam.x + sx, 0, cam.y + sy);
  scene.fog.near = D * .9; scene.fog.far = D * 2.3;
  sun.position.set(cam.x - 380, 760, cam.y + 260); sun.target.position.set(cam.x, 0, cam.y);
  const sc = sun.shadow.camera, ext = D * .75; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 10; sc.far = 2200; sc.updateProjectionMatrix();
  if (v) { playerLight.position.set(v.x, 40, v.y); playerLight.color.set(muzzleT > 0 && v === player ? muzzleCol : v.c.accent); playerLight.intensity = muzzleT > 0 && v === player ? 9 : 2.5; playerLight.visible = true; } else playerLight.visible = false;

  syncGrid();
  for (const g of gateMeshes) {
    const closed = grid[g.y][g.x] === 4, fl = .55 + .25 * Math.sin(now * 9 + g.x * 1.7);
    g.field.visible = closed; g.field.material.opacity = .22 * fl + .1;
    g.lines.forEach((l, i) => { l.visible = closed; l.position.y = 12 + i * 18 + Math.sin(now * 4 + g.x + i) * 3; });
    g.openGlow.visible = !closed;
  }
  // Figuren
  const live = new Set(units.filter(u => u.alive || u.downed));
  for (const u of [...visUnits]) if (!live.has(u)) dropUnit(u);
  for (const u of live) syncUnit(u, dt);

  for (const p of pools) p.begin();
  // Projektile
  for (const s of shots) {
    const A = s.team === 'A', f = s.k && !s.pierce ? s.k.fx : null;
    const col = s.pierce ? 0xffe14d : s.k ? s.k.col : A ? 0x00e5ff : 0xff2b96, ang = Math.atan2(s.dy, s.dx);
    let r = s.big ? 8 : s.pierce ? 7 : 4.5, tail = 0, tw = 0, tcol = col;
    if (f === 'tracer') { r = 3; tail = 46; tw = 3; tcol = 0xfff0b0; }
    else if (f === 'bolt') { r = 4; tail = 34; tw = 5; }
    else if (f === 'rail') { r = 6; tail = 150; tw = 7; }
    else if (f === 'plasma') { r = 6.5; tail = 18; tw = 9; }
    else if (f === 'rocket') { r = 5; }
    else if (s.pierce) { tail = 120; tw = 10; }
    if (tail) {
      const L = Math.min(tail, s.d), t1 = P.rectA.next(); setCol(t1, tcol, .55); t1.scale.set(L, 1, tw); t1.rotation.y = -ang + Math.PI; t1.position.set(s.x, 26, s.y);
      const t2 = P.rectA.next(); setCol(t2, 0xffffff, .7); t2.scale.set(L * .6, 1, Math.max(1.2, tw * .3)); t2.rotation.y = -ang + Math.PI; t2.position.set(s.x, 26.2, s.y);
    }
    if (f === 'rocket') {
      const b = P.rectN.next(); setCol(b, 0x2a2f40, 1); b.scale.set(18, 1, 6); b.rotation.y = -ang + Math.PI; b.position.set(s.x + s.dx * 6, 26, s.y + s.dy * 6);
      const fl = P.glow.next(); fl.material.color.set(0xff8a2a); fl.scale.setScalar(30 + Math.random() * 14); fl.position.set(s.x - s.dx * 14, 26, s.y - s.dy * 14);
    }
    const g = P.glow.next(); g.material.color.set(col); g.scale.setScalar(r * 6); g.position.set(s.x, 26, s.y);
    const c = P.glow.next(); c.material.color.set(0xffffff); c.scale.setScalar(r * 2.2); c.position.set(s.x, 26, s.y);
    if (!f) { const t = P.glow.next(); t.material.color.set(col); t.scale.setScalar(r * 3.5); t.position.set(s.x - s.dx * 14, 26, s.y - s.dy * 14); }
  }
  // Strahlen und Blitzbögen
  for (const b of beams) {
    const a = b.t / b.T, dx = b.x1 - b.x0, dy = b.y1 - b.y0, L = Math.hypot(dx, dy), ang = Math.atan2(dy, dx);
    if (L < 1) continue;
    if (b.arc) {
      const n = Math.max(3, Math.round(L / 28)), nx = -dy / L, ny = dx / L;
      let px = b.x0, py = b.y0;
      for (let i = 1; i <= n; i++) {
        const o = i === n ? 0 : rnd(-14, 14), qx = b.x0 + dx * i / n + nx * o, qy = b.y0 + dy * i / n + ny * o;
        const sl = Math.hypot(qx - px, qy - py), sa = Math.atan2(qy - py, qx - px);
        const m1 = P.rectA.next(); setCol(m1, b.col, .8 * a); m1.scale.set(sl, 1, b.w * 2.4); m1.rotation.y = -sa; m1.position.set(px, 28, py);
        const m2 = P.rectA.next(); setCol(m2, 0xffffff, a); m2.scale.set(sl, 1, b.w * .6); m2.rotation.y = -sa; m2.position.set(px, 28.2, py);
        px = qx; py = qy;
      }
    } else {
      const w = b.w * (.5 + a * .8);
      const m1 = P.rectA.next(); setCol(m1, b.col, .75 * a); m1.scale.set(L, 1, w * 2.2); m1.rotation.y = -ang; m1.position.set(b.x0, 28, b.y0);
      const m2 = P.rectA.next(); setCol(m2, 0xffffff, a); m2.scale.set(L, 1, w * .5); m2.rotation.y = -ang; m2.position.set(b.x0, 28.2, b.y0);
    }
    const g0 = P.glow.next(); g0.material.color.set(b.col); g0.scale.setScalar(40 * a); g0.position.set(b.x0, 28, b.y0);
    const g1 = P.glow.next(); g1.material.color.set(b.col); g1.scale.setScalar(50 * a); g1.position.set(b.x1, 28, b.y1);
  }
  // Waffen zum Aufheben
  for (const d of drops) {
    const k = WEAPONS[d.id], y = 22 + Math.sin(now * 3 + d.x) * 4;
    const r = P.ringA.next(); setCol(r, k.col, .7); r.scale.setScalar(22 + Math.sin(now * 5) * 2); r.position.set(d.x, 1.4, d.y);
    const g = P.glow.next(); g.material.color.set(k.col); g.scale.setScalar(70); g.position.set(d.x, y, d.y);
    if (!d.vis && modelsReady) { d.vis = makeGun(d.id); if (d.vis) { d.vis.scale.setScalar(1.3); scene.add(d.vis); dropVis.add(d); } }
    if (d.vis) { d.vis.position.set(d.x, y, d.y); d.vis.rotation.y = now * 1.6; }
    else { const m = P.gem.next(); m.material.color.set(k.col); m.material.emissive.set(k.col); m.position.set(d.x, y, d.y); m.rotation.y = now * 2; }
    if (player && player.pickP > 0 && Math.hypot(d.x - player.x, d.y - player.y) < R + 18) { const q = P.ringA.next(); setCol(q, 0xffffff, .9); q.scale.setScalar(14 + 16 * player.pickP); q.position.set(d.x, 1.6, d.y); }
  }
  for (const d of [...dropVis]) if (!drops.includes(d)) { scene.remove(d.vis); dropVis.delete(d); }
  // Wurfgeschosse
  for (const l of lobs) {
    const f = l.t / l.T, x = l.x0 + (l.x1 - l.x0) * f, y = l.y0 + (l.y1 - l.y0) * f, h = 30 + Math.sin(Math.PI * f) * 110;
    const col = l.kind === 'heal' ? 0xff5fd2 : 0x00e5ff;
    const g = P.glow.next(); g.material.color.set(col); g.scale.setScalar(36); g.position.set(x, h, y);
    const c = P.glow.next(); c.material.color.set(0xffffff); c.scale.setScalar(12); c.position.set(x, h, y);
    const sh = P.discN.next(); setCol(sh, 0x000000, .45); sh.scale.setScalar(8); sh.position.set(x, .8, y);
    const r = P.ringA.next(); setCol(r, col, .7); r.scale.setScalar(18 + 8 * f); r.position.set(l.x1, 1, l.y1);
  }
  // Heilfelder
  for (const z of zones) {
    const d = P.discA.next(); setCol(d, 0xff5fd2, .16 + .06 * Math.sin(now * 6)); d.scale.setScalar(z.r); d.position.set(z.x, 1, z.y);
    const r = P.ringA.next(); setCol(r, 0xff5fd2, .8); r.scale.setScalar(z.r); r.position.set(z.x, 1.2, z.y);
  }
  // Spuren zerstörter Gegner
  for (const d of decals) {
    const a = Math.max(0, 1 - (now - d.t) / 10); if (a <= 0) continue;
    const m = P.discN.next(); setCol(m, 0x05060d, a * .75); m.scale.set(d.r * 1.5, 1, d.r * 1.1); m.position.set(d.x, .7, d.y);
  }
  // Effekte
  for (const f of fx) {
    const p = 1 - f.t / f.T, col = `rgb(${f.col})`;
    if (f.ring) { const r = P.ringA.next(); setCol(r, colOf(col), 1 - p); r.scale.setScalar(f.r * (.3 + .7 * p)); r.position.set(f.x, 2, f.y); continue; }
    if (f.flash) { const g = P.glow.next(); g.material.color.copy(colOf(col)); g.scale.setScalar(f.r * 3 * (1 - p * .5)); g.position.set(f.x, f.h || 28, f.y); continue; }
    const d = P.discA.next(); setCol(d, colOf(col), .5 * (1 - p)); d.scale.setScalar(f.r * (.4 + .6 * p)); d.position.set(f.x, 1.5, f.y);
    const g = P.glow.next(); g.material.color.copy(colOf(col)).multiplyScalar(1 - p); g.scale.setScalar(f.r * 2.5 * (.5 + p)); g.position.set(f.x, 24, f.y);
  }
  // Power-ups
  for (const p of powerups) {
    const Pw = POWERS[p.type], m = P.gem.next(), y = 26 + Math.sin(now * 4 + p.x) * 4;
    m.material.color.set(Pw.col); m.material.emissive.set(Pw.col); m.position.set(p.x, y, p.y); m.rotation.y = now * 2;
    const g = P.glow.next(); g.material.color.set(Pw.col); g.scale.setScalar(60 + 10 * Math.sin(now * 6)); g.position.set(p.x, y, p.y);
  }
  // Zielhilfe
  if (player && player.alive && (phase === 'live' || phase === 'start')) {
    const A = stickVec(sticks.atk), S = stickVec(sticks.sup);
    if (A.m >= DEAD) aim3(player, 'atk', Math.atan2(A.y, A.x), A.m);
    if (S.m >= DEAD && player.sup >= 1) aim3(player, 'sup', Math.atan2(S.y, S.x), S.m);
    if (!touchMode && mouse.seen) {
      const w = cursorWorld(), ang = Math.atan2(w.y - player.y, w.x - player.x);
      const sup = (mouse.right || keys.e) && player.sup >= 1;
      aim3(player, sup ? 'sup' : 'atk', ang, Math.min(1, Math.hypot(w.x - player.x, w.y - player.y) / (sup ? player.c.sup.range : wpn(player).range)));
    }
    if (player.buffs.dmg > 0 || player.buffs.speed > 0) { const r = P.ringA.next(); setCol(r, player.buffs.dmg > 0 ? 0xff3b6b : 0x00e5ff, .9); r.scale.setScalar(25 + Math.sin(now * 10) * 1.5); r.position.set(player.x, 1.6, player.y); }
    if (player.sup >= 1) { const r = P.ringA.next(); setCol(r, 0xffe14d, .5 + .4 * Math.sin(now * 8)); r.scale.setScalar(28); r.position.set(player.x, 1.8, player.y); }
  }
  for (const p of pools) p.end();
  // Partikel
  const pos = partGeo.attributes.position.array, cols = partGeo.attributes.color.array;
  let n = 0;
  for (const q of parts) {
    if (n >= MAXP) break;
    const a = Math.min(1, q.t / q.T * 2), c = colOf(q.col);
    pos[n * 3] = q.x; pos[n * 3 + 1] = q.z + 14; pos[n * 3 + 2] = q.y;
    cols[n * 3] = c.r * a; cols[n * 3 + 1] = c.g * a; cols[n * 3 + 2] = c.b * a;
    n++;
  }
  partGeo.setDrawRange(0, n);
  partGeo.attributes.position.needsUpdate = true; partGeo.attributes.color.needsUpdate = true;

  if (renderer) renderer.render(scene, camera);
  drawOverlay();
}

// ---------- 2D-Ebene über der 3D-Szene: Lebensbalken, Zahlen, Steuerung ----------
function bar(c, p, u, col, label, us) {
  const bw = Math.max(46, u.r * 3) * us, by = p.y;
  c.fillStyle = 'rgba(5,6,14,.8)'; c.fillRect(p.x - bw / 2 - 2, by - 2, bw + 4, 9 * us);
  c.fillStyle = col; c.fillRect(p.x - bw / 2, by, bw * Math.max(0, u.hp) / u.max, 5 * us);
  if (u.shield > 0) { c.fillStyle = '#ffe14d'; c.fillRect(p.x - bw / 2, by, bw * Math.min(1, u.shield / u.max), 2 * us); }
  c.font = `700 ${Math.round(12 * us)}px "Chakra Petch",sans-serif`; c.textAlign = 'center';
  c.lineWidth = 3; c.strokeStyle = 'rgba(5,6,14,.9)'; c.fillStyle = '#fff';
  const t = label ? `${label} ${Math.ceil(u.hp)}` : String(Math.ceil(u.hp));
  c.strokeText(t, p.x, by - 4); c.fillText(t, p.x, by - 4);
}
function drawOverlay() {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cw, ch);
  const us = Math.max(.8, Math.min(1.2, Math.min(cw, ch) / 480));
  if (phase !== 'menu') {
    for (const u of units) {
      if (u.downed) {
        const p = toScreen(u.x, 12, u.y); if (!p.ok) continue;
        const r = 22 * us;
        ctx.strokeStyle = 'rgba(0,229,255,.25)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.stroke();
        ctx.strokeStyle = '#00e5ff'; ctx.beginPath(); ctx.arc(p.x, p.y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * u.reviveP); ctx.stroke();
        ctx.font = `700 ${Math.round(11 * us)}px "Chakra Petch",sans-serif`; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(5,6,14,.9)'; ctx.fillStyle = '#7defff';
        const t = u.isPlayer ? 'Hilfe kommt…' : `${u.name}: Wiederbeleben`;
        ctx.strokeText(t, p.x, p.y - r - 8); ctx.fillText(t, p.x, p.y - r - 8);
        continue;
      }
      if (!u.alive || u.kind === 'boss' || !u.vis) continue;
      const p = toScreen(u.x, u.vis.h + (u.vis.hover || 0), u.y); if (!p.ok) continue;
      if (u.kind === 'hero') bar(ctx, p, u, u.isPlayer ? '#b6ff3b' : '#00e5ff', u.isPlayer ? null : u.name, us);
      else bar(ctx, p, u, '#ff2b6b', null, us);
      if (u.isPlayer) {
        const bw = 46 * us, by = p.y + 9 * us;
        for (let i = 0; i < MAX_AMMO; i++) {
          const sx = p.x - bw / 2 + i * (bw / MAX_AMMO), sw = bw / MAX_AMMO - 2;
          ctx.fillStyle = 'rgba(5,6,14,.8)'; ctx.fillRect(sx, by, sw, 5 * us);
          const f = i < u.ammo ? 1 : i === u.ammo ? u.ammoP : 0;
          ctx.fillStyle = i < u.ammo ? '#ffb020' : '#6a4a10'; ctx.fillRect(sx, by, sw * f, 5 * us);
        }
      }
      if (u.ai && u.ai.stun > 0) {
        ctx.strokeStyle = 'rgba(0,229,255,.9)'; ctx.lineWidth = 1.5;
        for (let k = 0; k < 3; k++) { const t = now * 8 + k * 2; ctx.beginPath(); ctx.arc(p.x + Math.cos(t) * 14 * us, p.y - 18 * us + Math.sin(t) * 3, 2.5, 0, 7); ctx.stroke(); }
      }
    }
    ctx.textAlign = 'center'; ctx.lineWidth = 4;
    for (const n of nums) {
      const p = toScreen(n.x, n.h, n.y); if (!p.ok) continue;
      const pop = n.big ? 1 + Math.max(0, n.t - .7) * 3 : 1;
      ctx.font = `700 ${Math.round((n.big ? 22 : 17) * pop * us)}px "Chakra Petch",sans-serif`;
      ctx.globalAlpha = Math.min(1, n.t * 2.5);
      ctx.strokeStyle = 'rgba(5,6,14,.9)'; ctx.strokeText(n.txt, p.x, p.y); ctx.fillStyle = n.col; ctx.fillText(n.txt, p.x, p.y);
    }
    ctx.globalAlpha = 1;
    // Wegweiser zum offenen Tor
    if (phase === 'live' && !sectorActive && sector < 2 && player && player.alive) {
      const gx = 15 * TS, gy = GATES[sector] * TS + TS / 2;
      if (Math.hypot(gx - player.x, gy - player.y) > 200) {
        const a0 = toScreen(player.x, 20, player.y), a1 = toScreen(gx, 20, gy), a = Math.atan2(a1.y - a0.y, a1.x - a0.x);
        ctx.save(); ctx.translate(a0.x + Math.cos(a) * 70 * us, a0.y + Math.sin(a) * 70 * us); ctx.rotate(a); ctx.globalAlpha = .6 + .3 * Math.sin(now * 6);
        ctx.fillStyle = '#00e5ff'; ctx.beginPath(); ctx.moveTo(14 * us, 0); ctx.lineTo(-7 * us, -9 * us); ctx.lineTo(-2 * us, 0); ctx.lineTo(-7 * us, 9 * us); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    }
  }
  if (phase !== 'menu') for (const d of drops) {
    const k = WEAPONS[d.id], q = toScreen(d.x, 58, d.y);
    ctx.font = `700 ${Math.round(12 * us)}px "Chakra Petch",sans-serif`; ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(5,6,13,.7)'; const w = ctx.measureText(k.name).width + 10 * us; ctx.fillRect(q.x - w / 2, q.y - 12 * us, w, 17 * us);
    ctx.fillStyle = hexCss(k.col); ctx.fillText(k.name, q.x, q.y);
    if (player && player.ws[1] && Math.hypot(d.x - player.x, d.y - player.y) < 80 && !player.ws.includes(d.id)) { ctx.fillStyle = '#e6f1ff'; ctx.font = `600 ${Math.round(10 * us)}px "Chakra Petch",sans-serif`; ctx.fillText('draufstellen zum Tauschen', q.x, q.y + 15 * us); }
  }
  ctx.globalAlpha = .45; ctx.fillStyle = scanPat; ctx.fillRect(0, 0, cw, ch); ctx.globalAlpha = 1;
  if (player && phase !== 'menu') {
    const low = player.alive && player.hp < player.max * .3;
    const a = Math.max(hurtT * 1.4, low ? .28 + .12 * Math.sin(now * 5) : 0, !player.alive ? .35 : 0);
    if (a > 0) {
      const gr = ctx.createRadialGradient(cw / 2, ch / 2, Math.min(cw, ch) * .35, cw / 2, ch / 2, Math.max(cw, ch) * .7);
      gr.addColorStop(0, 'rgba(255,20,80,0)'); gr.addColorStop(1, `rgba(255,20,80,${Math.min(.6, a)})`);
      ctx.fillStyle = gr; ctx.fillRect(0, 0, cw, ch);
    }
  }
  if (player && player.alive && phase !== 'menu' && phase !== 'over') {
    if (touchMode) {
      const mv = sticks.move || { ox: 110, oy: ch - 110 }, mvv = stickVec(sticks.move);
      ringS(mv.ox, mv.oy, STICK, sticks.move ? .5 : .22, '#7defff');
      knob(mv.ox + mvv.x * STICK, mv.oy + mvv.y * STICK, 26, sticks.move ? .55 : .25, '#7defff');
      const ap = atkPos(), av = stickVec(sticks.atk);
      ringS(ap.x, ap.y, STICK, .5, '#ff2b6b');
      knob(ap.x + av.x * STICK, ap.y + av.y * STICK, 30, .8, player.ammo >= 1 ? '#ff2b6b' : '#5a1a2e');
      const sp = supPos(), sv = stickVec(sticks.sup), ready = player.sup >= 1;
      ctx.globalAlpha = .85; ctx.strokeStyle = '#141a30'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(sp.x, sp.y, 36, 0, 7); ctx.stroke();
      ctx.strokeStyle = '#ffe14d'; ctx.beginPath(); ctx.arc(sp.x, sp.y, 36, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * player.sup); ctx.stroke();
      knob(sp.x + sv.x * 36, sp.y + sv.y * 36, 24, ready ? .6 + .3 * Math.sin(now * 8) : .3, ready ? '#ffe14d' : '#6a5a1a');
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#05060d'; ctx.font = '700 12px "Chakra Petch",sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('SUPER', sp.x + sv.x * 36, sp.y + sv.y * 36 + 4);
      // Waffenwechsel
      const sw = swPos(), k0 = wpn(player), k1 = player.ws[1] ? WEAPONS[player.ws[1 - player.wi]] : null;
      ctx.globalAlpha = k1 ? .9 : .35; ctx.fillStyle = '#0b0f20'; ctx.beginPath(); ctx.arc(sw.x, sw.y, 26, 0, 7); ctx.fill();
      ctx.strokeStyle = hexCss(k0.col); ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = '#e6f1ff'; ctx.font = '700 20px "Chakra Petch",sans-serif'; ctx.fillText('⇄', sw.x, sw.y + 7);
      ctx.globalAlpha = 1; ctx.font = '700 11px "Chakra Petch",sans-serif'; ctx.fillStyle = hexCss(k0.col);
      ctx.fillText(k0.name, sw.x, sw.y - 34);
      if (k1) { ctx.fillStyle = 'rgba(230,241,255,.55)'; ctx.fillText(k1.name, sw.x, sw.y + 42); }
    } else {
      const bx = cw / 2, by = ch - 26;
      ctx.fillStyle = 'rgba(8,10,22,.85)'; ctx.fillRect(bx - 110, by - 12, 220, 22);
      ctx.fillStyle = '#ffe14d'; ctx.fillRect(bx - 106, by - 8, 212 * player.sup, 14);
      ctx.fillStyle = player.sup >= 1 ? '#05060d' : '#e6f1ff'; ctx.font = '700 13px "Chakra Petch",sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(player.sup >= 1 ? 'Super bereit · Rechtsklick oder E' : `Super ${Math.floor(player.sup * 100)} %`, bx, by + 4);
      const k0 = wpn(player), k1 = player.ws[1] ? WEAPONS[player.ws[1 - player.wi]] : null;
      ctx.font = '700 14px "Chakra Petch",sans-serif'; ctx.fillStyle = hexCss(k0.col);
      ctx.fillText(k1 ? `${k0.name}   ⇄ ${k1.name} (Q / Mausrad)` : k0.name, bx, by - 22);
    }
  }
}
function ringS(x, y, r, a, col) { ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
function knob(x, y, r, a, col) { ctx.globalAlpha = a; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }

// ---------- HUD und Menüs ----------
const $ = id => document.getElementById(id);
let msgTimer = 0;
function showMsg(t, dur, team) {
  const m = $('msg'); if (!m) return;
  m.textContent = t; m.style.color = team === 'A' ? '#7defff' : team === 'B' ? '#ff6b9a' : '#e6f1ff';
  m.classList.add('on'); clearTimeout(msgTimer); msgTimer = setTimeout(() => m.classList.remove('on'), dur * 1000);
}
let hudT = 0, feedKey = '';
const fmt = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
function hud(dt) {
  hudT -= dt; if (hudT > 0) return; hudT = .1;
  const key = feed.map(f => f.t).join();
  if (key !== feedKey) {
    feedKey = key;
    const box = $('feed'); box.textContent = '';
    for (const f of feed.slice(-4)) {
      const d = document.createElement('div');
      const a = document.createElement('span'); a.className = f.bt === 'A' ? 'a' : 'b'; a.textContent = f.by;
      const b = document.createElement('span'); b.className = f.ot === 'A' ? 'a' : 'b'; b.textContent = f.o;
      d.append(a, ' › ', b); box.append(d);
    }
  }
  if (!player) return;
  $('sec').textContent = `Sektor ${sector + 1}/3`;
  const left = foes().length;
  $('foes').textContent = phase === 'start' ? 'Bereit machen' : sectorActive ? (sector === 2 ? 'Endboss' : `Welle ${Math.max(1, waveIdx)}/${WAVES[sector].length} · ${left} Gegner`) : sector < 2 ? 'Tor offen ↑' : '';
  $('timer').textContent = fmt(now - missionStart);
  const b = $('boss');
  if (boss && boss.alive) { b.classList.add('on'); $('bossB').style.width = `${Math.max(0, boss.hp / boss.max * 100)}%`; }
  else b.classList.remove('on');
}

// Menü: Cyborg und Schwierigkeit
$('bStart').addEventListener('click', () => { initAudio(); playMusic(); $('menu').classList.remove('on'); newMission(0); });
{
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem('grenzposten-koop') || '{}'); } catch {}
  if (CLASSES[saved.cls]) myClass = saved.cls;
  if (DIFF[saved.diff]) diff = saved.diff;
  const cl = $('classes');
  if (cl) cl.innerHTML = CLASS_IDS.map(id => {
    const c = CLASSES[id];
    return `<button data-c="${id}" style="border-left-color:${c.accent}"><b>${c.name}</b><span class="role" style="color:${c.accent}">${c.role} · ${c.hp}</span></button>`;
  }).join('');
  const mark = () => {
    document.querySelectorAll('#classes [data-c]').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === myClass));
    document.querySelectorAll('#diffs [data-d]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.d === diff));
    const cd = $('cdesc'); if (cd) cd.textContent = CLASSES[myClass].desc;
    try { localStorage.setItem('grenzposten-koop', JSON.stringify({ cls: myClass, diff })); } catch {}
  };
  document.addEventListener('click', e => {
    const c = e.target.closest('#classes [data-c]'), d = e.target.closest('#diffs [data-d]');
    if (c) myClass = c.dataset.c;
    if (d) diff = +d.dataset.d;
    if (c || d) mark();
  });
  mark();
}
function missionOver(won) {
  phase = 'over';
  $('overT').textContent = won ? 'Einsatz erfolgreich' : 'Einsatz gescheitert';
  const team = heroes(), score = h => h.kills * 800 + h.dealt + h.revives * 1500;
  const mvp = team.slice().sort((a, b) => score(b) - score(a))[0];
  $('overP').textContent = (won ? `Der KERN-Koloss ist zerstört. Zeit ${fmt(now - missionStart)} auf ${DIFF[diff].name}. ` : `Euer Team ist in Sektor ${sector + 1} gefallen. `)
    + `Du: ${player.kills} Abschüsse, ${player.dealt} Schaden, ${player.revives}× wiederbelebt, ${player.downs}× ausgeschaltet. Bester im Team: ${mvp.name}.`;
  $('bRetry').hidden = won;
  $('bRetry').textContent = `Ab Sektor ${checkpoint + 1} wiederholen`;
  $('over').classList.add('on');
}
$('bRetry').addEventListener('click', () => { initAudio(); playMusic(); $('over').classList.remove('on'); for (const h of heroes()) h.sup = 0; startSector(checkpoint); });
$('bAgain').addEventListener('click', () => { initAudio(); playMusic(); $('over').classList.remove('on'); newMission(0); });
$('bMenu').addEventListener('click', () => { $('over').classList.remove('on'); phase = 'menu'; player = null; units = []; boss = null; $('boss').classList.remove('on'); $('menu').classList.add('on'); });

// ---------- Klang ----------
let ac = null, noise = null, master = null, rev = null;
function initAudio() {
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      // Kompressor gegen Übersteuern, kurzer Hall für Raumklang
      master = ac.createDynamicsCompressor(); master.threshold.value = -14; master.knee.value = 10; master.ratio.value = 5;
      master.attack.value = .002; master.release.value = .15; master.connect(ac.destination);
      const L = Math.floor(ac.sampleRate * 1.1), ir = ac.createBuffer(2, L, ac.sampleRate);
      for (let c = 0; c < 2; c++) { const x = ir.getChannelData(c); for (let i = 0; i < L; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / L, 4); }
      rev = ac.createConvolver(); rev.buffer = ir; const rg = ac.createGain(); rg.gain.value = .5; rev.connect(rg).connect(master);
    }
    if (ac.state === 'suspended') ac.resume().catch(() => {});
    loadSfx();
  } catch { ac = null; }
}
// Aufgenommene Klänge (CC0, SFX Kit by Wyzowl), liegen in sfx/
// Dazu Kenneys Sci-Fi-Sounds (CC0): Laserschüsse, Explosionen, Metalltreffer, Kraftfelder, Zaps
const SFX = ['boom', 'boom2', 'slam', 'kill', 'thump', 'punch', 'tick', 'whoosh', 'slide', 'latch', 'ratchet', 'lock', 'static', 'interf', 'thunder', 'powerup',
  'lf0', 'lf1', 'ff0', 'ff1', 'ff2', 'thr', 'zp0', 'zp1', 'zp2', 'pd0', 'pd1', 'pd2'];
for (const k of ['ls', 'll', 'lr', 'ex', 'im']) for (let i = 0; i < 5; i++) SFX.push(k + i);
const any = (k, n) => k + Math.floor(Math.random() * n);
const sfxBuf = {};
let sfxLoading = false;
function loadSfx() {
  if (sfxLoading || !ac) return; sfxLoading = true;
  for (const n of SFX) fetch(`sfx/${n}.mp3?v=1`).then(r => r.arrayBuffer()).then(ab => new Promise((res, rej) => ac.decodeAudioData(ab, res, rej))).then(b => { sfxBuf[n] = b; }).catch(() => {});
}
function smp(name, t, vol, dest, rate = 1, len = 0) {
  const b = sfxBuf[name]; if (!b) return false;
  const n = ac.createBufferSource(), g = ac.createGain();
  n.buffer = b; n.playbackRate.value = rate; g.gain.value = vol;
  if (len) { g.gain.setValueAtTime(vol, t + len * .7); g.gain.linearRampToValueAtTime(0, t + len); }
  n.connect(g).connect(dest); n.start(t); if (len) n.stop(t + len + .02);
  return true;
}
// Ausgang mit Lautstärke und Hallanteil
function bus(vol, wet) {
  const g = ac.createGain(); g.gain.value = vol; g.connect(master);
  if (wet) { const w = ac.createGain(); w.gain.value = wet; g.connect(w).connect(rev); }
  return g;
}
function nz(t, len, type, f0, f1, q, vol, dest) {
  const n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  n.buffer = noise; f.type = type; f.Q.value = q;
  f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
  n.connect(f).connect(g).connect(dest); n.start(t, Math.random() * 1.2); n.stop(t + len + .02);
  return g;
}
function osc(t, type, f0, f1, len, vol, dest, att = .002, lp = 0) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(.001, t + len);
  let src = o;
  if (lp) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; o.connect(f); src = f; }
  src.connect(g).connect(dest); o.start(t); o.stop(t + len + .02);
  return o;
}
function tone(type, f0, f1, len, vol) { osc(ac.currentTime, type, f0, f1, len, vol, bus(1, 0)); }
function vol3(src, base) {
  const v = viewUnit(), d = v ? Math.hypot(src.x - v.x, src.y - v.y) : 0;
  return Math.max(0, 1 - d / 1300) * base;
}
// Waffenklänge aus Aufnahmen; fehlt eine (noch nicht geladen), springt der Synthesizer ein
function gunSound(kind, src) {
  if (!ac || ac.state !== 'running') return;
  const own = src && src.isPlayer, v = vol3(src, own ? .5 : .32);
  if (v < .01) return;
  const t = ac.currentTime + .005, r = rnd(.95, 1.05);
  let ok = true;
  if (kind === 'rifle') {          // Pulsgewehr: kurzer Laser mit Schlag darunter
    const o = bus(v, .25);
    ok = smp(any('ls', 5), t, 1, o, .9 * r); smp('thump', t, .8, o, 1.3 * r, .2);
  } else if (kind === 'gatling') { // schnell, hell, trocken
    const o = bus(v * .6, .15);
    ok = smp(any('ls', 5), t, .9, o, 1.25 * r, .14); smp('punch', t, .6, o, 1.4 * r, .1);
  } else if (kind === 'shotgun') { // Plasma-Schrot: Explosion kurz und hoch, dazu Schlag und Nachladen
    const o = bus(v * 1.1, .35);
    ok = smp(any('ex', 5), t, 1, o, 1.5 * r, .35); smp('thump', t, 1.2, o, .85 * r, .3); smp(any('ll', 5), t, .35, o, .7, .3);
    smp('ratchet', t + .3, .6, o, 1.1);
  } else if (kind === 'rail') {    // Railgun: großer Laser, Metallknall, Bass
    const o = bus(v, .45);
    ok = smp(any('ll', 5), t, 1.1, o, .85 * r); smp(any('im', 5), t, .5, o, 1.2); smp('punch', t, 1, o, .8);
  } else if (kind === 'laser') {   // Zwillingsblaster: Retro-Laser
    const o = bus(v * .9, .2);
    ok = smp(any('lr', 5), t, 1, o, r);
  } else if (kind === 'beam') {    // Laserlanze: Kraftfeld und großer Laser zusammen
    const o = bus(v, .35);
    ok = smp(any('ff', 3), t, .9, o, 1.4 * r, .4); smp(any('ll', 5), t, .8, o, .65 * r, .45);
  } else if (kind === 'rocket') {  // Abschuss mit Triebwerk
    const o = bus(v, .3);
    ok = smp('thr', t, 1.1, o, 1.2 * r); smp('thump', t, .9, o, .8);
  } else if (kind === 'boom') {    // Explosion: Knirschen plus tiefer Donner
    const o = bus(vol3(src, .55), .5);
    ok = smp(any('ex', 5), t, 1.1, o, rnd(.85, 1)); smp(any('lf', 2), t, 1, o, rnd(.9, 1.05), 1.2);
  } else if (kind === 'tesla') {   // Zap mit elektrischem Rauschen
    const o = bus(v * .9, .3);
    ok = smp(any('zp', 3), t, .9, o, 1.3 * r, .4); smp('static', t, .6, o, 1.2, .3);
  } else if (kind === 'switch') {
    const o = bus(v * .8, .1);
    ok = smp('slide', t, .9, o, 1.3, .3); smp('latch', t + .18, 1, o, 1);
  } else ok = false;
  if (!ok) synthGun(kind, src);
}
function synthGun(kind, src) {
  if (!ac || ac.state !== 'running') return;
  const own = src && src.isPlayer, v = vol3(src, own ? .5 : .32);
  if (v < .01) return;
  const t = ac.currentTime + .005, r = rnd(.94, 1.06);
  if (kind === 'rifle') {
    const o = bus(v, .3);
    nz(t, .045, 'highpass', 4200, 1800, .8, 1.1, o);           // Knall
    nz(t, .16, 'lowpass', 3000 * r, 260, 1.2, .9, o);          // Körper
    smp('thump', t, 1.1, o, 1.25 * r, .22);                    // aufgenommener Schlag
    osc(t, 'sine', 170 * r, 48, .13, 1.2, o);                  // Druck
    osc(t, 'sawtooth', 1300 * r, 300, .05, .12, o, .001, 3000); // Puls-Anteil
  } else if (kind === 'gatling') {
    const o = bus(v * .7, .2);
    nz(t, .03, 'highpass', 4500, 2000, .8, 1, o);
    nz(t, .09, 'lowpass', 2600 * r, 300, 1, .8, o);
    smp('punch', t, .9, o, 1.3 * r, .12);
    osc(t, 'sine', 140 * r, 55, .08, 1, o);
  } else if (kind === 'shotgun') {
    const o = bus(v * 1.1, .4);
    nz(t, .06, 'highpass', 3500, 1200, .7, 1.2, o);
    nz(t, .38, 'lowpass', 2200 * r, 120, 1, 1.2, o);
    osc(t, 'sine', 115 * r, 34, .3, 1.6, o);
    osc(t, 'sawtooth', 700, 90, .18, .2, o, .001, 1500);       // Plasma-Zischen
    smp('thump', t, 1.4, o, .85 * r, .3);
    if (!smp('ratchet', t + .28, .7, o, 1.1)) { nz(t + .3, .025, 'highpass', 5000, 3000, 2, .35, o); nz(t + .4, .03, 'bandpass', 2500, 1800, 3, .4, o); }
  } else if (kind === 'rail') {
    const o = bus(v * 1.05, .5);
    osc(t, 'sine', 500, 2600, .07, .25, o, .03);               // Aufladen
    nz(t + .06, .09, 'highpass', 7000, 2200, .8, 1.2, o);      // Knall
    smp('punch', t + .06, 1.2, o, .9);
    osc(t + .06, 'sawtooth', 2600 * r, 70, .45, .45, o, .001, 5000);
    osc(t + .06, 'square', 1300 * r, 40, .3, .15, o, .001, 2500);
    osc(t + .06, 'sine', 95, 28, .35, 1.3, o);
  } else if (kind === 'laser') {
    const o = bus(v * .9, .25);
    osc(t, 'square', 1900 * r, 240, .14, .35, o, .001, 4500);
    osc(t, 'sawtooth', 1950 * r, 250, .14, .2, o, .001, 4500);
    osc(t, 'sine', 3800 * r, 900, .08, .25, o);
    nz(t, .02, 'highpass', 6000, 4000, 1, .3, o);
  } else if (kind === 'beam') {
    const o = bus(v * .9, .35);
    osc(t, 'sawtooth', 165, 120, .32, .35, o, .01, 2400);
    osc(t, 'sawtooth', 168, 122, .32, .35, o, .01, 2400);
    osc(t, 'sine', 3200 * r, 1300, .28, .25, o, .005);
    osc(t, 'square', 640 * r, 520, .3, .12, o, .005, 1800);
    nz(t, .05, 'highpass', 6000, 3000, 1, .5, o);
  } else if (kind === 'rocket') {
    const o = bus(v, .35);
    osc(t, 'sine', 130, 40, .22, 1.3, o);
    nz(t, .12, 'lowpass', 1600, 200, 1, .9, o);
    smp('thump', t, 1, o, .8);
    if (!smp('whoosh', t + .02, 1.2, o, .9)) nz(t + .02, .5, 'bandpass', 500, 2600, 1.4, .9, o);
  } else if (kind === 'boom') {
    const o = bus(vol3(src, .55), .5);
    if (smp(Math.random() < .5 ? 'boom' : 'boom2', t, 1.3, o, rnd(.9, 1.08))) { nz(t, .05, 'highpass', 3000, 1000, .7, .6, o); }
    else { nz(t, .05, 'highpass', 3000, 1000, .7, 1, o); nz(t, .9, 'lowpass', 2200, 60, .8, 1.5, o); osc(t, 'sine', 95, 26, .8, 1.8, o); }
  } else if (kind === 'tesla') {
    const o = bus(v * .9, .3), g = ac.createGain(); g.connect(o);
    for (let i = 0; i < 16; i++) g.gain.setValueAtTime(Math.random() < .55 ? rnd(.4, 1) : 0, t + i * .016);
    g.gain.setValueAtTime(0, t + .27);
    nz(t, .28, 'bandpass', 3800, 2400, 1.5, 1.4, g);           // Knistern
    smp('static', t, .9, o, 1.2, .3);
    osc(t, 'sawtooth', 110, 95, .26, .3, o, .005, 1200);       // Brummen
    osc(t, 'sine', 5200, 700, .07, .3, o);
  } else if (kind === 'switch') {
    const o = bus(v * .8, .1);
    if (smp('slide', t, .9, o, 1.3, .3)) smp('latch', t + .18, 1, o, 1);
    else { nz(t, .02, 'highpass', 3500, 2500, 2, .6, o); nz(t + .07, .03, 'bandpass', 1800, 1400, 4, .7, o); osc(t + .07, 'sine', 900, 1500, .06, .15, o); }
  }
}
function sound(type, src) {
  if (!ac || ac.state !== 'running') return;
  const vol = vol3(src, .3);
  if (vol < .01) return;
  const t = ac.currentTime;
  if (type === 0) { if (smp('powerup', t, vol * 1.4, bus(1, .15), 1.15, .6)) return; tone('sine', 660, 1320, .25, vol * .5); return; }   // Heilen, Power-up, Tor
  if (type === 6) { tone('square', 220, 880, .3, vol * .45); return; }         // Super
  if (type === 8) { if (smp(any('im', 5), t, .16, bus(1, 0), rnd(1.6, 1.9), .12)) return; tone('square', 1500, 900, .06, .07); return; }   // eigener Treffer: Metallklang
  if (type === 9) { tone('sawtooth', 220, 90, .15, .12); return; }             // selbst getroffen
  if (type === 11) {                                                           // Gegnerschuss: tiefer Laser
    if (smp(any('pd', 3), t, vol * 1.6, bus(1, .2), rnd(1.1, 1.3), .3)) return;
    const o = bus(vol * .8, .2);
    osc(t, 'square', 760, 170, .12, .3, o, .001, 2600); osc(t, 'sawtooth', 380, 90, .12, .2, o, .001, 1500);
    return;
  }
  if (type === 12) { tone('sawtooth', 90, 420, .6, vol * .6); return; }        // Sturmangriff kündigt sich an
  if (type === 7) {                                                            // Zerstörung
    if (src.kind === 'boss') { const o = bus(vol3(src, .6), .6); smp('slam', t, 1.4, o); smp('thunder', t + .1, .8, o); return; }
    const o = bus(vol, .35); if (smp(any('ex', 5), t, 1.1, o, rnd(.9, 1.1))) { smp('kill', t, .8, o, 1, .6); return; } if (!smp('kill', t, 1.2, o, rnd(.95, 1.1), .8)) gunSound('boom', src); return;
  }
  const o = bus(vol, .3);
  nz(t, .2, 'lowpass', 1500, 150, 1, 1, o);
}

// ---------- Musik (Hardstyle-Track, erzeugt mit Lyria) ----------
let musicOn = true, musicBuf = null, musicSrc = null, musicGain = null, musicLoading = false;
try { musicOn = localStorage.getItem('grenzposten-musik') !== 'aus'; } catch {}
function markMusic() {
  const b = $('bMusic'); if (!b) return;
  b.setAttribute('aria-pressed', musicOn); b.textContent = musicOn ? '♪ Musik an' : '♪ Musik aus';
}
async function loadMusic() {
  if (musicBuf || musicLoading || !ac) return;
  musicLoading = true;
  try {
    const r = await fetch('music.mp3');
    const ab = await r.arrayBuffer();
    musicBuf = await new Promise((res, rej) => ac.decodeAudioData(ab, res, rej));
  } catch { musicLoading = false; return; }
  musicLoading = false;
  if (musicOn) playMusic();
}
function playMusic() {
  if (!ac || !musicOn || musicSrc) return;
  if (!musicBuf) { loadMusic(); return; }
  if (!musicGain) { musicGain = ac.createGain(); musicGain.connect(ac.destination); }
  musicGain.gain.setValueAtTime(0, ac.currentTime); musicGain.gain.linearRampToValueAtTime(.42, ac.currentTime + 1.2);
  musicSrc = ac.createBufferSource(); musicSrc.buffer = musicBuf; musicSrc.loop = true;
  musicSrc.loopStart = .05; musicSrc.loopEnd = musicBuf.duration - .05;
  musicSrc.connect(musicGain); musicSrc.start();
}
function stopMusic() { if (musicSrc) { try { musicSrc.stop(); } catch {} musicSrc.disconnect(); musicSrc = null; } }
function toggleMusic() {
  initAudio(); musicOn = !musicOn;
  try { localStorage.setItem('grenzposten-musik', musicOn ? 'an' : 'aus'); } catch {}
  markMusic(); musicOn ? playMusic() : stopMusic();
}
$('bMusic').addEventListener('click', e => { toggleMusic(); e.currentTarget.blur(); });
addEventListener('keydown', e => { if (e.key.toLowerCase() === 'm' && !e.repeat) toggleMusic(); });
document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend().catch(() => {}); else ac.resume().catch(() => {}); });
markMusic();

// ---------- Neuladen der Seite überstehen ----------
const hot = window.claude && window.claude.hot;
if (hot) hot.snapshot(() => (player && phase !== 'menu' && phase !== 'over') ? { diff, cls: myClass, sector: checkpoint } : {});

function start(data) {
  if (data && DIFF[data.diff] && CLASSES[data.cls] && data.sector >= 0 && data.sector <= 2) {
    diff = data.diff; myClass = data.cls;
    $('menu').classList.remove('on');
    newMission(data.sector);
  }
  let last = performance.now();
  function frame(t) {
    const dt = Math.min(.05, (t - last) / 1000); last = t;
    if (!document.hidden) update(dt);
    draw(dt); hud(dt);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});

// Für automatische Tests
window.__grenzposten = {
  get phase() { return phase; }, get sector() { return sector; }, get active() { return sectorActive; }, get wave() { return waveIdx; },
  get units() { return units; }, get boss() { return boss; }, get player() { return player; },
  get music() { return { playing: !!musicSrc, sec: musicBuf ? Math.round(musicBuf.duration) : 0, state: ac && ac.state }; },
  findPath, startSector, enemyPts, turretPts, set zoom(z) { camZoom = z; }, get modelsReady() { return modelsReady; }, get sfxLoaded() { return Object.keys(sfxBuf).length; },
};
}
