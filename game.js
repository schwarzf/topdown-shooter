// Grenzposten: taktischer 3-gegen-3-Arena-Shooter in schräger Draufsicht.
// Ein einziges Skript ohne Build-Schritt.
{
'use strict';

// ---------- Karte ----------
// Obere Hälfte (Team Rot startet oben); die untere entsteht durch Drehung um 180°.
// '#' Mauer, 'x' Kiste (zerstörbar), 'b' Busch, 'B' Spawn Rot, '.' Boden
const TOP = [
  '########################################',
  '#BBB....#.........#.......bbb..........#',
  '#BBB....#.........#......xx.......#....#',
  '#.......bb........#......xx.......#....#',
  '#.......#...xx.......bbb........###....#',
  '####..####..xx....##.####..####........#',
  '#bb................#..........##..###..#',
  '#bb.xx.....#.......#....xx.......bbb...#',
  '#...xx.....#....bb......xx.....xx......#',
  '#####......#####bb.............xx......#',
  '#................#.....####.......bb...#',
  '#..xx....bbb.....#.....#.........####..#',
  '#..xx..................#...xx..........#',
  '#........######.....bb....xx...........#',
];
const W = 40, H = 28, TS = 40, R = 15;
const WALL_H = 24, CRATE_H = 17;
const baseGrid = [], spawns = { A: [], B: [] }, floors = [];
{
  const rows = TOP.map(r => (r + '.'.repeat(W)).slice(0, W));
  for (let y = 0; y < 14; y++) rows[27 - y] = [...rows[y]].reverse().join('').replace(/B/g, 'A');
  for (let y = 0; y < H; y++) {
    baseGrid.push([]);
    for (let x = 0; x < W; x++) {
      let c = rows[y][x];
      if (x === 0 || y === 0 || x === W - 1 || y === H - 1) c = '#';
      baseGrid[y].push(c === '#' ? 1 : c === 'x' ? 2 : c === 'b' ? 3 : 0);
      if (c !== '#' && c !== 'x') floors.push({ x, y });
      if (c === 'A' || c === 'B') spawns[c].push({ x: (x + .5) * TS, y: (y + .5) * TS });
    }
  }
}
let grid = baseGrid.map(r => r.slice());
const solid = (tx, ty) => tx < 0 || ty < 0 || tx >= W || ty >= H || grid[ty][tx] === 1 || grid[ty][tx] === 2;
const solidAt = (x, y) => solid(Math.floor(x / TS), Math.floor(y / TS));
const tileAt = (x, y) => { const tx = Math.floor(x / TS), ty = Math.floor(y / TS); return tx < 0 || ty < 0 || tx >= W || ty >= H ? 1 : grid[ty][tx]; };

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
// Strahl durchs Raster (DDA): Abstand bis zur ersten Mauer oder Kiste
function cast(x, y, dx, dy, max) {
  let tx = Math.floor(x / TS), ty = Math.floor(y / TS);
  const sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1;
  const ddx = Math.abs(TS / dx), ddy = Math.abs(TS / dy);
  let tmx = dx > 0 ? ((tx + 1) * TS - x) / dx : dx < 0 ? (tx * TS - x) / dx : Infinity;
  let tmy = dy > 0 ? ((ty + 1) * TS - y) / dy : dy < 0 ? (ty * TS - y) / dy : Infinity;
  let t = 0;
  for (let i = 0; i < 200 && t < max; i++) {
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

// Wegfindung per Breitensuche (8 Richtungen, keine Eckenabkürzung)
function findPath(sx, sy, gx, gy) {
  if (solid(gx, gy) || solid(sx, sy)) return [];
  const prev = new Int16Array(W * H).fill(-1), q = [sy * W + sx];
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

// ---------- Klassen ----------
const CLASSES = {
  sturm: {
    name: 'Sturmschütze', role: 'Allrounder', desc: 'Feuerstoß mit drei Kugeln. Super: Granate, fliegt über Mauern und sprengt Kisten.',
    hp: 3600, speed: 190, reload: 1.3, cd: .42, fill: 3200, gun: 22,
    atk: { type: 'burst', n: 3, gap: .07, dmg: 400, range: 620, speed: 1150, spread: .045 },
    sup: { type: 'grenade', range: 520, radius: 115, dmg: 1500, flight: .75 },
  },
  breacher: {
    name: 'Breacher', role: 'Nahkampf', desc: 'Schrotladung mit sechs Kugeln, viel Leben. Super: Sturmangriff, rammt Gegner und Kisten.',
    hp: 5000, speed: 200, reload: 1.6, cd: .5, fill: 2900, gun: 18,
    atk: { type: 'spread', n: 6, cone: .42, dmg: 320, range: 340, speed: 950 },
    sup: { type: 'dash', range: 340, dmg: 1300 },
  },
  sniper: {
    name: 'Scharfschütze', role: 'Distanz', desc: 'Ein schneller, harter Schuss auf große Distanz. Super: Durchschlag, geht durch Mauern.',
    hp: 2700, speed: 182, reload: 2.0, cd: .6, fill: 2700, gun: 28,
    atk: { type: 'single', dmg: 1350, range: 980, speed: 1750, spread: 0 },
    sup: { type: 'pierce', range: 1300, dmg: 1900, speed: 2100 },
  },
  medic: {
    name: 'Sanitäter', role: 'Unterstützung', desc: 'Doppelschuss auf mittlere Distanz. Super: Heilfeld, heilt das eigene Team.',
    hp: 3200, speed: 192, reload: 1.2, cd: .42, fill: 2300, gun: 16,
    atk: { type: 'burst', n: 2, gap: .09, dmg: 400, range: 560, speed: 1050, spread: .05 },
    sup: { type: 'heal', range: 480, radius: 130, heal: 850, dur: 4, flight: .55 },
  },
};
const CLASS_IDS = Object.keys(CLASSES);
const MAX_AMMO = 3;

// ---------- Zustand ----------
const DIFF = [
  { react: .7,  aim: .16, lead: .3, super: .4 },
  { react: .42, aim: .09, lead: .65, super: .8 },
  { react: .26, aim: .045, lead: .9, super: 1 },
];
const ALLY = { react: .42, aim: .09, lead: .65, super: .8 };
const NAMES_A = ['Falke', 'Otter'], NAMES_B = ['Kobra', 'Wolf', 'Viper'];
const COL = { A: ['#3b7ddd', '#1f4f99', '#bcd4f6'], B: ['#d8453a', '#8f241d', '#f6c3bd'] };
const WIN_SCORE = 2, START_TIME = 3, GAS_START = 40, GAS_DUR = 45, GAS_DPS = 900;
const GAS_MAX = H * TS / 2 - 130;

let units = [], player = null, diff = 1, myClass = 'sturm', score = { A: 0, B: 0 }, round = 0;
let phase = 'menu', phaseT = 0, now = 0, roundStart = 0;
let shots = [], lobs = [], zones = [], fx = [], nums = [], decals = [], feed = [];
let cam = { x: W * TS / 2, y: H * TS / 2 };
let gasWarned = false;

function makeUnit(team, name, cls, isPlayer) {
  const c = CLASSES[cls];
  return { team, name, cls, c, isPlayer, x: 0, y: 0, a: 0, hp: c.hp, max: c.hp, alive: true,
    ammo: MAX_AMMO, ammoP: 0, cd: 0, sup: 0, lastCombat: -9, reveal: 0, faceT: 0, burst: null, dash: null, vx: 0, vy: 0, kills: 0,
    bot: isPlayer ? null : { path: [], goal: null, repath: 0, see: null, react: 0, last: null, lastT: -99, strafe: 1, strafeT: 0 } };
}

function newMatch() {
  score = { A: 0, B: 0 }; round = 0; feed = [];
  const pick = () => CLASS_IDS[Math.floor(Math.random() * CLASS_IDS.length)];
  player = makeUnit('A', 'Du', myClass, true);
  units = [player, ...NAMES_A.map(n => makeUnit('A', n, pick())), ...NAMES_B.map(n => makeUnit('B', n, pick()))];
  startRound();
}

function startRound() {
  round++; shots = []; lobs = []; zones = []; fx = []; nums = []; decals = [];
  grid = baseGrid.map(r => r.slice());
  gasWarned = false;
  const used = { A: 0, B: 0 };
  for (const u of units) {
    const sp = spawns[u.team][used[u.team]++ % spawns[u.team].length];
    Object.assign(u, { x: sp.x, y: sp.y, a: u.team === 'A' ? -Math.PI / 2 : Math.PI / 2, hp: u.max, alive: true,
      ammo: MAX_AMMO, ammoP: 0, cd: 0, sup: 0, reveal: 0, faceT: 0, burst: null, dash: null, vx: 0, vy: 0, lastCombat: -9 });
    if (u.bot) Object.assign(u.bot, { path: [], goal: null, repath: rnd(0, .5), see: null, last: null, lastT: -99 });
  }
  phase = 'start'; phaseT = START_TIME;
  cam.x = player.x; cam.y = player.y;
  showMsg(`Runde ${round}`, 1.8);
}

function endRound(winner) {
  if (phase !== 'live') return;
  phase = 'end'; phaseT = 3.4;
  if (winner) score[winner]++;
  showMsg(winner ? `${winner === 'A' ? 'Blau' : 'Rot'} holt die Runde` : 'Unentschieden', 3, winner);
}

// ---------- Kampf ----------
function spawnShot(u, ang, k, pierce) {
  const dx = Math.cos(ang), dy = Math.sin(ang);
  shots.push({ x: u.x + dx * (R + 4), y: u.y + dy * (R + 4), dx, dy, speed: k.speed, dmg: k.dmg, range: k.range,
    d: 0, team: u.team, owner: u, pierce: !!pierce, hits: pierce ? new Set() : null, r: pierce ? 9 : 4 });
}
function attack(u, ang) {
  if (phase !== 'live' || !u.alive || u.cd > 0 || u.ammo < 1 || u.dash) return false;
  const c = u.c, k = c.atk;
  u.ammo--; u.cd = c.cd; u.a = ang; u.faceT = .45; u.reveal = 1.2; u.lastCombat = now;
  if (k.type === 'burst') u.burst = { n: k.n, t: 0, ang };
  else if (k.type === 'spread') for (let i = 0; i < k.n; i++) spawnShot(u, ang + (i / (k.n - 1) - .5) * k.cone + rnd(-.03, .03), k);
  else spawnShot(u, ang, k);
  sound(k.type === 'spread' ? 3 : k.type === 'single' ? 5 : 1, u);
  heard(u);
  return true;
}
function useSuper(u, ang, d) {
  if (phase !== 'live' || !u.alive || u.sup < 1 || u.dash) return false;
  const s = u.c.sup;
  u.sup = 0; u.a = ang; u.faceT = .5; u.reveal = 1.5; u.lastCombat = now;
  const dx = Math.cos(ang), dy = Math.sin(ang);
  if (s.type === 'grenade' || s.type === 'heal') {
    const L = Math.max(60, Math.min(s.range, d == null ? s.range : d));
    lobs.push({ x0: u.x, y0: u.y, x1: u.x + dx * L, y1: u.y + dy * L, t: 0, T: s.flight, team: u.team, owner: u, kind: s.type });
    sound(6, u);
  } else if (s.type === 'dash') {
    u.dash = { dx, dy, left: s.range, hit: new Set() };
    sound(6, u);
  } else if (s.type === 'pierce') {
    spawnShot(u, ang, s, true); sound(5, u);
  }
  heard(u);
  return true;
}
function heard(u) {
  for (const o of units) {
    if (!o.bot || !o.alive || o.team === u.team || o.bot.see) continue;
    if (dist(o, u) < 800) { o.bot.last = { x: u.x, y: u.y }; o.bot.lastT = now; o.bot.repath = 0; }
  }
}
function damage(o, dmg, by) {
  if (!o.alive || phase !== 'live') return;
  dmg = Math.round(dmg);
  o.hp -= dmg; o.lastCombat = now; o.reveal = Math.max(o.reveal, 1);
  if (by) { by.sup = Math.min(1, by.sup + dmg / by.c.fill); by.lastCombat = now; }
  nums.push({ x: o.x + rnd(-10, 10), y: o.y - 40, txt: String(dmg), t: .9, col: by && by.team === 'A' ? '#fff1c9' : '#ffb3a8' });
  if (o.bot && by && !o.bot.see) { o.bot.last = { x: by.x, y: by.y }; o.bot.lastT = now; o.bot.repath = 0; }
  if (o.hp <= 0) {
    o.alive = false; o.hp = 0;
    decals.push({ x: o.x, y: o.y, team: o.team, a: o.a });
    fx.push({ x: o.x, y: o.y, r: 40, t: .4, T: .4, col: '255,230,180' });
    if (by && by !== o) { by.kills++; addFeed(by, o); }
    else feed.push({ t: now, by: 'Giftgas', bt: '', o: o.name, ot: o.team });
    if (o.isPlayer) showMsg(by ? `${by.name} hat dich erwischt` : 'Das Gas hat dich erwischt', 2.2, by && by.team);
  }
}
function heal(o, amt) {
  if (!o.alive || o.hp >= o.max) return;
  o.hp = Math.min(o.max, o.hp + amt);
}
function destroyCrates(x, y, r) {
  const x0 = Math.floor((x - r) / TS), x1 = Math.floor((x + r) / TS), y0 = Math.floor((y - r) / TS), y1 = Math.floor((y + r) / TS);
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
    if (tx < 1 || ty < 1 || tx >= W - 1 || ty >= H - 1 || grid[ty][tx] !== 2) continue;
    if (Math.hypot((tx + .5) * TS - x, (ty + .5) * TS - y) > r + TS * .5) continue;
    grid[ty][tx] = 0;
    for (let i = 0; i < 6; i++) fx.push({ x: (tx + .5) * TS + rnd(-12, 12), y: (ty + .5) * TS + rnd(-12, 12), r: rnd(6, 12), t: .5, T: .5, col: '176,122,62', chip: true });
  }
}
function explode(l) {
  if (l.kind === 'grenade') {
    const s = l.owner.c.sup;
    fx.push({ x: l.x1, y: l.y1, r: s.radius, t: .45, T: .45, col: '255,190,90' });
    for (const o of units) if (o.alive && o.team !== l.team && Math.hypot(o.x - l.x1, o.y - l.y1) < s.radius + R) damage(o, s.dmg, l.owner);
    destroyCrates(l.x1, l.y1, s.radius * .8);
    sound(7, { x: l.x1, y: l.y1 });
  } else {
    const s = l.owner.c.sup;
    zones.push({ x: l.x1, y: l.y1, r: s.radius, t: s.dur, team: l.team, heal: s.heal });
    sound(0, { x: l.x1, y: l.y1 });
  }
}

function moveUnit(u, vx, vy, dt) {
  u.vx = vx; u.vy = vy;
  const dx = vx * dt, dy = vy * dt;
  if (!hitsWall(u.x + dx, u.y, R)) u.x += dx;
  if (!hitsWall(u.x, u.y + dy, R)) u.y += dy;
}
function turnTo(u, target, rate, dt) {
  const d = angDiff(u.a, target), m = rate * dt;
  u.a += Math.abs(d) < m ? d : Math.sign(d) * m;
}
const inBush = u => tileAt(u.x, u.y) === 3;
// Wer im Busch steht, ist unsichtbar, außer ein Gegner ist ganz nah oder er hat gerade geschossen
function visibleTo(team, o) {
  if (o.team === team || !inBush(o) || o.reveal > 0) return true;
  for (const u of units) if (u.alive && u.team === team && dist(u, o) < 110) return true;
  return false;
}
function gasInset() {
  const t = now - roundStart;
  return phase === 'live' || phase === 'end' ? Math.max(0, Math.min(1, (t - GAS_START) / GAS_DUR)) * GAS_MAX : 0;
}
function inGas(x, y, g = gasInset()) { return g > 0 && (x < g || y < g || x > W * TS - g || y > H * TS - g); }

// Ziel für Auto-Zielen: nächster sichtbarer Gegner in Reichweite, mit Vorhalt
function autoAim(u, range, speed, lead = .8) {
  let best = null, bd = 1e9;
  for (const o of units) {
    if (!o.alive || o.team === u.team || !visibleTo(u.team, o)) continue;
    const d = dist(u, o);
    const score = d + (los(u, o) ? 0 : 400);
    if (d < range * 1.1 && score < bd) { bd = score; best = o; }
  }
  if (!best) return null;
  const d = dist(u, best), t = speed ? d / speed * lead : 0;
  const px = best.x + best.vx * t, py = best.y + best.vy * t;
  return { a: Math.atan2(py - u.y, px - u.x), d: Math.hypot(px - u.x, py - u.y), o: best };
}

// ---------- Bots ----------
function pickGoal(u) {
  const g = gasInset() + 2 * TS + GAS_MAX * .3 * (now - roundStart > GAS_START - 8 ? 1 : 0);
  for (let i = 0; i < 30; i++) {
    const f = floors[Math.floor(Math.random() * floors.length)];
    const px = (f.x + .5) * TS, py = (f.y + .5) * TS;
    if (inGas(px, py, g)) continue;
    const ahead = u.team === 'A' ? py < H * TS * .62 : py > H * TS * .38;
    if (ahead || i > 15) return f;
  }
  return { x: W >> 1, y: H >> 1 };
}
function followPath(u, speed, dt) {
  const b = u.bot;
  while (b.path.length && Math.hypot(b.path[0].x - u.x, b.path[0].y - u.y) < 12) b.path.shift();
  if (!b.path.length) { moveUnit(u, 0, 0, dt); return false; }
  const n = b.path[0], dx = n.x - u.x, dy = n.y - u.y, d = Math.hypot(dx, dy);
  moveUnit(u, dx / d * speed, dy / d * speed, dt);
  return true;
}
function pathTo(u, x, y, every) {
  const b = u.bot;
  if (b.repath > 0 && b.path.length) return;
  b.path = findPath(Math.floor(u.x / TS), Math.floor(u.y / TS), Math.floor(x / TS), Math.floor(y / TS));
  b.repath = every;
}
function botUpdate(u, dt) {
  const b = u.bot, p = u.team === 'A' ? ALLY : DIFF[diff], c = u.c;
  const speed = c.speed;
  b.repath -= dt;
  let target = null, best = 1e9;
  for (const o of units) {
    if (!o.alive || o.team === u.team || !visibleTo(u.team, o)) continue;
    const d = dist(u, o);
    if (d < 950 && d < best) { best = d; target = o; }
  }
  // Gas meiden
  if (inGas(u.x, u.y, gasInset() + 30)) {
    pathTo(u, W * TS / 2, H * TS / 2, .8);
    followPath(u, speed, dt);
    if (target && los(u, target) && best < c.atk.range) { const aim = autoAim(u, c.atk.range, c.atk.speed, p.lead); if (aim) attack(u, aim.a + rnd(-p.aim, p.aim)); }
    return;
  }
  if (target) {
    if (b.see !== target) { b.see = target; b.react = p.react * rnd(.7, 1.3); }
    b.last = { x: target.x, y: target.y }; b.lastT = now;
    b.react -= dt;
    const clear = los(u, target);
    const low = u.hp < u.max * .35 && u.sup < 1;
    const want = c.atk.type === 'spread' ? 200 : c.atk.range * .75;
    const ang = Math.atan2(target.y - u.y, target.x - u.x);
    if (low && best < c.atk.range * 1.2) {
      // zurückziehen und heilen
      const away = { x: u.x - Math.cos(ang) * 200, y: u.y - Math.sin(ang) * 200 };
      if (!hitsWall(away.x, away.y, R)) moveUnit(u, -Math.cos(ang) * speed, -Math.sin(ang) * speed, dt);
      else { const sp = spawns[u.team][0]; pathTo(u, sp.x, sp.y, 1); followPath(u, speed, dt); }
    } else if (!clear || best > want) {
      pathTo(u, target.x, target.y, .7); followPath(u, speed, dt);
    } else {
      b.strafeT -= dt;
      if (b.strafeT <= 0) { b.strafe = Math.random() < .5 ? -1 : 1; b.strafeT = rnd(.4, 1.1); }
      const back = best < want * .5 && c.atk.type !== 'spread' ? -.6 : 0;
      moveUnit(u, (-Math.sin(ang) * b.strafe + Math.cos(ang) * back) * speed * .8, (Math.cos(ang) * b.strafe + Math.sin(ang) * back) * speed * .8, dt);
    }
    if (b.react <= 0) {
      if (clear && best < c.atk.range * .97 && (u.ammo >= 2 || u.hp < u.max * .6 || best < c.atk.range * .6 || Math.random() < dt * 1.5)) {
        const aim = autoAim(u, c.atk.range, c.atk.speed, p.lead);
        if (aim && aim.o === target) attack(u, aim.a + rnd(-p.aim, p.aim));
      }
      if (u.sup >= 1 && Math.random() < p.super * dt * 3) botSuper(u, target, best, clear, p);
    }
  } else {
    b.see = null;
    if (b.last && now - b.lastT < 6) pathTo(u, b.last.x, b.last.y, 1.5);
    else {
      if (!b.goal || !b.path.length || b.repath <= -3) { b.goal = pickGoal(u); b.repath = 0; }
      pathTo(u, (b.goal.x + .5) * TS, (b.goal.y + .5) * TS, 4);
    }
    if (!followPath(u, speed, dt)) { b.last = null; b.goal = null; }
  }
  if (u.faceT <= 0) {
    const m = Math.hypot(u.vx, u.vy);
    if (target) turnTo(u, Math.atan2(target.y - u.y, target.x - u.x), 9, dt);
    else if (m > 5) turnTo(u, Math.atan2(u.vy, u.vx), 9, dt);
  }
}
function botSuper(u, target, d, clear, p) {
  const s = u.c.sup;
  if (s.type === 'heal') {
    let best = null;
    for (const o of units) if (o.alive && o.team === u.team && o.hp < o.max * .6 && dist(u, o) < s.range && (!best || o.hp / o.max < best.hp / best.max)) best = o;
    if (best) useSuper(u, Math.atan2(best.y - u.y, best.x - u.x), dist(u, best));
    return;
  }
  if (d > s.range) return;
  if (s.type === 'dash' && !clear) return;
  const aim = autoAim(u, s.range, s.type === 'pierce' ? s.speed : s.type === 'grenade' ? d / s.flight : 0, p.lead);
  if (aim) useSuper(u, aim.a + rnd(-p.aim, p.aim) * .5, aim.d);
}

// ---------- Eingabe ----------
const keys = {}, mouse = { x: 0, y: 0, down: false, right: false, seen: false };
const sticks = { move: null, atk: null, sup: null };
const STICK = 60, DEAD = .28;
let touchMode = matchMedia('(pointer: coarse)').matches;
const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
const atkPos = () => ({ x: cw - 105 - safeR(), y: ch - 100 });
const supPos = () => ({ x: cw - 225 - safeR(), y: ch - 62 });
const safeR = () => Math.min(40, Math.max(0, (cw - innerWidth) + 0));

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
  if (s.type === 'heal') { useSuper(player, player.a, 0); return; }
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
  moveUnit(u, mx * u.c.speed, my * u.c.speed, dt);
  // Blickrichtung: beim Zielen zum Ziel, sonst in Laufrichtung
  const A = stickVec(sticks.atk), S = stickVec(sticks.sup);
  if (A.m >= DEAD) u.a = Math.atan2(A.y, A.x);
  else if (S.m >= DEAD) u.a = Math.atan2(S.y, S.x);
  else if (!touchMode && mouse.seen && (mouse.down || mouse.right || keys.e)) { const w = cursorWorld(); u.a = Math.atan2(w.y - u.y, w.x - u.x); }
  else if (u.faceT <= 0 && m > .1) turnTo(u, Math.atan2(my, mx), 14, dt);
  if (!touchMode && mouse.down && mouse.seen) { const w = cursorWorld(); attack(u, Math.atan2(w.y - u.y, w.x - u.x)); }
}

// ---------- Spielschleife ----------
function update(dt) {
  now += dt;
  if (phase === 'menu' || phase === 'over') return;
  const g = gasInset();
  for (const u of units) {
    if (!u.alive) continue;
    u.cd = Math.max(0, u.cd - dt); u.faceT -= dt; u.reveal -= dt;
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
      for (const o of units) if (o.alive && o.team !== u.team && !u.dash.hit.has(o) && dist(o, u) < R * 2.4) {
        u.dash.hit.add(o); damage(o, u.c.sup.dmg, u);
        const kx = o.x + u.dash.dx * 50, ky = o.y + u.dash.dy * 50;
        if (!hitsWall(kx, ky, R)) { o.x = kx; o.y = ky; }
      }
      if (u.dash.left <= 0) u.dash = null;
    }
    if (inGas(u.x, u.y, g)) { u.gasT = (u.gasT || 0) + dt; if (u.gasT > .5) { u.gasT = 0; damage(u, GAS_DPS * .5, null); } }
  }
  if (phase === 'start' || phase === 'live' || phase === 'end') {
    playerUpdate(dt);
    for (const u of units) if (u.bot && u.alive && !u.dash) {
      if (phase === 'start') u.vx = u.vy = 0; else botUpdate(u, dt);
    }
    for (let i = 0; i < units.length; i++) for (let j = i + 1; j < units.length; j++) {
      const a = units[i], b = units[j];
      if (!a.alive || !b.alive) continue;
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
      if (d > 0 && d < R * 2) {
        const push = (R * 2 - d) / 2, nx = dx / d * push, ny = dy / d * push;
        if (!hitsWall(a.x - nx, a.y - ny, R)) { a.x -= nx; a.y -= ny; }
        if (!hitsWall(b.x + nx, b.y + ny, R)) { b.x += nx; b.y += ny; }
      }
    }
  }
  // Projektile
  for (const s of shots) {
    const len = s.speed * dt, n = Math.ceil(len / 8);
    for (let i = 0; i < n && !s.dead; i++) {
      s.x += s.dx * len / n; s.y += s.dy * len / n; s.d += len / n;
      if (s.d > s.range) { s.dead = true; break; }
      if (!s.pierce && solidAt(s.x, s.y)) { s.dead = true; fx.push({ x: s.x, y: s.y, r: 8, t: .15, T: .15, col: '255,230,170' }); break; }
      for (const o of units) {
        if (!o.alive || o.team === s.team) continue;
        if (Math.hypot(o.x - s.x, o.y - s.y) > R + s.r) continue;
        if (s.pierce) { if (s.hits.has(o)) continue; s.hits.add(o); damage(o, s.dmg, s.owner); }
        else { damage(o, s.dmg, s.owner); s.dead = true; break; }
      }
    }
  }
  shots = shots.filter(s => !s.dead);
  for (const l of lobs) { l.t += dt; if (l.t >= l.T) { l.dead = true; explode(l); } }
  lobs = lobs.filter(l => !l.dead);
  for (const z of zones) {
    z.t -= dt;
    for (const o of units) if (o.team === z.team && o.alive && Math.hypot(o.x - z.x, o.y - z.y) < z.r) heal(o, z.heal * dt);
  }
  zones = zones.filter(z => z.t > 0);
  for (const f of fx) f.t -= dt;
  fx = fx.filter(f => f.t > 0);
  for (const n of nums) { n.t -= dt; n.y -= 30 * dt; }
  nums = nums.filter(n => n.t > 0);
  feed = feed.filter(f => now - f.t < 6);

  phaseT -= dt;
  if (phase === 'start' && phaseT <= 0) { phase = 'live'; roundStart = now; showMsg('Los!', .9); }
  else if (phase === 'live') {
    if (!gasWarned && now - roundStart > GAS_START) { gasWarned = true; showMsg('Giftgas zieht heran!', 2); }
    const a = units.some(u => u.alive && u.team === 'A'), b = units.some(u => u.alive && u.team === 'B');
    if (!a || !b) endRound(a ? 'A' : b ? 'B' : null);
  } else if (phase === 'end' && phaseT <= 0) {
    if (score.A >= WIN_SCORE || score.B >= WIN_SCORE) gameOver();
    else startRound();
  }
}

// ---------- Darstellung ----------
let dpr = 1, cw = 0, ch = 0, scale = 1;
function resize() {
  dpr = Math.min(2, devicePixelRatio || 1);
  cw = innerWidth; ch = innerHeight;
  cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
  scale = Math.max(.45, Math.min(Math.max(cw, ch) / 1150, Math.min(cw, ch) / 520));
}
addEventListener('resize', resize); resize();

// Boden einmal vorzeichnen
const ground = document.createElement('canvas');
{
  ground.width = W * TS; ground.height = H * TS;
  const g = ground.getContext('2d');
  const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const h = hash(x, y);
    g.fillStyle = `hsl(${38 + h * 6},${38 + h * 8}%,${60 + h * 6}%)`;
    g.fillRect(x * TS, y * TS, TS, TS);
    g.fillStyle = 'rgba(90,60,25,.10)';
    for (let i = 0; i < 5; i++) g.fillRect(x * TS + hash(x + i, y) * TS, y * TS + hash(x, y + i) * TS, 2, 2);
    g.strokeStyle = 'rgba(110,80,40,.12)'; g.strokeRect(x * TS + .5, y * TS + .5, TS - 1, TS - 1);
    if (baseGrid[y][x] === 3) { g.fillStyle = 'rgba(70,80,30,.35)'; g.fillRect(x * TS, y * TS, TS, TS); }
  }
  for (const [t, c] of [['A', 'rgba(59,125,221,.2)'], ['B', 'rgba(216,69,58,.2)']]) {
    g.fillStyle = c;
    for (const s of spawns[t]) g.fillRect(s.x - TS / 2, s.y - TS / 2, TS, TS);
  }
}
const hash2 = (x, y) => { const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return s - Math.floor(s); };

function drawWall(c, x, y) {
  const px = x * TS, py = y * TS;
  c.fillStyle = '#3e342b'; c.fillRect(px, py + TS - WALL_H, TS, WALL_H);
  c.fillStyle = 'rgba(0,0,0,.18)';
  c.fillRect(px, py + TS - WALL_H + 11, TS, 1);
  c.fillRect(px + ((y % 2) ? 12 : 26), py + TS - WALL_H, 1, 11);
  c.fillRect(px + ((y % 2) ? 28 : 8), py + TS - WALL_H + 12, 1, 12);
  c.fillStyle = '#6f5e4d'; c.fillRect(px, py - WALL_H, TS, TS);
  c.fillStyle = '#7f6d5a'; c.fillRect(px + 3, py - WALL_H + 3, TS - 6, TS - 6);
  c.strokeStyle = 'rgba(40,30,20,.35)'; c.lineWidth = 1;
  c.beginPath(); c.moveTo(px + 3, py - WALL_H + TS / 2); c.lineTo(px + TS - 3, py - WALL_H + TS / 2); c.stroke();
}
function drawCrate(c, x, y) {
  const px = x * TS + 2, py = y * TS, w = TS - 4;
  c.fillStyle = '#6a4320'; c.fillRect(px, py + TS - CRATE_H, w, CRATE_H);
  c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(px, py + TS - CRATE_H + 8, w, 2);
  c.fillStyle = '#7a4f24'; c.fillRect(px, py - CRATE_H + 2, w, w);
  c.fillStyle = '#b07a3e'; c.fillRect(px + 3, py - CRATE_H + 5, w - 6, w - 6);
  c.strokeStyle = '#7a4f24'; c.lineWidth = 3; c.beginPath();
  c.moveTo(px + 4, py - CRATE_H + 6); c.lineTo(px + w - 4, py - CRATE_H + w - 2);
  c.moveTo(px + w - 4, py - CRATE_H + 6); c.lineTo(px + 4, py - CRATE_H + w - 2); c.stroke();
}
function drawBush(c, x, y) {
  const px = x * TS, py = y * TS;
  for (let i = 0; i < 4; i++) {
    const ox = 8 + (i % 2) * 22 + hash2(x, y + i) * 6, oy = 8 + (i >> 1) * 20 + hash2(x + i, y) * 6;
    c.fillStyle = '#4f5a24'; c.beginPath(); c.arc(px + ox, py + oy - 4, 15, 0, 7); c.fill();
    c.fillStyle = '#6f7d33'; c.beginPath(); c.arc(px + ox - 2, py + oy - 8, 11, 0, 7); c.fill();
    c.fillStyle = '#8c9a45'; c.beginPath(); c.arc(px + ox - 4, py + oy - 11, 5, 0, 7); c.fill();
  }
}

function drawUnit(c, u, alpha) {
  const k = u.c;
  c.globalAlpha = alpha;
  c.fillStyle = 'rgba(30,18,6,.32)'; c.beginPath(); c.ellipse(u.x, u.y + 2, 16, 9, 0, 0, 7); c.fill();
  c.save(); c.translate(u.x, u.y - 12); c.rotate(u.a);
  const [main, dark, light] = COL[u.team];
  c.fillStyle = '#1c1c1c'; c.fillRect(6, 3, k.gun + 8, 5);
  c.fillStyle = '#3a3a3a'; c.fillRect(6, 3, 8, 5);
  c.fillStyle = dark; c.beginPath(); c.ellipse(0, 0, 12, 16, 0, 0, 7); c.fill();
  c.fillStyle = main; c.beginPath(); c.ellipse(0, 0, 10, 14, 0, 0, 7); c.fill();
  c.fillStyle = '#e0b48a'; c.beginPath(); c.arc(10, 6, 3.5, 0, 7); c.fill();
  c.fillStyle = dark; c.beginPath(); c.arc(1, 0, 8, 0, 7); c.fill();
  c.fillStyle = light; c.beginPath(); c.arc(2.5, -1.5, 2.6, 0, 7); c.fill();
  // Klassenabzeichen
  c.fillStyle = '#f3ead6';
  if (u.cls === 'medic') { c.fillRect(-6, -1.5, 5, 3); c.fillRect(-5, -2.5, 3, 5); }
  if (u.cls === 'breacher') { c.fillStyle = dark; c.fillRect(-12, -10, 4, 20); }
  if (u.cls === 'sniper') { c.fillStyle = '#5b6b3a'; c.beginPath(); c.arc(1, 0, 8, 0, 7); c.fill(); c.fillStyle = light; c.beginPath(); c.arc(2.5, -1.5, 2.2, 0, 7); c.fill(); }
  c.restore();
  // Lebensbalken und Zahl
  const bw = 46, by = u.y - 50;
  const col = u.isPlayer ? '#63d15a' : u.team === 'A' ? '#4e9bf0' : '#ef5a4c';
  c.fillStyle = 'rgba(15,12,9,.75)'; c.fillRect(u.x - bw / 2 - 2, by - 2, bw + 4, 9);
  c.fillStyle = col; c.fillRect(u.x - bw / 2, by, bw * u.hp / u.max, 5);
  c.font = '700 12px "Chakra Petch",sans-serif'; c.textAlign = 'center';
  c.lineWidth = 3; c.strokeStyle = 'rgba(15,12,9,.8)'; c.fillStyle = '#fff';
  c.strokeText(Math.ceil(u.hp), u.x, by - 4); c.fillText(Math.ceil(u.hp), u.x, by - 4);
  if (u.isPlayer) {
    for (let i = 0; i < MAX_AMMO; i++) {
      const sx = u.x - bw / 2 + i * (bw / MAX_AMMO), sw = bw / MAX_AMMO - 2;
      c.fillStyle = 'rgba(15,12,9,.75)'; c.fillRect(sx, by + 8, sw, 5);
      const f = i < u.ammo ? 1 : i === u.ammo ? u.ammoP : 0;
      c.fillStyle = i < u.ammo ? '#ffb23e' : '#9a6a2a'; c.fillRect(sx, by + 8, sw * f, 5);
    }
    if (u.sup >= 1) { c.strokeStyle = `rgba(255,214,64,${.5 + .4 * Math.sin(now * 8)})`; c.lineWidth = 3; c.beginPath(); c.ellipse(u.x, u.y + 2, 21, 12, 0, 0, 7); c.stroke(); }
  }
  c.globalAlpha = 1;
}

// Zielhilfe auf dem Boden
function drawAim(c, u, kind, ang, m) {
  const k = kind === 'atk' ? u.c.atk : u.c.sup, dx = Math.cos(ang), dy = Math.sin(ang);
  c.save();
  c.fillStyle = kind === 'atk' ? 'rgba(255,255,255,.22)' : 'rgba(255,214,64,.3)';
  c.strokeStyle = kind === 'atk' ? 'rgba(255,255,255,.5)' : 'rgba(255,214,64,.7)';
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
    c.beginPath(); c.rect(R, -wd / 2, L - R, wd); c.fill(); c.stroke();
  }
  c.restore();
}

function viewUnit() {
  if (player && player.alive) return player;
  return units.find(u => u.team === 'A' && u.alive) || player;
}

function draw() {
  const v = player ? viewUnit() : null;
  let tx = W * TS / 2 + Math.cos(now * .1) * 300, ty = H * TS / 2 + Math.sin(now * .13) * 160;
  if (v) { tx = v.x; ty = v.y - 20; }
  const k = phase === 'menu' ? .02 : .14;
  cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k;
  const hw = cw / 2 / scale, hh = ch / 2 / scale, mw = W * TS, mh = H * TS;
  cam.x = hw * 2 < mw ? Math.max(hw, Math.min(mw - hw, cam.x)) : mw / 2;
  cam.y = hh * 2 < mh + WALL_H ? Math.max(hh - WALL_H, Math.min(mh - hh, cam.y)) : mh / 2;

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#15120e'; ctx.fillRect(0, 0, cv.width, cv.height);
  const s = scale * dpr;
  ctx.setTransform(s, 0, 0, s, (cw / 2 - cam.x * scale) * dpr, (ch / 2 - cam.y * scale) * dpr);
  ctx.drawImage(ground, 0, 0);
  const c0 = Math.max(0, Math.floor((cam.x - hw) / TS) - 1), c1 = Math.min(W - 1, Math.floor((cam.x + hw) / TS) + 1);
  const r0 = Math.max(0, Math.floor((cam.y - hh) / TS) - 1), r1 = Math.min(H - 1, Math.floor((cam.y + hh + WALL_H) / TS) + 1);
  // Schatten der Mauern und Kisten
  ctx.fillStyle = 'rgba(40,25,10,.25)';
  for (let y = r0; y <= r1; y++) for (let x = c0; x <= c1; x++) if (grid[y][x] === 1 || grid[y][x] === 2) ctx.fillRect(x * TS + 6, y * TS + 6, TS, TS);
  for (const d of decals) {
    ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(d.a);
    ctx.fillStyle = 'rgba(120,20,15,.4)'; ctx.beginPath(); ctx.ellipse(-4, 0, 20, 14, 0, 0, 7); ctx.fill();
    ctx.fillStyle = COL[d.team][1]; ctx.globalAlpha = .7;
    ctx.beginPath(); ctx.ellipse(-2, 0, 13, 9, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(-12, 0, 6, 0, 7); ctx.fill();
    ctx.globalAlpha = 1; ctx.restore();
  }
  for (const z of zones) {
    ctx.fillStyle = `rgba(120,230,120,${.18 + .06 * Math.sin(now * 6)})`; ctx.strokeStyle = 'rgba(150,255,150,.6)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, 7); ctx.fill(); ctx.stroke();
  }
  // Zielhilfen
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
  // Zeilenweise zeichnen, damit Mauern Figuren dahinter verdecken
  const byRow = {};
  for (const u of units) {
    if (!u.alive) continue;
    if (v && !visibleTo(v.team, u)) continue;
    (byRow[Math.floor(u.y / TS)] ||= []).push(u);
  }
  for (let y = r0; y <= r1; y++) {
    for (let x = c0; x <= c1; x++) {
      const t = grid[y][x];
      if (t === 1) drawWall(ctx, x, y); else if (t === 2) drawCrate(ctx, x, y); else if (t === 3) drawBush(ctx, x, y);
    }
    for (const u of byRow[y] || []) drawUnit(ctx, u, inBush(u) ? (u.team === (v ? v.team : 'A') ? .6 : .85) : 1);
  }
  // Projektile
  for (const sh of shots) {
    ctx.strokeStyle = sh.pierce ? 'rgba(255,214,64,.6)' : sh.team === 'A' ? 'rgba(255,236,170,.55)' : 'rgba(255,190,150,.55)';
    ctx.lineWidth = sh.pierce ? 6 : 3; ctx.beginPath();
    ctx.moveTo(sh.x - sh.dx * 18, sh.y - 12 - sh.dy * 18); ctx.lineTo(sh.x, sh.y - 12); ctx.stroke();
    ctx.fillStyle = sh.pierce ? '#ffd640' : '#fff4d0'; ctx.beginPath(); ctx.arc(sh.x, sh.y - 12, sh.pierce ? 6 : 3.5, 0, 7); ctx.fill();
  }
  for (const l of lobs) {
    const f = l.t / l.T, x = l.x0 + (l.x1 - l.x0) * f, y = l.y0 + (l.y1 - l.y0) * f, h = Math.sin(Math.PI * f) * 90;
    ctx.fillStyle = 'rgba(30,18,6,.3)'; ctx.beginPath(); ctx.ellipse(x, y, 8, 5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = l.kind === 'heal' ? '#8fe07c' : '#3d4a2a'; ctx.beginPath(); ctx.arc(x, y - 12 - h, 7, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 1.5; ctx.stroke();
  }
  for (const f of fx) {
    const p = 1 - f.t / f.T;
    if (f.chip) { ctx.fillStyle = `rgba(${f.col},${f.t / f.T})`; ctx.fillRect(f.x - 3, f.y - 10 - p * 20, 6, 6); continue; }
    ctx.fillStyle = `rgba(${f.col},${.55 * (1 - p)})`; ctx.beginPath(); ctx.arc(f.x, f.y - 6, f.r * (.4 + .6 * p), 0, 7); ctx.fill();
  }
  // Giftgas
  const g = gasInset();
  if (g > 0) {
    ctx.fillStyle = `rgba(130,175,40,${.38 + .05 * Math.sin(now * 3)})`;
    ctx.fillRect(-40, -80, mw + 80, g + 80); ctx.fillRect(-40, mh - g, mw + 80, g + 80);
    ctx.fillRect(-40, g, g + 40, mh - 2 * g); ctx.fillRect(mw - g, g, g + 40, mh - 2 * g);
    ctx.strokeStyle = 'rgba(190,240,80,.8)'; ctx.lineWidth = 3; ctx.strokeRect(g, g, mw - 2 * g, mh - 2 * g);
  }
  ctx.font = '700 17px "Chakra Petch",sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 4;
  for (const n of nums) {
    ctx.globalAlpha = Math.min(1, n.t * 2.5);
    ctx.strokeStyle = 'rgba(20,10,5,.85)'; ctx.strokeText(n.txt, n.x, n.y); ctx.fillStyle = n.col; ctx.fillText(n.txt, n.x, n.y);
  }
  ctx.globalAlpha = 1;

  // Steuerung auf dem Bildschirm
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (player && player.alive && phase !== 'menu' && phase !== 'over') {
    if (touchMode) {
      const mv = sticks.move || { ox: 110, oy: ch - 110 }, mvv = stickVec(sticks.move);
      ring(mv.ox, mv.oy, STICK, sticks.move ? .5 : .22, '#f3ead6');
      knob(mv.ox + mvv.x * STICK, mv.oy + mvv.y * STICK, 26, sticks.move ? .55 : .25, '#f3ead6');
      const ap = atkPos(), av = stickVec(sticks.atk);
      ring(ap.x, ap.y, STICK, .45, '#ff8f6a');
      knob(ap.x + av.x * STICK, ap.y + av.y * STICK, 30, .8, player.ammo >= 1 ? '#ef5a3c' : '#6b3a30');
      const sp = supPos(), sv = stickVec(sticks.sup), ready = player.sup >= 1;
      ctx.globalAlpha = .85; ctx.strokeStyle = '#2b261f'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(sp.x, sp.y, 36, 0, 7); ctx.stroke();
      ctx.strokeStyle = '#ffd640'; ctx.beginPath(); ctx.arc(sp.x, sp.y, 36, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * player.sup); ctx.stroke();
      knob(sp.x + sv.x * 36, sp.y + sv.y * 36, 24, ready ? .6 + .3 * Math.sin(now * 8) : .3, ready ? '#ffd640' : '#7a6a3a');
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#1d1914'; ctx.font = '700 12px "Chakra Petch",sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('SUPER', sp.x + sv.x * 36, sp.y + sv.y * 36 + 4);
    } else {
      const bx = cw / 2, by = ch - 26;
      ctx.fillStyle = 'rgba(18,16,13,.8)'; ctx.fillRect(bx - 110, by - 12, 220, 22);
      ctx.fillStyle = '#ffd640'; ctx.fillRect(bx - 106, by - 8, 212 * player.sup, 14);
      ctx.fillStyle = player.sup >= 1 ? '#1d1914' : '#f3ead6'; ctx.font = '700 13px "Chakra Petch",sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(player.sup >= 1 ? 'Super bereit · Rechtsklick oder E' : `Super ${Math.floor(player.sup * 100)} %`, bx, by + 4);
    }
  }
}
function ring(x, y, r, a, col) { ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
function knob(x, y, r, a, col) { ctx.globalAlpha = a; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }

// ---------- HUD und Menüs ----------
const $ = id => document.getElementById(id);
let msgTimer = 0;
function showMsg(t, dur, team) {
  const m = $('msg'); m.textContent = t; m.style.color = team === 'A' ? '#8db8f5' : team === 'B' ? '#f29a91' : '#f3ead6';
  m.classList.add('on'); clearTimeout(msgTimer); msgTimer = setTimeout(() => m.classList.remove('on'), dur * 1000);
}
function addFeed(by, o) { feed.push({ t: now, by: by.name, bt: by.team, o: o.name, ot: o.team }); }
let hudT = 0, feedKey = '';
function hud(dt) {
  hudT -= dt; if (hudT > 0) return; hudT = .1;
  const key = feed.map(f => f.t).join();
  if (key !== feedKey) {
    feedKey = key;
    const box = $('feed'); box.textContent = '';
    for (const f of feed.slice(-4)) {
      const d = document.createElement('div');
      const a = document.createElement('span'); a.className = f.bt === 'A' ? 'a' : f.bt === 'B' ? 'b' : ''; a.textContent = f.by;
      const b = document.createElement('span'); b.className = f.ot === 'A' ? 'a' : 'b'; b.textContent = f.o;
      d.append(a, ' › ', b); box.append(d);
    }
  }
  if (!player) return;
  const pip = n => '●'.repeat(n) + '○'.repeat(Math.max(0, WIN_SCORE - n));
  $('sa').textContent = pip(score.A); $('sb').textContent = pip(score.B);
  const tm = $('timer');
  if (phase === 'start') { tm.textContent = `Start ${Math.ceil(phaseT)}`; tm.classList.remove('gas'); }
  else {
    const left = Math.ceil(GAS_START - (now - roundStart));
    if (phase === 'live' && left > 0) { tm.textContent = `Gas ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`; tm.classList.remove('gas'); }
    else { tm.textContent = 'Giftgas'; tm.classList.add('gas'); }
  }
}

// Menü: Klasse und Schwierigkeit
$('bStart').addEventListener('click', () => { initAudio(); $('menu').classList.remove('on'); newMatch(); });
{
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem('grenzposten') || '{}'); } catch {}
  if (CLASSES[saved.cls]) myClass = saved.cls;
  if (DIFF[saved.diff]) diff = saved.diff;
  $('classes').innerHTML = CLASS_IDS.map(id => {
    const c = CLASSES[id];
    return `<button data-c="${id}"><b>${c.name}</b><span class="role">${c.role} · ${c.hp}</span></button>`;
  }).join('');
  const mark = () => {
    document.querySelectorAll('#classes [data-c]').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === myClass));
    document.querySelectorAll('#diffs [data-d]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.d === diff));
    const cd = $('cdesc'); if (cd) cd.textContent = CLASSES[myClass].desc;
    try { localStorage.setItem('grenzposten', JSON.stringify({ cls: myClass, diff })); } catch {}
  };
  $('classes').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) { myClass = b.dataset.c; mark(); } });
  $('diffs').addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (b) { diff = +b.dataset.d; mark(); } });
  mark();
}
function gameOver() {
  phase = 'over';
  const won = score.A > score.B;
  $('overT').textContent = won ? 'Sieg für Blau' : 'Rot gewinnt';
  $('overP').textContent = `Endstand ${score.A} : ${score.B}. Deine Abschüsse: ${player.kills}.`;
  $('over').classList.add('on');
}
$('bAgain').addEventListener('click', () => { $('over').classList.remove('on'); newMatch(); });
$('bMenu').addEventListener('click', () => { $('over').classList.remove('on'); phase = 'menu'; player = null; units = []; $('menu').classList.add('on'); });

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
function sound(type, src) {
  if (!ac || ac.state !== 'running') return;
  const v = viewUnit();
  const d = v ? Math.hypot(src.x - v.x, src.y - v.y) : 0;
  const vol = Math.max(0, 1 - d / 1300) * .3;
  if (vol < .01) return;
  const t = ac.currentTime, g = ac.createGain(), f = ac.createBiquadFilter();
  if (type === 0 || type === 6) { // Heilen / Super
    const o = ac.createOscillator(); o.type = type === 6 ? 'square' : 'sine';
    o.frequency.setValueAtTime(type === 6 ? 330 : 660, t); o.frequency.exponentialRampToValueAtTime(type === 6 ? 880 : 990, t + .15);
    g.gain.setValueAtTime(vol * .5, t); g.gain.exponentialRampToValueAtTime(.001, t + .22);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .25); return;
  }
  const len = { 1: .1, 3: .28, 5: .4, 7: .6 }[type], freq = { 1: 2600, 3: 1200, 5: 900, 7: 500 }[type];
  const n = ac.createBufferSource(); n.buffer = noise;
  f.type = 'lowpass'; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(150, t + len);
  g.gain.setValueAtTime(vol * (type === 7 ? 1.6 : 1), t); g.gain.exponentialRampToValueAtTime(.001, t + len);
  n.connect(f).connect(g).connect(ac.destination); n.start(t); n.stop(t + len + .02);
}

// ---------- Neuladen der Seite überstehen ----------
const hot = window.claude && window.claude.hot;
if (hot) hot.snapshot(() => (player && phase !== 'menu' && phase !== 'over') ? { diff, cls: myClass, score } : {});

function start(data) {
  if (data && data.score && DIFF[data.diff] && CLASSES[data.cls]) {
    diff = data.diff; myClass = data.cls;
    $('menu').classList.remove('on');
    newMatch();
    score = { A: Math.min(WIN_SCORE - 1, +data.score.A || 0), B: Math.min(WIN_SCORE - 1, +data.score.B || 0) };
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
window.__grenzposten = { get phase() { return phase; }, get score() { return score; }, get units() { return units; }, findPath, spawns, floors };
}
