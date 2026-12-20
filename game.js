// Grenzposten: Koop-Cyberpunk-Shooter in 3D (three.js), schräge Kamera von oben.
// Du und zwei Cyborg-Bots kämpft euch durch drei Sektoren bis zum Endboss.
// Ein einziges Skript ohne Build-Schritt.
{
'use strict';

// ---------- Level ----------
// Drei Einsätze mit je drei Sektoren von unten nach oben, getrennt durch Energietore (=).
// '#' Wand, 'x' Container (zerstörbar), '~' Schacht (nicht begehbar, Schüsse fliegen drüber), '=' Energietor,
// 'P' Start, 'e' Gegner-Teleporter, 't' Geschützturm, 'c' Kanonenturm, 'X' Endboss
const LEVELS = [
  { name: 'Neon-Hafen', sectors: ['Kai', 'Lagerhallen', 'Verladeplatz'],
    theme: { hue: 252, sat: 30, wall: [0xff2bd6, 0x8a5bff], top: 0x00e5ff, trace: ['0,229,255', '255,43,214'], pit: [8, 40, 70], pitGlow: '0,229,255', bg: 0x07050f, style: 'harbor' },
    track: 'music.mp3', rise: [[2, 59, 6, 4, 1], [22, 59, 6, 4, 1], [11, 29, 8, 3, 1], [13, 30, 4, 1, 2], [1, 1, 6, 3, 1], [23, 1, 6, 3, 1]],
    boss: { name: 'Schlachter', file: 'Enemy_Large_Gun', h: 150, hp: 30000, speed: 105, r: 34, fan: 5, ring: [0, 12, 14, 18], spiral: false, shell: false, charge: true, summon: ['sprengling', 'drone'], tint: 0xff7a1a },
    waves: [[['drone', 'drone', 'drone'], ['drone', 'guard', 'sprengling', 'drone'], ['guard', 'guard', 'sprengling', 'drone']],
            [['guard', 'drone', 'drone', 'sprengling'], ['brute', 'guard', 'drone', 'drone'], ['schuetze', 'guard', 'sprengling', 'sprengling']]],
    map: [
    '##############################',  // 0
    '#............................#',
    '#..e......................e..#',
    '#............................#',
    '#...xx...~~~~~~~~~~~~...xx...#',
    '#...xx...~~~~~~~~~~~~...xx...#',
    '#............................#',
    '#............................#',
    '#.....x................x.....#',
    '#..............X.............#',
    '#............................#',  // 10
    '#.....x................x.....#',
    '#............................#',
    '#............................#',
    '#...xx...~~~~~~~~~~~~...xx...#',
    '#...xx...~~~~~~~~~~~~...xx...#',
    '#............................#',
    '#..e......................e..#',
    '#............................#',
    '#............................#',
    '#............................#',  // 20
    '############======############',
    '#............................#',
    '#..e.......t......t.......e..#',
    '#............................#',
    '#..xxx..~~~~~....~~~~~..xxx..#',
    '#..xxx..~~~~~....~~~~~..xxx..#',
    '#............................#',
    '#............................#',
    '#....####............####....#',
    '#............e...............#',  // 30
    '#............................#',
    '#..xx.....xx......xx.....xx..#',
    '#..xx.....xx......xx.....xx..#',
    '#............................#',
    '#.e........................e.#',
    '#............................#',
    '#~~~~~~~~~~~~....~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~....~~~~~~~~~~~~#',
    '#............................#',
    '#............................#',  // 40
    '#...x....................x...#',
    '#............................#',
    '############======############',
    '#............................#',
    '#...e.........e..........e...#',
    '#............................#',
    '#..xxx....xx......xx....xxx..#',
    '#..xxx....xx......xx....xxx..#',
    '#............................#',
    '#............................#',  // 50
    '#~~~~~~~~~~~~....~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~....~~~~~~~~~~~~#',
    '#............................#',
    '#.......e.........e..........#',
    '#....x...................x...#',
    '#....x.......##..........x...#',
    '#............................#',
    '#..###..................###..#',
    '#............................#',
    '#............................#',  // 60
    '#............PPP.............#',
    '#............PPP.............#',
    '#............................#',
    '#............................#',
    '##############################',
    ] },
  { name: 'Datenfabrik', sectors: ['Serverhalle', 'Kühlschächte', 'Fertigungskern'],
    theme: { hue: 150, sat: 28, wall: [0x3cff7a, 0xffb020], top: 0x3cff7a, trace: ['60,255,122', '255,176,32'], pit: [6, 46, 20], pitGlow: '60,255,122', bg: 0x040a07, style: 'factory' },
    track: 'music_lv2.mp3?v=1', rise: [[11, 57, 8, 3, 1], [13, 58, 4, 1, 2], [3, 40, 8, 3, 1], [19, 40, 8, 3, 1], [12, 1, 6, 3, 1], [13, 1, 4, 2, 2]],
    boss: { name: 'Belagerungspanzer', file: 'Tank', h: 70, hp: 42000, speed: 85, r: 40, fan: 3, ring: [0, 14, 16, 20], spiral: true, shell: true, charge: true, summon: ['sprengling', 'sprengling', 'drone'], tint: 0x3cff7a },
    waves: [[['drone', 'guard', 'sprengling', 'drone'], ['guard', 'guard', 'sprengling', 'sprengling'], ['brute', 'guard', 'drone', 'sprengling']],
            [['schuetze', 'guard', 'drone', 'drone'], ['brute', 'sprengling', 'sprengling', 'guard', 'drone'], ['schuetze', 'brute', 'guard', 'sprengling']]],
    map: [
    '##############################',  // 0
    '#............................#',
    '#..e......................e..#',
    '#............................#',
    '#...##....~~~~..~~~~....##...#',
    '#...##....~~~~..~~~~....##...#',
    '#............................#',
    '#............................#',
    '#.....##..............##.....#',
    '#..............X.............#',
    '#............................#',  // 10
    '#.....##..............##.....#',
    '#............................#',
    '#............................#',
    '#...##....~~~~..~~~~....##...#',
    '#...##....~~~~..~~~~....##...#',
    '#............................#',
    '#..e......................e..#',
    '#............................#',
    '#............................#',
    '#............................#',  // 20
    '############======############',
    '#............................#',
    '#..e......................e..#',
    '#.###.###.###....###.###.###.#',
    '#............................#',
    '#....c..................c....#',
    '#............................#',
    '#.###.###.###....###.###.###.#',
    '#............................#',
    '#.e..........t.............e.#',  // 30
    '#............................#',
    '#.###.###.###....###.###.###.#',
    '#............................#',
    '#....xx................xx....#',
    '#............................#',
    '#~~~~~~.......xx.......~~~~~~#',
    '#~~~~~~................~~~~~~#',
    '#............................#',
    '#.........c........c.........#',
    '#............................#',  // 40
    '#............................#',
    '#............................#',
    '############======############',
    '#............................#',
    '#...e.........e..........e...#',
    '#............................#',
    '#..##########....##########..#',
    '#............................#',
    '#..t......................t..#',
    '#............................#',  // 50
    '#.....xx....~~~~~~....xx.....#',
    '#.....xx....~~~~~~....xx.....#',
    '#............................#',
    '#.......e.........e..........#',
    '#............................#',
    '#..####....xx....xx....####..#',
    '#............................#',
    '#............................#',
    '#............................#',
    '#............................#',  // 60
    '#............PPP.............#',
    '#............PPP.............#',
    '#............................#',
    '#............................#',
    '##############################',
    ] },
  { name: 'Der Kern', sectors: ['Zugang', 'Anlage', 'Der Kern'],
    theme: { hue: 350, sat: 34, wall: [0xff2b4d, 0xff2bd6], top: 0xff3b6b, trace: ['255,59,90', '255,43,214'], pit: [70, 6, 14], pitGlow: '255,59,90', bg: 0x0a0306, style: 'core' },
    track: 'music_lv3.mp3?v=1', rise: [[6, 59, 6, 3, 1], [18, 59, 6, 3, 1], [12, 25, 6, 3, 1], [10, 4, 10, 3, 1], [12, 4, 6, 2, 2]],
    boss: { name: 'KERN-Koloss', file: 'Stan', h: 175, hp: 55000, speed: 95, r: 38, fan: 3, ring: [0, 14, 18, 22], spiral: true, shell: false, charge: true, summon: ['guard', 'drone', 'sprengling'], tint: 0 },
    waves: [[['drone', 'drone', 'sprengling', 'guard'], ['guard', 'guard', 'drone', 'sprengling'], ['brute', 'schuetze', 'guard', 'drone']],
            [['guard', 'guard', 'drone', 'sprengling', 'sprengling'], ['brute', 'schuetze', 'guard', 'drone', 'drone'], ['brute', 'brute', 'schuetze', 'guard', 'sprengling']]],
    map: [
    '##############################',  // 0
    '#............................#',
    '#..e......................e..#',
    '#............................#',
    '#....###............###......#',
    '#....###............###......#',
    '#............................#',
    '#.........x........x.........#',
    '#............................#',
    '#..............X.............#',
    '#............................#',  // 10
    '#.........x........x.........#',
    '#............................#',
    '#....###............###......#',
    '#....###............###......#',
    '#............................#',
    '#..e......................e..#',
    '#............................#',
    '#.......xx..........xx.......#',
    '#............................#',
    '#............................#',  // 20
    '############======############',
    '#............................#',
    '#..e......................e..#',
    '#....#######......#######....#',
    '#..........#......#..........#',
    '#...t......#......#......t...#',
    '#..........#......#..........#',
    '#............................#',
    '#...xx........e.........xx...#',
    '#...xx..................xx...#',  // 30
    '#............................#',
    '#..######............######..#',
    '#............................#',
    '#.e.......x........x......e..#',
    '#............................#',
    '#.....####..........####.....#',
    '#.....#................#.....#',
    '#.....#.......t........#.....#',
    '#............................#',
    '#...x....................x...#',  // 40
    '#............................#',
    '#............................#',
    '############======############',
    '#............................#',
    '#...e.........e..........e...#',
    '#............................#',
    '#.....xx..............xx.....#',
    '#.....xx..............xx.....#',
    '#............................#',
    '#..#####....######....#####..#',  // 50
    '#............................#',
    '#.......e.........e..........#',
    '#............................#',
    '#....x........##........x....#',
    '#....x........##........x....#',
    '#............................#',
    '#..####................####..#',
    '#..#......................#..#',
    '#............................#',
    '#............................#',  // 60
    '#............PPP.............#',
    '#............PPP.............#',
    '#............................#',
    '#............................#',
    '##############################',
    ] },
  { name: 'Regenviertel', sectors: ['Gasse', 'Marktplatz', 'Dachgarten'],
    theme: { hue: 268, sat: 30, wall: [0xa66bff, 0xffd24a], top: 0xff2bd6, trace: ['166,107,255', '255,210,74'], pit: [20, 10, 60], pitGlow: '166,107,255', bg: 0x07040f, style: 'rain' },
    track: 'music_lv4.mp3?v=1', rise: [[11, 57, 8, 3, 1], [12, 30, 6, 3, 1], [13, 31, 4, 1, 2], [1, 17, 6, 3, 1], [23, 17, 6, 3, 1]],
    boss: { name: 'Schwarmkönigin', file: 'Enemy_Flying_Gun', h: 120, hp: 48000, speed: 120, r: 36, fan: 7, ring: [0, 16, 18, 24], spiral: true, shell: false, charge: false, summon: ['drone', 'drone', 'sprengling', 'sprengling'], tint: 0xa66bff },
    waves: [[['drone', 'sprengling', 'drone', 'guard'], ['guard', 'guard', 'sprengling', 'sprengling'], ['schuetze', 'drone', 'drone', 'sprengling', 'guard']],
            [['guard', 'schuetze', 'sprengling', 'drone'], ['brute', 'guard', 'sprengling', 'sprengling', 'drone'], ['schuetze', 'schuetze', 'brute', 'sprengling']]],
    map: [
    '##############################',
    '#............................#',
    '#..e......................e..#',
    '#............................#',
    '#....xx..............xx......#',
    '#....xx...~~~~~~~~...xx......#',
    '#.........~~~~~~~~...........#',
    '#............................#',
    '#..x......................x..#',
    '#..............X.............#',
    '#..x......................x..#',
    '#............................#',
    '#.........~~~~~~~~...........#',
    '#....xx...~~~~~~~~...xx......#',
    '#....xx..............xx......#',
    '#............................#',
    '#..e......................e..#',
    '#............................#',
    '#............................#',
    '#............................#',
    '#............................#',
    '############======############',
    '#............................#',
    '#..e.....c..........c.....e..#',
    '#............................#',
    '#..xx..xx....####....xx..xx..#',
    '#..xx..xx....####....xx..xx..#',
    '#............................#',
    '#~~~~~~................~~~~~~#',
    '#~~~~~~.......e........~~~~~~#',
    '#............................#',
    '#.....###..........###.......#',
    '#.....#..............#.......#',
    '#..e..#....t....t....#....e..#',
    '#.....#..............#.......#',
    '#.....###..........###.......#',
    '#............................#',
    '#..xx....................xx..#',
    '#..xx....~~~~~~~~~~~~....xx..#',
    '#........~~~~~~~~~~~~........#',
    '#............................#',
    '#...e....................e...#',
    '#............................#',
    '############======############',
    '#............................#',
    '#..e.......e........e.....e..#',
    '#............................#',
    '#...xx..xx...........xx..xx..#',
    '#...xx..xx...........xx..xx..#',
    '#............................#',
    '#............................#',
    '#~~~~~.....##....##.....~~~~~#',
    '#~~~~~.....##....##.....~~~~~#',
    '#............................#',
    '#.....e................e.....#',
    '#............................#',
    '#..x....xxx........xxx....x..#',
    '#............................#',
    '#............................#',
    '#....###............###......#',
    '#............................#',
    '#............PPP.............#',
    '#............PPP.............#',
    '#............................#',
    '#............................#',
    '##############################',
    ] },
  { name: 'Himmelsturm', sectors: ['Andockring', 'Aufzugschacht', 'Gipfel'],
    theme: { hue: 205, sat: 34, wall: [0x00e5ff, 0xffd24a], top: 0xffffff, trace: ['0,229,255', '255,210,74'], pit: [4, 10, 30], pitGlow: '120,200,255', bg: 0x03060f, style: 'sky' },
    track: 'music_lv5.mp3?v=1', rise: [[11, 52, 8, 3, 1], [13, 53, 4, 1, 2], [11, 29, 8, 3, 1], [12, 1, 6, 3, 1]],
    boss: { name: 'OMEGA', file: 'Stan', h: 190, hp: 70000, speed: 100, r: 40, fan: 5, ring: [0, 16, 20, 26], spiral: true, shell: true, charge: true, summon: ['schuetze', 'sprengling', 'guard', 'drone'], tint: 0xffd24a },
    waves: [[['guard', 'guard', 'drone', 'sprengling', 'sprengling'], ['brute', 'schuetze', 'drone', 'drone'], ['schuetze', 'guard', 'guard', 'sprengling', 'sprengling']],
            [['brute', 'guard', 'drone', 'sprengling', 'sprengling'], ['schuetze', 'schuetze', 'guard', 'drone', 'drone'], ['brute', 'brute', 'schuetze', 'sprengling', 'sprengling']]],
    map: [
    '##############################',
    '#~~~~~~.................~~~~~#',
    '#~~~~....e........e......~~~~#',
    '#~~~........................~#',
    '#~.......xx........xx.......~#',
    '#~..........................~#',
    '#.....~~~..........~~~.......#',
    '#.....~~~..........~~~.......#',
    '#............................#',
    '#..............X.............#',
    '#............................#',
    '#.....~~~..........~~~.......#',
    '#.....~~~..........~~~.......#',
    '#~..........................~#',
    '#~.......xx........xx.......~#',
    '#~~.........................~#',
    '#~~~..e................e...~~#',
    '#~~~~......................~~#',
    '#~~~~~....................~~~#',
    '#~~~~~~..................~~~~#',
    '#~~~~~~~................~~~~~#',
    '############======############',
    '#~~~~~~~................~~~~~#',
    '#~~~~~e....c......c.....e~~~~#',
    '#~~~~....................~~~~#',
    '#~~~.....xx......xx.......~~~#',
    '#~~.......................~~~#',
    '#~.....~~~~~~~~~~~~~~.......~#',
    '#......~~~~~~~~~~~~~~........#',
    '#............................#',
    '#..e.........t...........e...#',
    '#............................#',
    '#..xx....................xx..#',
    '#..xx.......~~~~~~.......xx..#',
    '#...........~~~~~~...........#',
    '#............................#',
    '#~.....t..............t.....~#',
    '#~~.........................~#',
    '#~~~....xx..........xx.....~~#',
    '#~~~~.....................~~~#',
    '#~~~~~..e.............e..~~~~#',
    '#~~~~~~................~~~~~~#',
    '#~~~~~~~..............~~~~~~~#',
    '############======############',
    '#~~~~~~~..............~~~~~~~#',
    '#~~~~~~................~~~~~~#',
    '#~~~~..e.............e...~~~~#',
    '#~~~.......................~~#',
    '#~~....xx..........xx.......~#',
    '#~..........................~#',
    '#.......~~~~......~~~~.......#',
    '#.......~~~~..e...~~~~.......#',
    '#............................#',
    '#..e......................e..#',
    '#....xx..............xx......#',
    '#............................#',
    '#~.........~~~~~~~..........~#',
    '#~~........~~~~~~~.........~~#',
    '#~~~......................~~~#',
    '#~~~~.......xx..xx.......~~~~#',
    '#~~~~~..................~~~~~#',
    '#~~~~~~......PPP.......~~~~~~#',
    '#~~~~~~......PPP.......~~~~~~#',
    '#~~~~~~~..............~~~~~~~#',
    '#~~~~~~~~............~~~~~~~~#',
    '##############################',
    ] },
];
const W = 30, TS = 40, R = 15;
let H = 66, level = 0, LV = LEVELS[0];
let elev = [], hasElev = false;   // Höhenebenen: begehbare Plattformen (18 bzw. 36 hoch) mit Rampen
const RISE = 18, RAMP = 16;
let GATES = [], baseGrid = [], enemyPts = [], turretPts = [], startPts = [], bossPt = { x: 0, y: 0 };
let SECTOR_START = [];
const sectorOfRow = ty => GATES.filter(g => g > ty).length;
// Raster: 0 frei, 1 Wand, 2 Container, 4 Tor, 5 offenes Tor, 6 Schacht
const tileElev = (tx, ty) => (elev[ty] && elev[ty][tx]) || 0;
function elevAt(x, y) {
  if (!hasElev) return 0;
  const tx = Math.floor(x / TS), ty = Math.floor(y / TS), e0 = tileElev(tx, ty), fx = x - tx * TS, fy = y - ty * TS;
  let h = e0;
  const chk = (nx, ny, d) => { const r = tileElev(nx, ny); if (r > e0 && d < RAMP) h = Math.max(h, e0 + (r - e0) * (1 - d / RAMP)); };
  chk(tx - 1, ty, fx); chk(tx + 1, ty, TS - fx); chk(tx, ty - 1, fy); chk(tx, ty + 1, TS - fy);
  return h;
}
function parseLevel(i) {
  level = i; LV = LEVELS[i];
  const rows = LV.map.map(r => (r + '.'.repeat(W)).slice(0, W));
  H = rows.length;
  GATES = []; rows.forEach((r, y) => { if (r.includes('=')) GATES.push(y); });
  GATES.sort((a, b) => b - a);   // unteres Tor zuerst
  baseGrid = []; enemyPts = [[], [], []]; turretPts = [[], [], []]; startPts = [];
  for (let y = 0; y < H; y++) {
    baseGrid.push([]);
    for (let x = 0; x < W; x++) {
      let c = rows[y][x];
      if (x === 0 || y === 0 || x === W - 1 || y === H - 1) c = '#';
      baseGrid[y].push(c === '#' ? 1 : c === 'x' ? 2 : c === '=' ? 4 : c === '~' ? 6 : 0);
      const p = { x: (x + .5) * TS, y: (y + .5) * TS };
      if (c === 'e') enemyPts[sectorOfRow(y)].push(p);
      if (c === 't' || c === 'c') turretPts[sectorOfRow(y)].push(Object.assign(p, { kind: c === 'c' ? 'cannon' : 'turret' }));
      if (c === 'X') bossPt = p;
      if (c === 'P') startPts.push(p);
    }
  }
  const sx = startPts.reduce((a, p) => a + p.x, 0) / startPts.length, sy = startPts.reduce((a, p) => a + p.y, 0) / startPts.length;
  SECTOR_START = [{ x: sx, y: sy }, ...GATES.map(g => ({ x: 15 * TS, y: (g - 1.5) * TS }))];
  elev = baseGrid.map(r => r.map(() => 0));
  for (const [x0, y0, w, h, l] of LV.rise || []) for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++)
    if (baseGrid[y] && (baseGrid[y][x] === 0 || baseGrid[y][x] === 2)) elev[y][x] = Math.max(elev[y][x], l * RISE);
  hasElev = elev.some(r => r.some(v => v > 0));
}
parseLevel(0);
let grid = baseGrid.map(r => r.slice()), gridVer = 0;
// Bewegung: Wände, Container, Tore und Schächte blockieren. Schüsse und Sicht: Schächte nicht.
const blocks = v => v === 1 || v === 2 || v === 4 || v === 6;
const solid = (tx, ty) => { if (tx < 0 || ty < 0 || tx >= W || ty >= H) return true; return blocks(grid[ty][tx]); };
const shotSolid = (tx, ty) => { if (tx < 0 || ty < 0 || tx >= W || ty >= H) return true; const v = grid[ty][tx]; return v === 1 || v === 2 || v === 4; };
const solidAt = (x, y) => shotSolid(Math.floor(x / TS), Math.floor(y / TS));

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
    if (shotSolid(tx, ty)) return Math.min(t, max);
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

// ---------- Zustand ----------
let units = [], player = null, diff = 1, myClass = 'vektor', startLevel = 0;
let phase = 'menu', phaseT = 0, now = 0, missionStart = 0;
let sector = 0, sectorActive = false, waveIdx = 0, waveDelay = 0, checkpoint = 0, boss = null, failT = 0, upgradeQueue = 0, afterUpgrade = null;
let shots = [], lobs = [], zones = [], fx = [], parts = [], nums = [], decals = [], feed = [], powerups = [], beams = [], drops = [];
let cam = { x: W * TS / 2, y: H * TS - 300 };
let shake = 0, slowT = 0, hurtT = 0;
const ROLL = { dist: 175, T: .3, cd: 2.2 };

function makeHero(cls, name, isPlayer) {
  const c = CLASSES[cls];
  return { team: 'A', kind: 'hero', name, cls, c, isPlayer, r: R, x: 0, y: 0, a: -Math.PI / 2, hp: c.hp, max: c.hp, alive: true, downed: false, reviveP: 0,
    ammo: MAX_AMMO, ammoP: 0, heat: 0, over: false, cd: 0, sup: 0, lastCombat: -9, faceT: 0, burst: null, dash: null, roll: null, rollCd: 0, cloak: 0, autoT: 0,
    vx: 0, vy: 0, ws: [c.weapon, null], wi: 0, kick: 0, pickP: 0,
    kills: 0, downs: 0, dealt: 0, revives: 0, flashT: 0, prot: 0, buffs: { dmg: 0, speed: 0, rapid: 0 }, shield: 0, shieldT: 0, sgT: 0, droneT: 0,
    up: Object.fromEntries(UPGRADE_IDS.map(k => [k, 0])),
    bot: isPlayer ? null : { path: [], repath: 0, see: null, react: 0, strafe: 1, strafeT: 0, cover: null, slot: 0, dodgeT: 0 } };
}
function makeEnemy(kind, x, y, elite) {
  const e = kind === 'boss' ? Object.assign({ hp: 30000 }, LV.boss) : ENEMIES[kind], hp = Math.round(e.hp * DIFF[diff].hp * (kind === 'boss' ? 1 : 1 + level * .12) * (elite ? 2.2 : 1));
  return { team: 'B', kind, e, name: elite ? 'Elite-' + e.name : e.name, elite: !!elite, r: elite ? Math.round(e.r * 1.2) : e.r, x, y, a: Math.PI / 2, hp, max: hp, alive: true, vx: 0, vy: 0,
    cd: rnd(.6, 1.6), flashT: 0, prot: .7, buffs: { dmg: 0, speed: 0, rapid: 0 }, shield: 0, shieldT: 0, lastCombat: -9, faceT: 0,
    ai: { path: [], repath: rnd(0, .5), strafe: Math.random() < .5 ? 1 : -1, strafeT: 0, burst: 0, burstT: 0, ang: 0, fuse: 0,
      charge: null, windup: 0, chargeCd: rnd(2, 4), stun: 0, ringT: 2, aimT: 1, spinT: 6, spin: 0, spinA: 0, summonT: 9, shellT: 3, phase: 1 } };
}
const heroes = () => units.filter(u => u.kind === 'hero');
const foes = () => units.filter(u => u.team === 'B' && u.alive);
const friends = () => units.filter(u => u.team === 'A' && u.alive);

function newMission(lv = 0, from = 0) {
  feed = [];
  const others = CLASS_IDS.filter(c => c !== myClass).sort(() => Math.random() - .5);
  player = makeHero(myClass, 'Du', true);
  units = [player, makeHero(others[0], ALLY_NAMES[0]), makeHero(others[1], ALLY_NAMES[1])];
  units[1].bot.slot = -1; units[2].bot.slot = 1;
  // Wer später einsteigt, bekommt die Upgrades der übersprungenen Sektoren zufällig dazu
  const skipped = lv * 3 + from;
  const got = [];
  for (const h of units) for (let i = 0; i < skipped; i++) { const id = randomUpgrades(h, 1)[0]; if (id) { applyUpgrade(h, id); if (h.isPlayer) got.push(UPGRADES[id].name); } }
  missionStart = now; score = 0; streak = 0;
  loadLevel(lv);
  startSector(from);
  if (got.length) setTimeout(() => showMsg('Startausrüstung: ' + got.join(', '), 3, 'A'), 2000);
}
let introT = 0;
function showIntro() {
  const el = $('intro'); if (!el) return;
  $('introImg').src = `img/m${level + 1}.jpg?v=2`;
  $('introK').textContent = `Einsatz ${level + 1} von ${LEVELS.length}`;
  $('introN').textContent = LV.name;
  $('introB').textContent = `Endboss: ${LV.boss.name}`;
  el.style.display = 'block'; document.body.classList.add('intro'); requestAnimationFrame(() => el.classList.add('on'));
  clearTimeout(introT); introT = setTimeout(() => { el.classList.remove('on'); introT = setTimeout(() => { el.style.display = 'none'; document.body.classList.remove('intro'); }, 600); }, 3200);
}
function loadLevel(i) {
  parseLevel(i);
  grid = baseGrid.map(r => r.slice()); gridVer++;
  buildLevel3D();
  preloadModels();
}
function startSector(s) {
  sector = s; checkpoint = s; sectorActive = false; boss = null; failT = 0;
  units = heroes();
  shots = []; lobs = []; zones = []; fx = []; parts = []; nums = []; decals = []; powerups = []; beams = []; drops = [];
  grid = baseGrid.map(r => r.slice()); gridVer++;
  for (let i = 0; i < s; i++) openGate(i, true);
  if (s === 0) { showIntro(); lvStats = { t0: now, downs: 0 }; }
  setTrack(s === 2 ? 'boss' : 'lv' + level);
  const st = SECTOR_START[s];
  units.forEach((u, i) => {
    Object.assign(u, { x: st.x + (i - 1) * 44, y: st.y + (i === 1 ? 0 : 20) - (i === 0 ? 20 : 0), a: -Math.PI / 2, hp: u.max, alive: true, downed: false, reviveP: 0,
      ammo: maxAmmo(u), ammoP: 0, heat: 0, over: false, cd: 0, burst: null, dash: null, roll: null, cloak: 0, vx: 0, vy: 0, flashT: 0, prot: 0, buffs: { dmg: 0, speed: 0, rapid: 0 }, shield: 0, shieldT: 0, lastCombat: -9 });
    if (u.bot) Object.assign(u.bot, { path: [], repath: 0, see: null, cover: null });
  });
  // zwei Waffen liegen am Sektoranfang bereit
  const wl = WEAPON_IDS.filter(w => !units.some(u => u.ws.includes(w))).sort(() => Math.random() - .5);
  [-1, 1].forEach((side, i) => { const p = freeSpot(st.x + side * 110, st.y - 150); if (p && wl[i]) drops.push({ x: p.x, y: p.y, id: wl[i], t0: now }); });
  cam.x = player.x; cam.y = player.y;
  phase = 'start'; phaseT = 2;
  showMsg(`${LV.name} · ${LV.sectors[s]}`, 1.8);
}
function freeSpot(x, y) {
  for (let r = 0; r < 200; r += 20) for (let a = 0; a < 6.28; a += .8) { const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; if (!hitsWall(px, py, 18)) return { x: px, y: py }; }
  return null;
}
function activateSector(s) {
  sector = s; checkpoint = s; sectorActive = true; waveIdx = 0; waveDelay = 1.2;
  for (const p of turretPts[s]) spawnEnemy(p.kind, p.x, p.y);
  if (s === 2) {
    boss = spawnEnemy('boss', bossPt.x, bossPt.y);
    boss.prot = 2;
    showMsg(`${LV.boss.name} greift an!`, 2.4, 'B'); cue('boss');
    addShake(10);
  } else if (s > 0) showMsg(`${LV.sectors[s]}: Säubert die Anlage!`, 2);
}
function waveList(s, i) {
  const base = LV.waves[s][i].slice(), n = Math.max(2, Math.round(base.length * DIFF[diff].count));
  while (base.length < n) base.push(pick(['drone', 'guard', 'sprengling']));
  return base.slice(0, n);
}
function spawnEnemy(kind, x, y, elite) {
  const e = makeEnemy(kind, x, y, elite);
  units.push(e);
  fx.push({ x, y, r: e.r * 3, t: .5, T: .5, col: elite ? '255,210,74' : '255,43,214', ring: true });
  burst(x, y - 10, 14, '#ff2bd6', 220, 3, .5);
  return e;
}
function spawnWave() {
  const list = waveList(sector, waveIdx), pts = enemyPts[sector].slice();
  const hs = heroes().filter(h => h.alive);
  const near = p => hs.length ? Math.min(...hs.map(h => dist(h, p))) : 0;
  pts.sort((a, b) => near(b) - near(a));   // weit weg vom Team zuerst
  const use = Math.max(1, Math.min(pts.length, 4));
  const eliteP = .06 + .025 * level + .03 * diff;
  let elites = 0;
  list.forEach((k, i) => { const p = pts[i % use], el = k !== 'sprengling' && Math.random() < eliteP; elites += el; spawnEnemy(k, p.x + rnd(-14, 14), p.y + rnd(-14, 14), el); });
  cue('wave');
  if (elites) setTimeout(() => { showMsg(elites > 1 ? `${elites} Elite-Gegner!` : 'Elite-Gegner!', 1.4, 'B'); cue('elite'); }, 900);
  waveIdx++;
  showMsg(`Welle ${waveIdx}/${LV.waves[sector].length}`, 1.4, 'B');
}
function openGate(i, silent) {
  const y = GATES[i];
  for (let x = 0; x < W; x++) if (grid[y][x] === 4) {
    grid[y][x] = 5; gridVer++;  // offenes Tor: begehbar
    if (!silent) burst((x + .5) * TS, (y + .5) * TS, 6, '#00e5ff', 200, 3, .6);
  }
  if (!silent) { addShake(5); cue('gate', { x: W * TS / 2, y: y * TS }); }
}
function sectorCleared() {
  sectorActive = false;
  openGate(sector);
  for (const h of heroes()) if (h.downed) revive(h, .5);
  showMsg('Sektor gesichert! Wähle ein Upgrade.', 2.4, 'A');
  queueUpgrade(null);
}
// ---------- Upgrades wählen ----------
function randomUpgrades(u, n) {
  const pool = UPGRADE_IDS.filter(id => u.up[id] < UPGRADES[id].max);
  return pool.sort(() => Math.random() - .5).slice(0, n);
}
function applyUpgrade(u, id) {
  u.up[id]++;
  if (id === 'hp') { const add = Math.round(u.c.hp * .25); u.max += add; u.hp += add; }
  if (id === 'mag') u.ammo = maxAmmo(u);
  if (u.vis) u.vis.upSeen = -1;   // Aussehen neu aufbauen
}
function queueUpgrade(then) {
  // Bots wählen sofort zufällig, der Spieler im Menü
  for (const h of heroes()) if (!h.isPlayer) { const id = randomUpgrades(h, 1)[0]; if (id) applyUpgrade(h, id); }
  afterUpgrade = then;
  setTimeout(() => { if (phase === 'live' || phase === 'won') openUpgradeMenu(); }, 1300);
}
function openUpgradeMenu() {
  const opts = randomUpgrades(player, 3);
  if (!opts.length) { closeUpgrade(); return; }
  phase === 'won' ? (phase = 'upgradeW') : (phase = 'upgrade');
  const box = $('upList'); box.textContent = '';
  for (const id of opts) {
    const U = UPGRADES[id], b = document.createElement('button');
    b.style.borderLeftColor = U.col;
    const lv = player.up[id];
    b.innerHTML = `<i style="color:${U.col}">${U.icon}</i><b></b><span></span><small></small>`;
    b.querySelector('b').textContent = U.name; b.querySelector('span').textContent = U.desc;
    b.querySelector('small').textContent = `Stufe ${lv + 1} von ${U.max}`;
    b.addEventListener('click', () => { applyUpgrade(player, id); cue('upgrade'); burst(player.x, player.y - 10, 18, U.col, 220, 4, .7); fx.push({ x: player.x, y: player.y, r: 70, t: .5, T: .5, col: '255,255,255', ring: true }); closeUpgrade(); });
    box.append(b);
  }
  $('upg').classList.add('on');
}
function closeUpgrade() {
  $('upg').classList.remove('on');
  if (phase === 'upgradeW') phase = 'won'; else if (phase === 'upgrade') phase = 'live';
  const f = afterUpgrade; afterUpgrade = null; if (f) f();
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
  const dx = Math.cos(ang), dy = Math.sin(ang), off = opts.from ? 6 : u.r + 4, ox = opts.from ? opts.from.x : u.x, oy = opts.from ? opts.from.y : u.y;
  const pass = u.up && k.fx ? u.up.pierce : 0;
  const s = { x: ox + dx * off, y: oy + dy * off, dx, dy, speed: k.speed, dmg: k.dmg * (opts.mul || 1), range: k.range, k: k.fx ? k : null, splash: k.splash || 0,
    d: 0, team: u.team, owner: u, pierce: !!pierce, pass, hits: pierce || pass || k.type === 'flame' ? new Set() : null, r: opts.r || (pierce ? 9 : k.type === 'rocket' ? 8 : k.type === 'flame' ? 12 : 5), big: opts.big,
    flame: k.type === 'flame', side: !!opts.side };
  shots.push(s);
  return s;
}
// Splitterlauf: zwei schwächere Seitengeschosse
function sideShots(u, ang, k) {
  const n = u.up ? u.up.multi : 0;
  if (!n || k.type === 'flame' || k.type === 'rocket') return;
  for (const sgn of [-1, 1]) spawnShot(u, ang + sgn * (.11 + .05 * n), k, false, { mul: .3 + .12 * n, side: true });
}
// Mündungsfeuer, Hülsen, Rückstoß
function muzzle(u, ang, k) {
  const dx = Math.cos(ang), dy = Math.sin(ang), L = R + k.len * .8, mx = u.x + dx * L, my = u.y + dy * L, c = rgbStr(k.col);
  const big = k.type === 'spread' || k.type === 'rocket' || k.fx === 'rail', small = k.auto;
  fx.push({ x: mx, y: my, r: big ? 22 : small ? 10 : 14, t: .07, T: .07, col: '255,255,255', flash: true, h: 34 });
  fx.push({ x: mx, y: my, r: big ? 34 : small ? 16 : 22, t: .1, T: .1, col: c, flash: true, h: 34 });
  if (k.snd === 'rifle' || k.snd === 'gatling' || k.snd === 'smg') {
    const s = Math.random() < .5 ? 1 : -1;
    parts.push({ x: u.x + dx * 10, y: u.y + dy * 10, z: 18, vx: -dy * s * rnd(70, 130) - dx * 20, vy: dx * s * rnd(70, 130) - dy * 20, vz: rnd(90, 170), t: .6, T: .6, col: '#ffcf6a', size: 2.6 });
  }
  if (k.type === 'spread' || k.type === 'rocket') for (let i = 0; i < 5; i++) parts.push({ x: mx, y: my, z: 16, vx: dx * rnd(40, 120) + rnd(-40, 40), vy: dy * rnd(40, 120) + rnd(-40, 40), vz: rnd(10, 60), t: .5, T: .5, col: '#5b6178', size: 5 });
  u.kick = Math.max(u.kick || 0, k.kick);
  if (u.isPlayer) { muzzleT = .06; muzzleCol = k.col; }
}
let muzzleT = 0, muzzleCol = 0xffffff;
// Laserlanze und Dauerlaser: sofortiger Strahl, durchschlägt Gegner, stoppt an Wänden
function fireBeam(u, ang, k) {
  const dx = Math.cos(ang), dy = Math.sin(ang), L = cast(u.x, u.y, dx, dy, k.range), x0 = u.x + dx * (R + k.len * .8), y0 = u.y + dy * (R + k.len * .8);
  const ray = k.type === 'ray';
  for (const o of units) {
    if (!o.alive || o.team === u.team) continue;
    const t = (o.x - u.x) * dx + (o.y - u.y) * dy; if (t < 0 || t > L + o.r) continue;
    if (Math.abs((o.y - u.y) * dx - (o.x - u.x) * dy) < o.r + (ray ? 5 : 7)) { damage(o, k.dmg, u, ray ? null : dx, ray ? null : dy, ray); burst(o.x, o.y - 6, ray ? 2 : 8, hexCss(k.col), 220, 3, ray ? .25 : .4); }
  }
  const x1 = u.x + dx * L, y1 = u.y + dy * L;
  beams.push({ x0, y0, x1, y1, t: ray ? .09 : .2, T: ray ? .09 : .2, col: k.col, w: ray ? 5 + 1.2 * (u.up ? u.up.dmg : 0) : 9 });
  if (!ray || Math.random() < .5) burst(x1, y1, ray ? 3 : 10, hexCss(k.col), 200, 3, ray ? .3 : .45);
  if (!ray) fx.push({ x: x1, y: y1, r: 16, t: .25, T: .25, col: rgbStr(k.col) });
}
// Tesla-Bogen: springt vom ersten Ziel auf weitere Gegner in der Nähe
function fireChain(u, ang, k, from) {
  const dx = Math.cos(ang), dy = Math.sin(ang), x0 = from ? from.x : u.x + dx * (R + k.len * .8), y0 = from ? from.y : u.y + dy * (R + k.len * .8);
  let first = null, bs = 1e9;
  for (const o of units) {
    if (!o.alive || o.team === u.team) continue;
    const d = dist(u, o), da = Math.abs(angDiff(ang, Math.atan2(o.y - u.y, o.x - u.x)));
    if (d > k.range + o.r || (!from && da > .5) || !los(u, o)) continue;
    const sc = d * (1 + da * 2); if (sc < bs) { bs = sc; first = o; }
  }
  if (!first) {
    if (from) return;
    const L = Math.min(k.range * .6, cast(u.x, u.y, dx, dy, k.range * .6));
    beams.push({ x0, y0, x1: u.x + dx * L, y1: u.y + dy * L, t: .15, T: .15, col: k.col, w: 3, arc: true });
    return;
  }
  const hit = new Set(); let cur = first, prev = { x: x0, y: y0 }, dmg = k.dmg;
  for (let j = 0; j <= k.jumps + (u.up ? u.up.pierce : 0) && cur; j++) {
    hit.add(cur);
    beams.push({ x0: prev.x, y0: prev.y, x1: cur.x, y1: cur.y, t: .22, T: .22, col: k.col, w: 3.5, arc: true });
    damage(cur, Math.round(dmg), u, (cur.x - prev.x) / (dist(cur, prev) || 1), (cur.y - prev.y) / (dist(cur, prev) || 1));
    burst(cur.x, cur.y - 8, 7, '#cfe0ff', 240, 3, .35);
    if (cur.ai && cur.kind !== 'boss') cur.ai.stun = Math.max(cur.ai.stun, .25);
    prev = cur; dmg *= .7;
    let nx = null, nd = k.hop;
    for (const o of units) if (o.alive && o.team !== u.team && !hit.has(o)) { const d = dist(o, cur); if (d < nd && los(cur, o)) { nd = d; nx = o; } }
    cur = nx;
  }
}
// Raketen, Kanonen und andere Flächentreffer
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
const rateMul = u => (1 + .18 * (u.up ? u.up.rate : 0)) * (u.buffs && u.buffs.rapid > 0 ? 1.4 : 1);
function attack(u, ang) {
  if ((phase !== 'live' && phase !== 'won') || !u.alive || u.cd > 0 || u.dash || u.roll) return false;
  const k = wpn(u);
  if (k.auto) {
    if (u.over) return false;
    u.heat += k.heat * (1 - .22 * u.up.mag);
    if (u.heat >= 1) { u.heat = 1; u.over = true; if (u.isPlayer) { nums.push({ x: u.x, y: u.y, h: 92, txt: 'Überhitzt!', t: .9, col: '#ff8a2a' }); gunSound('overheat', u); } }
  } else {
    if (u.ammo < 1) return false;
    u.ammo--;
  }
  u.cd = k.cd / rateMul(u); u.a = ang; u.faceT = .45; u.lastCombat = now; u.shotT = now;
  if (k.type === 'burst') { u.burst = { n: k.n, t: 0, ang, k }; return true; }
  if (k.type === 'spread') for (let i = 0; i < k.n; i++) spawnShot(u, ang + (i / (k.n - 1) - .5) * k.cone + rnd(-.03, .03), k);
  else if (k.type === 'beam' || k.type === 'ray') fireBeam(u, ang, k);
  else if (k.type === 'chain') fireChain(u, ang, k);
  else if (k.type === 'flame') { for (let i = 0; i < 2; i++) { const s = spawnShot(u, ang + rnd(-k.spread, k.spread), k); s.speed *= rnd(.8, 1.15); } }
  else { spawnShot(u, ang + (k.spread ? rnd(-k.spread, k.spread) : 0), k); sideShots(u, ang, k); }
  if (k.type === 'spread' && u.up.multi) sideShots(u, ang, Object.assign({}, k, { type: 'single' }));
  if (k.type !== 'flame' || Math.random() < .4) muzzle(u, ang, k);
  if (!k.auto || (u.autoSnd = (u.autoSnd || 0) + 1) % (k.type === 'ray' ? 3 : 1) === 0) gunSound(k.snd, u);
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
// Ausweichsprung: kurz unverwundbar, schnelle Rolle in Laufrichtung
function dodge(u, dx, dy) {
  if (!u.alive || u.roll || u.dash || u.rollCd > 0 || (phase !== 'live' && phase !== 'won')) return false;
  const m = Math.hypot(dx, dy);
  if (m < .1) { dx = Math.cos(u.a); dy = Math.sin(u.a); } else { dx /= m; dy /= m; }
  u.roll = { dx, dy, t: 0 }; u.rollCd = ROLL.cd / (1 + .25 * u.up.speed); u.burst = null;
  u.prot = Math.max(u.prot, ROLL.T + .05);
  burst(u.x, u.y, 8, '#c9d6ea', 140, 4, .4);
  gunSound('dodge', u);
  return true;
}
function useSuper(u, ang, d) {
  if ((phase !== 'live' && phase !== 'won') || !u.alive || u.sup < 1 || u.dash || u.roll) return false;
  const s = u.c.sup;
  u.sup = 0; u.a = ang; u.faceT = .5; u.lastCombat = now;
  const dx = Math.cos(ang), dy = Math.sin(ang);
  if (s.type === 'grenade' || s.type === 'heal') {
    const L = Math.max(60, Math.min(s.range, d == null ? s.range : d));
    lobs.push({ x0: u.x, y0: u.y, x1: u.x + dx * L, y1: u.y + dy * L, t: 0, T: s.flight, team: u.team, owner: u, kind: s.type });
  } else if (s.type === 'dash') u.dash = { dx, dy, left: s.range, hit: new Set() };
  else if (s.type === 'pierce') spawnShot(u, ang, s, true);
  else if (s.type === 'cloak') { u.cloak = s.dur; burst(u.x, u.y - 10, 22, '#a66bff', 200, 5, .7); for (const e of foes()) if (e.ai) e.ai.path = []; }
  else if (s.type === 'nova') {
    fx.push({ x: u.x, y: u.y, r: s.radius, t: .5, T: .5, col: '143,168,255' });
    fx.push({ x: u.x, y: u.y, r: s.radius * 1.1, t: .55, T: .55, col: '220,230,255', ring: true });
    for (const o of units) if (o.alive && o.team !== u.team && dist(o, u) < s.radius + o.r) {
      beams.push({ x0: u.x, y0: u.y, x1: o.x, y1: o.y, t: .35, T: .35, col: 0x8fa8ff, w: 4, arc: true });
      damage(o, s.dmg, u, (o.x - u.x) / (dist(o, u) || 1) * 4, (o.y - u.y) / (dist(o, u) || 1) * 4);
      if (o.ai) o.ai.stun = Math.max(o.ai.stun, o.kind === 'boss' ? .4 : 1.4);
    }
    burst(u.x, u.y - 10, 30, '#cfe0ff', 320, 4, .6);
    addShake(10, u.x, u.y); gunSound('tesla', u);
  } else if (s.type === 'sentry') {
    const p = freeSpot(u.x + dx * 60, u.y + dy * 60) || { x: u.x, y: u.y };
    const t = { team: 'A', kind: 'sentry', e: ENEMIES.sentry, owner: u, name: 'Geschütz', r: 16, x: p.x, y: p.y, a: ang, hp: 2500 + 400 * level, max: 2500 + 400 * level, alive: true, vx: 0, vy: 0,
      cd: .3, life: s.dur, flashT: 0, prot: .3, buffs: { dmg: 0, speed: 0, rapid: 0 }, shield: 0, shieldT: 0, lastCombat: -9, faceT: 0, up: u.up };
    units.push(t);
    fx.push({ x: p.x, y: p.y, r: 60, t: .5, T: .5, col: '255,122,26', ring: true });
    burst(p.x, p.y - 10, 16, '#ff7a1a', 220, 4, .6);
  }
  fx.push({ x: u.x, y: u.y, r: 70, t: .35, T: .35, col: '255,225,77', ring: true });
  if (u.isPlayer) { slowT = .28; addShake(6); }
  sound(6, u);
  return true;
}
function damage(o, dmg, by, dx, dy, quiet) {
  if (!o.alive || (phase !== 'live' && phase !== 'won') || o.prot > 0) return;
  const src = by && by.kind === 'sentry' ? by.owner : by;
  if (by && by.team === 'B') dmg *= DIFF[diff].dmg;
  if (by && by.buffs && by.buffs.dmg > 0) dmg *= 1.35;
  if (by && by.elite) dmg *= 1.3;
  if (src && src.up) dmg *= 1 + .2 * src.up.dmg;
  if (src && src.cloak > 0) dmg *= 1.6;
  if (src && hasElev && elevAt(src.x, src.y) > elevAt(o.x, o.y) + 8) dmg *= 1.15;   // Anhöhe
  if (by && by.elite) dmg *= 1.3;
  dmg = Math.round(dmg);
  let taken = dmg;
  if (o.shield > 0) { const a = Math.min(o.shield, taken); o.shield -= a; taken -= a; }
  o.hp -= taken; o.lastCombat = now; o.flashT = .12;
  if (src && src.kind === 'hero') { src.sup = Math.min(1, src.sup + dmg / src.c.fill * (1 + .3 * src.up.super)); src.lastCombat = now; src.dealt += dmg; }
  const heavy = o.kind === 'boss' || o.kind === 'turret' || o.kind === 'cannon' || o.kind === 'sentry' || o.kind === 'brute' || o.kind === 'schuetze';
  if (dx != null && !heavy) { const kx = o.x + dx * 7, ky = o.y + dy * 7; if (!hitsWall(kx, ky, o.r)) { o.x = kx; o.y = ky; } }
  const big = dmg >= 1000;
  if (!quiet || Math.random() < .35) nums.push({ x: o.x + rnd(-10, 10), y: o.y, h: 70 + o.r, txt: String(dmg), t: .9, col: o.team === 'B' ? '#e6fbff' : '#ff8fb1', big });
  if (!quiet) burst(o.x, o.y - 10, big ? 10 : 4, o.team === 'B' ? '#ff2bd6' : o.shield > 0 ? '#ffe14d' : '#00e5ff', 160, 3.5, .45);
  if (o === viewUnit()) { addShake(big ? 9 : 4); if (o.isPlayer) hurtT = .35; }
  if (by && by.isPlayer) { if (!quiet || Math.random() < .3) sound(8, o); if (big) addShake(3); }
  else if (o.isPlayer) sound(9, o);
  if (o.hp <= 0) kill(o, src);
}
function kill(o, by) {
  o.alive = false; o.hp = 0; o.dash = null; o.burst = null; o.roll = null; o.cloak = 0;
  fx.push({ x: o.x, y: o.y, r: 40 + o.r, t: .45, T: .45, col: o.team === 'A' ? '120,240,255' : '255,120,220' });
  burst(o.x, o.y - 10, 18 + o.r, o.team === 'A' ? '#00e5ff' : '#ff2bd6', 260, 5, .8);
  burst(o.x, o.y - 10, 10, '#c9d6ea', 200, 3, .6);
  addShake(o.kind === 'boss' ? 18 : 6, o.x, o.y);
  sound(7, o);
  if (by && by !== o && o.kind !== 'sentry') { if (by.kills != null) by.kills++; feed.push({ t: now, by: by.name, bt: by.team, o: o.name, ot: o.team }); }
  if (o.team === 'B' && o.kind !== 'sentry') scoreKill(o, by);
  if (o.kind === 'sentry') return;
  if (o.team === 'A') {
    o.downed = true; o.reviveP = 0; o.downs++; if (o.isPlayer) { lvStats.downs++; streak = 0; }
    if (o.isPlayer) { showMsg('Du bist ausgeschaltet! Dein Team kann dich wiederbeleben.', 2.4, 'B'); cue('down'); }
  } else {
    decals.push({ x: o.x, y: o.y, r: o.r, t: now });
    if (o.elite) { powerups.push({ x: o.x - 12, y: o.y, type: pick(POWER_IDS) }); powerups.push({ x: o.x + 12, y: o.y, type: pick(['heal', 'dmg', 'rapid']) }); }
    else if (o.kind !== 'turret' && o.kind !== 'cannon' && o.kind !== 'boss' && Math.random() < .2) powerups.push({ x: o.x, y: o.y, type: pick(POWER_IDS) });
    else if (drops.length < 5 && (o.kind === 'brute' || o.kind === 'schuetze' ? Math.random() < .45 : o.kind === 'guard' && Math.random() < .12)) drops.push({ x: o.x, y: o.y, id: pick(WEAPON_IDS), t0: now });
    if (o.kind === 'boss') {
      slowT = 1.2;
      for (let i = 0; i < 5; i++) burst(o.x + rnd(-40, 40), o.y + rnd(-40, 40), 20, pick(['#ff2bd6', '#00e5ff', '#ffe14d']), 360, 6, 1.2);
      for (const e of foes()) kill(e, null);
      for (const h of heroes()) if (h.downed) revive(h, .6);
      phase = 'won'; phaseT = 1e9;
      try { const done = JSON.parse(localStorage.getItem('grenzposten-done') || '[]'); if (!done.includes(level)) { done.push(level); localStorage.setItem('grenzposten-done', JSON.stringify(done)); } } catch {}
      const stars = levelStars(), bonus = stars * 1000 * (1 + diff);
      addScore(bonus);
      try { const best = JSON.parse(localStorage.getItem('grenzposten-best') || '{}'), b = best[level] || { s: 0, st: 0 }; best[level] = { s: Math.max(b.s, score), st: Math.max(b.st, stars) }; localStorage.setItem('grenzposten-best', JSON.stringify(best)); } catch {}
      showMsg(`${o.name} zerstört! ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)} +${bonus}`, 3.4, 'A');
      if (level < LEVELS.length - 1) {
        queueUpgrade(() => { showMsg(`Weiter zum nächsten Einsatz: ${LEVELS[level + 1].name}`, 2.2, 'A'); setTimeout(() => { if (phase === 'won') { loadLevel(level + 1); startSector(0); } }, 2200); });
      } else setTimeout(() => { if (phase === 'won') missionOver(true); }, 3200);
    }
  }
}
function revive(h, frac = .4) {
  if (!h.downed) return;
  h.alive = true; h.downed = false; h.reviveP = 0; h.hp = Math.round(h.max * frac); h.prot = 1.5; h.lastCombat = now;
  fx.push({ x: h.x, y: h.y, r: 60, t: .5, T: .5, col: '120,240,255', ring: true });
  burst(h.x, h.y - 10, 14, '#00e5ff', 200, 4, .6);
  if (h.isPlayer) { showMsg('Wiederbelebt!', 1.2, 'A'); cue('revive'); } else sound(0, h);
}
function heal(o, amt) { if (o.alive && o.hp < o.max) o.hp = Math.min(o.max, o.hp + amt); }
// ---------- Punkte und Abschussserien ----------
let score = 0, streak = 0, streakT = 0, lvStats = { t0: 0, downs: 0 };
const STREAK = ['', '', 'Doppelabschuss!', 'Dreifach!', 'Vierfach!', 'Serie ×5!'];
function addScore(n, x, y) {
  score += n;
  if (x != null) nums.push({ x, y, h: 70, txt: '+' + n, t: .9, col: '#ffd24a' });
}
function scoreKill(o, by) {
  const own = by && (by.isPlayer || by.owner === player);
  let pts = Math.round((SCORE[o.kind] || 80) * (o.elite ? 2.5 : 1) * (1 + .25 * diff));
  if (!own) { score += Math.round(pts * .3); return; }   // Abschüsse der Bots zählen anteilig
  cue('kill');
  streak = now - streakT < 3 ? streak + 1 : 1; streakT = now;
  if (streak >= 2) pts = Math.round(pts * (1 + .25 * (streak - 1)));
  addScore(pts, o.x, o.y);
  if (streak >= 2) {
    const el = $('streak');
    if (el) { el.textContent = STREAK[Math.min(streak, 5)].replace('×5', '×' + streak); el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); }
    player.sup = Math.min(1, player.sup + .12);   // Serien laden den Super auf
    if (streak >= 3) { player.buffs.dmg = Math.max(player.buffs.dmg, 3); }
    setTimeout(() => cue('streak', streak), 90);
  }
}
function levelStars() {
  // ★ geschafft · ★ nie ausgeschaltet · ★ unter der Zielzeit
  const t = now - lvStats.t0, par = 300 + 60 * level;
  return 1 + (lvStats.downs === 0 ? 1 : 0) + (t < par ? 1 : 0);
}
function destroyCrates(x, y, r) {
  const x0 = Math.floor((x - r) / TS), x1 = Math.floor((x + r) / TS), y0 = Math.floor((y - r) / TS), y1 = Math.floor((y + r) / TS);
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
    if (tx < 1 || ty < 1 || tx >= W - 1 || ty >= H - 1 || grid[ty][tx] !== 2) continue;
    if (Math.hypot((tx + .5) * TS - x, (ty + .5) * TS - y) > r + TS * .5) continue;
    grid[ty][tx] = 0; gridVer++;
    if (Math.random() < .22) powerups.push({ x: (tx + .5) * TS, y: (ty + .5) * TS, type: pick(['heal', 'heal', 'rapid', 'speed', 'dmg']) });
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
// Sprengling: explodiert in der Nähe von Helden
function blast(u) {
  const b = u.e.blast;
  u.alive = false; u.hp = 0;
  splashAt(u.x, u.y, { splash: b.radius, dmg: b.dmg, team: 'B', owner: u });
  burst(u.x, u.y, 20, '#ff2b55', 300, 5, .6);
}

const spd = u => (u.c ? u.c.speed * (1 + .12 * u.up.speed) * (u.cloak > 0 ? 1.25 : 1) : u.e.speed) * (u.buffs.speed > 0 ? 1.3 : 1);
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
  botDodge(u, dt);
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
      const K = wpn(u), want = K.type === 'spread' ? 170 : K.type === 'flame' ? 180 : K.type === 'chain' ? K.range * .6 : K.range * .7;
      if ((K.auto ? u.over : u.ammo < 1) || low) {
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
    if (b.react <= 0 && clear && best < K2.range * .97 + target.r && (K2.auto ? !u.over : u.ammo >= 2 || best < K2.range * .6 || Math.random() < dt * 2)) {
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
// Bots weichen Geschossen und Sturmangriffen aus, die auf sie zufliegen
function botDodge(u, dt) {
  const b = u.bot; b.dodgeT -= dt;
  if (b.dodgeT > 0 || u.rollCd > 0 || u.roll) return;
  b.dodgeT = .18;
  for (const s of shots) {
    if (s.team === u.team) continue;
    const rx = u.x - s.x, ry = u.y - s.y, along = rx * s.dx + ry * s.dy;
    if (along < 0 || along > 150) continue;
    if (Math.abs(rx * s.dy - ry * s.dx) > u.r + s.r + 6) continue;
    if (Math.random() < (s.big || s.splash ? .7 : .35)) { const side = Math.random() < .5 ? 1 : -1; dodge(u, -s.dy * side, s.dx * side); }
    return;
  }
  for (const e of foes()) if (e.ai && e.ai.windup > 0 && dist(e, u) < 300 && Math.random() < .6) { const a = e.ai.ang; dodge(u, -Math.sin(a), Math.cos(a)); return; }
}
// Bots nehmen die Waffe, die auf diese Entfernung am meisten Schaden macht
function botWeapon(u, d) {
  if (!u.ws[1] || u.burst || u.cd > .1) return;
  const score = id => { const k = WEAPONS[id]; if (d > k.range * .95) return 0; if (k.auto) return k.dmg / k.cd * (k.type === 'flame' ? 1.6 : .8); const per = (k.n || 1) * k.dmg * (k.type === 'spread' && d > 220 ? .4 : 1) * (k.type === 'chain' ? 1.6 : 1); return per / k.reload; };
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
  if (s.type === 'cloak') { if (target && (u.hp < u.max * .5 || d < 300)) useSuper(u, u.a, 0); return; }
  if (s.type === 'nova') { if (foes().filter(o => dist(o, u) < s.radius).length >= (d < 140 ? 1 : 2)) useSuper(u, u.a, 0); return; }
  if (s.type === 'sentry') { if (target && clear) useSuper(u, Math.atan2(target.y - u.y, target.x - u.x), 60); return; }
  if (!target || d > s.range) return;
  if (s.type === 'dash' && !clear) return;
  const aim = autoAim(u, s.range, s.type === 'pierce' ? s.speed : 0, ALLY.lead, target);
  useSuper(u, aim.a, aim.d);
}

// ---------- Gegner-KI ----------
// Ziele: Helden und aufgestellte Geschütze. Getarnte Helden sieht nur, wer ganz nah ist.
function enemyTarget(u) {
  let t = null, bd = 1e9;
  for (const o of friends()) {
    if (o.cloak > 0 && dist(u, o) > 70) continue;
    const s = dist(u, o) + (los(u, o) ? 0 : 350) + (o.kind === 'sentry' ? 120 : 0);
    if (s < bd) { bd = s; t = o; }
  }
  return t;
}
// Aufgestelltes Geschütz (Bastion): schießt auf den nächsten Gegner in Sicht
function sentryUpdate(u, dt) {
  u.life -= dt; u.cd -= dt;
  if (u.life <= 0) { u.alive = false; burst(u.x, u.y - 10, 14, '#ff7a1a', 200, 4, .6); fx.push({ x: u.x, y: u.y, r: 40, t: .4, T: .4, col: '255,122,26', ring: true }); return; }
  const k = u.e.atk;
  let t = null, bd = k.range;
  for (const o of foes()) { const d = dist(u, o); if (d < bd && los(u, o)) { bd = d; t = o; } }
  if (!t) return;
  const lead = bd / k.speed * .6, ang = Math.atan2(t.y + t.vy * lead - u.y, t.x + t.vx * lead - u.x);
  turnTo(u, ang, u.e.turn, dt);
  if (u.cd <= 0 && Math.abs(angDiff(u.a, ang)) < .25) {
    u.cd = k.cd;
    spawnShot(u, u.a + rnd(-k.spread, k.spread), Object.assign({ fx: 'tracer', col: 0xff7a1a, type: 'single' }, k));
    fx.push({ x: u.x + Math.cos(u.a) * 26, y: u.y + Math.sin(u.a) * 26, r: 16, t: .07, T: .07, col: '255,180,80', flash: true, h: 30 });
    gunSound('gatling', u);
  }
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
  if (u.kind === 'turret' || u.kind === 'cannon') {
    turnTo(u, ang, e.turn, dt);
    if (ai.burst <= 0 && u.cd <= 0 && clear && d < e.atk.range && Math.abs(angDiff(u.a, ang)) < .2) { ai.burst = e.burstN; ai.burstT = u.kind === 'cannon' ? .5 : 0; if (u.kind === 'cannon') sound(12, u); }
    if (ai.burst > 0) {
      ai.burstT -= dt;
      if (ai.burstT <= 0) {
        spawnShot(u, u.a + rnd(-e.atk.spread, e.atk.spread), e.atk, false, u.kind === 'cannon' ? { r: 10, big: true } : {});
        ai.burst--; ai.burstT = e.atk.cd; sound(11, u); if (ai.burst === 0) u.cd = e.rest;
        if (u.kind === 'cannon') { addShake(3, u.x, u.y); fx.push({ x: u.x + Math.cos(u.a) * 30, y: u.y + Math.sin(u.a) * 30, r: 30, t: .12, T: .12, col: '255,160,60', flash: true, h: 30 }); }
      }
    }
    return;
  }
  if (u.kind === 'sprengling') {
    // Sprengling: stürzt sich aufs Ziel, blinkt kurz und explodiert
    if (ai.fuse > 0) { ai.fuse -= dt; moveUnit(u, Math.cos(ang) * 40, Math.sin(ang) * 40, dt); if (ai.fuse <= 0) blast(u); return; }
    turnTo(u, ang, 9, dt);
    if (d < 62 && u.prot <= 0) { ai.fuse = e.blast.fuse; sound(12, u); return; }
    if (clear && d < 300) moveUnit(u, Math.cos(ang) * spd(u), Math.sin(ang) * spd(u), dt);
    else { pathTo(ai, u, t.x, t.y, .4); followPath(u, spd(u), dt, ai.path); }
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
      for (const h of friends()) if (!ch.hit.has(h) && dist(h, u) < u.r + h.r + 6) { ch.hit.add(h); damage(h, e.charge.dmg, u, ch.dx * 7, ch.dy * 7); }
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
  // Drohne, Wächter und Schütze: Abstand halten, seitlich ausweichen, Feuerstöße
  const speed = spd(u);
  if (!clear || d > e.atk.range * .9) { pathTo(ai, u, t.x, t.y, .7); followPath(u, speed, dt, ai.path); }
  else {
    ai.strafeT -= dt;
    if (ai.strafeT <= 0) { ai.strafe = Math.random() < .5 ? -1 : 1; ai.strafeT = rnd(.5, 1.4); }
    const back = d < e.want * .7 ? -.7 : d > e.want * 1.2 ? .5 : 0;
    const f = ai.burst > 0 && u.kind === 'schuetze' ? .2 : .7;
    const sx = (-Math.sin(ang) * ai.strafe + Math.cos(ang) * back) * speed * f, sy = (Math.cos(ang) * ai.strafe + Math.sin(ang) * back) * speed * f;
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
// Endbosse mit drei Phasen; was sie können, steht in LEVELS[...].boss
function bossUpdate(u, t, d, clear, ang, dt) {
  const ai = u.ai, B = u.e, frac = u.hp / u.max, ph = frac > .66 ? 1 : frac > .33 ? 2 : 3;
  if (ph !== ai.phase) {
    ai.phase = ph; addShake(10); slowT = .3;
    showMsg(ph === 2 ? `${B.name} ruft Verstärkung!` : `${B.name} wird wütend!`, 2, 'B');
    summon(u, ph);
  }
  if (ai.charge) {
    const ch = ai.charge, step = Math.min(ch.left, 480 * dt), nx = u.x + ch.dx * step, ny = u.y + ch.dy * step;
    if (hitsWall(nx, ny, u.r)) { ai.charge = null; addShake(10, u.x, u.y); ring(u, 20, 0, 340); return; }
    u.x = nx; u.y = ny; ch.left -= step; u.vx = ch.dx * 480; u.vy = ch.dy * 480;
    for (const h of friends()) if (!ch.hit.has(h) && dist(h, u) < u.r + h.r + 6) { ch.hit.add(h); damage(h, 1400, u, ch.dx * 9, ch.dy * 9); }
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
    const n = B.fan + (ph === 3 ? 2 : 0);
    for (let i = 0; i < n; i++) spawnShot(u, ang + (i / (n - 1) - .5) * .5, { dmg: 300, speed: 560, range: 900 }, false, { r: 7, big: true });
    sound(11, u);
  }
  // Granaten mit Flächenschaden
  if (B.shell) {
    ai.shellT -= dt;
    if (ai.shellT <= 0 && clear) {
      ai.shellT = [0, 2.6, 2.2, 1.8][ph];
      for (let i = -1; i <= 1; i++) spawnShot(u, ang + i * .25, { dmg: 650, speed: 360, range: Math.min(900, d + 40), splash: 80 }, false, { r: 11, big: true });
      sound(12, u); addShake(4, u.x, u.y);
    }
  }
  // Kugelring
  ai.ringT -= dt;
  if (ai.ringT <= 0) { ai.ringT = [0, 3.2, 2.6, 2.1][ph]; ring(u, B.ring[ph], ai.spinA, 360); ai.spinA += .2; }
  // Spirale und Verstärkung ab Phase 2
  if (ph >= 2) {
    if (B.spiral) {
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
    }
    ai.summonT -= dt;
    if (ai.summonT <= 0) { ai.summonT = 14; summon(u, ph); }
  }
  // Sturmangriff in Phase 3
  if (ph === 3 && B.charge) {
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
  const kinds = u.e.summon.slice(0, ph === 3 ? 3 : 2);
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
const dgPos = () => cw < 560 ? { x: cw - 42, y: ch - 290 } : { x: cw - 85, y: ch - 215 };
function moveInput() {
  let mx = 0, my = 0;
  if (keys.w || keys.arrowup) my -= 1;
  if (keys.s || keys.arrowdown) my += 1;
  if (keys.a || keys.arrowleft) mx -= 1;
  if (keys.d || keys.arrowright) mx += 1;
  const L = stickVec(sticks.move);
  if (L.m > .12) { const f = Math.min(1, (L.m - .12) / .38); mx = L.x / L.m * f; my = L.y / L.m * f; }   // voller Lauf ab halbem Weg, auch am Bildschirmrand
  const m = Math.hypot(mx, my);
  if (m > 1) { mx /= m; my /= m; }
  return { mx, my, m: Math.min(1, m) };
}

addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (keys[k]) return;
  keys[k] = true;
  if (!player || phase === 'menu' || phase === 'over') return;
  if (k === 'i' || (k === 'escape' && paused)) { toggleGear(); return; }
  if (paused) return;
  if (k === ' ') { e.preventDefault(); playerAuto(); }
  if (k === 'shift' || k === 'f') { e.preventDefault(); const mi = moveInput(); dodge(player, mi.mx, mi.my); }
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
    const dg = dgPos();
    if (player && Math.hypot(x - dg.x, y - dg.y) < 36) { const mi = moveInput(); dodge(player, mi.mx, mi.my); return; }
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
    else if (v.m >= DEAD && !(k === 'atk' && wpn(player).auto)) k === 'atk' ? attack(player, Math.atan2(v.y, v.x)) : useSuper(player, Math.atan2(v.y, v.x), v.m * range);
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
  const k = wpn(player);
  if (k.auto) { player.autoT = .55; return; }   // Dauerfeuer: kurzer Feuerstoß aufs nächste Ziel
  const aim = autoAim(player, k.range, k.speed || 0);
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
  if (!u.alive || u.dash || u.roll) return;
  let { mx, my, m } = moveInput();
  if (phase === 'start') { mx = 0; my = 0; }
  moveUnit(u, mx * spd(u), my * spd(u), dt);
  const A = stickVec(sticks.atk), S = stickVec(sticks.sup), k = wpn(u);
  if (A.m >= DEAD) u.a = Math.atan2(A.y, A.x);
  else if (S.m >= DEAD) u.a = Math.atan2(S.y, S.x);
  else if (!touchMode && mouse.seen && (mouse.down || mouse.right || keys.e)) { const w = cursorWorld(); u.a = Math.atan2(w.y - u.y, w.x - u.x); }
  else if (u.faceT <= 0 && m > .1) turnTo(u, Math.atan2(my, mx), 14, dt);
  if (!touchMode && mouse.down && mouse.seen) { const w = cursorWorld(); attack(u, Math.atan2(w.y - u.y, w.x - u.x)); }
  if (k.auto) {
    // Dauerfeuer: Stick gezogen halten oder Leertaste halten
    if (A.m >= DEAD) attack(u, Math.atan2(A.y, A.x));
    else if (u.autoT > 0 || keys[' ']) {
      u.autoT -= dt;
      const aim = autoAim(u, k.range, k.speed || 0);
      attack(u, aim ? aim.a : u.a);
    }
  }
}

// ---------- Spielschleife ----------
// Pro Bild für jeden Helden: Munition, Hitze, Ausweichen, Tarnung und die Upgrades
function heroTick(u, dt) {
  const k = wpn(u), rm = rateMul(u);
  u.cd = Math.max(0, u.cd - dt);
  u.kick = Math.max(0, u.kick - dt * 30);
  u.rollCd -= dt; u.cloak = Math.max(0, u.cloak - dt);
  if (u.ammo < maxAmmo(u)) { u.ammoP += dt / ((k.reload || 1.3) / rm); if (u.ammoP >= 1) { u.ammo++; u.ammoP = 0; } } else u.ammoP = 0;
  if (now - (u.shotT || -9) > .18 || !k.auto) { u.heat = Math.max(0, u.heat - dt * .6 * rm); if (u.over && u.heat <= .3) u.over = false; }
  if (now - u.lastCombat > 3 && phase === 'live') heal(u, u.max * .13 * dt);
  if (u.up.regen) heal(u, u.max * .012 * u.up.regen * dt);
  if (u.up.shieldgen) { u.sgT -= dt; if (u.sgT <= 0) { u.sgT = 8; const amt = Math.round(u.max * .15 * u.up.shieldgen); if (u.shield < amt) { u.shield = amt; u.shieldT = 8; } } }
  if (u.roll) {
    const r = u.roll, step = ROLL.dist / ROLL.T * dt;
    r.t += dt;
    const nx = u.x + r.dx * step, ny = u.y + r.dy * step;
    if (!hitsWall(nx, u.y, u.r)) u.x = nx; if (!hitsWall(u.x, ny, u.r)) u.y = ny;
    u.vx = r.dx * ROLL.dist / ROLL.T; u.vy = r.dy * ROLL.dist / ROLL.T;
    if (Math.random() < .5) parts.push({ x: u.x, y: u.y, z: 2, vx: rnd(-30, 30), vy: rnd(-30, 30), vz: rnd(10, 40), t: .35, T: .35, col: u.c.accent, size: 4 });
    if (r.t >= ROLL.T) u.roll = null;
  }
  // Begleitdrohnen schießen auf den nächsten Gegner
  if (u.up.drone && u.alive && phase !== 'start') {
    u.droneT -= dt;
    if (u.droneT <= 0) {
      const t = nearest(foes(), u, 480);
      if (t && los(u, t)) {
        u.droneT = .55 / u.up.drone;
        const da = now * 2.2 + (Math.floor(now * 7) % u.up.drone) * Math.PI, from = { x: u.x + Math.cos(da) * 34, y: u.y + Math.sin(da) * 34 };
        const a = Math.atan2(t.y - from.y, t.x - from.x);
        spawnShot(u, a + rnd(-.04, .04), { fx: 'bolt', col: 0x7defff, type: 'single', dmg: 140, speed: 900, range: 520 }, false, { from });
        fx.push({ x: from.x, y: from.y, r: 10, t: .06, T: .06, col: '125,239,255', flash: true, h: 52 });
        if (u.isPlayer) gunSound('drone', u);
      } else u.droneT = .2;
    }
  }
}
function update(dt) {
  if (ac) setMuffle(!!(player && player.downed && phase !== 'menu' && phase !== 'over') || paused);
  if (paused) return;
  if (player && player.alive && !player.downed && player.hp < player.max * .3 && phase === 'live') { hbT -= dt; if (hbT <= 0) { cue('heart'); hbT = .85; } } else hbT = 0;
  if (phase === 'upgrade' || phase === 'upgradeW') { shake *= .9; return; }
  if (slowT > 0) { slowT -= dt; dt *= .35; }
  now += dt;
  shake *= Math.exp(-dt * 9); hurtT = Math.max(0, hurtT - dt);
  if (phase === 'menu' || phase === 'over') return;
  for (const u of units) {
    if (!u.alive) continue;
    u.faceT -= dt; u.flashT -= dt; u.prot -= dt;
    u.buffs.dmg -= dt; u.buffs.speed -= dt; u.buffs.rapid -= dt;
    if (u.shieldT > 0) { u.shieldT -= dt; if (u.shieldT <= 0) u.shield = 0; }
    if (u.kind !== 'hero') continue;
    heroTick(u, dt);
    if (u.burst) {
      u.burst.t -= dt;
      if (u.burst.t <= 0) {
        const k = u.burst.k, a = u.burst.ang + rnd(-k.spread, k.spread);
        spawnShot(u, a, k); sideShots(u, a, k); muzzle(u, a, k); gunSound(k.snd, u); if (u.isPlayer) addShake(k.kick * .5);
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
      if (pu.type === 'shield') { u.shield = P.amount; u.shieldT = P.dur; } else if (pu.type === 'heal') { heal(u, u.max * .35); if (u.isPlayer) hurtT = 0; } else u.buffs[pu.type] = P.dur;
      nums.push({ x: u.x, y: u.y, h: 90, txt: P.name, t: 1.2, col: P.col });
      fx.push({ x: u.x, y: u.y, r: 60, t: .4, T: .4, col: '255,255,255', ring: true });
      burst(u.x, u.y - 10, 14, P.col, 200, 4, .6);
      if (u.isPlayer) cue('pickup', pu.type); else sound(0, u);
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
    if (phase !== 'start') for (const u of units) if (u.alive && !u.dash && !u.roll) { if (u.bot) allyUpdate(u, dt); else if (u.ai) enemyUpdate(u, dt); else if (u.kind === 'sentry') sentryUpdate(u, dt); }
    for (let i = 0; i < units.length; i++) for (let j = i + 1; j < units.length; j++) {
      const a = units[i], b = units[j];
      if (!a.alive || !b.alive) continue;
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), rr = a.r + b.r;
      if (d > 0 && d < rr) {
        const fixed = o => o.kind === 'turret' || o.kind === 'cannon' || o.kind === 'sentry' || o.kind === 'boss';
        const wa = fixed(a) ? 0 : 1, wb = fixed(b) ? 0 : 1;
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
        if (s.pierce || s.flame) { if (s.hits.has(o)) continue; s.hits.add(o); damage(o, s.dmg, s.owner, s.flame ? null : s.dx, s.flame ? null : s.dy, s.flame); if (s.flame) { s.dmg *= .8; burst(o.x, o.y - 8, 2, '#3cff7a', 120, 3, .3); } }
        else if (s.pass > 0 && !s.splash) { if (s.hits.has(o)) continue; s.hits.add(o); s.pass--; damage(o, s.dmg, s.owner, s.dx, s.dy); s.dmg *= .8; }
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
  units = units.filter(u => u.kind === 'hero' || u.alive);
  if (decals.length > 40) decals.shift();
  feed = feed.filter(f => now - f.t < 6);

  phaseT -= dt;
  if (phase === 'start' && phaseT <= 0) {
    phase = 'live';
    activateSector(sector);
  } else if (phase === 'live') {
    if (sectorActive && sector < 2) {
      const left = foes();
      if (waveIdx < LV.waves[sector].length) {
        if (left.filter(f => f.kind !== 'turret' && f.kind !== 'cannon').length <= 1) { waveDelay -= dt; if (waveDelay <= 0) { spawnWave(); waveDelay = 2.5; } }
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
// Boden je Einsatz vorzeichnen: Metallplatten, Leiterbahnen, Schächte, Markierungen
const ground = document.createElement('canvas');
const floorImg = new Image();
floorImg.onload = () => { if (typeof LV !== 'undefined' && LV && typeof floorTex !== 'undefined') { paintGround(); floorTex.needsUpdate = true; } };
floorImg.src = 'img/floor.jpg?v=1';
function paintGround() {
  const T = LV.theme;
  const GS = gfx === 2 ? 1.5 : 1;
  if (ground.width && ground.width !== W * TS * GS && typeof floorTex !== 'undefined') floorTex.dispose();   // Größe ändert sich: Textur neu anlegen
  ground.width = W * TS * GS; ground.height = H * TS * GS;
  const g = ground.getContext('2d');
  g.setTransform(GS, 0, 0, GS, 0, 0);
  g.fillStyle = '#0a0c18'; g.fillRect(0, 0, W * TS, H * TS);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const h = hash2(x + level * 7, y), px = x * TS, py = y * TS;
    g.fillStyle = `hsl(${T.hue + h * 10},${T.sat + h * 8}%,${9 + h * 3}%)`;
    g.fillRect(px + 1, py + 1, TS - 2, TS - 2);
    g.fillStyle = 'rgba(255,255,255,.035)'; g.fillRect(px + 1, py + 1, TS - 2, 2);
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(px + 1, py + TS - 3, TS - 2, 2);
    if (h > .86) { g.fillStyle = `rgba(${T.trace[0]},.06)`; g.fillRect(px + 6, py + 6, TS - 12, TS - 12); }
    if (h < .05) { g.fillStyle = `rgba(${T.trace[1]},.55)`; g.fillRect(px + TS - 8, py + 6, 3, 3); }
    if (h > .5 && h < .53) { g.fillStyle = 'rgba(0,0,0,.35)'; for (let i = 0; i < 4; i++) g.fillRect(px + 8, py + 10 + i * 6, TS - 16, 2); }
  }
  // Bodenplatten-Textur (selbst erzeugt), per Überlagerung auf die Farbe des Einsatzes
  if (floorImg.complete && floorImg.naturalWidth) {
    const pat = g.createPattern(floorImg, 'repeat');
    pat.setTransform(new DOMMatrix().scale(TS * 4 / floorImg.naturalWidth));
    g.save(); g.globalCompositeOperation = 'overlay'; g.globalAlpha = .9; g.fillStyle = pat; g.fillRect(0, 0, W * TS, H * TS); g.restore();
  }
  // Leiterbahnen
  g.lineWidth = 2;
  for (let i = 0; i < 90; i++) {
    let x = Math.floor(hash2(i, 3 + level) * W) * TS + TS / 2, y = Math.floor(hash2(7 + level, i) * H) * TS + TS / 2;
    const col = `rgba(${T.trace[i % 3 ? 0 : 1]},.14)`;
    g.strokeStyle = col; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 4; k++) {
      const L = (2 + Math.floor(hash2(k, i) * 4)) * TS * (hash2(i + k, 9) > .5 ? 1 : -1);
      if (hash2(i, k) > .5) x += L; else y += L;
      g.lineTo(x, y);
    }
    g.stroke();
    g.fillStyle = col; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill();
  }
  // Schächte: tiefe, leuchtende Flüssigkeit mit Rand
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (baseGrid[y][x] === 6) {
    const px = x * TS, py = y * TS, [r, gg, b] = T.pit;
    const gr = g.createLinearGradient(px, py, px, py + TS);
    gr.addColorStop(0, `rgb(${r * .3},${gg * .3},${b * .3})`); gr.addColorStop(1, `rgb(${r},${gg},${b})`);
    g.fillStyle = gr; g.fillRect(px, py, TS, TS);
    if (T.style === 'sky') {   // Abgrund: tief unten die Lichter der Stadt
      g.fillStyle = '#02040a'; g.fillRect(px, py, TS, TS);
      for (let i = 0; i < 7; i++) { const h = hash2(x * 7 + i, y); g.fillStyle = h > .6 ? 'rgba(255,210,74,.8)' : 'rgba(0,229,255,.7)'; g.fillRect(px + hash2(i, x + y) * TS, py + hash2(y, i + x) * TS, 1.5, 1.5); }
    }
    g.strokeStyle = `rgba(${T.pitGlow},.35)`; g.lineWidth = 1.5;
    if (T.style !== 'sky') for (let i = 0; i < 3; i++) { const yy = py + 8 + i * 12 + hash2(x, y + i) * 4; g.beginPath(); g.moveTo(px, yy); g.bezierCurveTo(px + 13, yy - 3, px + 27, yy + 3, px + TS, yy); g.stroke(); }
    const edge = (dx, dy) => baseGrid[y + dy] && baseGrid[y + dy][x + dx] !== 6;
    g.fillStyle = `rgba(${T.pitGlow},.8)`;
    if (edge(0, -1)) g.fillRect(px, py, TS, 3);
    if (edge(0, 1)) g.fillRect(px, py + TS - 3, TS, 3);
    if (edge(-1, 0)) g.fillRect(px, py, 3, TS);
    if (edge(1, 0)) g.fillRect(px + TS - 3, py, 3, TS);
  }
  // Stil des Einsatzes auf dem Boden
  const st = T.style, nearPit = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => baseGrid[y + dy] && baseGrid[y + dy][x + dx] === 6);
  const hazard = (px, py, w, h) => { g.save(); g.beginPath(); g.rect(px, py, w, h); g.clip(); g.fillStyle = 'rgba(20,16,8,.9)'; g.fillRect(px, py, w, h); g.fillStyle = 'rgba(255,200,40,.75)'; for (let k = -h; k < w + h; k += 12) { g.beginPath(); g.moveTo(px + k, py); g.lineTo(px + k + 6, py); g.lineTo(px + k + 6 - h, py + h); g.lineTo(px + k - h, py + h); g.fill(); } g.restore(); };
  if (st === 'harbor' || st === 'sky' || st === 'factory') {   // Warnstreifen an Kanten zu Wasser und Abgrund
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (baseGrid[y][x] !== 6 && baseGrid[y][x] !== 1 && nearPit(x, y)) {
      const px = x * TS, py = y * TS;
      if (baseGrid[y - 1][x] === 6) hazard(px, py, TS, 6); if (baseGrid[y + 1][x] === 6) hazard(px, py + TS - 6, TS, 6);
      if (baseGrid[y][x - 1] === 6) hazard(px, py, 6, TS); if (baseGrid[y][x + 1] === 6) hazard(px + TS - 6, py, 6, TS);
    }
  }
  if (st === 'harbor') {   // Kai-Markierungen
    g.strokeStyle = 'rgba(255,210,74,.22)'; g.lineWidth = 3; g.setLineDash([22, 14]);
    for (const xx of [5, 24]) { g.beginPath(); g.moveTo(xx * TS, TS); g.lineTo(xx * TS, (H - 1) * TS); g.stroke(); }
    g.setLineDash([]);
  }
  if (st === 'core') {   // rotes Sechseckgitter
    g.strokeStyle = `rgba(${T.trace[0]},.09)`; g.lineWidth = 1.5; const R6 = 34, hx = R6 * 1.732;
    for (let yy = 0, row = 0; yy < H * TS + R6; yy += R6 * 1.5, row++) for (let xx = row % 2 ? hx / 2 : 0; xx < W * TS + hx; xx += hx) {
      g.beginPath(); for (let k = 0; k <= 6; k++) { const a = k * Math.PI / 3 + Math.PI / 6; g[k ? 'lineTo' : 'moveTo'](xx + Math.cos(a) * R6, yy + Math.sin(a) * R6); } g.stroke();
    }
  }
  if (st === 'factory') {   // leuchtende Leiterbahnen mit Knoten
    g.lineWidth = 3;
    for (let i = 0; i < 40; i++) {
      let x = Math.floor(hash2(i, 31) * W) * TS, y = Math.floor(hash2(31, i) * H) * TS;
      g.strokeStyle = `rgba(${T.trace[i % 2]},.32)`; g.shadowColor = `rgb(${T.trace[i % 2]})`; g.shadowBlur = 8;
      g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 3; k++) { const L = (3 + Math.floor(hash2(k, i + 5) * 5)) * TS * (hash2(i, k + 9) > .5 ? 1 : -1); if (k % 2) y += L; else x += L; g.lineTo(x, y); }
      g.stroke(); g.fillStyle = g.strokeStyle; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill();
    }
    g.shadowBlur = 0;
  }
  if (st === 'rain') {   // Pfützen mit Neon-Spiegelungen
    for (let i = 0; i < 70; i++) {
      const x = TS + hash2(i, 77) * (W - 2) * TS, y = TS + hash2(77, i) * (H - 2) * TS, tx = Math.floor(x / TS), ty = Math.floor(y / TS);
      if (baseGrid[ty][tx] === 1 || baseGrid[ty][tx] === 6) continue;
      const rx = 18 + hash2(i, 3) * 38, ry = rx * (.4 + hash2(3, i) * .3), c = i % 3 ? T.trace[0] : T.trace[1];
      const gr = g.createRadialGradient(x, y, 0, x, y, rx);
      gr.addColorStop(0, `rgba(${c},.32)`); gr.addColorStop(.7, `rgba(${c},.12)`); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill();
      g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill();
      g.strokeStyle = `rgba(${c},.35)`; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, rx * .6, ry * .6, 0, 0, 7); g.stroke();
    }
  }
  if (st === 'sky') {   // Landemarkierungen
    for (const p of [SECTOR_START[1], SECTOR_START[2]]) if (p) {
      const cx = p.x, cy = p.y - 40;
      g.strokeStyle = 'rgba(255,210,74,.45)'; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, 52, 0, 7); g.stroke();
      g.fillStyle = 'rgba(255,210,74,.45)'; g.fillRect(cx - 18, cy - 22, 7, 44); g.fillRect(cx + 11, cy - 22, 7, 44); g.fillRect(cx - 11, cy - 4, 22, 7);
    }
  }
  // Startplattform
  const xs = startPts.map(p => p.x), ys = startPts.map(p => p.y);
  const x0 = Math.min(...xs) - TS * .9, y0 = Math.min(...ys) - TS * .9, x1 = Math.max(...xs) + TS * .9, y1 = Math.max(...ys) + TS * .9;
  g.strokeStyle = `rgba(${T.trace[0]},.6)`; g.lineWidth = 3; g.strokeRect(x0, y0, x1 - x0, y1 - y0);
  g.fillStyle = `rgba(${T.trace[0]},.07)`; g.fillRect(x0, y0, x1 - x0, y1 - y0);
  // Arena des Endbosses
  g.strokeStyle = `rgba(${T.trace[1]},.28)`; g.lineWidth = 2;
  for (const r of [120, 190, 260]) {
    g.beginPath();
    for (let k = 0; k <= 6; k++) { const a = k * Math.PI / 3 + Math.PI / 6; g[k ? 'lineTo' : 'moveTo'](bossPt.x + Math.cos(a) * r, bossPt.y + Math.sin(a) * r * .8); }
    g.stroke();
  }
  // Teleporter der Gegner
  for (const s of enemyPts) for (const p of s) {
    g.fillStyle = 'rgba(255,43,214,.12)'; g.beginPath(); g.arc(p.x, p.y, 16, 0, 7); g.fill();
    g.strokeStyle = 'rgba(255,43,214,.5)'; g.lineWidth = 2; g.stroke();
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
// Grafikstufe: 2 hoch (Leuchten, feine Schatten), 1 mittel, 0 niedrig (ohne Schatten und Leuchten)
let gfx = touchMode ? 1 : 2;
try { const g = localStorage.getItem('grenzposten-grafik'); if (g != null && +g >= 0 && +g <= 2) gfx = +g; } catch {}
let renderer = null, composer = null, bloom = null;
try {
  renderer = new T3.WebGLRenderer({ canvas: glc, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T3.PCFSoftShadowMap;
  renderer.toneMapping = T3.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  renderer.outputColorSpace = T3.SRGBColorSpace;
} catch (e) {
  const p = document.getElementById('err'); if (p) { p.hidden = false; p.textContent = 'Dein Browser unterstützt kein WebGL, das 3D-Spiel kann nicht laufen.'; }
}
const scene = new T3.Scene();
scene.background = new T3.Color(0x05060d);
scene.fog = new T3.Fog(0x05060d, 1200, 2600);
const camera = new T3.PerspectiveCamera(36, 1, 20, 5000);
const hemi = new T3.HemisphereLight(0x9aa8ff, 0x2a1640, 2.2);
scene.add(hemi);
const sun = new T3.DirectionalLight(0xd6e2ff, 2.2);
sun.castShadow = true;
sun.shadow.mapSize.set(touchMode ? 1024 : 2048, touchMode ? 1024 : 2048);
sun.shadow.bias = -.0015; sun.shadow.normalBias = 1.5;
scene.add(sun, sun.target);
const playerLight = new T3.PointLight(0x00e5ff, 2.5, 320, 1.4);
scene.add(playerLight);
// Nachleuchten (Bloom) für Neon, Schüsse und Explosionen
if (renderer && T3.EffectComposer) {
  try {
    const rt = new T3.WebGLRenderTarget(512, 512, { type: T3.HalfFloatType, samples: renderer.capabilities.isWebGL2 ? 4 : 0 });
    composer = new T3.EffectComposer(renderer, rt);
    composer.addPass(new T3.RenderPass(scene, camera));
    bloom = new T3.UnrealBloomPass(new T3.Vector2(512, 512), .55, .22, .86);
    composer.addPass(bloom);
    composer.addPass(new T3.OutputPass());
  } catch { composer = null; }
}
function applyGfx() {
  if (!renderer) return;
  renderer.shadowMap.enabled = gfx > 0;
  sun.castShadow = gfx > 0;
  const sz = gfx === 2 ? 2048 : 1024;
  if (sun.shadow.mapSize.x !== sz) { sun.shadow.mapSize.set(sz, sz); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
  scene.traverse(o => { if (o.material) [].concat(o.material).forEach(m => { m.needsUpdate = true; }); });
  resize();
}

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
    end() { for (let i = n; i < arr.length; i++) arr[i].visible = false; if (hasElev) for (let i = 0; i < n; i++) arr[i].position.y += elevAt(arr[i].position.x, arr[i].position.z); },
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
  drone: pool(() => {
    const g = new T3.Group(), m = std(0x2a3150, { metalness: .8, roughness: .3, emissive: 0x7defff, emissiveIntensity: .2 });
    part(sph(5), m, 0, 0, 0, g); const r = part(tor(8, 1), neon(0x7defff), 0, 0, 0, g, false); r.rotation.x = Math.PI / 2;
    const s = glowSprite(0x7defff, 18); g.add(s); return g;
  }),
};
const pools = Object.values(P);
function setCol(o, col, op) { o.material.color.set(col); if (op != null) o.material.opacity = op; }

// ---------- Boden, Wände, Container, Tore, Deko ----------
const floorTex = new T3.CanvasTexture(ground);
floorTex.colorSpace = T3.SRGBColorSpace;
floorTex.anisotropy = renderer ? Math.min(8, renderer.capabilities.getMaxAnisotropy()) : 1;
const floorMat = new T3.MeshStandardMaterial({ map: floorTex, roughness: .75, metalness: .35, emissive: 0xffffff, emissiveMap: floorTex, emissiveIntensity: .35 });
let floor = null;
function canvasTex(w, h, paint) { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h); const t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; if (renderer) t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); return t; }
const wallSide = canvasTex(64, 100, (g, w, h) => {
  g.fillStyle = '#121528'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#181c33'; g.fillRect(3, 3, w - 6, h * .45); g.fillRect(3, h * .55, w - 6, h * .42);
  g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(0, h * .5, w, 2); g.fillRect(w - 2, 0, 2, h);
  for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(255,255,255,.04)'; g.fillRect(8, h * .62 + i * 7, w - 16, 3); }
  g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(10, 10, 10, 6); g.fillRect(w - 22, 10, 10, 6);
});
const wallSideGlow = canvasTex(64, 100, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.fillRect(0, h * .2, w, 3); g.fillRect(0, h - 3, w, 3); g.fillRect(w * .5 - 1, h * .55, 2, h * .3); });
const wallTop = canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#1b2038'; g.fillRect(0, 0, w, h); g.fillStyle = '#232a48'; g.fillRect(6, 6, w - 12, h - 12); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(14, 14, w - 28, 3); });
const wallTopGlow = canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, h - 2); });
for (const t of [wallSideGlow, wallTopGlow]) t.colorSpace = T3.NoColorSpace;
function wallMats(col, top) {
  const side = new T3.MeshStandardMaterial({ map: wallSide, emissiveMap: wallSideGlow, emissive: col, emissiveIntensity: 1.6, roughness: .6, metalness: .5 });
  const tp = new T3.MeshStandardMaterial({ map: wallTop, emissiveMap: wallTopGlow, emissive: top, emissiveIntensity: .35, roughness: .6, metalness: .5 });
  return [side, side, tp, tp, side, side];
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
let crates = null;
const gateMeshes = [];
const gateMat = () => new T3.MeshBasicMaterial({ color: 0xff2b55, transparent: true, opacity: .35, side: T3.DoubleSide, depthWrite: false, blending: T3.AdditiveBlending, toneMapped: false });
const pitMat = new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .2, depthWrite: false, blending: T3.AdditiveBlending, toneMapped: false });
let levelObjs = [], builtLevel = -1, propsBuilt = -1;
const PROP_FILES = ['AC', 'Antenna_1', 'Antenna_2', 'Sign_1', 'Sign_2', 'Computer', 'TV_1', 'Pipe_1', 'Light_Street_1'];
function addLevel(o) { scene.add(o); levelObjs.push(o); return o; }
function buildLevel3D() {
  if (builtLevel === level) return;
  builtLevel = level; propsBuilt = -1;
  for (const o of levelObjs) { scene.remove(o); o.traverse(c => { if (c.isInstancedMesh) c.dispose(); }); }
  levelObjs = []; gateMeshes.length = 0;
  const T = LV.theme;
  scene.background = new T3.Color(T.bg); scene.fog.color = new T3.Color(T.bg);
  paintGround(); floorTex.needsUpdate = true;
  floor = addLevel(new T3.Mesh(new T3.PlaneGeometry(W * TS, H * TS), floorMat));
  floor.rotation.x = -Math.PI / 2; floor.position.set(W * TS / 2, 0, H * TS / 2); floor.receiveShadow = true;
  const groups = [[], []];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (baseGrid[y][x] === 1) groups[hash2(x, y) > .5 ? 1 : 0].push([x, y]);
  const m4 = new T3.Matrix4();
  T.wall.forEach((col, i) => {
    if (!groups[i].length) return;
    const im = new T3.InstancedMesh(box(TS, WALL3, TS), wallMats(col, T.top), groups[i].length);
    groups[i].forEach(([x, y], k) => im.setMatrixAt(k, m4.makeTranslation((x + .5) * TS, WALL3 / 2, (y + .5) * TS)));
    im.castShadow = true; im.receiveShadow = true;
    addLevel(im);
  });
  crateCols = CRATE_PAL[T.style] || null;
  crates = addLevel(new T3.InstancedMesh(new T3.BoxGeometry(TS - 4, CRATE3, TS - 4), T.style === 'harbor' ? contMats : crateCols ? crateMatsN : [crateMatSide, crateMatSide, crateMatTop, crateMatTop, crateMatSide, crateMatSide], W * H));
  crates.castShadow = true; crates.receiveShadow = true; crates.count = 0;
  // Schächte: schimmernde Oberfläche
  const pits = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (baseGrid[y][x] === 6) pits.push([x, y]);
  if (pits.length) {
    pitMat.color.set(new T3.Color(`rgb(${T.pitGlow})`));
    const im = new T3.InstancedMesh(new T3.PlaneGeometry(TS, TS).rotateX(-Math.PI / 2), pitMat, pits.length);
    pits.forEach(([x, y], k) => im.setMatrixAt(k, m4.makeTranslation((x + .5) * TS, .8, (y + .5) * TS)));
    addLevel(im);
  }
  // Energietore: senkrechte Felder, die flackern
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (baseGrid[y][x] === 4) {
    const field = new T3.Mesh(geo('gate', () => new T3.PlaneGeometry(TS, WALL3)), gateMat());
    field.position.set((x + .5) * TS, WALL3 / 2, (y + .5) * TS);
    const lines = [];
    for (let i = 0; i < 3; i++) { const l = part(box(TS, 2, 2), neon(0xff4d7a), (x + .5) * TS, 12 + i * 18, (y + .5) * TS, scene, false); levelObjs.push(l); lines.push(l); }
    const openGlow = flat('rect', T.top, .22, true); openGlow.scale.set(TS, 1, TS); openGlow.position.set(x * TS, .6, (y + .5) * TS);
    addLevel(field); addLevel(openGlow);
    gateMeshes.push({ x, y, field, lines, openGlow });
  }
  buildHeights(); buildScenery();
  gridSeen = -1;
}
// ---------- Höhenebenen: Plattformen mit Leuchtkante und Rampen ----------
const platTop = canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#1a1f36'; g.fillRect(0, 0, w, h); g.fillStyle = '#222a46'; g.fillRect(3, 3, w - 6, h - 6); g.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 4; i++) g.fillRect(8, 10 + i * 12, w - 16, 2); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(28, 28, 8, 8); });
const platSide = canvasTex(64, 32, (g, w, h) => { g.fillStyle = '#0e1126'; g.fillRect(0, 0, w, h); g.fillStyle = '#151a33'; g.fillRect(2, 4, w - 4, h - 12); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#141029' : '#ffd23d'; g.fillRect(i * 8, h - 6, 8, 4); } });
const rampTex = canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#161b30'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.09)'; for (let i = 0; i < 8; i++) g.fillRect(0, i * 8 + 2, w, 3); });
const wedgeGeo = (() => { const sh = new T3.Shape(); sh.moveTo(0, 0); sh.lineTo(RAMP, 0); sh.lineTo(0, 1); sh.lineTo(0, 0); const g = new T3.ExtrudeGeometry(sh, { depth: TS, bevelEnabled: false }); g.translate(0, 0, -TS / 2); return g; })();
function buildHeights() {
  if (!hasElev) return;
  const T = LV.theme, m4 = new T3.Matrix4(), q = new T3.Quaternion(), sc = new T3.Vector3(), ps = new T3.Vector3(), UPV = new T3.Vector3(0, 1, 0);
  const topM = new T3.MeshStandardMaterial({ map: platTop, roughness: .6, metalness: .5, emissive: T.top, emissiveIntensity: .06 });
  const sideM = new T3.MeshStandardMaterial({ map: platSide, roughness: .6, metalness: .5 });
  const mats = [sideM, sideM, topM, topM, sideM, sideM];
  const byH = {};
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const e = elev[y][x]; if (e > 0) (byH[e] = byH[e] || []).push([x, y]); }
  for (const e in byH) {
    const im = new T3.InstancedMesh(box(TS, +e, TS), mats, byH[e].length);
    byH[e].forEach(([x, y], k) => im.setMatrixAt(k, m4.makeTranslation((x + .5) * TS, e / 2, (y + .5) * TS)));
    im.receiveShadow = true; im.castShadow = true; addLevel(im);
  }
  // Rampen in tiefer liegende begehbare Felder, Leuchtkanten an allen Abbruchkanten
  const ramps = [], edges = [];
  const D = [[-1, 0, 0, 0], [1, 0, Math.PI, 1], [0, -1, -Math.PI / 2, 0], [0, 1, Math.PI / 2, 1]];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const e0 = elev[y][x], walk = baseGrid[y][x] === 0;
    for (const [dx, dy, rot, far] of D) {
      const e1 = tileElev(x + dx, y + dy);
      if (e1 <= e0 || !(baseGrid[y + dy] && (baseGrid[y + dy][x + dx] === 0 || baseGrid[y + dy][x + dx] === 2))) continue;
      const ex = dx ? (x + far) * TS : (x + .5) * TS, ez = dy ? (y + far) * TS : (y + .5) * TS;
      if (walk) ramps.push([ex, e0, ez, rot, e1 - e0]);
      edges.push([ex, e1, ez, dx ? 0 : 1]);
    }
  }
  if (ramps.length) {
    const rm = new T3.MeshStandardMaterial({ map: rampTex, roughness: .55, metalness: .5 });
    const im = new T3.InstancedMesh(wedgeGeo, rm, ramps.length);
    ramps.forEach(([x, y, z, rot, h], k) => im.setMatrixAt(k, m4.compose(ps.set(x, y, z), q.setFromAxisAngle(UPV, rot), sc.set(1, h, 1))));
    im.receiveShadow = true; addLevel(im);
  }
  if (edges.length) {
    const im = new T3.InstancedMesh(box(TS, 1.6, 1.6), neon(T.top), edges.length);
    edges.forEach(([x, y, z, rz], k) => im.setMatrixAt(k, m4.compose(ps.set(x, y + .4, z), q.setFromAxisAngle(UPV, rz ? 0 : Math.PI / 2), sc.set(1, 1, 1))));
    addLevel(im);
  }
}

// ---------- Kulisse um die Karte, passend zu den Missionsbildern ----------
let sceneAnim = [];
const CRATE_PAL = { harbor: [0xd9622b, 0x1f9aa6, 0xc23a8f, 0x2f5fd1, 0xd6a531, 0x8a3fd0, 0x2fae6a], factory: [0x6f8a78, 0x55705e, 0x8a8a60], core: [0x9a3040, 0x6a2a40], rain: [0x7a5ab0, 0x5a4a90, 0xa04a80], sky: [0xdfe6f2, 0xb8c2d8, 0xe0c060] };
let crateCols = null;
const _crc = new T3.Color();
function crateColor(x, y) { const p = crateCols || [0xffffff]; return _crc.setHex(p[Math.floor(hash2(x * 5 + level, y * 7) * p.length)]); }
const contSide = canvasTex(64, 56, (g, w, h) => { g.fillStyle = '#bfc5cf'; g.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? 'rgba(0,0,0,.22)' : 'rgba(255,255,255,.12)'; g.fillRect(i * 4, 3, 2, h - 6); } g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, 0, w, 3); g.fillRect(0, h - 3, w, 3); g.fillRect(0, 0, 3, h); g.fillRect(w - 3, 0, 3, h); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(8, 8, 14, 4); });
const contTop = canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#aeb4be'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(4, 4 + i * 8, w - 8, 3); } g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 3; g.strokeRect(1, 1, w - 2, h - 2); });
const crateSideN = canvasTex(64, 56, (g, w, h) => { g.fillStyle = '#8c93a6'; g.fillRect(0, 0, w, h); g.fillStyle = '#a3aabd'; g.fillRect(4, 4, w - 8, h - 14); g.fillStyle = 'rgba(0,0,0,.4)'; for (let i = 0; i < 4; i++) g.fillRect(10, 10 + i * 7, w - 26, 3); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#141029' : '#ffd23d'; g.fillRect(i * 8, h - 8, 8, 6); } });
const crateTopN = canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#8a91a4'; g.fillRect(0, 0, w, h); g.fillStyle = '#9ca3b6'; g.fillRect(5, 5, w - 10, h - 10); g.fillStyle = 'rgba(0,0,0,.35)'; for (let i = 0; i < 5; i++) g.fillRect(12, 14 + i * 8, w - 24, 3); });
const contMats = (() => { const s = new T3.MeshStandardMaterial({ map: contSide, roughness: .6, metalness: .45 }), t = new T3.MeshStandardMaterial({ map: contTop, roughness: .6, metalness: .45 }); return [s, s, t, t, s, s]; })();
const crateMatsN = (() => { const s = new T3.MeshStandardMaterial({ map: crateSideN, emissiveMap: crateGlow, emissive: 0xffffff, emissiveIntensity: 1.4, roughness: .55, metalness: .4 }), t = new T3.MeshStandardMaterial({ map: crateTopN, roughness: .55, metalness: .4 }); return [s, s, t, t, s, s]; })();
const STYLE_LIGHT = {
  harbor:  { hemi: [0x9aa8ff, 0x2a1640], sun: 0xd6e2ff, fog: [1300, 3000] },
  factory: { hemi: [0x9affd0, 0x0a2a18], sun: 0xd0ffe4, fog: [1200, 2800] },
  core:    { hemi: [0xffa0b4, 0x40101a], sun: 0xffd0d8, fog: [1200, 2800] },
  rain:    { hemi: [0xb8a0ff, 0x24103a], sun: 0xc8c0ff, fog: [1000, 2600] },
  sky:     { hemi: [0xb0dcff, 0x10203a], sun: 0xffffff, fog: [1800, 5200] },
};
const texCache = {};
const cachedTex = (k, w, h, paint, rep) => { if (!texCache[k]) { const t = canvasTex(w, h, paint); if (rep) t.wrapS = t.wrapT = T3.RepeatWrapping; texCache[k] = t; } return texCache[k]; };
function winTex(cols, seed) {
  return cachedTex('win' + cols.join() + seed, 64, 128, (g, w, h) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    for (let y = 6; y < h - 4; y += 8) for (let x = 4; x < w - 4; x += 8) { const r = hash2(x + seed * 17, y * 1.7 + seed); if (r < .4) { g.globalAlpha = .3 + r * 1.7; g.fillStyle = cols[Math.floor(hash2(y + seed, x) * cols.length)]; g.fillRect(x, y, 4, 5); } }
    g.globalAlpha = 1;
  }, true);
}
const roofTex = canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#0c0f1c'; g.fillRect(0, 0, w, h); g.fillStyle = '#141a2e'; g.fillRect(5, 5, w - 10, h - 10); g.fillStyle = '#080a14'; g.fillRect(12, 14, 14, 10); g.fillRect(36, 34, 16, 12); g.fillStyle = 'rgba(255,60,90,.9)'; g.fillRect(50, 8, 3, 3); });
// Hochhäuser: drei Höhenklassen, je eine instanzierte Form (wenige Zeichenaufrufe)
function towers(sc, list, cols) {
  const m4 = new T3.Matrix4(), classes = [180, 320, 520];
  classes.forEach((h, ci) => {
    const items = list.filter(t => t.c === ci); if (!items.length) return;
    const t = winTex(cols, ci).clone(); t.needsUpdate = true; t.repeat.set(2, Math.round(h / 70));
    const side = new T3.MeshStandardMaterial({ color: 0x0b0e1c, roughness: .6, metalness: .5, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 1.25 });
    const roof = new T3.MeshStandardMaterial({ map: roofTex, roughness: .8, metalness: .3 });
    const im = new T3.InstancedMesh(box(90, h, 90), [side, side, roof, roof, side, side], items.length);
    const rim = new T3.InstancedMesh(box(94, 3, 94), neon(cols[ci % cols.length]), items.length);
    items.forEach((it, k) => {
      im.setMatrixAt(k, m4.compose(new T3.Vector3(it.x, (it.y0 || 0) + h / 2, it.z), new T3.Quaternion(), new T3.Vector3(it.s, 1, it.s)));
      rim.setMatrixAt(k, m4.compose(new T3.Vector3(it.x, (it.y0 || 0) + h, it.z), new T3.Quaternion(), new T3.Vector3(it.s, 1, it.s)));
    });
    sc.add(im, rim);
  });
}
function cityRing(inner, outer, step, density, y0 = 0, minC = 0) {
  const list = [], MW = W * TS, MH = H * TS;
  for (let z = -outer; z < MH + outer; z += step) for (let x = -outer; x < MW + outer; x += step) {
    if (!(x < -inner || x > MW + inner || z < -inner || z > MH + inner)) continue;
    if (z > MH - 200) continue;   // Kameraseite (Süden) frei lassen: sonst ragen Türme ins Bild
    const r = hash2(x * .013 + level * 3, z * .017);
    if (r > density) continue;
    const far = Math.max(-x - inner, x - MW - inner, -z - inner, z - MH - inner) / Math.max(1, outer - inner);
    list.push({ x: x + (hash2(z, x) - .5) * step * .3, z: z + (hash2(x, z) - .5) * step * .3, s: .8 + hash2(x + 1, z) * .5, y0, c: Math.min(2, minC + Math.floor(hash2(x, z + 3) * 2 + far * 1.5)) });
  }
  return list;
}
function neonSign(sc, x, y, z, w, h, col, flick) {
  const m = new T3.Mesh(geo(`pl${w},${h}`, () => new T3.PlaneGeometry(w, h)), new T3.MeshBasicMaterial({ color: col, toneMapped: false, side: T3.DoubleSide }));
  m.position.set(x, y, z); sc.add(m);
  if (flick) { const ph = hash2(x, z) * 9; sceneAnim.push(() => { m.visible = Math.sin(now * 13 + ph) > -.85 || Math.sin(now * 51 + ph) > 0; }); }
  return m;
}
const rippleTex = () => cachedTex('ripple', 128, 128, (g, w, h) => {
  g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 46; i++) { const y = hash2(i, 1) * h, x = hash2(1, i) * w, L = 10 + hash2(i, i) * 34; g.strokeStyle = i % 3 ? 'rgba(80,190,255,.75)' : 'rgba(255,80,220,.7)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + L / 2, y - 2, x + L, y); g.stroke(); if (x + L > w) { g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w + L / 2, y - 2, x - w + L, y); g.stroke(); } }
}, true);
function bigPlane(sc, w, h, y, mat) { const m = new T3.Mesh(new T3.PlaneGeometry(w, h), mat); m.rotation.x = -Math.PI / 2; m.position.set(W * TS / 2, y, H * TS / 2); sc.add(m); return m; }
function blinkLight(sc, x, y, z, col, size, speed = 2) { const s = glowSprite(col, size); s.position.set(x, y, z); sc.add(s); const ph = hash2(x, z) * 6; sceneAnim.push(() => { s.material.opacity = Math.sin(now * speed + ph) > .2 ? 1 : .15; }); return s; }
function flyers(sc, n, y, R, cols, speed) {
  for (let i = 0; i < n; i++) {
    const s = glowSprite(cols[i % cols.length], 26), t = glowSprite(0xffffff, 8); sc.add(s, t);
    const cx = W * TS / 2 + (hash2(i, 5) - .5) * 1400, cz = H * TS / 2 + (hash2(5, i) - .5) * 2600, r = R * (.5 + hash2(i, i)), ph = i * 2.1, h = y + hash2(i, 9) * 160;
    sceneAnim.push(() => { const a = now * speed * (.6 + hash2(i, 3)) + ph; s.position.set(cx + Math.cos(a) * r, h, cz + Math.sin(a) * r * 1.6); t.position.copy(s.position); });
  }
}
function particles(sc, n, col, size, box3, vy, follow) {
  const pos = new Float32Array(n * 3), base = [];
  for (let i = 0; i < n; i++) base.push([hash2(i, 1) * box3[0] - box3[0] / 2, hash2(1, i) * box3[1], hash2(i, 7) * box3[2] - box3[2] / 2]);
  const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.BufferAttribute(pos, 3));
  const pts = new T3.Points(g, new T3.PointsMaterial({ color: col, size, transparent: true, opacity: .8, depthWrite: false, blending: T3.AdditiveBlending, toneMapped: false, map: glowTex }));
  pts.frustumCulled = false; sc.add(pts);
  sceneAnim.push(() => {
    const cx = follow ? cam.x : W * TS / 2, cz = follow ? cam.y : H * TS / 2;
    for (let i = 0; i < n; i++) { const b = base[i]; let y = (b[1] + now * vy) % box3[1]; if (y < 0) y += box3[1]; pos[i * 3] = cx + b[0] + Math.sin(now + i) * 6; pos[i * 3 + 1] = y + (box3[3] || 0); pos[i * 3 + 2] = cz + b[2]; }
    g.attributes.position.needsUpdate = true;
  });
}
function rain(sc) {
  const N = 700, pos = new Float32Array(N * 6), base = [];
  for (let i = 0; i < N; i++) base.push([hash2(i, 2) * 1600 - 800, hash2(3, i) * 700, hash2(i, 9) * 1500 - 900]);
  const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.BufferAttribute(pos, 3));
  const ln = new T3.LineSegments(g, new T3.LineBasicMaterial({ color: 0xb8c4ff, transparent: true, opacity: .35, depthWrite: false, toneMapped: false }));
  ln.frustumCulled = false; sc.add(ln);
  sceneAnim.push(() => {
    for (let i = 0; i < N; i++) {
      const b = base[i]; let y = (b[1] - now * 1300) % 700; if (y < 0) y += 700;
      const x = cam.x + b[0], z = cam.y + b[2];
      pos.set([x, y, z, x - 4, y + 30, z - 3], i * 6);
    }
    g.attributes.position.needsUpdate = true;
  });
}
function crane(sc, x, z, dir, col) {
  const steel = std(0x2a3150, { metalness: .8, roughness: .35 }), g = new T3.Group(); g.position.set(x, 0, z); sc.add(g);
  for (const dz of [-55, 55]) for (const dx of [-30, 30]) part(box(10, 300, 10), steel, dx, 150, dz, g, false);
  part(box(520, 18, 18), steel, dir * 170, 300, -55, g, false); part(box(520, 18, 18), steel, dir * 170, 300, 55, g, false);
  part(box(70, 40, 130), std(0x3a2a60), 0, 280, 0, g, false);
  part(box(520, 3, 3), neon(col), dir * 170, 311, -55, g, false); part(box(520, 3, 3), neon(col), dir * 170, 311, 55, g, false);
  part(box(4, 160, 4), std(0x111522), dir * 300, 220, 0, g, false);
  const sp = part(box(60, 30, 70), std(0xd9622b), dir * 300, 140, 0, g, false);
  blinkLight(sc, x + dir * 430, 320, z, 0xff2b55, 34, 3); blinkLight(sc, x, 330, z, 0xff2b55, 28, 2.4);
  const ph = hash2(x, z) * 6; sceneAnim.push(() => { sp.position.y = 120 + Math.sin(now * .5 + ph) * 60; });
}
function buildScenery() {
  const T = LV.theme, st = T.style, MW = W * TS, MH = H * TS, sc = new T3.Group();
  sceneAnim = []; addLevel(sc);
  const L = STYLE_LIGHT[st] || STYLE_LIGHT.harbor;
  hemi.color.set(L.hemi[0]); hemi.groundColor.set(L.hemi[1]); sun.color.set(L.sun); scene.fog.near = L.fog[0]; scene.fog.far = L.fog[1];
  pitMat.map = null; pitMat.opacity = .2;
  if (st === 'sky') pitMat.opacity = .03;
  if (st === 'harbor' || st === 'rain') { const t = rippleTex(); pitMat.map = t; pitMat.opacity = .55; pitMat.needsUpdate = true; t.repeat.set(1, 1); sceneAnim.push(dt => { t.offset.x = (now * .03) % 1; t.offset.y = (now * .012) % 1; }); }
  if (st === 'harbor') {
    const wt = rippleTex().clone(); wt.needsUpdate = true; wt.repeat.set(30, 40);
    const water = new T3.MeshStandardMaterial({ color: 0x040a1c, roughness: .18, metalness: .9, emissive: 0xffffff, emissiveMap: wt, emissiveIntensity: .55 });
    bigPlane(sc, 7000, 9000, -14, water);
    sceneAnim.push(() => { wt.offset.x = (now * .02) % 1; wt.offset.y = (now * .008) % 1; });
    // Kaimauer rechts mit Containerstapeln, links Schiffe
    const quay = new T3.Mesh(box(700, 14, MH + 600), std(0x1a1d30, { roughness: .8 })); quay.position.set(MW + 350, -7, MH / 2); sc.add(quay);
    const stacks = [], m4 = new T3.Matrix4();
    for (let z = -200; z < MH + 200; z += 46) for (let x = MW + 70; x < MW + 640; x += 84) if (hash2(x * .1, z * .1) > .35) { const hgt = 1 + Math.floor(hash2(z, x) * 4); for (let k = 0; k < hgt; k++) stacks.push([x, 17 + k * 34, z]); }
    for (let z = 180; z < MH - 100; z += 620) for (let x = -520; x < -240; x += 84) for (let zz = z - 230; zz < z + 230; zz += 46) if (hash2(x, zz) > .3) { const hgt = 1 + Math.floor(hash2(zz, x) * 3); for (let k = 0; k < hgt; k++) stacks.push([x, 12 + 17 + k * 34, zz]); }
    const ci = new T3.InstancedMesh(box(80, 34, 42), contMats, stacks.length), cc = new T3.Color();
    stacks.forEach(([x, y, z], k) => { ci.setMatrixAt(k, m4.makeTranslation(x, y, z)); ci.setColorAt(k, cc.setHex(CRATE_PAL.harbor[Math.floor(hash2(x + y, z) * CRATE_PAL.harbor.length)])); });
    sc.add(ci);
    for (let z = 180; z < MH - 100; z += 620) { const hull = part(box(340, 30, 560), std(0x10142a, { metalness: .7 }), -380, -2, z, sc, false); part(box(344, 3, 3), neon(0x00e5ff), -380, 14, z - 280, sc, false); part(box(344, 3, 3), neon(0x00e5ff), -380, 14, z + 280, sc, false); part(box(60, 70, 120), std(0x1c2340), -380, 40, z + 300, sc, false); blinkLight(sc, -380, 90, z + 300, 0xff2bd6, 30, 1.5); }
    for (let z = 260; z < MH; z += 560) crane(sc, MW + 120, z, -1, z % 1120 < 560 ? 0x00e5ff : 0xff2bd6);
    for (let z = 520; z < MH; z += 900) crane(sc, -140, z, 1, 0xff2bd6);
    towers(sc, cityRing(900, 1700, 170, .55, 0, 1), ['#00e5ff', '#ff2bd6', '#ffd24a', '#8a5bff']);
    flyers(sc, 7, 320, 500, [0x00e5ff, 0xff2bd6], .25);
  } else if (st === 'factory') {
    const ct = cachedTex('circuit', 256, 256, (g, w, h) => {
      g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.lineWidth = 2;
      for (let i = 0; i < 40; i++) { let x = Math.floor(hash2(i, 2) * 16) * 16 + 8, y = Math.floor(hash2(2, i) * 16) * 16 + 8; g.strokeStyle = i % 4 ? 'rgba(60,255,122,.8)' : 'rgba(255,176,32,.8)'; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 3; k++) { const L = (2 + Math.floor(hash2(k, i) * 5)) * 16; if (hash2(i, k) > .5) x = (x + L) % w; else y = (y + L) % h; g.lineTo(x, y); } g.stroke(); g.fillStyle = g.strokeStyle; g.fillRect(x - 3, y - 3, 6, 6); }
    }, true);
    const gt = ct.clone(); gt.needsUpdate = true; gt.repeat.set(24, 32);
    bigPlane(sc, 6000, 8000, -1, new T3.MeshStandardMaterial({ color: 0x07120c, roughness: .7, metalness: .5, emissive: 0xffffff, emissiveMap: gt, emissiveIntensity: .7 }));
    // Serverschränke mit blinkenden LEDs
    const led = cachedTex('led', 64, 128, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); for (let y = 4; y < h; y += 6) for (let x = 6; x < w - 4; x += 10) if (hash2(x, y) < .5) { g.fillStyle = hash2(y, x) < .75 ? '#3cff7a' : '#ffb020'; g.fillRect(x, y, 4, 2); } }, true);
    const rackM = new T3.MeshStandardMaterial({ color: 0x0d1612, roughness: .5, metalness: .6, emissive: 0xffffff, emissiveMap: led, emissiveIntensity: 1.3 });
    const racks = [], m4 = new T3.Matrix4();
    for (let z = -300; z < MH + 300; z += 70) for (const x of [-170, -260, -350, MW + 170, MW + 260, MW + 350]) if (hash2(x * .3, z * .3) > .15) racks.push([x, z]);
    const ri = new T3.InstancedMesh(box(50, 150, 60), rackM, racks.length); racks.forEach(([x, z], k) => ri.setMatrixAt(k, m4.makeTranslation(x, 75, z))); sc.add(ri);
    sceneAnim.push(() => { led.offset.y = Math.floor(now * 3) * .37 % 1; });
    // Förderbänder mit wandernden Kisten
    const belt = cachedTex('belt', 32, 64, (g, w, h) => { g.fillStyle = '#15181c'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a2f36'; for (let y = 0; y < h; y += 8) g.fillRect(0, y, w, 3); }, true);
    for (const bx of [-80, MW + 80]) {
      const bt = belt.clone(); bt.needsUpdate = true; bt.repeat.set(1, 60);
      part(box(60, 12, MH + 400), new T3.MeshStandardMaterial({ map: bt, roughness: .6, metalness: .6 }), bx, 6, MH / 2, sc, false);
      part(box(64, 2, MH + 400), neon(0xffb020), bx, 13, MH / 2, sc, false);
      const dir = bx < 0 ? 1 : -1;
      sceneAnim.push(() => { bt.offset.y = (now * .8 * dir) % 1; });
      for (let i = 0; i < 9; i++) { const c = part(box(34, 26, 34), std(CRATE_PAL.factory[i % 3]), bx, 25, 0, sc, false); const o = i / 9; sceneAnim.push(() => { c.position.z = -200 + (((o + now * .02 * dir) % 1 + 1) % 1) * (MH + 400); }); }
    }
    // Abgründe außen und Rohre
    for (let z = 300; z < MH; z += 700) for (const x of [-520, MW + 520]) { const s = part(box(220, 2, 300), new T3.MeshBasicMaterial({ color: 0x000000 }), x, 0, z, sc, false); part(box(224, 3, 3), neon(0x3cff7a), x, 1, z - 150, sc, false); part(box(224, 3, 3), neon(0x3cff7a), x, 1, z + 150, sc, false); const g = glowSprite(0x3cff7a, 220); g.position.set(x, -30, z); g.material.opacity = .5; sc.add(g); }
    for (const x of [-430, MW + 430]) { part(cyl(14, 14, MH + 600, 12).clone().rotateX(Math.PI / 2), std(0x2a3a32, { metalness: .8 }), x, 120, MH / 2, sc, false); }
    towers(sc, cityRing(700, 1500, 180, .5, 0, 1), ['#3cff7a', '#ffb020', '#00e5ff']);
    particles(sc, 160, 0x3cff7a, 6, [1600, 300, 1600], 40, true);
  } else if (st === 'core') {
    const deep = new T3.MeshBasicMaterial({ map: glowTex, color: 0xff1a3c, transparent: true, opacity: .9, blending: T3.AdditiveBlending, depthWrite: false, toneMapped: false });
    bigPlane(sc, 5000, 7000, -700, deep);
    // Säulen in den Abgrund, mit leuchtenden Ringen
    const m4 = new T3.Matrix4(), cols = [], rings = [];
    for (let z = -400; z < MH + 400; z += 330) for (const x of [-260, -620, MW + 260, MW + 620]) { cols.push([x, z]); for (let y = -600; y < 260; y += 160) rings.push([x, y, z]); }
    const ci = new T3.InstancedMesh(cyl(34, 34, 1000, 12), std(0x1a0c14, { metalness: .8, roughness: .4 }), cols.length); cols.forEach(([x, z], k) => ci.setMatrixAt(k, m4.makeTranslation(x, -240, z))); sc.add(ci);
    const ringG = geo('ringC', () => new T3.TorusGeometry(38, 2.5, 6, 24).rotateX(Math.PI / 2));
    const ri = new T3.InstancedMesh(ringG, neon(0xff2b4d), rings.length); rings.forEach(([x, y, z], k) => ri.setMatrixAt(k, m4.makeTranslation(x, y, z))); sc.add(ri);
    // Laufstege von der Plattform zu den Säulen
    for (let z = -70; z < MH; z += 330) for (const [x0, x1] of [[-260, 0], [MW, MW + 260]]) { const w = x1 - x0; part(box(w, 6, 34), std(0x22141c, { metalness: .7 }), x0 + w / 2, -4, z + 70, sc, false); part(box(w, 2, 2), neon(0xff2bd6), x0 + w / 2, 14, z + 54, sc, false); part(box(w, 2, 2), neon(0xff2bd6), x0 + w / 2, 14, z + 86, sc, false); }
    // Der Reaktor hinter der Boss-Arena
    const rg = new T3.Group(); rg.position.set(MW / 2, 0, -430); sc.add(rg);
    const coreM = new T3.MeshBasicMaterial({ color: 0xff1a3c, toneMapped: false });
    part(cyl(120, 120, 1400, 32), coreM, 0, -400, 0, rg, false);
    part(cyl(150, 170, 120, 24), std(0x2a1018, { metalness: .9 }), 0, 330, 0, rg, false);
    part(cyl(150, 170, 120, 24), std(0x2a1018, { metalness: .9 }), 0, -120, 0, rg, false);
    const halo = glowSprite(0xff2b4d, 900); halo.position.set(0, 200, 0); rg.add(halo);
    const tori = [0, 1, 2].map(i => { const t = part(geo('rt' + i, () => new T3.TorusGeometry(190 + i * 40, 5, 8, 48)), neon(i === 1 ? 0xff2bd6 : 0xff3b6b), 0, 140 + i * 70, 0, rg, false); return t; });
    sceneAnim.push(() => { const p = .75 + .25 * Math.sin(now * 2.2); coreM.color.setRGB(p, .1 * p, .24 * p); halo.material.opacity = .55 + .35 * Math.sin(now * 2.2); tori.forEach((t, i) => { t.rotation.x = Math.PI / 2 + Math.sin(now * .7 + i) * .4; t.rotation.y = now * (.4 + i * .2); }); });
    part(box(MW + 40, 40, MH + 40), std(0x140a10, { metalness: .8 }), MW / 2, -21, MH / 2, sc, false);
    particles(sc, 220, 0xff5a3c, 7, [1800, 500, 1800, -200], 60, true);
    towers(sc, cityRing(1100, 1700, 200, .35, -500, 2), ['#ff2b4d', '#ff2bd6']);
  } else if (st === 'rain') {
    const street = cachedTex('street', 128, 128, (g, w, h) => { g.fillStyle = '#0b0a14'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd24a'; for (let y = 0; y < h; y += 32) g.fillRect(w / 2 - 2, y, 4, 16); g.fillStyle = 'rgba(166,107,255,.25)'; for (let i = 0; i < 6; i++) g.fillRect(hash2(i, 4) * w, hash2(4, i) * h, 18, 3); }, true);
    const stt = street.clone(); stt.needsUpdate = true; stt.repeat.set(20, 28);
    bigPlane(sc, 6000, 8000, -1, new T3.MeshStandardMaterial({ map: stt, roughness: .22, metalness: .85, emissive: 0xffffff, emissiveMap: stt, emissiveIntensity: .25 }));
    towers(sc, cityRing(90, 1400, 150, .7, 0, 0), ['#a66bff', '#ffd24a', '#ff2bd6', '#00e5ff']);
    const cols = [0xff2bd6, 0x00e5ff, 0xffd24a, 0xa66bff, 0x3cff7a];
    for (let z = 0; z < MH; z += 210) for (const x of [-62, MW + 62]) { const c = cols[Math.floor(hash2(z, x) * cols.length)]; neonSign(sc, x, 60 + hash2(x, z) * 160, z + 40, 14, 60 + hash2(z, 2) * 60, c, hash2(z, x) > .7); }
    for (let x = 100; x < MW; x += 260) neonSign(sc, x, 120, -62, 90, 22, cols[Math.floor(hash2(x, 1) * cols.length)], true);
    rain(sc);
    flyers(sc, 10, 260, 600, [0xffd24a, 0xff2b55, 0xffffff], .35);
  } else if (st === 'sky') {
    const city = cachedTex('city', 256, 256, (g, w, h) => {
      g.fillStyle = '#02040a'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(255,190,90,.45)'; g.fillRect(0, i * 29, w, 2); g.fillRect(i * 29, 0, 2, h); }
      for (let i = 0; i < 900; i++) { g.fillStyle = ['#ffd24a', '#00e5ff', '#ff2bd6', '#ffffff'][i % 4]; g.globalAlpha = .3 + hash2(i, 3) * .7; g.fillRect(hash2(i, 1) * w, hash2(1, i) * h, 1.5, 1.5); }
      g.globalAlpha = 1;
    }, true);
    const ctt = city.clone(); ctt.needsUpdate = true; ctt.repeat.set(10, 14);
    bigPlane(sc, 14000, 18000, -1400, new T3.MeshBasicMaterial({ map: ctt, toneMapped: false }));
    const cloud = cachedTex('cloud', 256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); for (let i = 0; i < 26; i++) { const x = hash2(i, 2) * w, y = hash2(2, i) * h, r = 20 + hash2(i, i) * 50, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(170,200,255,.35)'); gr.addColorStop(1, 'rgba(170,200,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); } }, true);
    for (const [y, sp, op] of [[-380, .006, .8], [-800, .003, .6]]) { const ctx2 = cloud.clone(); ctx2.needsUpdate = true; ctx2.repeat.set(4, 6); const cm = bigPlane(sc, 9000, 12000, y, new T3.MeshBasicMaterial({ map: ctx2, transparent: true, opacity: op, depthWrite: false })); sceneAnim.push(() => { ctx2.offset.x = (now * sp) % 1; }); }
    // Aufzugskabel mit aufsteigenden Lichtpulsen, Stationsring
    const ex = MW / 2, ez = -520;
    part(cyl(30, 30, 6000, 16), new T3.MeshBasicMaterial({ color: 0x0a3a5a, toneMapped: false }), ex, 1200, ez, sc, false);
    part(cyl(8, 8, 6000, 8), neon(0x7defff), ex, 1200, ez, sc, false);
    const ring = part(geo('skyring', () => new T3.TorusGeometry(330, 14, 10, 64).rotateX(Math.PI / 2)), std(0x2a3550, { metalness: .9 }), ex, -40, ez, sc, false);
    part(geo('skyring2', () => new T3.TorusGeometry(330, 3, 6, 64).rotateX(Math.PI / 2)), neon(0xffd24a), ex, -26, ez, sc, false);
    for (let i = 0; i < 8; i++) { const s = glowSprite(0x7defff, 70); sc.add(s); const o = i / 8; sceneAnim.push(() => { s.position.set(ex, -1400 + ((o + now * .05) % 1) * 4200, ez); }); }
    part(box(80, 10, 420), std(0x1c2438, { metalness: .8 }), ex, -6, -210, sc, false);
    // Unterseite und Ränder der Plattform
    part(box(MW + 40, 60, MH + 40), std(0x0c1220, { metalness: .8 }), MW / 2, -32, MH / 2, sc, false);
    for (const [x, z] of [[0, 0], [MW, 0], [0, MH], [MW, MH], [0, MH / 2], [MW, MH / 2]]) blinkLight(sc, x, 30, z, 0xff2b55, 40, 2);
    flyers(sc, 6, -200, 900, [0x7defff, 0xffd24a], .15);
  }
}
// Deko aus dem Cyberpunk-Paket auf den Mauerkronen
function buildProps() {
  if (propsBuilt === level || !PROP_FILES.every(f => models[f])) return;
  propsBuilt = level;
  const T = LV.theme, tops = [];
  for (let y = 1; y < H - 1; y++) for (let x = 0; x < W; x++) if (baseGrid[y][x] === 1 && hash2(x * 3 + level, y * 5) > .8) tops.push([x, y]);
  for (const [x, y] of tops) {
    const f = PROP_FILES[Math.floor(hash2(y, x) * PROP_FILES.length)], gm = models[f];
    const obj = gm.scene.clone(), sz = gm.norm.size, sc = Math.min(TS * .85 / Math.max(sz.x, sz.z), (f.startsWith('Antenna') || f === 'Light_Street_1' ? 70 : 34) / sz.y);
    obj.scale.setScalar(sc);
    obj.position.set((x + .5) * TS - gm.norm.c.x * sc, WALL3 - gm.norm.min.y * sc, (y + .5) * TS - gm.norm.c.z * sc);
    obj.rotation.y = Math.floor(hash2(x, y * 2) * 4) * Math.PI / 2;
    obj.traverse(o => {
      if (!o.isMesh) return;
      o.castShadow = gfx === 2;
      o.material = o.material.clone();
      const n = o.material.name;
      if (n === 'Orange' || n === 'Light' || n === 'Screen') { o.material.color.set(T.wall[0]); if (o.material.emissive) { o.material.emissive.set(n === 'Screen' ? T.top : T.wall[0]); o.material.emissiveIntensity = 1.4; } }
      else if (n === 'Texture_Signs' && o.material.map && o.material.emissive) { o.material.emissive.set(0xffffff); o.material.emissiveMap = o.material.map; o.material.emissiveIntensity = 1.3; }
      else o.material.color.multiplyScalar(.6);
    });
    addLevel(obj);
  }
}
let gridSeen = -1;
function syncGrid() {
  if (gridSeen === gridVer || !crates) return;
  gridSeen = gridVer;
  const m4 = new T3.Matrix4(); let n = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (grid[y][x] === 2) { crates.setMatrixAt(n, m4.makeTranslation((x + .5) * TS, CRATE3 / 2 + tileElev(x, y), (y + .5) * TS)); if (crates.instanceColor || crateCols) crates.setColorAt(n, crateColor(x, y)); n++; }
  crates.count = n; crates.instanceMatrix.needsUpdate = true; if (crates.instanceColor) crates.instanceColor.needsUpdate = true;
}

// ---------- Figuren ----------
function finish(v) { v.mats = v.mats || []; v.base = v.mats.map(m => m.emissive.getHex()); v.baseI = v.mats.map(m => m.emissiveIntensity); return v; }
// Einfache Ersatzfiguren, solange die Modelle noch laden
function buildHero(u) {
  const root = new T3.Group(), body = new T3.Group(), roll = new T3.Group(), pose = new T3.Group();
  root.add(body); body.add(roll); roll.position.y = 30; roll.add(pose); pose.position.y = -30;
  const acc = new T3.Color(u.c.accent);
  const armor = std(0x3a4670, { metalness: .65, roughness: .35 }), chrome = std(0xc3d0e0, { metalness: .95, roughness: .2 });
  const skin = std(0xc99a74, { metalness: 0, roughness: .75 }), dark = std(0x1c2130, { metalness: .6, roughness: .4 });
  const legs = [];
  for (const z of [-5, 5]) {
    const hip = new T3.Group(); hip.position.set(0, 18, z); pose.add(hip);
    part(box(7, 18, 6), z < 0 ? chrome : armor, 0, -9, 0, hip);
    legs.push(hip);
  }
  part(box(12, 20, 20), armor, 0, 28, 0, pose);
  part(box(1, 12, 3), neon(acc), 6.2, 29, 4, pose, false);
  const head = new T3.Group(); head.position.set(1, 44, 0); pose.add(head);
  part(sph(7.5, 0, Math.PI), skin, 0, 0, 0, head);
  part(sph(7.6, Math.PI, Math.PI), chrome, 0, 0, 0, head);
  const eye = glowSprite(acc, 24); eye.position.set(7.5, 1, -3); head.add(eye);
  part(box(28, 7, 7), dark, 18, 30, 6, pose);
  const ring = flat('ring', u.isPlayer ? 0xb6ff3b : 0x00e5ff, u.isPlayer ? .9 : .55, true); ring.scale.setScalar(20); ring.position.y = 1; root.add(ring);
  return finish({ root, body, roll, pose, legs, eye, ring, mats: [armor, chrome, skin, dark], h: 62 });
}
const FALLBACK = { sprengling: 'drone', schuetze: 'brute', cannon: 'turret', sentry: 'turret' };
function buildEnemy(u) {
  const kind = FALLBACK[u.kind] || u.kind;
  const root = new T3.Group(), body = new T3.Group(), pose = new T3.Group();
  root.add(body); body.add(pose);
  const v = { root, body, pose, legs: [], mats: [] };
  const red = u.team === 'A' ? 0xff7a1a : 0xff2b55;
  if (kind === 'drone') {
    const shell = std(0x1a1d33, { metalness: .8, roughness: .3 }), rim = std(0x4a4f70, { metalness: .9, roughness: .3 });
    part(sph(11), shell, 0, 0, 0, pose);
    v.spin = part(tor(17, 1.8), rim, 0, 0, 0, pose); v.spin.rotation.x = Math.PI / 2;
    part(sph(3.5), neon(red), 9.5, 0, 0, pose, false);
    v.hover = 30; v.mats = [shell, rim]; v.h = 62;
  } else if (kind === 'guard') {
    const armor = std(0xd5dbe6, { metalness: .5, roughness: .35 }), joint = std(0x5d6680, { metalness: .8 }), dark = std(0x10131f);
    for (const z of [-5, 5]) { const hip = new T3.Group(); hip.position.set(0, 18, z); pose.add(hip); part(box(7, 18, 7), joint, 0, -9, 0, hip); v.legs.push(hip); }
    part(box(13, 21, 21), armor, 0, 29, 0, pose);
    part(box(12, 11, 12), armor, 1, 45, 0, pose);
    part(box(2, 3, 10), neon(red), 7.2, 46, 0, pose, false);
    part(box(26, 6, 6), dark, 14, 28, -14, pose);
    v.mats = [armor, joint, dark]; v.h = 64;
  } else if (kind === 'brute') {
    const plate = std(0x4a1426, { metalness: .6, roughness: .4 }), dark = std(0x24080f, { metalness: .5 }), steel = std(0x6b7487, { metalness: .9, roughness: .3 });
    for (const z of [-9, 9]) { const hip = new T3.Group(); hip.position.set(0, 22, z); pose.add(hip); part(box(12, 22, 11), steel, 0, -11, 0, hip); v.legs.push(hip); }
    part(box(24, 28, 36), plate, 0, 38, 0, pose);
    part(box(16, 14, 12), dark, 16, 32, -22, pose); part(box(16, 14, 12), dark, 16, 32, 22, pose);
    part(sph(5), neon(red), 12.5, 40, 0, pose, false);
    v.mats = [plate, dark, steel]; v.h = 80;
  } else if (kind === 'turret') {
    const base = std(0x161a30, { metalness: .7 }), headM = std(0x3a3f63, { metalness: .8, roughness: .3 }), dark = std(0x0a0c18);
    part(cyl(19, 23, 16, 6), base, 0, 8, 0, root);
    part(cyl(19.5, 19.5, 2, 6), neon(red), 0, 16.5, 0, root, false);
    part(sph(12), headM, 0, 26, 0, pose);
    part(box(30, 6, 6), dark, 18, 26, 0, pose);
    v.mats = [base, headM, dark]; v.h = 52;
  } else {
    const hull = std(0x1d1030, { metalness: .7, roughness: .3 }), core = std(0x2a1640, { metalness: .6 }), dark = std(0x0a0c18);
    part(cyl(46, 52, 30, 6), hull, 0, 15, 0, root);
    part(sph(26), core, 0, 56, 0, pose);
    part(box(36, 10, 10), dark, 30, 52, -18, pose); part(box(36, 10, 10), dark, 30, 52, 18, pose);
    v.core = glowSprite(0xff2bd6, 90); v.core.position.set(0, 56, 0); pose.add(v.core);
    v.mats = [hull, core, dark]; v.h = 0;
  }
  if (u.kind !== 'boss') { const ring = flat('ring', u.team === 'A' ? 0xff7a1a : 0xff2b6b, .35, true); ring.scale.setScalar(u.r + 6); ring.position.y = 1; root.add(ring); }
  v.warn = flat('rect', 0xff2b55, .3, true); v.warn.visible = false; root.add(v.warn);
  return finish(v);
}
// ---------- Quaternius-Modelle (CC0) ----------
// Figuren aus dem Cyberpunk Game Kit und den Ultimate Modular Men/Women Packs, Endbosse aus Mech Pack und Cyberpunk Kit,
// Waffen aus dem Sci-Fi Modular Gun Pack. Geladen wird erst, was ein Einsatz braucht.
const fileOf = u => u.kind === 'hero' ? u.c.model : u.e.file;
const heightOf = u => u.kind === 'hero' ? 66 : u.e.h * (u.elite ? 1.2 : 1);
// Waffenmodell in Waffenfarbe, Griff im Ursprung, Lauf zeigt nach +x. lvl: Upgrade-Stufen als Leuchtringe am Lauf
function makeGun(id, lvl = 0) {
  const k = WEAPONS[id], gm = models[k.model]; if (!gm) return null;
  const gun = gm.scene.clone(), gs = k.len / gm.norm.size.x;
  gun.scale.setScalar(gs);
  gun.traverse(o => { if (o.isMesh) { o.castShadow = true; o.material = o.material.clone(); if (o.material.name === 'Main' && o.material.emissive) { o.material.color.set(k.col); o.material.emissive.set(k.col); o.material.emissiveIntensity = .7 + .25 * lvl; } } });
  gun.position.set(-gm.norm.c.x * gs + k.len * .22, -gm.norm.c.y * gs, -gm.norm.c.z * gs);
  const g = new T3.Group(); g.add(gun);
  for (let i = 0; i < Math.min(5, lvl); i++) { const b = part(box(1.6, gm.norm.size.y * gs * .8 + 2, gm.norm.size.z * gs + 2), neon(k.col), k.len * (.35 + i * .09), 0, 0, g, false); b.material.color.multiplyScalar(1.4); }
  if (lvl >= 3) { const s = glowSprite(k.col, 14 + lvl * 3); s.position.set(k.len * .8, 0, 0); g.add(s); }
  return g;
}
const models = {}, loading = {};
let modelsReady = false;
const gltfLoader = renderer ? new T3.GLTFLoader() : null;
if (gltfLoader && T3.MeshoptDecoder) gltfLoader.setMeshoptDecoder(T3.MeshoptDecoder);   // Modelle sind mit meshopt komprimiert
// .glb zuerst; wo der Server keine .glb ausliefert, dieselben Modelle als glTF-JSON
const loadAny = (f, ok, fail) => gltfLoader.load(`models/${f}.glb?v=3`, ok, undefined, () => gltfLoader.load(`models/${f}.json?v=3`, ok, undefined, fail));
function loadModel(f) {
  if (!gltfLoader) return Promise.resolve(null);
  if (models[f]) return Promise.resolve(models[f]);
  return loading[f] || (loading[f] = new Promise(res => loadAny(f, g => {
    const lights = []; g.scene.traverse(o => { if (o.isLight) lights.push(o); }); lights.forEach(l => l.parent.remove(l));
    const b = new T3.Box3().setFromObject(g.scene), size = b.getSize(new T3.Vector3()), c = b.getCenter(new T3.Vector3());
    g.norm = { size, c, min: b.min.clone() };
    models[f] = g; res(g);
  }, () => res(null))));
}
function preloadModels() {
  const team = heroes().map(h => h.c.model);
  const files = [...new Set([...team, ...WEAPON_IDS.map(id => WEAPONS[id].model), ...Object.values(ENEMIES).map(e => e.file), LV.boss.file, ...PROP_FILES])];
  Promise.all(files.map(loadModel)).then(() => { modelsReady = true; buildProps(); });
}
// Farben im Neon-Stil: Gegner dunkel mit Magenta-Kanten, Helden in ihrer Klassenfarbe
function restyle(m, f, u) {
  if (!m.color) return;
  const n = m.name, set = (c, e, ei) => { m.color.set(c); if (e != null && m.emissive) { m.emissive.set(e); m.emissiveIntensity = ei; } };
  if (m.metalness != null) m.metalness = Math.min(m.metalness, .5);
  if (u.kind === 'hero') {
    const acc = u.c.accent, accDark = new T3.Color(acc).multiplyScalar(.45);
    if (f === 'Character') {
      if (n === 'Main') set(0xc8d2e4);
      else if (n === 'Accent') set(acc, acc, .55);
      else if (n === 'Accent_Dark') set(accDark);
      else if (n === 'Material') set(0x111522, acc, 1.2);
      else if (n === 'Black') set(0x1a1e2c);
      return;
    }
    // Modulare Figuren: Kleidung dunkel, Akzente in Klassenfarbe, Visier leuchtet
    if (/^(Skin|Hair|Eyebrows|Eye|Brown|Earrings)/.test(n)) return;
    if (n === 'Visor') set(0x101010, acc, 1.6);
    else if (/^(LightBlue|Pink|Red|SciFi_Light_Accent)$/.test(n)) set(acc, acc, .6);
    else if (/^(Blue|Red_Dark|SciFi_Main)$/.test(n)) set(accDark, acc, .15);
    else if (/^(White|Metal|SciFi_Light|Grey)$/.test(n)) set(0xb8c2d6);
    else set(0x1a1e2c);
    return;
  }
  const team = u.team === 'A';
  if (u.kind === 'boss') {
    if (f === 'Stan') { set(0xa892d0, 0x2a0a3a, .4); return; }
    const tint = u.e.tint;
    if (n === 'Orange' || n === 'Main' || /^Material\.001/.test(n)) set(tint, tint, .5);
    else if (n === 'Eye' || n === 'LightGreen' || n === 'Edge') set(0xff2b55, 0xff2b55, 1.6);
    else if (n === 'LightGrey' || n === 'Main2') set(0x3a4058);
    else set(0x10121c);
    return;
  }
  if (f.startsWith('Turret') || f === 'Tank') {
    const c = team ? 0xff7a1a : u.kind === 'cannon' ? 0xffb020 : 0xff2bd6;
    if (n === 'Orange') set(c, c, 1.1);
    else if (n === 'Grey') set(team ? 0x6b7290 : 0x3a3f58);
    else if (n === 'LightGrey') set(team ? 0x9aa3bd : 0x6b7290);
    else set(0x0d0f1a);
    return;
  }
  const main = u.kind === 'brute' ? 0x5a1428 : u.kind === 'schuetze' ? 0x4a2a10 : u.kind === 'sprengling' ? 0x5a0a14 : 0x2a1638;
  if (n === 'Eye' || n === 'LightGreen') set(0xff2b55, 0xff2b55, 2);
  else if (n === 'Edge') set(0xff2bd6, 0xff2bd6, 1.2);
  else if (n === 'Main' || n === 'Material.001') set(main);
  else if (n === 'Main2' || n === 'Material.002') set(0x3b4058);
  else if (n === 'Grey' || n === 'Material.004') set(0x2a2e40);
  else if (n === 'LightGrey') set(0x55607a);
  else if (n === 'Dark' || n === 'Material.003') set(0x0d0f1a);
  else if (n === 'Orange') set(0xff7a1a, 0xff7a1a, 1.2);
  else if (/^Material/.test(n)) set(0xff2b55, 0xff2b55, 1.4);
}
function buildModel(u) {
  const f = fileOf(u), g = models[f];
  if (!g) return null;
  const hero = u.kind === 'hero';
  const root = new T3.Group(), body = new T3.Group(), roll = new T3.Group(), pose = new T3.Group(), turn = new T3.Group();
  const Hh = heightOf(u);
  root.add(body); body.add(roll); roll.add(pose); pose.add(turn);
  roll.position.y = Hh / 2; pose.position.y = -Hh / 2;
  turn.rotation.y = Math.PI / 2;   // Modelle schauen nach +z, das Spiel rechnet mit +x als vorne
  const obj = T3.SkeletonUtils.clone(g.scene), N = g.norm, s = Hh / N.size.y;
  obj.scale.setScalar(s);
  obj.position.set(-N.c.x * s, -N.min.y * s, -N.c.z * s);
  turn.add(obj);
  if (hero) {   // Helden um die Hüfte zentrieren: die Bounding-Box mancher Modelle ist schief (z. B. versteckte Teile)
    let hip = null; obj.traverse(o => { if (!hip && o.isBone && /^(hips|pelvis)$/i.test(o.name)) hip = o; });
    if (hip) { root.updateMatrixWorld(true); const w = hip.getWorldPosition(new T3.Vector3()); turn.worldToLocal(w); obj.position.x -= w.x; obj.position.z -= w.z; }
  }
  const mats = [];
  obj.traverse(o => {
    if (!o.isMesh) return;
    if (f === 'Character' && /^Sword/.test(o.name)) { o.visible = false; return; }
    o.castShadow = true; o.frustumCulled = false;
    o.material = Array.isArray(o.material) ? o.material.map(m => m.clone()) : o.material.clone();
    for (const m of [].concat(o.material)) { restyle(m, f, u); if (m.emissive) mats.push(m); }
  });
  const v = { root, body, roll, pose, legs: [], mats, h: Hh + 6, model: true, file: f };
  if (!hero && g.animations.length) {
    v.mixer = new T3.AnimationMixer(obj); v.acts = {};
    for (const clip of g.animations) v.acts[clip.name.split('|').pop()] = v.mixer.clipAction(clip);
    for (const k of ['Death', 'Dead']) if (v.acts[k]) { v.acts[k].setLoop(T3.LoopOnce); v.acts[k].clampWhenFinished = true; }
  }
  if (hero) {
    buildRig(u, v, obj);
    v.ring = flat('ring', u.isPlayer ? 0xb6ff3b : 0x00e5ff, u.isPlayer ? .9 : .55, true); v.ring.scale.setScalar(20); v.ring.position.y = 1; root.add(v.ring);
  } else {
    if (u.kind === 'drone') v.hover = 22;
    if (u.kind === 'sprengling') v.hover = 18;
    if (u.kind !== 'boss') { const ring = flat('ring', u.team === 'A' ? 0xff7a1a : 0xff2b6b, .35, true); ring.scale.setScalar(u.r + 6); ring.position.y = 1; root.add(ring); }
    if (u.elite) {
      const g = flat('ring', 0xffd24a, .95, true); g.scale.setScalar(u.r + 12); g.position.y = 1.4; root.add(g);
      const g2 = flat('ring', 0xffd24a, .45, true); g2.scale.setScalar(u.r + 20); g2.position.y = 1.2; root.add(g2); v.eliteRing = g2;
      for (const m of mats) { m.emissive.set(0xffa020); m.emissiveIntensity = Math.max(m.emissiveIntensity || 0, .55); }
    }
    if (u.kind === 'boss') { v.core = glowSprite(u.e.tint || 0xff2bd6, Hh * .6); v.core.position.set(0, Hh * .62, 0); root.add(v.core); }
    v.warn = flat('rect', 0xff2b55, .3, true); v.warn.visible = false; root.add(v.warn);
  }
  return finish(v);
}

// ---------- Helden: Skelett per Hand bewegen ----------
// Beine laufen prozedural, beide Hände greifen die Waffe (Zwei-Knochen-IK). Funktioniert für alle Figuren,
// unabhängig von ihrer Ruhepose, weil jeder Knochen nur über seine Richtung (lokale +y-Achse) gesteuert wird.
const _q = new T3.Quaternion(), _q2 = new T3.Quaternion(), _qp = new T3.Quaternion(), _y = new T3.Vector3();
const _p1 = new T3.Vector3(), _p2 = new T3.Vector3(), _p3 = new T3.Vector3(), _d = new T3.Vector3(), _e = new T3.Vector3(), _pole = new T3.Vector3();
const UP = new T3.Vector3(0, 1, 0);
function aimBone(bone, dir) {
  bone.getWorldQuaternion(_q);
  _y.set(0, 1, 0).applyQuaternion(_q);
  _q2.setFromUnitVectors(_y, _d.copy(dir).normalize()).multiply(_q);
  bone.parent.getWorldQuaternion(_qp);
  bone.quaternion.copy(_qp.invert().multiply(_q2));
  bone.updateMatrixWorld(true);
}
// Zwei Knochen auf ein Ziel (Weltkoordinaten), Ellbogen/Knie zur Pol-Richtung
function solve2(a, b, L1, L2, target, pole) {
  a.getWorldPosition(_p1);
  _p2.subVectors(target, _p1);
  const d = Math.max((L1 + L2) * .25, Math.min((L1 + L2) * .999, _p2.length()));
  _p2.normalize();
  const x = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - x * x));
  _pole.copy(pole).addScaledVector(_p2, -pole.dot(_p2)).normalize();
  _e.copy(_p1).addScaledVector(_p2, x).addScaledVector(_pole, h);
  _p3.subVectors(_e, _p1); aimBone(a, _p3);
  _p3.copy(_p1).addScaledVector(_p2, d).sub(_e); aimBone(b, _p3);
}
const boneOf = (obj, n) => obj.getObjectByName(n.replace('.', '')) || obj.getObjectByName(n);
function buildRig(u, v, obj) {
  const B = n => boneOf(obj, n);
  const sides = ['L', 'R'].map(sd => ({ ua: B('UpperArm.' + sd), la: B('LowerArm.' + sd), hand: B('Hand.' + sd), ul: B('UpperLeg.' + sd), ll: B('LowerLeg.' + sd), foot: B('Foot.' + sd) }));
  if (sides.some(s => Object.values(s).some(b => !b))) return;
  v.root.updateMatrixWorld(true);
  const loc = b => v.roll.worldToLocal(b.getWorldPosition(new T3.Vector3()));
  // die Seite mit positivem z ist rechts (Waffenhand)
  const [s0, s1] = sides, right = loc(s0.ua).z > loc(s1.ua).z ? s0 : s1, left = right === s0 ? s1 : s0;
  for (const s of [left, right]) {
    s.L1 = loc(s.ua).distanceTo(loc(s.la)); s.L2 = loc(s.la).distanceTo(loc(s.hand));
    s.T1 = loc(s.ul).distanceTo(loc(s.ll)); s.T2 = loc(s.ll).distanceTo(loc(s.foot));
  }
  v.rig = { left, right, head: B('Head'), chest: B('Chest') || B('Torso'), sh: (loc(left.ua).y + loc(right.ua).y) / 2, hip: (loc(left.ul).y + loc(right.ul).y) / 2, arm: right.L1 + right.L2 };
  v.gun = new T3.Group(); v.roll.add(v.gun);
  // Cyborg-Teile: leuchtendes Auge und Chromhülse am linken Unterarm
  v.eye = glowSprite(u.c.accent, 12); v.roll.add(v.eye);
  const chrome = std(0xc3d0e0, { metalness: .95, roughness: .2 });
  v.sleeve = new T3.Group(); v.roll.add(v.sleeve);
  part(cyl(2.6, 2.2, 1, 8), chrome, 0, 0, 0, v.sleeve).scale.y = left.L2 * .8;
  part(tor(2.7, .5), neon(u.c.accent), 0, left.L2 * .2, 0, v.sleeve, false).rotation.x = Math.PI / 2;
  v.mats.push(chrome);
  v.upGroup = new T3.Group(); v.roll.add(v.upGroup);
  v.upSeen = -1;
}
// Upgrades sichtbar machen: Schulterpanzer, Beinservos, Akku, Nanoblut, Schildring
function rebuildUpgrades(u, v) {
  v.upSeen = UPGRADE_IDS.reduce((a, k) => a + u.up[k] * (UPGRADE_IDS.indexOf(k) + 1), 0) + upLvl(u) * 100;
  v.upGroup.clear(); v.att = [];
  const chrome = std(0xd8e0ee, { metalness: .95, roughness: .18, emissive: 0x000000 }), acc = new T3.Color(u.c.accent);
  const att = (bone, obj, off, seg) => { v.upGroup.add(obj); v.att.push({ bone, obj, off: off || new T3.Vector3(), seg }); };
  const L = v.rig.left, Rr = v.rig.right;
  if (u.up.hp) {
    for (const s of [L, Rr]) {
      const g = new T3.Group();
      part(box(9, 4, 8), chrome, 0, 0, 0, g); if (u.up.hp >= 2) part(box(7, 3, 6), chrome, 0, 3, 0, g);
      part(box(9.5, 1, 1), neon(acc), 0, -1, 0, g, false);
      att(s.ua, g, new T3.Vector3(0, 3, 0));
    }
    if (u.up.hp >= 3) { const g = new T3.Group(); part(box(4, 12, 14), chrome, 0, 0, 0, g); part(box(4.5, 1.2, 10), neon(acc), 0, 2, 0, g, false); att(v.rig.chest, g, new T3.Vector3(5, -2, 0)); }
  }
  if (u.up.speed) for (const s of [L, Rr]) {
    const g = new T3.Group();
    for (let i = 0; i < u.up.speed; i++) part(tor(3.2, .7), neon(0x00e5ff), 0, i * 3, 0, g, false).rotation.x = Math.PI / 2;
    att(s.ll, g, null, s.foot);
  }
  if (u.up.super) { const g = new T3.Group(); part(box(5, 11, 10), chrome, 0, 0, 0, g); for (let i = 0; i < u.up.super; i++) part(box(5.5, 2, 8), neon(0xffe14d), 0, -3 + i * 4, 0, g, false); att(v.rig.chest, g, new T3.Vector3(-8, 0, 0)); }
  if (u.up.regen) { const s = glowSprite(0x3cff7a, 16 + 6 * u.up.regen); att(v.rig.chest, s, new T3.Vector3(4, 0, 0)); v.regenGlow = s; } else v.regenGlow = null;
  if (u.up.shieldgen) {
    const r = new T3.Mesh(tor(24, .9), new T3.MeshBasicMaterial({ color: 0xffe14d, transparent: true, opacity: .55, toneMapped: false, blending: T3.AdditiveBlending, depthWrite: false }));
    r.rotation.x = Math.PI / 2; r.position.y = 6; v.root.add(r); if (v.sgRing) v.root.remove(v.sgRing); v.sgRing = r;
  }
  v.gunId = null;   // Waffe mit neuen Leuchtringen neu aufbauen
}
const _bp = new T3.Vector3(), _bq = new T3.Vector3(), _tgt = new T3.Vector3(), _pl = new T3.Vector3(), _pr = new T3.Vector3();
function poseHero(u, v, dt, move) {
  const rig = v.rig; if (!rig) return;
  const k = wpn(u), lvl = upLvl(u);
  if (v.upSeen !== UPGRADE_IDS.reduce((a, kk) => a + u.up[kk] * (UPGRADE_IDS.indexOf(kk) + 1), 0) + lvl * 100) rebuildUpgrades(u, v);
  if (v.gunId !== u.ws[u.wi]) { if (v.gunMesh) v.gun.remove(v.gunMesh); v.gunMesh = makeGun(u.ws[u.wi], lvl); if (v.gunMesh) { v.gun.add(v.gunMesh); v.gunId = u.ws[u.wi]; } }
  // Rolle beim Ausweichen, Liegen wenn ausgeschaltet
  v.roll.quaternion.identity(); v.roll.position.y = heightOf(u) / 2;
  if (u.roll) {
    const p = Math.min(1, u.roll.t / ROLL.T), rel = Math.atan2(u.roll.dy, u.roll.dx) - u.a;
    _p1.set(Math.sin(rel), 0, -Math.cos(rel));
    v.roll.quaternion.setFromAxisAngle(_p1, -Math.PI * 2 * p);
    v.roll.position.y = heightOf(u) / 2 - Math.sin(Math.PI * p) * 12;
  } else if (u.downed) { v.roll.rotation.set(Math.PI / 2, 0, 0); v.roll.position.y = 9; }
  v.root.updateMatrixWorld(true);
  const sh = rig.sh, A = rig.arm, kick = u.kick || 0;
  // Waffe vor der Brust, Griff im Ursprung der Gruppe
  v.gun.visible = !u.downed;
  v.gun.position.set(A * .5 - kick * 1.4, sh - A * .32 + kick * .3, 2.5);
  v.gun.rotation.set(0, 0, kick * .02);
  const tuck = u.roll ? 1 : 0;
  if (!u.downed) {
    v.gun.localToWorld(_tgt.set(0, -1, 0));
    solve2(rig.right.ua, rig.right.la, rig.right.L1, rig.right.L2, _tgt, v.roll.localToWorld(_pr.set(-.2, -1, 1.2)).sub(v.roll.getWorldPosition(_bp)));
    v.gun.localToWorld(_tgt.set(Math.min(k.len * .3, A * .45), -1.5, 0));
    solve2(rig.left.ua, rig.left.la, rig.left.L1, rig.left.L2, _tgt, v.roll.localToWorld(_pl.set(-.2, -1, -1.2)).sub(v.roll.getWorldPosition(_bp)));
  } else {
    for (const [s, z] of [[rig.left, -1], [rig.right, 1]]) {
      s.ua.getWorldPosition(_tgt); _tgt.add(v.roll.localToWorld(_bq.set(-2, -A * .9, z * 6)).sub(v.roll.getWorldPosition(_bp)));
      solve2(s.ua, s.la, s.L1, s.L2, _tgt, v.roll.localToWorld(_pl.set(1, 0, 0)).sub(v.roll.getWorldPosition(_bp)));
    }
  }
  // Beine: Schrittzyklus in Laufrichtung
  const sp = Math.hypot(u.vx, u.vy), rel = sp > 5 ? Math.atan2(u.vy, u.vx) - u.a : 0;
  v.walk = (v.walk || 0) + dt * Math.min(sp, 260) * .06;
  for (const [i, s, z] of [[0, rig.left, -1], [1, rig.right, 1]]) {
    const ph = v.walk + i * Math.PI;
    const swing = u.downed ? 0 : tuck ? 1.3 : Math.sin(ph) * .75 * move;
    const knee = u.downed ? .1 : tuck ? 2.2 : (.15 + .9 * Math.max(0, -Math.cos(ph))) * move + .08;
    const cr = Math.cos(rel), sr = Math.sin(rel), spread = .08 * z;
    s.ul.getWorldPosition(_bp);
    const foot = _bq.set(Math.sin(swing) * cr * s.T1 + Math.sin(swing - knee * .5) * cr * s.T2, -(Math.cos(swing) * s.T1 + Math.cos(swing - knee * .5) * s.T2), (Math.sin(swing) * sr + spread) * (s.T1 + s.T2));
    v.roll.localToWorld(_tgt.copy(v.roll.worldToLocal(_bp.clone())).add(foot));
    solve2(s.ul, s.ll, s.T1, s.T2, _tgt, v.roll.localToWorld(_pl.set(cr, 0, sr)).sub(v.roll.getWorldPosition(_p3)));
  }
  v.pose.position.y = -heightOf(u) / 2 + (u.downed || u.roll ? 0 : Math.abs(Math.sin(v.walk)) * 1.6 * move);
  // Teile an Knochen hängen
  const follow = (bone, obj, off, seg) => {
    bone.getWorldPosition(_bp); v.roll.worldToLocal(_bp);
    if (seg) { seg.getWorldPosition(_bq); v.roll.worldToLocal(_bq); obj.position.lerpVectors(_bp, _bq, .45); obj.quaternion.setFromUnitVectors(UP, _d.subVectors(_bq, _bp).normalize()); }
    else obj.position.copy(_bp).add(off);
  };
  if (rig.head) { follow(rig.head, v.eye, _bq.set(5, 3, -2.2)); v.eye.material.opacity = .7 + .3 * Math.sin(now * 7); }
  follow(rig.left.la, v.sleeve, null, rig.left.hand);
  for (const a of v.att || []) follow(a.bone, a.obj, a.off, a.seg);
  if (v.regenGlow) v.regenGlow.material.opacity = .4 + .4 * Math.sin(now * 4);
  if (v.sgRing) { v.sgRing.visible = !u.downed; v.sgRing.rotation.z = now * 2; v.sgRing.material.opacity = u.shield > 0 ? .7 : .25; }
}
const _wp = new T3.Vector3();
function animateModel(u, v, dt, move) {
  if (!v.mixer) return;
  const ai = u.ai, shooting = now - (u.shotT || -9) < .35;
  let a;
  if (u.kind === 'brute') a = ai.windup > 0 ? 'Attack' : ai.charge ? 'Run' : u.cd > u.e.melee.cd - .45 && move < .2 ? 'Attack' : move > .2 ? 'Walk' : 'Idle';
  else if (u.kind === 'boss') a = ai.charge ? 'Run' : ai.windup > 0 ? (v.acts.Punch ? 'Punch' : 'Attack') : shooting ? 'Shoot' : move > .2 ? 'Walk' : 'Idle';
  else if (u.kind === 'sprengling') a = ai.fuse > 0 ? 'Attack' : move > .2 ? 'Run' : 'Idle';
  else a = shooting ? 'Shoot' : move > .2 ? (v.acts.Run ? 'Run' : 'Walk') : 'Idle';
  if (!v.acts[a]) a = Object.keys(v.acts).find(k => /Idle/.test(k)) || Object.keys(v.acts)[0];
  if (a !== v.cur) {
    const next = v.acts[a]; next.reset().fadeIn(.15).play();
    if (v.cur) v.acts[v.cur].fadeOut(.15);
    v.cur = a;
  }
  v.mixer.update(dt);
}

const visUnits = new Set(), dropVis = new Set();
function syncUnit(u, dt) {
  let v = u.vis;
  if (v && !v.model && models[fileOf(u)]) { dropUnit(u); v = null; }   // echtes Modell ist inzwischen geladen
  if (!v) { v = u.vis = buildModel(u) || (u.kind === 'hero' ? buildHero(u) : buildEnemy(u)); scene.add(v.root); visUnits.add(u); }
  v.root.position.set(u.x, elevAt(u.x, u.y), u.y);
  v.body.rotation.y = -u.a;
  const cloaked = u.cloak > 0;
  v.root.visible = u.downed || !(u.prot > 0 && !u.roll && Math.sin(now * 30) > 0);
  // Treffer: kurz weiß aufblitzen; Tarnung: dunkel und flimmernd
  const fl = u.flashT > 0 ? 1 : cloaked ? 2 : u.ai && u.ai.fuse > 0 && Math.sin(now * 40) > 0 ? 3 : 0;
  if (fl !== v.fl) {
    v.fl = fl;
    v.mats.forEach((m, i) => {
      if (fl === 1) { m.emissive.setHex(0xffffff); m.emissiveIntensity = .9; }
      else if (fl === 2) { m.emissive.setHex(0x6a3bff); m.emissiveIntensity = .5; }
      else if (fl === 3) { m.emissive.setHex(0xff2b55); m.emissiveIntensity = 1.6; }
      else { m.emissive.setHex(v.base[i]); m.emissiveIntensity = v.baseI[i]; }
      m.transparent = fl === 2; m.opacity = fl === 2 ? (u.team === 'A' ? .35 : .1) : 1;
    });
  }
  const sp = Math.hypot(u.vx, u.vy), move = Math.min(1, sp / 150);
  if (u.kind === 'hero' && v.model) { poseHero(u, v, dt, move); v.ring.visible = !u.downed; }
  else {
    v.walk = (v.walk || 0) + dt * sp * .07;
    v.legs.forEach((l, i) => { l.rotation.z = Math.sin(v.walk + i * Math.PI) * .7 * move; });
    v.pose.position.y = (v.hover || 0) + (v.hover ? Math.sin(now * 5 + u.x) * 3 : Math.abs(Math.sin(v.walk)) * 1.5 * move);
    if (v.model) { v.pose.position.y = v.hover ? v.hover + Math.sin(now * 5 + u.x) * 3 : 0; if (v.roll) v.pose.position.y -= heightOf(u) / 2; animateModel(u, v, dt, move); }
    if (u.kind === 'hero') {
      v.roll.rotation.set(u.downed ? Math.PI / 2 : 0, 0, 0); v.roll.position.y = u.downed ? 9 : 30;
      v.ring.visible = !u.downed;
    }
  }
  if (v.spin) v.spin.rotation.z += dt * 9;
  if (u.kind === 'boss' && v.core) { const c = u.ai.phase === 3 ? 0xff2b55 : (u.e.tint || 0xff2bd6); v.core.material.color.set(c); const s0 = heightOf(u) * .6; v.core.scale.setScalar(s0 + Math.sin(now * 6) * s0 * .12); }
  // Ankündigung eines Sturmangriffs
  const ai = u.ai;
  if (ai && ai.windup > 0) {
    v.warn.visible = true;
    const L = u.kind === 'boss' ? 520 : u.e.charge.range + 60;
    v.warn.scale.set(L, 1, u.r * 2); v.warn.rotation.y = -ai.ang; v.warn.position.y = 1;
    v.warn.material.opacity = .25 + .2 * Math.sin(now * 25);
  } else if (v.warn) v.warn.visible = false;
  if (u.kind === 'sentry') { const a = Math.max(0, u.life / u.e.atk.range); v.root.scale.setScalar(u.life < .4 ? Math.max(.1, u.life / .4) : 1); }
  // Schild
  if (u.shield > 0) {
    if (!v.shield) { v.shield = new T3.Mesh(sph(u.r + 10), new T3.MeshBasicMaterial({ color: 0xffe14d, transparent: true, opacity: .18, depthWrite: false, blending: T3.AdditiveBlending, toneMapped: false })); v.shield.position.y = 26; v.root.add(v.shield); }
    v.shield.visible = true; v.shield.material.opacity = .12 + .06 * Math.sin(now * 8);
  } else if (v.shield) v.shield.visible = false;
}
function dropUnit(u) { if (u.vis) { scene.remove(u.vis.root); u.vis.mats.forEach(m => m.dispose()); u.vis = null; } visUnits.delete(u); }

// ---------- Kamera und Bild ----------
let dpr = 1, cw = 0, ch = 0, scale = 1;
// Automatische Anpassung: läuft das Spiel dauerhaft unter ~40 Bildern pro Sekunde, sinkt erst die Auflösung, dann die Grafikstufe
let prScale = 1, perfAcc = 0, perfN = 0, perfCool = 4;
function perfWatch(raw) {
  if (phase !== 'live' || document.hidden || raw > .25) return;
  perfAcc += raw; perfN++;
  if ((perfCool -= raw) > 0 || perfAcc < 2) return;
  const avg = perfAcc / perfN; perfAcc = 0; perfN = 0;
  if (avg < 1 / 40) return;
  perfCool = 3;
  if (prScale > .7 && renderer && renderer.getPixelRatio() > .8) { prScale *= .82; resize(); }
  else if (gfx > 0) { gfx--; applyGfx(); prScale = 1; resize(); showMsg(gfx ? 'Grafik automatisch auf „Mittel“ gesenkt' : 'Grafik automatisch auf „Schnell“ gesenkt', 2.2, 'A'); }
}
function resize() {
  dpr = Math.min(2, devicePixelRatio || 1);
  cw = innerWidth; ch = innerHeight;
  cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
  scale = Math.max(.45, Math.min(Math.max(cw, ch) / 1100, Math.min(cw, ch) / 500));
  if (renderer) {
    const pr = gfx === 2 ? Math.min(dpr, 2) : gfx === 1 ? Math.min(dpr, 1.6) : Math.min(dpr, 1.1);
    const prS = Math.max(.75, pr * prScale);
    renderer.setPixelRatio(prS); renderer.setSize(cw, ch, false);
    if (composer) { composer.setPixelRatio(prS); composer.setSize(cw, ch); }
  }
  camera.aspect = cw / Math.max(1, ch); camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();
const TILT = .98;
let camZoom = 1, camLead = null;   // etwa 56° von oben
const _v3 = new T3.Vector3();
function toScreen(x, h, y) { _v3.set(x, h + elevAt(x, y), y).project(camera); return { x: (_v3.x + 1) / 2 * cw, y: (1 - _v3.y) / 2 * ch, ok: _v3.z < 1 }; }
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
  } else if (k.type === 'spread' || k.type === 'flame') {
    const s = P.sector.next(); s.geometry = sectorGeo((k.cone || k.spread * 2) + .06); setCol(s, col, op); s.scale.setScalar(k.range); s.rotation.y = -ang; s.position.set(u.x, 1.2, u.y);
  } else {
    const wd = k.type === 'dash' || k.type === 'sentry' ? 30 : k.type === 'pierce' ? 18 : 12;
    const L = k.type === 'pierce' ? k.range : Math.min(k.range, cast(u.x, u.y, dx, dy, k.range) + (k.type === 'dash' ? 0 : 4));
    const r = P.rectN.next(); setCol(r, col, op); r.scale.set(Math.max(1, L - R), 1, wd); r.rotation.y = -ang; r.position.set(u.x + dx * R, 1.2, u.y + dy * R);
  }
}

function draw(dt) {
  const v = player ? viewUnit() : null;
  let tx = W * TS / 2 + Math.cos(now * .1) * 260, ty = H * TS * .55 + Math.sin(now * .06) * 1000;
  if (v) { tx = v.x; ty = v.y - (camLead != null ? camLead : touchMode ? 75 : 95); }   // Blick nach vorn (oben): die Figur steht unter der Bildmitte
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
  for (const f of sceneAnim) f(dt);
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
    const um = s.owner && s.owner.up && s.team === 'A' ? 1 + .1 * s.owner.up.dmg : 1;
    let r = (s.big ? 8 : s.pierce ? 7 : 4.5) * um, tail = 0, tw = 0, tcol = col;
    if (s.flame) {
      const p = Math.min(1, s.d / s.range), g = P.glow.next(); g.material.color.set(p < .5 ? col : 0x2a8a4a); g.scale.setScalar((14 + p * 34) * um); g.position.set(s.x, 22 + p * 10, s.y);
      const c = P.glow.next(); c.material.color.set(0xffffff); c.scale.setScalar(Math.max(0, 10 - p * 14)); c.position.set(s.x, 22, s.y);
      continue;
    }
    if (s.splash && !s.k) { r = 10; const sh = P.discN.next(); setCol(sh, 0x000000, .4); sh.scale.setScalar(8); sh.position.set(s.x, .8, s.y); }
    if (f === 'tracer') { r = 3 * um; tail = 46; tw = 3 * um; tcol = 0xfff0b0; }
    else if (f === 'bolt') { r = 4 * um; tail = 34; tw = 5 * um; }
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
    const g = P.glow.next(); g.material.color.set(k.col); g.scale.setScalar(42); g.position.set(d.x, y, d.y);
    if (!d.vis) { d.vis = makeGun(d.id); if (d.vis) { d.vis.scale.setScalar(1.3); scene.add(d.vis); dropVis.add(d); } }
    if (d.vis) { d.vis.position.set(d.x, y + elevAt(d.x, d.y), d.y); d.vis.rotation.y = now * 1.6; }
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
    const g = P.glow.next(); g.material.color.set(Pw.col); g.scale.setScalar(38 + 6 * Math.sin(now * 6)); g.position.set(p.x, y, p.y);
  }
  // Begleitdrohnen der Upgrades
  for (const h of heroes()) {
    if (!h.alive || !h.up.drone) continue;
    for (let i = 0; i < h.up.drone; i++) {
      const a = now * 2.2 + i * Math.PI, d = P.drone.next();
      d.position.set(h.x + Math.cos(a) * 34, 50 + Math.sin(now * 5 + i) * 4, h.y + Math.sin(a) * 34); d.rotation.y = -a;
    }
  }
  // Zielhilfe
  if (player && player.alive && (phase === 'live' || phase === 'start')) {
    const A = stickVec(sticks.atk), S = stickVec(sticks.sup);
    if (A.m >= DEAD) aim3(player, 'atk', Math.atan2(A.y, A.x), A.m);
    if (S.m >= DEAD && player.sup >= 1 && player.c.sup.range) aim3(player, 'sup', Math.atan2(S.y, S.x), S.m);
    if (!touchMode && mouse.seen) {
      const w = cursorWorld(), ang = Math.atan2(w.y - player.y, w.x - player.x);
      const sup = (mouse.right || keys.e) && player.sup >= 1 && player.c.sup.range > 0;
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

  if (renderer) { if (composer && gfx > 0) composer.render(dt); else renderer.render(scene, camera); }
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
      if (!u.alive || u.kind === 'boss' || !u.vis || (u.cloak > 0 && !u.isPlayer)) continue;
      const p = toScreen(u.x, u.vis.h + (u.vis.hover || 0), u.y); if (!p.ok) continue;
      if (u.kind === 'hero') bar(ctx, p, u, u.isPlayer ? '#b6ff3b' : '#00e5ff', u.isPlayer ? null : u.name, us);
      else if (u.kind === 'sentry') bar(ctx, p, u, '#ff7a1a', null, us);
      else bar(ctx, p, u, '#ff2b6b', null, us);
      if (u.isPlayer) {
        const bw = 46 * us, by = p.y + 9 * us, mA = maxAmmo(u);
        if (wpn(u).auto) {
          ctx.fillStyle = 'rgba(5,6,14,.8)'; ctx.fillRect(p.x - bw / 2, by, bw, 5 * us);
          ctx.fillStyle = u.over ? (Math.sin(now * 20) > 0 ? '#ff3b3b' : '#7a1a1a') : u.heat > .7 ? '#ff8a2a' : '#ffd24a';
          ctx.fillRect(p.x - bw / 2, by, bw * u.heat, 5 * us);
        } else for (let i = 0; i < mA; i++) {
          const sx = p.x - bw / 2 + i * (bw / mA), sw = bw / mA - 2;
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
  if (player && player.cloak > 0) { ctx.fillStyle = `rgba(106,59,255,${.12 + .05 * Math.sin(now * 9)})`; ctx.fillRect(0, 0, cw, ch); }
  drawUpgrades();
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
      // Ausweichen
      const dg = dgPos(), rdy = player.rollCd <= 0;
      ctx.globalAlpha = rdy ? .9 : .45; ctx.fillStyle = '#0b0f20'; ctx.beginPath(); ctx.arc(dg.x, dg.y, 28, 0, 7); ctx.fill();
      ctx.strokeStyle = '#7defff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(dg.x, dg.y, 28, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (rdy ? 1 : 1 - player.rollCd / ROLL.cd)); ctx.stroke();
      ctx.globalAlpha = 1; ctx.fillStyle = '#e6f1ff'; ctx.font = '700 22px "Chakra Petch",sans-serif'; ctx.fillText('»', dg.x, dg.y + 7);
    } else {
      const bx = cw / 2, by = ch - 26;
      ctx.fillStyle = 'rgba(8,10,22,.85)'; ctx.fillRect(bx - 110, by - 12, 220, 22);
      ctx.fillStyle = '#ffe14d'; ctx.fillRect(bx - 106, by - 8, 212 * player.sup, 14);
      ctx.fillStyle = player.sup >= 1 ? '#05060d' : '#e6f1ff'; ctx.font = '700 13px "Chakra Petch",sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(player.sup >= 1 ? 'Super bereit · Rechtsklick oder E' : `Super ${Math.floor(player.sup * 100)} %`, bx, by + 4);
      const k0 = wpn(player), k1 = player.ws[1] ? WEAPONS[player.ws[1 - player.wi]] : null;
      ctx.font = '700 14px "Chakra Petch",sans-serif'; ctx.fillStyle = hexCss(k0.col);
      ctx.fillText(k1 ? `${k0.name}   ⇄ ${k1.name} (Q / Mausrad)` : k0.name, bx, by - 22);
      ctx.font = '600 12px "Chakra Petch",sans-serif'; ctx.fillStyle = player.rollCd <= 0 ? '#7defff' : 'rgba(125,239,255,.4)';
      ctx.fillText('Ausweichen: Umschalt', bx + 200, by + 4);
    }
  }
}
// Upgrades des Spielers als kleine Symbole unten links
function drawUpgrades() {
  if (!player || phase === 'menu') return;
  const ids = UPGRADE_IDS.filter(k => player.up[k]);
  if (!ids.length) return;
  const x0 = touchMode ? 14 : 14, y0 = touchMode ? 56 + (cw < 720 ? 46 : 0) : ch - 40;
  ctx.font = '700 15px "Chakra Petch",sans-serif'; ctx.textAlign = 'center';
  ids.forEach((k, i) => {
    const U = UPGRADES[k], x = x0 + 14 + i * 34, y = touchMode ? y0 + 80 : y0;
    ctx.fillStyle = 'rgba(8,10,22,.8)'; ctx.fillRect(x - 14, y - 14, 30, 28);
    ctx.strokeStyle = U.col; ctx.lineWidth = 1.5; ctx.strokeRect(x - 14, y - 14, 30, 28);
    ctx.fillStyle = U.col; ctx.fillText(U.icon, x + 1, y + 4);
    if (player.up[k] > 1) { ctx.font = '700 10px "Chakra Petch",sans-serif'; ctx.fillStyle = '#fff'; ctx.fillText(player.up[k], x + 11, y + 12); ctx.font = '700 15px "Chakra Petch",sans-serif'; }
  });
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
let hudT = 0, feedKey = '', paused = false, buffKey = '';
// Aktive Power-ups oben unter der Statusleiste: Name und Restzeit
function buffHud() {
  const box = $('buffs'); if (!box || !player) return;
  const items = [];
  for (const k of ['dmg', 'speed', 'rapid']) if (player.buffs[k] > 0) items.push({ k, n: POWERS[k].name, c: POWERS[k].col, f: player.buffs[k] / POWERS[k].dur });
  if (player.shield > 0) items.push({ k: 'shield', n: `Schild ${Math.round(player.shield)}`, c: POWERS.shield.col, f: player.shieldT / POWERS.shield.dur });
  if (player.cloak > 0) items.push({ k: 'cloak', n: 'Getarnt', c: '#b6a4ff', f: Math.min(1, player.cloak / 4) });
  if (player.alive && hasElev && elevAt(player.x, player.y) > 8) items.push({ k: 'high', n: 'Anhöhe +15 %', c: '#9fe8ff', f: 1 });
  if (now - streakT < 3 && streak >= 2) items.push({ k: 'streak', n: `Serie ×${streak}`, c: '#ffd24a', f: 1 - (now - streakT) / 3 });
  const key = items.map(i => i.k).join();
  if (key !== buffKey) {
    buffKey = key; box.textContent = '';
    for (const i of items) { const d = document.createElement('div'); d.style.color = i.c; d.dataset.k = i.k; d.innerHTML = '<b></b><i><u></u></i>'; box.append(d); }
  }
  items.forEach((i, n) => { const d = box.children[n]; if (!d) return; d.firstChild.textContent = i.n; d.lastChild.firstChild.style.width = `${Math.max(0, Math.min(1, i.f)) * 100}%`; });
}
// Ausrüstungsübersicht (Taste I oder ⚙-Knopf), pausiert das Spiel
function gearList() {
  const box = $('gearList'); if (!box || !player) return;
  const row = (icon, col, name, desc) => `<div class="gi"><i style="color:${col}">${icon}</i><b>${name}</b><span>${desc}</span></div>`;
  let h = '<h3>Waffen</h3>' + player.ws.filter(Boolean).map((w, i) => row(i === player.wi ? '▶' : '·', '#00e5ff', WEAPONS[w].name, i === player.wi ? 'in der Hand' : 'zweite Waffe')).join('');
  h += `<h3>Cyborg</h3>${row('◆', player.c.accent, player.c.name, `${Math.round(player.hp)}/${player.max} Leben · Super: ${player.c.sup.name || ''} ${Math.round(player.sup * 100)} %`)}`;
  const ups = UPGRADE_IDS.filter(k => player.up[k]);
  h += '<h3>Upgrades (bleiben für den Einsatz)</h3>' + (ups.length ? ups.map(k => { const U = UPGRADES[k]; return row(U.icon, U.col, `${U.name} ${'▮'.repeat(player.up[k])}${'▯'.repeat(U.max - player.up[k])}`, U.desc); }).join('') : '<p>Noch keine. Nach jedem gesicherten Sektor wählst du eins.</p>');
  const act = [];
  for (const k of ['dmg', 'speed', 'rapid']) if (player.buffs[k] > 0) act.push(row('●', POWERS[k].col, POWERS[k].name, `noch ${Math.ceil(player.buffs[k])} s`));
  if (player.shield > 0) act.push(row('●', POWERS.shield.col, 'Schild', `${Math.round(player.shield)} Punkte, noch ${Math.ceil(player.shieldT)} s`));
  h += '<h3>Aktive Power-ups</h3>' + (act.join('') || '<p>Keine. Power-ups fallen von Gegnern, Elite-Gegnern und zerstörten Kisten.</p>');
  h += `<h3>Punkte</h3><p>${score.toLocaleString('de-DE')} Punkte · ${player.kills} Abschüsse</p>`;
  box.innerHTML = h;
}
function toggleGear(on = !paused) {
  if (!player || phase === 'menu' || phase === 'over') return;
  paused = on; $('gear').classList.toggle('on', on);
  if (on) { gearList(); for (const k in keys) keys[k] = false; sticks.move = sticks.atk = sticks.sup = null; }
}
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
  const gb = $('bGear'); if (gb) gb.hidden = !player || phase === 'menu' || phase === 'over';
  if (!player) return;
  $('sec').textContent = `${LV.name} ${sector + 1}/3`;
  const left = foes().length;
  $('foes').textContent = phase === 'start' ? 'Bereit machen' : sectorActive ? (sector === 2 ? 'Endboss' : `Welle ${Math.max(1, waveIdx)}/${LV.waves[sector].length} · ${left} Gegner`) : sector < 2 ? 'Tor offen ↑' : 'Geschafft';
  $('timer').textContent = fmt(now - missionStart);
  $('score').textContent = score.toLocaleString('de-DE');
  buffHud();
  const b = $('boss');
  if (boss && boss.alive) { b.classList.add('on'); $('bossN').textContent = boss.name; $('bossB').style.width = `${Math.max(0, boss.hp / boss.max * 100)}%`; }
  else b.classList.remove('on');
}

// Menü: Cyborg und Schwierigkeit
$('bStart').addEventListener('click', () => { initAudio(); playMusic(); $('menu').classList.remove('on'); newMission(startLevel, 0); });
{
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem('grenzposten-koop') || '{}'); } catch {}
  if (CLASSES[saved.cls]) myClass = saved.cls;
  if (DIFF[saved.diff]) diff = saved.diff;
  if (LEVELS[saved.level]) startLevel = saved.level;
  const cl = $('classes');
  if (cl) cl.innerHTML = CLASS_IDS.map(id => {
    const c = CLASSES[id];
    return `<button data-c="${id}" style="border-left-color:${c.accent}"><img src="img/${id}.png?v=1" alt="" onerror="this.remove()"><b>${c.name}</b><span class="role" style="color:${c.accent}">${c.role} · ${c.hp}</span></button>`;
  }).join('');
  const lv = $('levels');
  let done = []; try { done = JSON.parse(localStorage.getItem('grenzposten-done') || '[]'); } catch {}
  let best = {}; try { best = JSON.parse(localStorage.getItem('grenzposten-best') || '{}'); } catch {}
  if (lv) lv.innerHTML = LEVELS.map((L, i) => { const b = best[i], st = b ? `<em>${'★'.repeat(b.st)}${'☆'.repeat(3 - b.st)} ${b.s.toLocaleString('de-DE')}</em>` : done.includes(i) ? '<em>✓</em>' : '';
    return `<button data-l="${i}" style="background-image:linear-gradient(rgba(4,5,12,.15),rgba(4,5,12,.85)),url(img/m${i + 1}.jpg?v=2)">${st}${i + 1}. ${L.name}<small>Boss: ${L.boss.name}</small></button>`; }).join('');
  const mark = () => {
    document.querySelectorAll('#classes [data-c]').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === myClass));
    document.querySelectorAll('#diffs [data-d]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.d === diff));
    document.querySelectorAll('#levels [data-l]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.l === startLevel));
    document.querySelectorAll('#gfxs [data-g]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.g === gfx));
    const cd = $('cdesc'); if (cd) cd.textContent = CLASSES[myClass].desc + (startLevel ? ' Wer später einsteigt, bekommt die Upgrades der früheren Sektoren zufällig dazu.' : '');
    try { localStorage.setItem('grenzposten-koop', JSON.stringify({ cls: myClass, diff, level: startLevel })); localStorage.setItem('grenzposten-grafik', gfx); } catch {}
  };
  document.addEventListener('click', e => {
    const c = e.target.closest('#classes [data-c]'), d = e.target.closest('#diffs [data-d]'), l = e.target.closest('#levels [data-l]'), gg = e.target.closest('#gfxs [data-g]');
    if (c) myClass = c.dataset.c;
    if (d) diff = +d.dataset.d;
    if (l) { startLevel = +l.dataset.l; if (phase === 'menu') { loadLevel(startLevel); } }
    if (gg) { gfx = +gg.dataset.g; applyGfx(); }
    if (c || d || l || gg) mark();
  });
  mark();
}
function missionOver(won) {
  phase = 'over';
  $('overT').textContent = won ? 'Einsatz erfolgreich' : 'Einsatz gescheitert';
  const team = heroes(), score = h => h.kills * 800 + h.dealt + h.revives * 1500;
  const mvp = team.slice().sort((a, b) => score(b) - score(a))[0];
  $('overP').textContent = (won ? `Alle Einsätze geschafft, ${LV.boss.name} ist zerstört. Zeit ${fmt(now - missionStart)} auf ${DIFF[diff].name}, ${score.toLocaleString('de-DE')} Punkte. ` : `Euer Team ist in ${LV.name}, Sektor ${sector + 1} gefallen. ${score.toLocaleString('de-DE')} Punkte. `)
    + `Du: ${player.kills} Abschüsse, ${player.dealt} Schaden, ${player.revives}× wiederbelebt, ${player.downs}× ausgeschaltet. Bester im Team: ${mvp.name}.`;
  $('bRetry').hidden = won;
  $('bRetry').textContent = `Ab Sektor ${checkpoint + 1} wiederholen`;
  $('over').classList.add('on');
}
$('bRetry').addEventListener('click', () => { initAudio(); playMusic(); $('over').classList.remove('on'); for (const h of heroes()) h.sup = 0; startSector(checkpoint); });
$('bAgain').addEventListener('click', () => { initAudio(); playMusic(); $('over').classList.remove('on'); newMission(startLevel, 0); });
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
      master.attack.value = .002; master.release.value = .15;
      // Gesamtfilter: dämpft alles, wenn du ausgeschaltet bist; Musik hat einen eigenen Bus, der bei großen Explosionen kurz nachgibt
      mainLP = ac.createBiquadFilter(); mainLP.type = 'lowpass'; mainLP.frequency.value = 20000; mainLP.Q.value = .5;
      const out = ac.createDynamicsCompressor(); out.threshold.value = -3; out.knee.value = 2; out.ratio.value = 12; out.attack.value = .001; out.release.value = .08;
      master.connect(mainLP); mainLP.connect(out).connect(ac.destination);
      musicBus = ac.createGain(); musicBus.connect(mainLP);
      // Hall: frühe Reflexionen plus dichter, links/rechts verschiedener Ausklang (Halle aus Metall)
      const L = Math.floor(ac.sampleRate * 1.4), ir = ac.createBuffer(2, L, ac.sampleRate);
      for (let c = 0; c < 2; c++) {
        const x = ir.getChannelData(c);
        for (let i = 0; i < L; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / L, 3.2) * .55;
        for (const [ms, a] of [[11, .7], [19, .5], [27, .45], [41, .35], [53, .3], [71, .22]]) { const k = Math.floor(ac.sampleRate * (ms + c * 4) / 1000); x[k] += a * (Math.random() < .5 ? -1 : 1); }
      }
      rev = ac.createConvolver(); rev.buffer = ir; const rlp = ac.createBiquadFilter(); rlp.type = 'lowpass'; rlp.frequency.value = 6500;
      const rg = ac.createGain(); rg.gain.value = .55; rev.connect(rlp).connect(rg).connect(master);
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
function bus(vol, wet, src = sndSrc) {
  const g = ac.createGain(); g.gain.value = vol;
  const v = viewUnit(); let pan = 0, d = 0;
  if (src && v && src.x != null && src !== v) { pan = Math.max(-.8, Math.min(.8, (src.x - v.x) / 620)); d = Math.hypot(src.x - v.x, src.y - v.y); }
  let out = g;
  if (pan) { const p = ac.createStereoPanner(); p.pan.value = pan; out = out.connect(p); }
  if (d > 260) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = Math.max(1800, 16000 - d * 13); out = out.connect(f); }
  out.connect(master);
  const wv = (wet || 0) * (1 + Math.min(1.2, d / 900));
  if (wv) { const w = ac.createGain(); w.gain.value = wv; out.connect(w).connect(rev); }
  return g;
}
// Musik kurz zurücknehmen (große Explosion, Boss)
function duckMusic(depth = .45, len = .6) {
  if (!musicBus) return; const t = ac.currentTime, g = musicBus.gain;
  g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(depth, t + .03); g.linearRampToValueAtTime(1, t + .03 + len);
}
// Alles gedämpft, solange du ausgeschaltet bist
function setMuffle(on) {
  if (!mainLP || on === muffled) return; muffled = on;
  const t = ac.currentTime; mainLP.frequency.cancelScheduledValues(t); mainLP.frequency.setTargetAtTime(on ? 650 : 20000, t, on ? .15 : .4);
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
  if (!own) { const k = 'g' + kind, tt = ac.currentTime; if (tt - (lastSnd[k] || 0) < .035) return; lastSnd[k] = tt; }
  sndSrc = src;
  if (kind === 'boom') duckMusic(.55, .5);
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
  } else if (kind === 'smg') {     // Hornisse: kurzer, hoher Laser
    const o = bus(v * .6, .15);
    ok = smp(any('lr', 5), t, .8, o, 1.35 * r, .12); smp('punch', t, .35, o, 1.6 * r, .08);
  } else if (kind === 'flame') {   // Plasmawerfer: Fauchen
    if ((src.autoSnd || 0) % 2) return;
    const o = bus(v * .7, .2);
    nz(t, .16, 'bandpass', 1400 * r, 500, .7, .9, o); ok = true;
    smp('static', t, .25, o, .7, .15);
  } else if (kind === 'ray') {     // Dauerlaser: Summen
    const o = bus(v * .5, .2);
    ok = smp(any('ff', 3), t, .6, o, 1.9 * r, .22);
  } else if (kind === 'overheat') {
    const o = bus(v, .2);
    nz(t, .5, 'highpass', 5000, 1500, .7, .6, o); ok = smp('static', t, .8, o, .8, .5);
  } else if (kind === 'dodge') {
    const o = bus(v * .8, .1);
    ok = smp('whoosh', t, .7, o, 1.6, .3);
  } else if (kind === 'drone') {
    const o = bus(v * .35, .1);
    ok = smp(any('lr', 5), t, .5, o, 1.9 * r, .08);
  } else ok = false;
  if (!ok) synthGun(kind, src);
}
function synthGun(kind, src) {
  if (!ac || ac.state !== 'running') return;
  sndSrc = src;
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
  sndSrc = src;
  const thr = (k, gap) => { if (t - (lastSnd[k] || 0) < gap) return true; lastSnd[k] = t; return false; };
  if (type === 0) { if (smp('powerup', t, vol * 1.4, bus(1, .15), 1.15, .6)) return; tone('sine', 660, 1320, .25, vol * .5); return; }   // Heilen, Power-up, Tor
  if (type === 6) { tone('square', 220, 880, .3, vol * .45); return; }         // Super
  if (type === 8) { if (smp(any('im', 5), t, .16, bus(1, 0), rnd(1.6, 1.9), .12)) return; tone('square', 1500, 900, .06, .07); return; }   // eigener Treffer: Metallklang
  if (type === 9) {                                                            // selbst getroffen: dumpfer Schlag, Rüstung klirrt
    if (thr('hurt', .09)) return;
    const o = bus(.42, .1, null);
    if (!smp('punch', t, .9, o, rnd(.62, .72), .22)) osc(t, 'sine', 140, 50, .16, .9, o);
    nz(t, .12, 'lowpass', 900, 200, 1, .7, o); smp(any('im', 5), t, .12, o, rnd(.7, .8), .1);
    return;
  }
  if (type === 11) {                                                           // Gegnerschuss: tiefer Laser
    if (thr('e' + (src.kind || ''), .03)) return;
    const pr = { drone: 1.55, sprengling: 1.4, guard: 1.2, schuetze: 1.05, turret: .95, brute: .8, cannon: .7, boss: .62 }[src.kind] || 1.15;
    const big = pr < .9, ob = bus(1, big ? .35 : .2);
    if (smp(any('pd', 3), t, vol * (big ? 1.9 : 1.5), ob, pr * rnd(.95, 1.05), big ? .45 : .28)) { if (big) smp('thump', t, vol * 1.6, ob, .7); return; }
    const o = bus(vol * .8, .2);
    osc(t, 'square', 760, 170, .12, .3, o, .001, 2600); osc(t, 'sawtooth', 380, 90, .12, .2, o, .001, 1500);
    return;
  }
  if (type === 12) { tone('sawtooth', 90, 420, .6, vol * .6); return; }        // Sturmangriff kündigt sich an
  if (type === 7) {                                                            // Zerstörung
    if (src.kind === 'boss') { duckMusic(.25, 1.6); const o = bus(vol3(src, .6), .6); smp('slam', t, 1.4, o); smp('thunder', t + .1, .8, o); smp(any('lf', 2), t + .05, 1, o, .7); return; }
    if (src.elite || src.kind === 'brute' || src.kind === 'cannon') duckMusic(.6, .4);
    const o = bus(vol, .35); if (smp(any('ex', 5), t, 1.1, o, rnd(.9, 1.1))) { smp('kill', t, .8, o, 1, .6); return; } if (!smp('kill', t, 1.2, o, rnd(.95, 1.1), .8)) gunSound('boom', src); return;
  }
  const o = bus(vol, .3);
  nz(t, .2, 'lowpass', 1500, 150, 1, 1, o);
}

// Ereignisklänge: Rückmeldung für Abschüsse, Serien, Wellen, Tore, Wiederbeleben
const NOTE = m => 440 * Math.pow(2, (m - 69) / 12);
function cue(name, arg) {
  if (!ac || ac.state !== 'running') return;
  const t = ac.currentTime + .005; sndSrc = null;
  const o = bus(.3, .2, null), note = (m, at, len, v = .35, type = 'triangle') => osc(t + at, type, NOTE(m), NOTE(m) * 1.002, len, v, o, .004);
  if (name === 'kill') { note(84, 0, .07, .18, 'square'); note(91, .05, .12, .16, 'square'); smp('tick', t, .5, o, 1.6); }
  else if (name === 'streak') { const n = Math.min(arg, 5); for (let i = 0; i < n + 1; i++) note([72, 76, 79, 84, 88, 91][i], i * .055, .16, .3, 'sawtooth'); smp('powerup', t + n * .055, .5, o, 1.4, .4); }
  else if (name === 'wave') { for (let i = 0; i < 2; i++) { note(76, i * .32, .14, .22, 'square'); note(81, i * .32 + .15, .14, .22, 'square'); } }
  else if (name === 'elite') { const b = bus(.35, .4, null); osc(t, 'sawtooth', 98, 92, .8, .5, b, .05, 900); osc(t, 'sawtooth', 147, 139, .8, .35, b, .05, 900); smp('interf', t, .5, b, .8, .6); }
  else if (name === 'gate') { const b = bus(.45, .45, arg); smp('slam', t, .8, b, .9); smp('latch', t + .12, .8, b, .8); osc(t + .1, 'sine', 220, 660, .7, .3, b, .2); }
  else if (name === 'revive') { [67, 71, 74, 79].forEach((m, i) => note(m, i * .07, .35, .22, 'sine')); smp('powerup', t, .4, o, 1.3, .5); }
  else if (name === 'down') { const b = bus(.4, .5, null); osc(t, 'sawtooth', 220, 55, .9, .35, b, .01, 1200); smp('thump', t, 1, b, .6); }
  else if (name === 'boss') { duckMusic(.3, 2); const b = bus(.6, .6, null); smp('thunder', t, 1, b, .8); osc(t, 'sawtooth', 55, 41, 2, .5, b, .4, 400); osc(t, 'sawtooth', 82, 61, 2, .35, b, .4, 500); }
  else if (name === 'pickup') { const m = { dmg: 76, speed: 81, shield: 72, rapid: 79, heal: 84 }[arg] || 79; note(m, 0, .12, .25, 'square'); note(m + 7, .07, .12, .22, 'square'); note(m + 12, .14, .25, .22, 'triangle'); }
  else if (name === 'upgrade') { [60, 64, 67, 72, 76].forEach((m, i) => note(m + 12, i * .04, .6, .14, 'sawtooth')); smp('powerup', t, .6, o, 1, .7); }
  else if (name === 'ui') { note(88, 0, .04, .12, 'square'); }
  else if (name === 'heart') { const b = bus(.5, 0, null); osc(t, 'sine', 62, 38, .16, .9, b, .005); osc(t + .2, 'sine', 55, 36, .14, .6, b, .005); }
}

// ---------- Musik (Hardstyle-Tracks) ----------
let mainLP = null, musicBus = null, sndSrc = null, lastSnd = {}, muffled = false, hbT = 0;
let musicOn = true, musicSrc = null, musicGain = null, musicTrack = null, wantTrack = 'main';
const TRACKS = { main: 'music.mp3', boss: 'music_boss.mp3?v=1' }, musicBufs = {}, musicLoad = {};
LEVELS.forEach((L, i) => { TRACKS['lv' + i] = L.track || 'music.mp3'; });
try { musicOn = localStorage.getItem('grenzposten-musik') !== 'aus'; } catch {}
function markMusic() {
  const b = $('bMusic'); if (!b) return;
  b.setAttribute('aria-pressed', musicOn); b.textContent = musicOn ? '♪ Musik an' : '♪ Musik aus';
}
async function loadMusic(t = wantTrack) {
  if (musicBufs[t] || musicLoad[t] || !ac) return;
  const same = Object.keys(TRACKS).find(k => k !== t && TRACKS[k] === TRACKS[t] && musicBufs[k]);
  if (same) { musicBufs[t] = musicBufs[same]; if (musicOn && t === wantTrack) playMusic(); return; }
  musicLoad[t] = true;
  try {
    let r = await fetch(TRACKS[t]);
    if (!r.ok) r = await fetch('music.mp3');   // Track fehlt: Haupttrack
    const ab = await r.arrayBuffer();
    musicBufs[t] = await new Promise((res, rej) => ac.decodeAudioData(ab, res, rej));
  } catch { musicLoad[t] = false; return; }
  if (musicOn && t === wantTrack) playMusic();
}
function playMusic() {
  if (!ac || !musicOn || (musicSrc && musicTrack === wantTrack)) return;
  const buf = musicBufs[wantTrack];
  if (!buf) { loadMusic(wantTrack); return; }
  stopMusic(.8);   // alter Track blendet aus, neuer ein
  musicGain = ac.createGain(); musicGain.connect(musicBus || ac.destination);
  musicGain.gain.setValueAtTime(0, ac.currentTime); musicGain.gain.linearRampToValueAtTime(wantTrack === 'boss' ? .46 : .42, ac.currentTime + 1.2);
  musicSrc = ac.createBufferSource(); musicSrc.buffer = buf; musicSrc.loop = true;
  musicSrc.loopStart = .05; musicSrc.loopEnd = buf.duration - .05;
  musicSrc.connect(musicGain); musicSrc.start(); musicTrack = wantTrack;
  if (wantTrack !== 'boss') loadMusic('boss');   // Boss-Track im Hintergrund vorladen
}
function stopMusic(fade = 0) {
  if (!musicSrc) return;
  const src = musicSrc, g = musicGain; musicSrc = null; musicGain = null; musicTrack = null;
  if (fade && ac) { g.gain.cancelScheduledValues(ac.currentTime); g.gain.setValueAtTime(g.gain.value, ac.currentTime); g.gain.linearRampToValueAtTime(0, ac.currentTime + fade); setTimeout(() => { try { src.stop(); } catch {} src.disconnect(); g.disconnect(); }, fade * 1000 + 50); }
  else { try { src.stop(); } catch {} src.disconnect(); if (g) g.disconnect(); }
}
function setTrack(t) {
  wantTrack = t;
  if (musicSrc && musicTrack && TRACKS[musicTrack] === TRACKS[t]) { musicTrack = t; return; }   // gleicher Track: weiterlaufen lassen
  if (musicOn && musicSrc && musicTrack !== t) playMusic();
}
function toggleMusic() {
  initAudio(); musicOn = !musicOn;
  try { localStorage.setItem('grenzposten-musik', musicOn ? 'an' : 'aus'); } catch {}
  markMusic(); musicOn ? playMusic() : stopMusic();
}
$('bMusic').addEventListener('click', e => { toggleMusic(); e.currentTarget.blur(); });
$('bGear').addEventListener('click', e => { toggleGear(); e.currentTarget.blur(); });
$('bGearX').addEventListener('click', () => toggleGear(false));
$('buffs').addEventListener('click', () => toggleGear(true));
addEventListener('keydown', e => { if (e.key.toLowerCase() === 'm' && !e.repeat) toggleMusic(); });
document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend().catch(() => {}); else ac.resume().catch(() => {}); });
markMusic();

// ---------- Neuladen der Seite überstehen ----------
const hot = window.claude && window.claude.hot;
if (hot) hot.snapshot(() => (player && phase !== 'menu' && phase !== 'over') ? { diff, cls: myClass, sector: checkpoint, level } : {});

function start(data) {
  if (data && DIFF[data.diff] && CLASSES[data.cls] && data.sector >= 0 && data.sector <= 2) {
    diff = data.diff; myClass = data.cls;
    $('menu').classList.remove('on');
    newMission(LEVELS[data.level] ? data.level : 0, data.sector);
  } else { loadLevel(startLevel); }
  let last = performance.now();
  function frame(t) {
    const raw = (t - last) / 1000, dt = Math.min(.05, raw); last = t;
    if (!paused) perfWatch(raw);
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
  get music() { return { playing: !!musicSrc, track: musicTrack, sec: musicBufs[musicTrack] ? Math.round(musicBufs[musicTrack].duration) : 0, state: ac && ac.state }; },
  findPath, startSector, enemyPts, turretPts, set zoom(z) { camZoom = z; }, set lead(l) { camLead = l; }, get modelsReady() { return modelsReady; }, get sfxLoaded() { return Object.keys(sfxBuf).length; },
  get level() { return level; }, get score() { return score; }, get paused() { return paused; }, toggleGear, loadLevel, newMission, applyUpgrade, openUpgradeMenu, dodge, get models() { return models; }, get shots() { return shots; }, spawnEnemy,
  setPhase(p) { phase = p; }, set gfx(g) { gfx = g; applyGfx(); },
};
}
