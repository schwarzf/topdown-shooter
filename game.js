// Grenzposten: taktischer Top-down-Shooter. Ein einziges Skript ohne Build-Schritt.
{
'use strict';

// ---------- Karte ----------
// Obere Hälfte; die untere entsteht durch Drehung um 180°, damit beide Seiten fair sind.
// '#' Mauer, 'x' Kiste, 'A' Spawn Blau, '.' Boden
const TOP = [
  '########################################',
  '#AAA....#.........#....................#',
  '#AAA....#.........#......xx.......#....#',
  '#.................#......xx.......#....#',
  '#.......#...xx..................###....#',
  '####..####..xx....##.####..####........#',
  '#..................#..........##..###..#',
  '#...xx.....#.......#....xx.............#',
  '#...xx.....#............xx.....xx......#',
  '#####......#####...............xx......#',
  '#................#.....####............#',
  '#..xx............#.....#.........####..#',
  '#..xx..................#...xx..........#',
  '#........######...........xx...........#',
];
const W = 40, H = 28, TS = 40, R = 14;
const grid = [], spawns = { A: [], B: [] }, floors = [];
{
  const rows = TOP.map(r => (r + '.'.repeat(W)).slice(0, W));
  for (let y = 0; y < 14; y++) rows[27 - y] = [...rows[y]].reverse().join('').replace(/A/g, 'B');
  for (let y = 0; y < H; y++) {
    grid.push([]);
    for (let x = 0; x < W; x++) {
      let c = rows[y][x];
      if (x === 0 || y === 0 || x === W - 1 || y === H - 1) c = '#';
      grid[y].push(c === '#' ? 1 : c === 'x' ? 2 : 0);
      if (c !== '#' && c !== 'x') floors.push({ x, y });
      if (c === 'A' || c === 'B') spawns[c].push({ x: (x + .5) * TS, y: (y + .5) * TS });
    }
  }
}
const solid = (tx, ty) => tx < 0 || ty < 0 || tx >= W || ty >= H || grid[ty][tx] > 0;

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
const FOV = 1.0; // halber Sichtwinkel in Radiant
const NEAR = 72; // Rundum-Wahrnehmung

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

// ---------- Waffen ----------
const WEAPONS = {
  pistol:  { name: 'Pistole',        dmg: 25, rate: .26, mag: 12, res: 36, spread: .035, range: 900,  reload: 1.5, price: 0,    pellets: 1, speed: 1,   len: 12, snd: 1 },
  smg:     { name: 'Maschinenpistole', dmg: 21, rate: .085, mag: 30, res: 90, spread: .065, range: 850, reload: 2.1, price: 1250, pellets: 1, speed: .98, len: 16, snd: 2 },
  shotgun: { name: 'Schrotflinte',   dmg: 15, rate: .85, mag: 7,  res: 28, spread: .15,  range: 480,  reload: 2.6, price: 1800, pellets: 8, speed: .94, len: 20, snd: 3 },
  rifle:   { name: 'Sturmgewehr',    dmg: 33, rate: .11, mag: 30, res: 90, spread: .04,  range: 1200, reload: 2.4, price: 2700, pellets: 1, speed: .92, len: 22, snd: 4 },
  sniper:  { name: 'Präzisionsgewehr', dmg: 110, rate: 1.4, mag: 5, res: 20, spread: .004, range: 1800, reload: 3.0, price: 4200, pellets: 1, speed: .84, len: 28, snd: 5 },
};
const SHOP = ['smg', 'shotgun', 'rifle', 'sniper'];
const ARMOR_PRICE = 650;
const slot = id => ({ id, mag: WEAPONS[id].mag, res: WEAPONS[id].res });

// ---------- Zustand ----------
const DIFF = [
  { n: 3, react: .6,  aim: .14, turn: 5 },
  { n: 4, react: .38, aim: .085, turn: 7 },
  { n: 5, react: .24, aim: .05, turn: 10 },
];
const ALLY = { react: .4, aim: .08, turn: 7 };
const NAMES_A = ['Falke', 'Otter'], NAMES_B = ['Kobra', 'Wolf', 'Viper', 'Luchs', 'Hyäne'];
const COL = { A: ['#3b7ddd', '#1f4f99', '#bcd4f6'], B: ['#d8453a', '#8f241d', '#f6c3bd'] };
const WIN_SCORE = 8, BUY_TIME = 9, ROUND_TIME = 115;

let units = [], player = null, diff = 1, score = { A: 0, B: 0 }, round = 0;
let phase = 'menu', phaseT = 0, now = 0;
let tracers = [], decals = [], feed = [], flashes = [];
let cam = { x: W * TS / 2, y: H * TS / 2 };
let lastWinner = null;

function makeUnit(team, name, isPlayer) {
  return { team, name, isPlayer, x: 0, y: 0, a: 0, hp: 100, armor: 0, alive: true, money: 800,
    slots: [null, slot('pistol')], cur: 1, cool: 0, reloadT: 0, kills: 0,
    bot: isPlayer ? null : { path: [], goal: null, repath: 0, see: null, react: 0, last: null, lastT: -99, err: 0, strafe: 1, strafeT: 0, look: 0 } };
}
const wep = u => u.slots[u.cur];
const W_ = u => WEAPONS[wep(u).id];

function newMatch(d) {
  diff = d; score = { A: 0, B: 0 }; round = 0; feed = [];
  player = makeUnit('A', 'Du', true);
  units = [player, ...NAMES_A.map(n => makeUnit('A', n)), ...NAMES_B.slice(0, DIFF[d].n).map(n => makeUnit('B', n))];
  startRound();
}

function startRound() {
  round++; tracers = []; decals = []; flashes = [];
  const used = { A: 0, B: 0 };
  for (const u of units) {
    if (!u.alive) { u.slots = [null, slot('pistol')]; u.cur = 1; u.armor = 0; }
    else for (const s of u.slots) if (s) { s.mag = WEAPONS[s.id].mag; s.res = Math.max(s.res, WEAPONS[s.id].res); }
    const sp = spawns[u.team][used[u.team]++ % spawns[u.team].length];
    u.x = sp.x + rnd(-4, 4); u.y = sp.y + rnd(-4, 4);
    u.a = u.team === 'A' ? Math.PI / 4 : -Math.PI * .75;
    u.hp = 100; u.alive = true; u.cool = 0; u.reloadT = 0;
    if (u.bot) { Object.assign(u.bot, { path: [], goal: null, repath: rnd(0, 1), see: null, last: null, lastT: -99 }); botBuy(u); }
  }
  phase = 'buy'; phaseT = BUY_TIME;
  showMsg(`Runde ${round}`, 1.6);
  openBuy(true);
}

function endRound(winner, why) {
  if (phase !== 'live') return;
  phase = 'end'; phaseT = 3.6; lastWinner = winner;
  score[winner]++;
  for (const u of units) u.money = Math.min(16000, u.money + (u.team === winner ? 3000 : 1900));
  showMsg(`${winner === 'A' ? 'Blau' : 'Rot'} gewinnt die Runde${why ? ' · ' + why : ''}`, 3.2, winner);
  closeBuy();
}

function buy(u, item) {
  if (item === 'armor') {
    if (u.money < ARMOR_PRICE || u.armor >= 100) return false;
    u.money -= ARMOR_PRICE; u.armor = 100; return true;
  }
  const w = WEAPONS[item];
  if (u.money < w.price || (u.slots[0] && u.slots[0].id === item)) return false;
  u.money -= w.price; u.slots[0] = slot(item); u.cur = 0; u.reloadT = 0; return true;
}
function botBuy(u) {
  const m = u.money, p = u.slots[0] && u.slots[0].id;
  if (!p || p === 'smg' || p === 'shotgun') {
    if (m >= 4200 + ARMOR_PRICE && Math.random() < .2) buy(u, 'sniper');
    else if (m >= 2700) buy(u, 'rifle');
    else if (m >= 1800 && Math.random() < .35) buy(u, 'shotgun');
    else if (m >= 1250 && !p) buy(u, 'smg');
  }
  if (u.money >= ARMOR_PRICE && u.armor < 50) buy(u, 'armor');
  u.cur = u.slots[0] ? 0 : 1;
}

// ---------- Kampf ----------
function fire(u) {
  const s = wep(u), w = WEAPONS[s.id];
  if (u.cool > 0 || u.reloadT > 0 || phase !== 'live') return;
  if (s.mag <= 0) { startReload(u); return; }
  s.mag--; u.cool = w.rate;
  const moving = Math.hypot(u.vx || 0, u.vy || 0) > 40;
  const spread = w.spread * (moving ? 1.9 : 1) + (u.bot ? u.bot.err : 0);
  const mx = u.x + Math.cos(u.a) * (R + w.len), my = u.y + Math.sin(u.a) * (R + w.len);
  flashes.push({ x: mx, y: my, a: u.a, t: .06 });
  for (let p = 0; p < w.pellets; p++) {
    const a = u.a + rnd(-spread, spread);
    const dx = Math.cos(a), dy = Math.sin(a);
    let dist = cast(u.x, u.y, dx, dy, w.range), hit = null;
    for (const o of units) {
      if (!o.alive || o.team === u.team) continue;
      const vx = o.x - u.x, vy = o.y - u.y, pr = vx * dx + vy * dy;
      if (pr <= 0 || pr > dist + R) continue;
      const perp2 = vx * vx + vy * vy - pr * pr;
      if (perp2 > R * R) continue;
      const t = pr - Math.sqrt(R * R - perp2);
      if (t < dist) { dist = t; hit = o; }
    }
    tracers.push({ x1: mx, y1: my, x2: u.x + dx * dist, y2: u.y + dy * dist, t: .09, team: u.team });
    if (hit) {
      const falloff = w.pellets > 1 ? Math.max(.35, 1 - dist / w.range) : 1;
      damage(hit, w.dmg * falloff, u);
    }
  }
  sound(w.snd, u);
  // Gegner in der Nähe hören den Schuss
  for (const o of units) {
    if (!o.bot || !o.alive || o.team === u.team || o.bot.see) continue;
    if (Math.hypot(o.x - u.x, o.y - u.y) < 750) { o.bot.last = { x: u.x, y: u.y }; o.bot.lastT = now; o.bot.repath = 0; }
  }
}
function damage(o, dmg, by) {
  if (o.armor > 0) {
    const absorb = Math.min(o.armor, dmg * .45);
    o.armor -= absorb; dmg -= absorb;
  }
  o.hp -= dmg;
  decals.push({ x: o.x + rnd(-8, 8), y: o.y + rnd(-8, 8), r: rnd(3, 6) });
  if (o.bot && !o.bot.see) { o.bot.last = { x: by.x, y: by.y }; o.bot.lastT = now; o.bot.repath = 0; o.bot.look = Math.atan2(by.y - o.y, by.x - o.x); }
  if (o.hp <= 0 && o.alive) {
    o.alive = false; o.hp = 0; by.kills++; by.money = Math.min(16000, by.money + 300);
    decals.push({ x: o.x, y: o.y, r: 14, body: o.team, a: o.a });
    addFeed(by, o);
    if (o.isPlayer) showMsg(`${by.name} hat dich erwischt`, 2.2, by.team);
  }
}
function startReload(u) {
  const s = wep(u), w = WEAPONS[s.id];
  if (u.reloadT > 0 || s.mag >= w.mag || s.res <= 0) {
    if (s.mag <= 0 && s.res <= 0 && u.cur === 0) u.cur = 1;
    return;
  }
  u.reloadT = w.reload;
}
function swap(u) {
  if (!u.slots[0]) return;
  u.cur = u.cur === 0 ? 1 : 0; u.reloadT = 0; u.cool = Math.max(u.cool, .25);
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
function sees(u, o) {
  const dx = o.x - u.x, dy = o.y - u.y, d = Math.hypot(dx, dy);
  if (d > 1400) return false;
  if (d > NEAR && Math.abs(angDiff(u.a, Math.atan2(dy, dx))) > FOV) return false;
  return los(u, o);
}

// ---------- Bots ----------
function pickGoal(u) {
  const enemy = u.team === 'A' ? 'B' : 'A';
  if (Math.random() < .45) {
    const sp = spawns[enemy][Math.floor(Math.random() * spawns[enemy].length)];
    return { x: Math.floor(sp.x / TS), y: Math.floor(sp.y / TS) };
  }
  // Zufälliges Bodenfeld, bevorzugt auf der Hälfte des Gegners
  for (let i = 0; i < 20; i++) {
    const f = floors[Math.floor(Math.random() * floors.length)];
    const far = u.team === 'A' ? f.x + f.y > 30 : f.x + f.y < 37;
    if (far || i > 10) return f;
  }
  return floors[0];
}
function botUpdate(u, dt) {
  const b = u.bot, p = u.team === 'A' ? ALLY : DIFF[diff];
  const speed = 175 * W_(u).speed;
  let target = null, best = 1e9;
  for (const o of units) {
    if (!o.alive || o.team === u.team) continue;
    const d = Math.hypot(o.x - u.x, o.y - u.y);
    if (d < best && sees(u, o)) { best = d; target = o; }
  }
  if (target) {
    if (b.see !== target) { b.see = target; b.react = p.react * rnd(.7, 1.3); b.err = p.aim * rnd(1.2, 2.2); }
    b.last = { x: target.x, y: target.y }; b.lastT = now;
    b.err = Math.max(p.aim * .35, b.err * Math.exp(-dt * 1.4));
    const want = Math.atan2(target.y - u.y, target.x - u.x);
    turnTo(u, want, p.turn, dt);
    b.react -= dt;
    if (wep(u).mag <= 0) startReload(u);
    if (b.react <= 0 && Math.abs(angDiff(u.a, want)) < .14 && best < W_(u).range) fire(u);
    // seitlich ausweichen
    b.strafeT -= dt;
    if (b.strafeT <= 0) { b.strafe = Math.random() < .5 ? -1 : 1; b.strafeT = rnd(.35, 1); if (Math.random() < .3) b.strafe = 0; }
    const sniper = wep(u).id === 'sniper';
    const sx = -Math.sin(want) * b.strafe, sy = Math.cos(want) * b.strafe;
    let fx = 0, fy = 0;
    if (wep(u).id === 'shotgun' && best > 260) { fx = Math.cos(want); fy = Math.sin(want); }
    const k = sniper ? .25 : .55;
    moveUnit(u, (sx * k + fx * .6) * speed, (sy * k + fy * .6) * speed, dt);
    return;
  }
  b.see = null;
  if (wep(u).mag < WEAPONS[wep(u).id].mag * .5) startReload(u);
  if (wep(u).mag <= 0 && wep(u).res <= 0 && u.cur === 0) u.cur = 1;
  // Ziel: zuletzt gesehener / gehörter Gegner, sonst erkunden
  b.repath -= dt;
  const tx = Math.floor(u.x / TS), ty = Math.floor(u.y / TS);
  if (b.repath <= 0 || !b.path.length) {
    let g;
    if (b.last && now - b.lastT < 7) g = { x: Math.floor(b.last.x / TS), y: Math.floor(b.last.y / TS) };
    else { if (!b.goal || (b.goal.x === tx && b.goal.y === ty) || Math.random() < .25) b.goal = pickGoal(u); g = b.goal; }
    b.path = findPath(tx, ty, g.x, g.y);
    b.repath = rnd(2.5, 4);
    if (!b.path.length) { b.goal = null; b.last = null; }
  }
  if (b.path.length) {
    const n = b.path[0], dx = n.x - u.x, dy = n.y - u.y, d = Math.hypot(dx, dy);
    if (d < 12) { b.path.shift(); if (!b.path.length) { b.last = null; b.goal = null; } }
    else {
      moveUnit(u, dx / d * speed, dy / d * speed, dt);
      const lookAhead = Math.atan2(dy, dx);
      turnTo(u, now - b.lastT < 2 && b.last ? Math.atan2(b.last.y - u.y, b.last.x - u.x) : lookAhead, p.turn * .7, dt);
    }
  } else {
    moveUnit(u, 0, 0, dt);
    turnTo(u, b.look, 3, dt);
    if (Math.random() < dt * .6) b.look = u.a + rnd(-2, 2);
  }
}

// ---------- Eingabe ----------
const keys = {}, mouse = { x: 0, y: 0, down: false, seen: false };
const sticks = { L: null, R: null };
const STICK = 62;
let touchMode = matchMedia('(pointer: coarse)').matches;
const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
const fog = document.createElement('canvas'), fctx = fog.getContext('2d');
function setTouch(on) { touchMode = on; document.body.classList.toggle('touch', on); }
setTouch(touchMode);

addEventListener('keydown', e => {
  const k = e.key.toLowerCase(); keys[k] = true;
  if (phase === 'menu' || phase === 'over') return;
  if (k === 'r' && player.alive) startReload(player);
  if ((k === 'q' || k === '1' || k === '2') && player.alive) swap(player);
  if (k === 'b') toggleBuy();
  if (k === 'escape') closeBuy();
});
addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; mouse.down = false; sticks.L = sticks.R = null; });

cv.addEventListener('pointerdown', e => {
  initAudio();
  if (e.pointerType === 'touch') {
    setTouch(true);
    const side = e.clientX < innerWidth / 2 ? 'L' : 'R';
    if (!sticks[side]) sticks[side] = { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: e.clientX, y: e.clientY };
  } else {
    if (touchMode && e.pointerType === 'mouse') setTouch(false);
    mouse.down = e.button === 0; mouse.x = e.clientX; mouse.y = e.clientY; mouse.seen = true;
  }
  try { cv.setPointerCapture(e.pointerId); } catch {}
});
cv.addEventListener('pointermove', e => {
  for (const s of ['L', 'R']) if (sticks[s] && sticks[s].id === e.pointerId) { sticks[s].x = e.clientX; sticks[s].y = e.clientY; }
  if (e.pointerType !== 'touch') { mouse.x = e.clientX; mouse.y = e.clientY; mouse.seen = true; }
});
const release = e => {
  for (const s of ['L', 'R']) if (sticks[s] && sticks[s].id === e.pointerId) sticks[s] = null;
  if (e.pointerType !== 'touch') mouse.down = false;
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

function playerUpdate(dt) {
  const u = player;
  if (!u.alive) return;
  let mx = 0, my = 0;
  if (keys.w || keys.arrowup) my -= 1;
  if (keys.s || keys.arrowdown) my += 1;
  if (keys.a || keys.arrowleft) mx -= 1;
  if (keys.d || keys.arrowright) mx += 1;
  const L = stickVec(sticks.L);
  if (L.m > .12) { mx = L.x; my = L.y; }
  const m = Math.hypot(mx, my);
  if (m > 1) { mx /= m; my /= m; }
  const speed = 185 * W_(u).speed;
  if (phase === 'buy') { mx = 0; my = 0; }
  moveUnit(u, mx * speed, my * speed, dt);

  let shooting = false;
  const Rv = stickVec(sticks.R);
  if (touchMode) {
    if (Rv.m > .2) u.a = Math.atan2(Rv.y, Rv.x);
    else if (L.m > .3) turnTo(u, Math.atan2(L.y, L.x), 6, dt);
    shooting = Rv.m > .78;
  } else if (mouse.seen) {
    const sp = toScreen(u.x, u.y);
    u.a = Math.atan2(mouse.y - sp.y, mouse.x - sp.x);
    shooting = mouse.down;
  }
  if (shooting && !buyOpen) fire(u);
}

// ---------- Spielschleife ----------
function update(dt) {
  now += dt;
  for (const u of units) {
    u.cool = Math.max(0, u.cool - dt);
    if (u.reloadT > 0) {
      u.reloadT -= dt;
      if (u.reloadT <= 0) {
        u.reloadT = 0;
        const s = wep(u), w = WEAPONS[s.id], need = Math.min(w.mag - s.mag, s.res);
        s.mag += need; s.res -= need;
      }
    }
  }
  if (phase === 'buy' || phase === 'live' || phase === 'end') {
    playerUpdate(dt);
    for (const u of units) if (u.bot && u.alive) {
      if (phase === 'buy') { u.vx = u.vy = 0; turnTo(u, u.a + .2 * Math.sin(now + u.x), 1, dt); }
      else botUpdate(u, dt);
    }
    // Einheiten auseinanderschieben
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
  phaseT -= dt;
  if (phase === 'buy' && phaseT <= 0) { phase = 'live'; phaseT = ROUND_TIME; closeBuy(); showMsg('Los!', 1, null); }
  else if (phase === 'live') {
    const aliveA = units.filter(u => u.alive && u.team === 'A').length, aliveB = units.filter(u => u.alive && u.team === 'B').length;
    if (!aliveB) endRound('A', 'alle Gegner ausgeschaltet');
    else if (!aliveA) endRound('B', 'Team Blau ausgeschaltet');
    else if (phaseT <= 0) endRound(aliveA > aliveB ? 'A' : 'B', 'Zeit abgelaufen');
  } else if (phase === 'end' && phaseT <= 0) {
    if (score.A >= WIN_SCORE || score.B >= WIN_SCORE) gameOver();
    else startRound();
  }
  for (const t of tracers) t.t -= dt;
  tracers = tracers.filter(t => t.t > 0);
  for (const f of flashes) f.t -= dt;
  flashes = flashes.filter(f => f.t > 0);
  if (decals.length > 160) decals.splice(0, decals.length - 160);
  feed = feed.filter(f => now - f.t < 6);
}

// ---------- Darstellung ----------
let dpr = 1, cw = 0, ch = 0, scale = 1;
function resize() {
  dpr = Math.min(2, devicePixelRatio || 1);
  cw = innerWidth; ch = innerHeight;
  cv.width = fog.width = Math.round(cw * dpr); cv.height = fog.height = Math.round(ch * dpr);
  scale = Math.max(.55, Math.min(1.6, Math.min(cw, ch) / 640));
}
addEventListener('resize', resize); resize();
const toScreen = (x, y) => ({ x: (x - cam.x) * scale + cw / 2, y: (y - cam.y) * scale + ch / 2 });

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
  }
  for (const [t, c] of [['A', 'rgba(59,125,221,.18)'], ['B', 'rgba(216,69,58,.18)']]) {
    g.fillStyle = c;
    for (const s of spawns[t]) g.fillRect(s.x - TS / 2, s.y - TS / 2, TS, TS);
  }
  g.fillStyle = 'rgba(40,25,10,.28)';
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (grid[y][x]) g.fillRect(x * TS + 7, y * TS + 7, TS, TS);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const v = grid[y][x], px = x * TS, py = y * TS;
    if (v === 1) {
      g.fillStyle = '#4a3f35'; g.fillRect(px, py, TS, TS);
      g.fillStyle = '#6a5a4a'; g.fillRect(px + 2, py + 2, TS - 4, TS - 4);
      g.strokeStyle = 'rgba(30,22,16,.45)'; g.lineWidth = 1;
      g.beginPath(); g.moveTo(px + 2, py + TS / 2); g.lineTo(px + TS - 2, py + TS / 2);
      g.moveTo(px + TS / 3 + (y % 2) * 8, py + 2); g.lineTo(px + TS / 3 + (y % 2) * 8, py + TS / 2);
      g.moveTo(px + TS * .7 - (y % 2) * 8, py + TS / 2); g.lineTo(px + TS * .7 - (y % 2) * 8, py + TS - 2); g.stroke();
    } else if (v === 2) {
      g.fillStyle = '#7a4f24'; g.fillRect(px + 1, py + 1, TS - 2, TS - 2);
      g.fillStyle = '#b07a3e'; g.fillRect(px + 4, py + 4, TS - 8, TS - 8);
      g.strokeStyle = '#7a4f24'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(px + 5, py + 5); g.lineTo(px + TS - 5, py + TS - 5); g.moveTo(px + TS - 5, py + 5); g.lineTo(px + 5, py + TS - 5); g.stroke();
    }
  }
}

function drawUnit(u, c) {
  const w = WEAPONS[wep(u).id];
  c.save(); c.translate(u.x, u.y);
  c.fillStyle = 'rgba(30,18,6,.3)'; c.beginPath(); c.ellipse(4, 5, 15, 15, 0, 0, 7); c.fill();
  c.rotate(u.a);
  const [main, dark, light] = COL[u.team];
  c.fillStyle = '#1c1c1c'; c.fillRect(6, 3, w.len + 8, 5);
  c.fillStyle = '#3a3a3a'; c.fillRect(6, 3, 8, 5);
  c.fillStyle = dark; c.beginPath(); c.ellipse(0, 0, 11, 15, 0, 0, 7); c.fill();
  c.fillStyle = main; c.beginPath(); c.ellipse(0, 0, 9, 13, 0, 0, 7); c.fill();
  c.fillStyle = '#e0b48a'; c.beginPath(); c.arc(10, 6, 3.5, 0, 7); c.fill();
  c.fillStyle = dark; c.beginPath(); c.arc(1, 0, 7.5, 0, 7); c.fill();
  c.fillStyle = light; c.beginPath(); c.arc(2.5, -1.5, 2.5, 0, 7); c.fill();
  c.restore();
  if (u.reloadT > 0) {
    c.strokeStyle = '#f3ead6'; c.lineWidth = 2.5; c.beginPath();
    c.arc(u.x, u.y, 20, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - u.reloadT / w.reload)); c.stroke();
  }
  if (!u.isPlayer && u.team === 'A') {
    c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(u.x - 14, u.y - 26, 28, 4);
    c.fillStyle = '#8fe07c'; c.fillRect(u.x - 14, u.y - 26, 28 * u.hp / 100, 4);
  }
}

function viewUnit() {
  if (player && player.alive) return player;
  return units.find(u => u.team === 'A' && u.alive) || player;
}

function draw() {
  const v = phase === 'menu' ? null : viewUnit();
  // Kamera
  let tx = W * TS / 2 + Math.cos(now * .1) * 300, ty = H * TS / 2 + Math.sin(now * .13) * 160;
  if (v) {
    tx = v.x; ty = v.y;
    if (v === player && player.alive) {
      const look = touchMode ? 90 : Math.min(160, Math.hypot(mouse.x - cw / 2, mouse.y - ch / 2) * .3 / scale);
      tx += Math.cos(v.a) * look; ty += Math.sin(v.a) * look;
    }
  }
  const k = phase === 'menu' ? .02 : .15;
  cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k;
  const hw = cw / 2 / scale, hh = ch / 2 / scale, mw = W * TS, mh = H * TS;
  cam.x = hw * 2 < mw ? Math.max(hw, Math.min(mw - hw, cam.x)) : mw / 2;
  cam.y = hh * 2 < mh ? Math.max(hh, Math.min(mh - hh, cam.y)) : mh / 2;

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#15120e'; ctx.fillRect(0, 0, cv.width, cv.height);
  const s = scale * dpr;
  ctx.setTransform(s, 0, 0, s, (cw / 2 - cam.x * scale) * dpr, (ch / 2 - cam.y * scale) * dpr);
  ctx.drawImage(ground, 0, 0);
  for (const d of decals) {
    if (d.body) {
      ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(d.a);
      ctx.fillStyle = 'rgba(120,20,15,.45)'; ctx.beginPath(); ctx.ellipse(-4, 0, 20, 14, 0, 0, 7); ctx.fill();
      ctx.fillStyle = COL[d.body][1]; ctx.globalAlpha = .75;
      ctx.beginPath(); ctx.ellipse(-2, 0, 13, 9, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(-12, 0, 6, 0, 7); ctx.fill();
      ctx.globalAlpha = 1; ctx.restore();
    } else { ctx.fillStyle = 'rgba(130,20,15,.5)'; ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 7); ctx.fill(); }
  }
  for (const u of units) {
    if (!u.alive) continue;
    if (v && u.team !== v.team && !sees(v, u)) continue;
    drawUnit(u, ctx);
  }
  for (const t of tracers) {
    ctx.strokeStyle = t.team === 'A' ? `rgba(255,236,170,${t.t * 9})` : `rgba(255,200,150,${t.t * 9})`;
    ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(t.x1, t.y1); ctx.lineTo(t.x2, t.y2); ctx.stroke();
  }
  for (const f of flashes) {
    ctx.fillStyle = 'rgba(255,220,120,.9)'; ctx.beginPath(); ctx.arc(f.x, f.y, 6, 0, 7); ctx.fill();
  }

  // Sichtkegel: alles außerhalb wird abgedunkelt
  if (v) {
    fctx.setTransform(1, 0, 0, 1, 0, 0);
    fctx.globalCompositeOperation = 'source-over';
    fctx.clearRect(0, 0, fog.width, fog.height);
    fctx.fillStyle = 'rgba(10,9,8,.66)'; fctx.fillRect(0, 0, fog.width, fog.height);
    fctx.setTransform(s, 0, 0, s, (cw / 2 - cam.x * scale) * dpr, (ch / 2 - cam.y * scale) * dpr);
    fctx.globalCompositeOperation = 'destination-out';
    fctx.fillStyle = '#000';
    fctx.beginPath(); fctx.moveTo(v.x, v.y);
    const N = 110;
    for (let i = 0; i <= N; i++) {
      const a = v.a - FOV + (2 * FOV * i) / N, dx = Math.cos(a), dy = Math.sin(a);
      const d = cast(v.x, v.y, dx, dy, 1400) + 8;
      fctx.lineTo(v.x + dx * d, v.y + dy * d);
    }
    fctx.closePath(); fctx.fill();
    fctx.beginPath(); fctx.arc(v.x, v.y, NEAR, 0, 7); fctx.fill();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(fog, 0, 0);
  }

  // Joysticks
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (touchMode && (phase === 'buy' || phase === 'live' || phase === 'end') && player.alive) {
    const ghost = [{ ox: 110, oy: ch - 120 }, { ox: cw - 110, oy: ch - 120 }];
    ['L', 'R'].forEach((k, i) => {
      const st = sticks[k] || ghost[i], vv = stickVec(sticks[k]);
      ctx.globalAlpha = sticks[k] ? .55 : .25;
      ctx.strokeStyle = '#f3ead6'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(st.ox, st.oy, STICK, 0, 7); ctx.stroke();
      if (k === 'R') { ctx.globalAlpha *= .6; ctx.beginPath(); ctx.arc(st.ox, st.oy, STICK * .78, 0, 7); ctx.setLineDash([4, 6]); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = sticks[k] ? .55 : .25; }
      ctx.fillStyle = k === 'R' && vv.m > .78 ? '#ff8f7f' : '#f3ead6';
      ctx.beginPath(); ctx.arc(st.ox + vv.x * STICK, st.oy + vv.y * STICK, 26, 0, 7); ctx.fill();
      ctx.globalAlpha = 1;
    });
  }
  // Fadenkreuz am Computer
  if (!touchMode && mouse.seen && player && player.alive && phase !== 'menu') {
    ctx.strokeStyle = '#f3ead6'; ctx.lineWidth = 2;
    const g = 6 + (Math.hypot(player.vx || 0, player.vy || 0) > 40 ? 6 : 0);
    ctx.beginPath();
    ctx.moveTo(mouse.x - g - 7, mouse.y); ctx.lineTo(mouse.x - g, mouse.y);
    ctx.moveTo(mouse.x + g, mouse.y); ctx.lineTo(mouse.x + g + 7, mouse.y);
    ctx.moveTo(mouse.x, mouse.y - g - 7); ctx.lineTo(mouse.x, mouse.y - g);
    ctx.moveTo(mouse.x, mouse.y + g); ctx.lineTo(mouse.x, mouse.y + g + 7);
    ctx.stroke();
  }
}

// ---------- HUD und Menüs ----------
const $ = id => document.getElementById(id);
let msgTimer = 0;
function showMsg(t, dur, team) {
  const m = $('msg'); m.textContent = t; m.style.color = team === 'A' ? '#8db8f5' : team === 'B' ? '#f29a91' : '#f3ead6';
  m.classList.add('on'); clearTimeout(msgTimer); msgTimer = setTimeout(() => m.classList.remove('on'), dur * 1000);
}
function addFeed(by, o) { feed.push({ t: now, by: by.name, bt: by.team, o: o.name, ot: o.team, w: WEAPONS[wep(by).id].name }); renderFeed(); }
function renderFeed() {
  const box = $('feed'); box.textContent = '';
  for (const f of feed.slice(-5)) {
    const d = document.createElement('div');
    const a = document.createElement('span'); a.className = f.bt === 'A' ? 'a' : 'b'; a.textContent = f.by;
    const b = document.createElement('span'); b.className = f.ot === 'A' ? 'a' : 'b'; b.textContent = f.o;
    d.append(a, ` › ${f.w} › `, b); box.append(d);
  }
}
let hudT = 0, feedLen = 0;
function hud(dt) {
  hudT -= dt; if (hudT > 0) return; hudT = .1;
  if (feed.length !== feedLen) { feedLen = feed.length; renderFeed(); }
  if (!player) return;
  $('sa').textContent = score.A; $('sb').textContent = score.B;
  const t = Math.max(0, Math.ceil(phaseT));
  $('timer').textContent = phase === 'buy' ? `Kauf ${t}` : `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  $('money').textContent = '$' + player.money;
  const v = viewUnit(), s = wep(v);
  $('hp').textContent = Math.ceil(v.hp); $('ar').textContent = Math.ceil(v.armor);
  $('wname').textContent = (v === player ? '' : v.name + ' · ') + WEAPONS[s.id].name;
  $('ammo').textContent = `${s.mag} / ${s.res}`;
  if (buyOpen) { $('buyT').textContent = phase === 'buy' ? `· noch ${t} s` : ''; renderShop(); }
}

let buyOpen = false;
function renderShop() {
  $('buyM').textContent = `Guthaben: $${player.money}`;
  const items = [...SHOP.map(id => ({ id, name: WEAPONS[id].name, price: WEAPONS[id].price, own: player.slots[0] && player.slots[0].id === id })),
    { id: 'armor', name: 'Schutzweste', price: ARMOR_PRICE, own: player.armor >= 100 }];
  const box = $('shop');
  if (box.children.length !== items.length) {
    box.innerHTML = items.map(i => `<button data-buy="${i.id}"><span>${i.name}</span><small>$${i.price}</small></button>`).join('');
  }
  items.forEach((i, n) => {
    const b = box.children[n];
    b.disabled = phase !== 'buy' || i.own || player.money < i.price;
    b.classList.toggle('own', i.own);
  });
}
$('shop').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || phase !== 'buy') return;
  if (buy(player, b.dataset.buy)) { sound(0, player); renderShop(); hudT = 0; }
});
function openBuy(auto) { if (phase !== 'buy' || !player || !player.alive) return; buyOpen = true; $('buy').classList.add('on'); renderShop(); hudT = 0; }
function closeBuy() { buyOpen = false; $('buy').classList.remove('on'); }
function toggleBuy() { buyOpen ? closeBuy() : openBuy(); }
$('bClose').addEventListener('click', closeBuy);
$('buy').addEventListener('click', e => { if (e.target.id === 'buy') closeBuy(); });
$('bBuy').addEventListener('click', toggleBuy);
$('bSwap').addEventListener('click', () => player && player.alive && swap(player));
$('bRel').addEventListener('click', () => player && player.alive && startReload(player));

document.querySelectorAll('#menu [data-d]').forEach(b => b.addEventListener('click', () => {
  initAudio(); $('menu').classList.remove('on'); newMatch(+b.dataset.d);
}));
function gameOver() {
  phase = 'over';
  const won = score.A > score.B;
  $('overT').textContent = won ? 'Sieg für Blau' : 'Rot gewinnt';
  $('overP').textContent = `Endstand ${score.A} : ${score.B}. Deine Abschüsse: ${player.kills}.`;
  $('over').classList.add('on');
}
$('bAgain').addEventListener('click', () => { $('over').classList.remove('on'); newMatch(diff); });
$('bMenu').addEventListener('click', () => { $('over').classList.remove('on'); phase = 'menu'; player = null; units = []; $('menu').classList.add('on'); });

// ---------- Klang ----------
let ac = null, noise = null;
function initAudio() {
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      noise = ac.createBuffer(1, ac.sampleRate * .5, ac.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state === 'suspended') ac.resume().catch(() => {});
  } catch { ac = null; }
}
function sound(type, src) {
  if (!ac || ac.state !== 'running') return;
  const v = viewUnit();
  const dist = v ? Math.hypot(src.x - v.x, src.y - v.y) : 0;
  const vol = Math.max(0, 1 - dist / 1300) * .35;
  if (vol < .01) return;
  const t = ac.currentTime, g = ac.createGain(), f = ac.createBiquadFilter();
  if (type === 0) { // Kaufen
    const o = ac.createOscillator(); o.frequency.setValueAtTime(660, t); o.frequency.setValueAtTime(990, t + .07);
    g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .18);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .2); return;
  }
  const len = [0, .12, .08, .3, .14, .45][type], freq = [0, 2600, 3200, 1200, 1900, 900][type];
  const n = ac.createBufferSource(); n.buffer = noise;
  f.type = 'lowpass'; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(200, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
  n.connect(f).connect(g).connect(ac.destination); n.start(t); n.stop(t + len + .02);
}

// ---------- Neuladen der Seite überstehen ----------
const hot = window.claude && window.claude.hot;
if (hot) hot.snapshot(() => (player && phase !== 'menu' && phase !== 'over')
  ? { diff, score, round, money: player.money, prim: player.slots[0] && player.slots[0].id } : {});

function start(data) {
  if (data && data.score && typeof data.diff === 'number' && DIFF[data.diff]) {
    $('menu').classList.remove('on');
    newMatch(data.diff);
    score = { A: +data.score.A || 0, B: +data.score.B || 0 }; round = (+data.round || 1);
    player.money = +data.money || 800;
    if (data.prim && WEAPONS[data.prim]) { player.slots[0] = slot(data.prim); player.cur = 0; }
  }
  let last = performance.now();
  function frame(t) {
    const dt = Math.min(.05, (t - last) / 1000); last = t;
    if (!document.hidden && phase !== 'over') update(dt);
    else if (phase === 'menu') now += dt;
    draw(); hud(dt);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});

// Für automatische Tests
window.__grenzposten = { get phase() { return phase; }, get score() { return score; }, get units() { return units; }, findPath, spawns, floors, grid };
}
