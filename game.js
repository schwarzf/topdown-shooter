// Grenzposten: Koop-Cyberpunk-Shooter in schräger Draufsicht.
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
let grid = baseGrid.map(r => r.slice());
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
let shots = [], lobs = [], zones = [], fx = [], parts = [], nums = [], decals = [], feed = [], powerups = [];
let cam = { x: W * TS / 2, y: H * TS - 300 };
let shake = 0, slowT = 0, hurtT = 0;

function makeHero(cls, name, isPlayer) {
  const c = CLASSES[cls];
  return { team: 'A', kind: 'hero', name, cls, c, isPlayer, r: R, x: 0, y: 0, a: -Math.PI / 2, hp: c.hp, max: c.hp, alive: true, downed: false, reviveP: 0,
    ammo: MAX_AMMO, ammoP: 0, cd: 0, sup: 0, lastCombat: -9, faceT: 0, burst: null, dash: null, vx: 0, vy: 0,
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
  shots = []; lobs = []; zones = []; fx = []; parts = []; nums = []; decals = []; powerups = [];
  grid = baseGrid.map(r => r.slice());
  for (let i = 0; i < s; i++) openGate(i, true);
  const st = SECTOR_START[s];
  units.forEach((u, i) => {
    Object.assign(u, { x: st.x + (i - 1) * 44, y: st.y + (i === 1 ? 0 : 20) - (i === 0 ? 20 : 0), a: -Math.PI / 2, hp: u.max, alive: true, downed: false, reviveP: 0,
      ammo: MAX_AMMO, ammoP: 0, cd: 0, burst: null, dash: null, vx: 0, vy: 0, flashT: 0, prot: 0, buffs: { dmg: 0, speed: 0 }, shield: 0, shieldT: 0, lastCombat: -9 });
    if (u.bot) Object.assign(u.bot, { path: [], repath: 0, see: null, cover: null });
  });
  cam.x = player.x; cam.y = player.y;
  phase = 'start'; phaseT = 2;
  showMsg(['Sektor 1: Zugang', 'Sektor 2: Anlage', 'Sektor 3: Der Kern'][s], 1.8);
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
    grid[y][x] = 5;  // offenes Tor: begehbar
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
  const dx = Math.cos(ang), dy = Math.sin(ang), off = u.r + 4;
  shots.push({ x: u.x + dx * off, y: u.y + dy * off, dx, dy, speed: k.speed, dmg: k.dmg, range: k.range,
    d: 0, team: u.team, owner: u, pierce: !!pierce, hits: pierce ? new Set() : null, r: opts.r || (pierce ? 9 : 5), big: opts.big });
  if (u.kind === 'hero') {
    const mx = u.x + dx * (R + u.c.gun * .6), my = u.y + dy * (R + u.c.gun * .6);
    fx.push({ x: mx, y: my, r: pierce ? 16 : 10, t: .06, T: .06, col: '120,240,255', flash: true });
  }
}
function attack(u, ang) {
  if (phase !== 'live' || !u.alive || u.cd > 0 || u.ammo < 1 || u.dash) return false;
  const c = u.c, k = c.atk;
  u.ammo--; u.cd = c.cd; u.a = ang; u.faceT = .45; u.lastCombat = now;
  if (k.type === 'burst') u.burst = { n: k.n, t: 0, ang };
  else if (k.type === 'spread') for (let i = 0; i < k.n; i++) spawnShot(u, ang + (i / (k.n - 1) - .5) * k.cone + rnd(-.03, .03), k);
  else spawnShot(u, ang, k);
  sound(k.type === 'spread' ? 3 : k.type === 'single' ? 5 : 1, u);
  if (u.isPlayer) addShake(k.type === 'spread' || k.type === 'single' ? 3 : 1);
  return true;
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
  nums.push({ x: o.x + rnd(-10, 10), y: o.y - 44 - o.r, txt: String(dmg), t: .9, col: o.team === 'B' ? '#e6fbff' : '#ff8fb1', big });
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
    grid[ty][tx] = 0;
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
      const want = c.atk.type === 'spread' ? 170 : c.atk.range * .7;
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
        const back = best < want * .5 && c.atk.type !== 'spread' ? -.6 : 0;
        const sx = (-Math.sin(ang) * b.strafe + Math.cos(ang) * back) * speed * .85, sy = (Math.cos(ang) * b.strafe + Math.sin(ang) * back) * speed * .85;
        if (hitsWall(u.x + sx * .15, u.y + sy * .15, u.r)) b.strafe *= -1;
        moveUnit(u, sx, sy, dt);
      }
    }
    if (b.react <= 0 && clear && best < c.atk.range * .97 + target.r && (u.ammo >= 2 || best < c.atk.range * .6 || Math.random() < dt * 2)) {
      const aim = autoAim(u, c.atk.range, c.atk.speed, p.lead, target);
      attack(u, aim.a + rnd(-p.aim, p.aim));
    }
    if (u.sup >= 1 && b.react <= 0 && Math.random() < p.super * dt * 3) allySuper(u, target, best, clear);
  } else {
    b.see = null; b.cover = null;
    if (!moved) {
      const pw = nearest(powerups, u, 420);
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

addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (keys[k]) return;
  keys[k] = true;
  if (!player || phase === 'menu' || phase === 'over') return;
  if (k === ' ') { e.preventDefault(); playerAuto(); }
});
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
    const st = { id: e.pointerId, ox: x, oy: y, x, y, max: 0 };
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
    const range = k === 'atk' ? player.c.atk.range : player.c.sup.range;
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
function cursorWorld() { return { x: (mouse.x - cw / 2) / scale + cam.x, y: (mouse.y - ch / 2) / scale + cam.y }; }
function playerAuto() {
  if (!player.alive) return;
  const k = player.c.atk, aim = autoAim(player, k.range, k.speed);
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
  if (L.m > .12) { mx = L.x; my = L.y; }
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
    if (u.ammo < MAX_AMMO) { u.ammoP += dt / u.c.reload; if (u.ammoP >= 1) { u.ammo++; u.ammoP = 0; } } else u.ammoP = 0;
    if (now - u.lastCombat > 3 && phase === 'live') heal(u, u.max * .13 * dt);
    if (u.burst) {
      u.burst.t -= dt;
      if (u.burst.t <= 0) { spawnShot(u, u.burst.ang + rnd(-u.c.atk.spread, u.c.atk.spread), u.c.atk); u.burst.n--; u.burst.t = u.c.atk.gap; if (u.burst.n <= 0) u.burst = null; }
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
      nums.push({ x: u.x, y: u.y - 64, txt: P.name, t: 1.2, col: P.col });
      fx.push({ x: u.x, y: u.y, r: 60, t: .4, T: .4, col: '255,255,255', ring: true });
      burst(u.x, u.y - 10, 14, P.col, 200, 4, .6);
      sound(0, u);
    }
  }
  powerups = powerups.filter(p => !p.taken);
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
      if (s.d > s.range) { s.dead = true; break; }
      if (!s.pierce && solidAt(s.x, s.y)) {
        s.dead = true;
        fx.push({ x: s.x, y: s.y, r: 8, t: .15, T: .15, col: s.team === 'A' ? '120,240,255' : '255,80,200' });
        burst(s.x - s.dx * 4, s.y - s.dy * 4, 4, s.team === 'A' ? '#7defff' : '#ff6bd6', 120, 3, .35);
        break;
      }
      for (const o of units) {
        if (!o.alive || o.team === s.team) continue;
        if (Math.hypot(o.x - s.x, o.y - s.y) > o.r + s.r) continue;
        if (s.pierce) { if (s.hits.has(o)) continue; s.hits.add(o); damage(o, s.dmg, s.owner, s.dx, s.dy); }
        else { damage(o, s.dmg, s.owner, s.dx, s.dy); s.dead = true; break; }
      }
    }
  }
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
  for (const n of nums) { n.t -= dt; n.y -= 30 * dt; }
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
let dpr = 1, cw = 0, ch = 0, scale = 1;
function resize() {
  dpr = Math.min(2, devicePixelRatio || 1);
  cw = innerWidth; ch = innerHeight;
  cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
  scale = Math.max(.45, Math.min(Math.max(cw, ch) / 1100, Math.min(cw, ch) / 500));
}
addEventListener('resize', resize); resize();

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

const isWallish = (x, y) => x < 0 || y < 0 || x >= W || y >= H || grid[y][x] === 1;
function drawWall(c, x, y) {
  const px = x * TS, py = y * TS, h = hash2(x, y);
  c.fillStyle = '#0d1020'; c.fillRect(px, py + TS - WALL_H, TS, WALL_H);
  if (!isWallish(x, y + 1)) {
    c.fillStyle = h > .5 ? 'rgba(255,43,214,.85)' : 'rgba(0,229,255,.75)';
    c.fillRect(px, py + TS - WALL_H + 9, TS, 2);
    c.fillStyle = 'rgba(255,255,255,.04)'; c.fillRect(px, py + TS - WALL_H + 14, TS, 8);
  }
  c.fillStyle = '#1a1f36'; c.fillRect(px, py - WALL_H, TS, TS);
  c.fillStyle = '#20263f'; c.fillRect(px + 4, py - WALL_H + 4, TS - 8, TS - 8);
  c.strokeStyle = 'rgba(0,229,255,.55)'; c.lineWidth = 1.5; c.beginPath();
  if (!isWallish(x, y - 1)) { c.moveTo(px, py - WALL_H + .75); c.lineTo(px + TS, py - WALL_H + .75); }
  if (!isWallish(x, y + 1)) { c.moveTo(px, py - WALL_H + TS - .75); c.lineTo(px + TS, py - WALL_H + TS - .75); }
  if (!isWallish(x - 1, y)) { c.moveTo(px + .75, py - WALL_H); c.lineTo(px + .75, py - WALL_H + TS); }
  if (!isWallish(x + 1, y)) { c.moveTo(px + TS - .75, py - WALL_H); c.lineTo(px + TS - .75, py - WALL_H + TS); }
  c.stroke();
  if (h > .9) { c.fillStyle = Math.sin(now * 3 + x) > 0 ? '#ff2bd6' : '#5a1f55'; c.fillRect(px + TS / 2 - 2, py - WALL_H + TS / 2 - 2, 4, 4); }
}
function drawCrate(c, x, y) {
  const px = x * TS + 2, py = y * TS, w = TS - 4, h = hash2(x, y);
  c.fillStyle = '#141029'; c.fillRect(px, py + TS - CRATE_H, w, CRATE_H);
  for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#141029' : '#ffe14d'; c.fillRect(px + i * w / 4, py + TS - 5, w / 4, 3); }
  c.fillStyle = '#2b2350'; c.fillRect(px, py - CRATE_H + 2, w, w);
  c.fillStyle = '#352c63'; c.fillRect(px + 3, py - CRATE_H + 5, w - 6, w - 6);
  c.fillStyle = 'rgba(0,0,0,.35)';
  for (let i = 0; i < 4; i++) c.fillRect(px + 7, py - CRATE_H + 9 + i * 6, w - 14, 2);
  c.fillStyle = Math.sin(now * 5 + h * 20) > 0 ? '#b6ff3b' : '#3a5a1a'; c.fillRect(px + w - 9, py - CRATE_H + 7, 3, 3);
  c.fillStyle = h > .5 ? '#00e5ff' : '#ff2bd6'; c.fillRect(px + w - 9, py - CRATE_H + 13, 3, 3);
}
function drawGate(c, x, y, open) {
  const px = x * TS, py = y * TS;
  if (open) {
    c.fillStyle = 'rgba(0,229,255,.08)'; c.fillRect(px, py, TS, TS);
    c.fillStyle = 'rgba(0,229,255,.5)'; c.fillRect(px, py + 2, TS, 2); c.fillRect(px, py + TS - 4, TS, 2);
    return;
  }
  c.save(); c.globalCompositeOperation = 'lighter';
  const fl = .55 + .25 * Math.sin(now * 9 + x * 1.7);
  c.fillStyle = `rgba(255,43,85,${.18 * fl})`; c.fillRect(px, py - WALL_H, TS, TS + WALL_H * .4);
  c.strokeStyle = `rgba(255,60,120,${fl})`; c.lineWidth = 2;
  for (let i = 0; i < 3; i++) { const yy = py - WALL_H + 6 + i * 14 + Math.sin(now * 4 + x + i) * 3; c.beginPath(); c.moveTo(px, yy); c.lineTo(px + TS, yy); c.stroke(); }
  c.restore();
}

function glow(c, x, y, r, col, a) {
  c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a;
  c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.globalAlpha = Math.min(1, a * 2.2); c.beginPath(); c.arc(x, y, r * .35, 0, 7); c.fill();
  c.restore();
}
function bar(c, u, col, label) {
  const bw = Math.max(46, u.r * 3), by = u.y - 40 - u.r;
  c.fillStyle = 'rgba(5,6,14,.8)'; c.fillRect(u.x - bw / 2 - 2, by - 2, bw + 4, 9);
  c.fillStyle = col; c.fillRect(u.x - bw / 2, by, bw * Math.max(0, u.hp) / u.max, 5);
  if (u.shield > 0) { c.fillStyle = '#ffe14d'; c.fillRect(u.x - bw / 2, by, bw * Math.min(1, u.shield / u.max), 2); }
  c.font = '700 12px "Chakra Petch",sans-serif'; c.textAlign = 'center';
  c.lineWidth = 3; c.strokeStyle = 'rgba(5,6,14,.9)'; c.fillStyle = '#fff';
  const t = label ? `${label} ${Math.ceil(u.hp)}` : String(Math.ceil(u.hp));
  c.strokeText(t, u.x, by - 4); c.fillText(t, u.x, by - 4);
}
function drawHero(c, u) {
  const k = u.c, acc = k.accent;
  if (u.downed) {
    c.globalAlpha = .75;
    c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(u.x, u.y + 2, 18, 9, 0, 0, 7); c.fill();
    c.save(); c.translate(u.x, u.y - 4); c.rotate(1.2);
    c.fillStyle = '#2a3550'; c.beginPath(); c.ellipse(0, 0, 9, 14, 0, 0, 7); c.fill();
    c.fillStyle = '#9fb3c8'; c.beginPath(); c.arc(0, -14, 7, 0, 7); c.fill();
    c.restore(); c.globalAlpha = 1;
    if (Math.sin(now * 6) > 0) glow(c, u.x, u.y - 4, 8, acc, .4);
    c.strokeStyle = 'rgba(0,229,255,.25)'; c.lineWidth = 5; c.beginPath(); c.arc(u.x, u.y - 4, 24, 0, 7); c.stroke();
    c.strokeStyle = '#00e5ff'; c.beginPath(); c.arc(u.x, u.y - 4, 24, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * u.reviveP); c.stroke();
    c.font = '700 11px "Chakra Petch",sans-serif'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = 'rgba(5,6,14,.9)'; c.fillStyle = '#7defff';
    const t = u.isPlayer ? 'Hilfe kommt…' : `${u.name}: Wiederbeleben`;
    c.strokeText(t, u.x, u.y - 34); c.fillText(t, u.x, u.y - 34);
    return;
  }
  const alpha = u.prot > 0 && Math.sin(now * 30) > 0 ? .5 : 1;
  c.globalAlpha = alpha;
  c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(u.x, u.y + 2, 16, 9, 0, 0, 7); c.fill();
  c.strokeStyle = u.isPlayer ? 'rgba(182,255,59,.75)' : 'rgba(0,229,255,.45)'; c.lineWidth = 2;
  c.beginPath(); c.ellipse(u.x, u.y + 2, 18, 10, 0, 0, 7); c.stroke();
  if (u.buffs.speed > 0 || u.buffs.dmg > 0) {
    c.strokeStyle = u.buffs.dmg > 0 ? 'rgba(255,59,107,.9)' : 'rgba(0,229,255,.9)'; c.lineWidth = 2.5;
    c.beginPath(); c.ellipse(u.x, u.y + 2, 22 + Math.sin(now * 10) * 1.5, 12, 0, 0, 7); c.stroke();
  }
  c.save(); c.translate(u.x, u.y - 12); c.rotate(u.a);
  const fl = u.flashT > 0, recoil = u.cd > u.c.cd - .08 ? -3 : 0;
  // Maschinenarm mit Waffe
  c.fillStyle = fl ? '#fff' : '#7d8ca3'; c.fillRect(2 + recoil, 4, 12, 6);
  c.fillStyle = '#0e1222'; c.fillRect(8 + recoil, 3, k.gun + 6, 7);
  c.fillStyle = acc; c.fillRect(10 + recoil, 5, k.gun + 2, 2);
  // Rumpf mit Panzerplatten
  c.fillStyle = fl ? '#fff' : '#1c2338'; c.beginPath(); c.ellipse(0, 0, 11, 15, 0, 0, 7); c.fill();
  c.fillStyle = fl ? '#fff' : '#2a3452'; c.beginPath(); c.ellipse(-1, 0, 8, 13, 0, 0, 7); c.fill();
  c.fillStyle = acc; c.fillRect(-7, -1, 4, 2); c.fillRect(-7, -9, 2, 18);
  // menschlicher Arm
  c.fillStyle = fl ? '#fff' : '#c99a74'; c.beginPath(); c.arc(6, -10, 3.5, 0, 7); c.fill();
  // Kopf: halb Haut, halb Chrom
  c.fillStyle = fl ? '#fff' : '#c99a74'; c.beginPath(); c.arc(1, 0, 7.5, Math.PI / 2, Math.PI * 1.5); c.fill();
  c.fillStyle = fl ? '#fff' : '#b8c6d8'; c.beginPath(); c.arc(1, 0, 7.5, -Math.PI / 2, Math.PI / 2); c.fill();
  c.strokeStyle = '#0e1222'; c.lineWidth = 1; c.beginPath(); c.moveTo(1, -7.5); c.lineTo(1, 7.5); c.stroke();
  c.fillStyle = '#2b1d14'; c.beginPath(); c.arc(-2, 0, 5, Math.PI * .6, Math.PI * 1.4); c.fill();
  c.restore();
  // leuchtendes Cyber-Auge
  const ex = u.x + Math.cos(u.a) * 6 - Math.sin(u.a) * 3, ey = u.y - 12 + Math.sin(u.a) * 6 + Math.cos(u.a) * 3;
  glow(c, ex, ey, 6, acc, .4 * alpha);
  c.globalAlpha = alpha;
  if (u.shield > 0) {
    c.strokeStyle = `rgba(255,225,77,${.5 + .2 * Math.sin(now * 8)})`; c.fillStyle = 'rgba(255,225,77,.1)'; c.lineWidth = 2.5;
    c.beginPath(); c.arc(u.x, u.y - 12, 22, 0, 7); c.fill(); c.stroke();
  }
  bar(c, u, u.isPlayer ? '#b6ff3b' : '#00e5ff', u.isPlayer ? null : u.name);
  if (u.isPlayer) {
    const bw = 46, by = u.y - 52;
    for (let i = 0; i < MAX_AMMO; i++) {
      const sx = u.x - bw / 2 + i * (bw / MAX_AMMO), sw = bw / MAX_AMMO - 2;
      c.fillStyle = 'rgba(5,6,14,.8)'; c.fillRect(sx, by + 8, sw, 5);
      const f = i < u.ammo ? 1 : i === u.ammo ? u.ammoP : 0;
      c.fillStyle = i < u.ammo ? '#ffb020' : '#6a4a10'; c.fillRect(sx, by + 8, sw * f, 5);
    }
    if (u.sup >= 1) { c.strokeStyle = `rgba(255,225,77,${.5 + .4 * Math.sin(now * 8)})`; c.lineWidth = 3; c.beginPath(); c.ellipse(u.x, u.y + 2, 24, 13, 0, 0, 7); c.stroke(); }
  }
  c.globalAlpha = 1;
}
function drawEnemy(c, u) {
  const fl = u.flashT > 0, ai = u.ai, a = u.a;
  const alpha = u.prot > 0 && Math.sin(now * 30) > 0 ? .5 : 1;
  if ((u.kind === 'brute' || u.kind === 'boss') && ai.windup > 0) {
    // Ankündigung des Sturmangriffs
    const L = u.kind === 'boss' ? 520 : u.e.charge.range + 60;
    c.save(); c.translate(u.x, u.y); c.rotate(ai.ang);
    c.fillStyle = `rgba(255,43,85,${.15 + .15 * Math.sin(now * 25)})`; c.fillRect(0, -u.r, L, u.r * 2);
    c.strokeStyle = 'rgba(255,43,85,.7)'; c.lineWidth = 2; c.strokeRect(0, -u.r, L, u.r * 2);
    c.restore();
  }
  c.globalAlpha = alpha;
  c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(u.x, u.y + 2, u.r * 1.1, u.r * .6, 0, 0, 7); c.fill();
  if (u.kind === 'drone') {
    const hy = u.y - 22 - Math.sin(now * 6 + u.x) * 3;
    c.fillStyle = fl ? '#fff' : '#1a1d33'; c.beginPath(); c.arc(u.x, hy, 11, 0, 7); c.fill();
    c.strokeStyle = fl ? '#fff' : '#4a4f70'; c.lineWidth = 2;
    c.beginPath(); c.ellipse(u.x, hy, 17, 7, now * 3 % 7, 0, 7); c.stroke();
    c.fillStyle = '#2e3354'; c.beginPath(); c.arc(u.x, hy, 7, 0, 7); c.fill();
    glow(c, u.x + Math.cos(a) * 4, hy + Math.sin(a) * 4, 7, '#ff2b55', .5 * alpha);
  } else if (u.kind === 'guard') {
    c.save(); c.translate(u.x, u.y - 12); c.rotate(a);
    c.fillStyle = '#0e1222'; c.fillRect(6, 2, 22, 6);
    c.fillStyle = fl ? '#fff' : '#c9cfdc'; c.beginPath(); c.ellipse(0, 0, 11, 15, 0, 0, 7); c.fill();
    c.fillStyle = fl ? '#fff' : '#8e96ad'; c.beginPath(); c.ellipse(-2, 0, 7, 12, 0, 0, 7); c.fill();
    c.fillStyle = fl ? '#fff' : '#e8ecf4'; c.beginPath(); c.arc(1, 0, 7, 0, 7); c.fill();
    c.fillStyle = '#ff2b55'; c.fillRect(4, -5, 3, 10);
    c.restore();
    glow(c, u.x + Math.cos(a) * 6, u.y - 12 + Math.sin(a) * 6, 6, '#ff2b55', .45 * alpha);
  } else if (u.kind === 'brute') {
    c.save(); c.translate(u.x, u.y - 16); c.rotate(a);
    c.fillStyle = fl ? '#fff' : '#3b0f1e'; c.beginPath(); c.ellipse(0, 0, 18, 23, 0, 0, 7); c.fill();
    c.fillStyle = fl ? '#fff' : '#5c1a2e'; c.fillRect(-8, -26, 22, 10); c.fillRect(-8, 16, 22, 10);
    c.fillStyle = fl ? '#fff' : '#2a0b16'; c.fillRect(12, -22, 12, 9); c.fillRect(12, 13, 12, 9);
    c.fillStyle = '#16060c'; c.beginPath(); c.arc(4, 0, 9, 0, 7); c.fill();
    c.restore();
    glow(c, u.x, u.y - 16, 10 + Math.sin(now * 8) * 2, '#ff2b55', .55 * alpha);
  } else if (u.kind === 'turret') {
    c.fillStyle = '#121528'; c.beginPath();
    for (let k = 0; k <= 6; k++) { const t = k * Math.PI / 3; c[k ? 'lineTo' : 'moveTo'](u.x + Math.cos(t) * 20, u.y - 4 + Math.sin(t) * 14); }
    c.fill(); c.strokeStyle = 'rgba(255,43,214,.6)'; c.lineWidth = 1.5; c.stroke();
    c.save(); c.translate(u.x, u.y - 14); c.rotate(a);
    c.fillStyle = '#0a0c18'; c.fillRect(4, -3, 26, 6);
    c.fillStyle = fl ? '#fff' : '#3a3f63'; c.beginPath(); c.arc(0, 0, 12, 0, 7); c.fill();
    c.fillStyle = '#23274a'; c.beginPath(); c.arc(0, 0, 7, 0, 7); c.fill();
    c.restore();
    glow(c, u.x, u.y - 14, 5, ai.burst > 0 ? '#ff2b55' : '#ff2bd6', (ai.burst > 0 ? .8 : .35) * alpha);
  } else if (u.kind === 'boss') {
    const y = u.y - 24, ph = ai.phase;
    c.save(); c.translate(u.x, y);
    c.fillStyle = fl ? '#fff' : '#120a1f'; c.beginPath();
    for (let k = 0; k <= 6; k++) { const t = k * Math.PI / 3 + now * .3; c[k ? 'lineTo' : 'moveTo'](Math.cos(t) * 44, Math.sin(t) * 34); }
    c.fill(); c.strokeStyle = ph === 3 ? '#ff2b55' : '#ff2bd6'; c.lineWidth = 3; c.stroke();
    c.rotate(a);
    c.fillStyle = '#0a0c18'; c.fillRect(20, -16, 30, 9); c.fillRect(20, 7, 30, 9);
    c.fillStyle = fl ? '#fff' : '#2a1640'; c.beginPath(); c.arc(0, 0, 26, 0, 7); c.fill();
    c.restore();
    for (let k = 0; k < 3; k++) { const t = now * 2 + k * 2.09; glow(c, u.x + Math.cos(t) * 32, y + Math.sin(t) * 24, 4, '#ff2bd6', .5 * alpha); }
    glow(c, u.x, y, 16 + Math.sin(now * 6) * 3, ph === 3 ? '#ff2b55' : '#ff2bd6', .7 * alpha);
  }
  c.globalAlpha = alpha;
  if (ai.stun > 0) {
    c.strokeStyle = 'rgba(0,229,255,.8)'; c.lineWidth = 1.5;
    for (let k = 0; k < 3; k++) { const t = now * 8 + k * 2; c.beginPath(); c.arc(u.x + Math.cos(t) * u.r, u.y - 30 - u.r * .5 + Math.sin(t) * 4, 2, 0, 7); c.stroke(); }
  }
  if (u.kind !== 'boss') bar(c, u, '#ff2b6b', null);
  c.globalAlpha = 1;
}
function drawPower(c, p) {
  const P = POWERS[p.type], x = p.x, y = p.y - 16 - Math.sin(now * 4 + p.x) * 3;
  c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(p.x, p.y + 3, 13, 7, 0, 0, 7); c.fill();
  glow(c, x, y, 22, P.col, .25 + .1 * Math.sin(now * 6));
  c.fillStyle = '#0a0c18'; c.beginPath(); c.arc(x, y, 14, 0, 7); c.fill();
  c.strokeStyle = P.col; c.lineWidth = 3; c.stroke();
  c.fillStyle = P.col; c.beginPath();
  if (p.type === 'dmg') { c.moveTo(x - 6, y + 5); c.lineTo(x, y - 6); c.lineTo(x + 6, y + 5); c.moveTo(x - 6, y + 1); c.lineTo(x, y - 10); c.lineTo(x + 6, y + 1); c.stroke(); }
  else if (p.type === 'speed') { c.moveTo(x - 7, y - 6); c.lineTo(x - 1, y); c.lineTo(x - 7, y + 6); c.moveTo(x, y - 6); c.lineTo(x + 6, y); c.lineTo(x, y + 6); c.stroke(); }
  else { c.moveTo(x, y - 8); c.lineTo(x + 7, y - 5); c.lineTo(x + 6, y + 2); c.lineTo(x, y + 8); c.lineTo(x - 6, y + 2); c.lineTo(x - 7, y - 5); c.closePath(); c.fill(); }
}

// Zielhilfe auf dem Boden
function drawAim(c, u, kind, ang, m) {
  const k = kind === 'atk' ? u.c.atk : u.c.sup, dx = Math.cos(ang), dy = Math.sin(ang);
  c.save();
  c.fillStyle = kind === 'atk' ? 'rgba(0,229,255,.16)' : 'rgba(255,225,77,.22)';
  c.strokeStyle = kind === 'atk' ? 'rgba(0,229,255,.6)' : 'rgba(255,225,77,.75)';
  c.lineWidth = 2;
  if (k.type === 'grenade' || k.type === 'heal') {
    const L = Math.max(60, k.range * m), tx = u.x + dx * L, ty = u.y + dy * L;
    c.setLineDash([6, 8]); c.beginPath(); c.moveTo(u.x, u.y); c.lineTo(tx, ty); c.stroke(); c.setLineDash([]);
    c.beginPath(); c.arc(tx, ty, k.radius, 0, 7); c.fill(); c.stroke();
  } else if (k.type === 'spread') {
    c.beginPath(); c.moveTo(u.x, u.y); c.arc(u.x, u.y, k.range, ang - k.cone / 2 - .03, ang + k.cone / 2 + .03); c.closePath(); c.fill(); c.stroke();
  } else {
    const wd = k.type === 'dash' ? 30 : k.type === 'pierce' ? 18 : 12;
    const L = k.type === 'pierce' ? k.range : Math.min(k.range, cast(u.x, u.y, dx, dy, k.range) + (k.type === 'dash' ? 0 : 4));
    c.translate(u.x, u.y); c.rotate(ang);
    c.beginPath(); c.rect(R, -wd / 2, Math.max(0, L - R), wd); c.fill(); c.stroke();
  }
  c.restore();
}

function viewUnit() {
  if (!player) return null;
  if (player.alive) return player;
  return heroes().find(u => u.alive) || player;
}

function draw() {
  const v = player ? viewUnit() : null;
  let tx = W * TS / 2 + Math.cos(now * .1) * 200, ty = H * TS * .55 + Math.sin(now * .07) * 900;
  if (v) { tx = v.x; ty = v.y + (touchMode ? 50 / scale : -20); }
  const k = phase === 'menu' ? .02 : .14;
  cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k;
  const hw = cw / 2 / scale, hh = ch / 2 / scale, mw = W * TS, mh = H * TS;
  const ex = touchMode ? hw * .5 : 0, ey = touchMode ? hh * .6 : 0;
  const xl = hw - ex, xh = mw - hw + ex, yl = hh - WALL_H - ey * .4, yh = mh - hh + ey;
  cam.x = xl <= xh ? Math.max(xl, Math.min(xh, cam.x)) : mw / 2;
  cam.y = yl <= yh ? Math.max(yl, Math.min(yh, cam.y)) : mh / 2;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sx = reduce ? 0 : (Math.random() - .5) * shake, sy = reduce ? 0 : (Math.random() - .5) * shake;

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#05060d'; ctx.fillRect(0, 0, cv.width, cv.height);
  const s = scale * dpr;
  ctx.setTransform(s, 0, 0, s, (cw / 2 - (cam.x + sx) * scale) * dpr, (ch / 2 - (cam.y + sy) * scale) * dpr);
  ctx.drawImage(ground, 0, 0);
  const c0 = Math.max(0, Math.floor((cam.x - hw) / TS) - 1), c1 = Math.min(W - 1, Math.floor((cam.x + hw) / TS) + 1);
  const r0 = Math.max(0, Math.floor((cam.y - hh) / TS) - 1), r1 = Math.min(H - 1, Math.floor((cam.y + hh + WALL_H) / TS) + 1);
  ctx.fillStyle = 'rgba(0,0,0,.35)';
  for (let y = r0; y <= r1; y++) for (let x = c0; x <= c1; x++) if (grid[y][x] === 1 || grid[y][x] === 2) ctx.fillRect(x * TS + 6, y * TS + 6, TS, TS);
  for (const d of decals) {
    const a = Math.max(0, 1 - (now - d.t) / 10); if (a <= 0) continue;
    ctx.globalAlpha = a * .8; ctx.fillStyle = '#05060d';
    ctx.beginPath(); ctx.ellipse(d.x, d.y, d.r * 1.4, d.r * .9, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,43,214,.35)'; ctx.fillRect(d.x - d.r * .6, d.y - 2, d.r * 1.2, 3);
    ctx.globalAlpha = 1;
  }
  for (const z of zones) {
    ctx.fillStyle = `rgba(255,95,210,${.14 + .06 * Math.sin(now * 6)})`; ctx.strokeStyle = 'rgba(255,95,210,.7)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, 7); ctx.fill(); ctx.stroke();
  }
  if (player && player.alive && (phase === 'live' || phase === 'start')) {
    const A = stickVec(sticks.atk), S = stickVec(sticks.sup);
    if (A.m >= DEAD) drawAim(ctx, player, 'atk', Math.atan2(A.y, A.x), A.m);
    if (S.m >= DEAD && player.sup >= 1) drawAim(ctx, player, 'sup', Math.atan2(S.y, S.x), S.m);
    if (!touchMode && mouse.seen) {
      const w = cursorWorld(), ang = Math.atan2(w.y - player.y, w.x - player.x);
      const sup = (mouse.right || keys.e) && player.sup >= 1;
      drawAim(ctx, player, sup ? 'sup' : 'atk', ang, Math.min(1, Math.hypot(w.x - player.x, w.y - player.y) / (sup ? player.c.sup.range : player.c.atk.range)));
    }
  }
  // Zeilenweise zeichnen, damit Wände Figuren dahinter verdecken
  const byRow = {}, add = (y, f) => (byRow[Math.floor(y / TS)] ||= []).push(f);
  for (const u of units) {
    if (!u.alive && !u.downed) continue;
    add(u.y, () => u.kind === 'hero' ? drawHero(ctx, u) : drawEnemy(ctx, u));
  }
  for (const p of powerups) add(p.y, () => drawPower(ctx, p));
  for (let y = r0; y <= r1; y++) {
    for (let x = c0; x <= c1; x++) {
      const t = grid[y][x];
      if (t === 1) drawWall(ctx, x, y); else if (t === 2) drawCrate(ctx, x, y); else if (t === 4 || t === 5) drawGate(ctx, x, y, t === 5);
    }
    for (const f of byRow[y] || []) f();
  }
  // Leuchtende Ebene: Partikel, Projektile, Effekte
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const q of parts) {
    ctx.globalAlpha = Math.min(1, q.t / q.T * 2);
    ctx.fillStyle = q.col;
    ctx.fillRect(q.x - q.size / 2, q.y - q.z - q.size / 2, q.size, q.size);
  }
  ctx.globalAlpha = 1; ctx.lineCap = 'round';
  for (const sh of shots) {
    const A = sh.team === 'A', col = sh.pierce ? '255,225,77' : A ? '0,229,255' : '255,43,150';
    const y = sh.y - 12, r = sh.big ? 7 : sh.pierce ? 7 : 4.5, tail = sh.big ? 14 : 26;
    ctx.strokeStyle = `rgba(${col},.45)`; ctx.lineWidth = r * 1.6; ctx.beginPath();
    ctx.moveTo(sh.x - sh.dx * tail, y - sh.dy * tail); ctx.lineTo(sh.x, y); ctx.stroke();
    ctx.fillStyle = `rgba(${col},.35)`; ctx.beginPath(); ctx.arc(sh.x, y, r * 2, 0, 7); ctx.fill();
    ctx.fillStyle = A ? '#e6fdff' : '#ffd6f2'; ctx.beginPath(); ctx.arc(sh.x, y, r, 0, 7); ctx.fill();
  }
  ctx.lineCap = 'butt';
  for (const f of fx) {
    const p = 1 - f.t / f.T;
    if (f.ring) { ctx.strokeStyle = `rgba(${f.col},${1 - p})`; ctx.lineWidth = 4 * (1 - p) + 1; ctx.beginPath(); ctx.arc(f.x, f.y - 6, f.r * (.3 + .7 * p), 0, 7); ctx.stroke(); continue; }
    if (f.flash) { ctx.fillStyle = `rgba(${f.col},${1 - p})`; ctx.beginPath(); ctx.arc(f.x, f.y - 12, f.r, 0, 7); ctx.fill(); continue; }
    ctx.fillStyle = `rgba(${f.col},${.5 * (1 - p)})`; ctx.beginPath(); ctx.arc(f.x, f.y - 6, f.r * (.4 + .6 * p), 0, 7); ctx.fill();
  }
  ctx.restore();
  for (const l of lobs) {
    const f = l.t / l.T, x = l.x0 + (l.x1 - l.x0) * f, y = l.y0 + (l.y1 - l.y0) * f, h = Math.sin(Math.PI * f) * 90;
    ctx.strokeStyle = l.kind === 'heal' ? 'rgba(255,95,210,.6)' : 'rgba(0,229,255,.6)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(l.x1, l.y1, 18 + 8 * f, 0, 7); ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(x, y, 8, 5, 0, 0, 7); ctx.fill();
    glow(ctx, x, y - 12 - h, 10, l.kind === 'heal' ? '#ff5fd2' : '#00e5ff', .6);
  }
  ctx.textAlign = 'center'; ctx.lineWidth = 4;
  for (const n of nums) {
    const pop = n.big ? 1 + Math.max(0, n.t - .7) * 3 : 1;
    ctx.font = `700 ${Math.round((n.big ? 22 : 17) * pop)}px "Chakra Petch",sans-serif`;
    ctx.globalAlpha = Math.min(1, n.t * 2.5);
    ctx.strokeStyle = 'rgba(5,6,14,.9)'; ctx.strokeText(n.txt, n.x, n.y); ctx.fillStyle = n.col; ctx.fillText(n.txt, n.x, n.y);
  }
  ctx.globalAlpha = 1;
  // Wegweiser zum offenen Tor
  if (phase === 'live' && !sectorActive && sector < 2 && player && player.alive) {
    const gx = 15 * TS, gy = GATES[sector] * TS + TS / 2, a = Math.atan2(gy - player.y, gx - player.x);
    if (Math.hypot(gx - player.x, gy - player.y) > 200) {
      ctx.save(); ctx.translate(player.x + Math.cos(a) * 70, player.y - 12 + Math.sin(a) * 70); ctx.rotate(a); ctx.globalAlpha = .6 + .3 * Math.sin(now * 6);
      ctx.fillStyle = '#00e5ff'; ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(-6, -8); ctx.lineTo(-2, 0); ctx.lineTo(-6, 8); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }

  // Bildschirm-Ebene
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.globalAlpha = .5; ctx.fillStyle = scanPat; ctx.fillRect(0, 0, cw, ch); ctx.globalAlpha = 1;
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
    } else {
      const bx = cw / 2, by = ch - 26;
      ctx.fillStyle = 'rgba(8,10,22,.85)'; ctx.fillRect(bx - 110, by - 12, 220, 22);
      ctx.fillStyle = '#ffe14d'; ctx.fillRect(bx - 106, by - 8, 212 * player.sup, 14);
      ctx.fillStyle = player.sup >= 1 ? '#05060d' : '#e6f1ff'; ctx.font = '700 13px "Chakra Petch",sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(player.sup >= 1 ? 'Super bereit · Rechtsklick oder E' : `Super ${Math.floor(player.sup * 100)} %`, bx, by + 4);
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
let ac = null, noise = null;
function initAudio() {
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      noise = ac.createBuffer(1, ac.sampleRate * .6, ac.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state === 'suspended') ac.resume().catch(() => {});
  } catch { ac = null; }
}
function tone(type, f0, f1, len, vol) {
  const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len + .02);
}
function sound(type, src) {
  if (!ac || ac.state !== 'running') return;
  const v = viewUnit();
  const d = v ? Math.hypot(src.x - v.x, src.y - v.y) : 0;
  const vol = Math.max(0, 1 - d / 1300) * .3;
  if (vol < .01) return;
  if (type === 0) { tone('sine', 660, 1320, .25, vol * .5); return; }          // Heilen, Power-up, Tor
  if (type === 6) { tone('square', 220, 880, .3, vol * .45); return; }         // Super
  if (type === 8) { tone('square', 1500, 900, .06, .07); return; }             // eigener Treffer
  if (type === 9) { tone('sawtooth', 220, 90, .15, .12); return; }             // selbst getroffen
  if (type === 11) { tone('square', 900, 300, .08, vol * .2); return; }        // Gegnerschuss
  if (type === 12) { tone('sawtooth', 90, 420, .6, vol * .6); return; }        // Sturmangriff kündigt sich an
  const t = ac.currentTime, g = ac.createGain(), f = ac.createBiquadFilter();
  const len = { 1: .1, 3: .28, 5: .4, 7: .6 }[type], freq = { 1: 3200, 3: 1500, 5: 1100, 7: 500 }[type];
  const n = ac.createBufferSource(); n.buffer = noise;
  f.type = 'lowpass'; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(150, t + len);
  g.gain.setValueAtTime(vol * (type === 7 ? 1.6 : 1), t); g.gain.exponentialRampToValueAtTime(.001, t + len);
  n.connect(f).connect(g).connect(ac.destination); n.start(t); n.stop(t + len + .02);
  if (type === 1 || type === 5) tone('sawtooth', type === 5 ? 1800 : 1200, 200, type === 5 ? .25 : .08, vol * .15);   // Laser-Anteil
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
    draw(); hud(dt);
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
  findPath, startSector, enemyPts, turretPts,
};
}
