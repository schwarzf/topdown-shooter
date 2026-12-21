// Grenzposten · Spielzustand, Karte einlesen, Einsätze/Sektoren/Wellen, Upgrade-Auswahl, Effekt-Helfer
'use strict';

// ---------- Zustand ----------
let units = [], player = null, diff = 1, myClass = 'vektor', startLevel = 0;
let mode = 'koop';                 // 'koop' (Einsätze) oder 'ctf' (Flaggenjagd)
let scrap = { A: 0, B: 0 };        // Schrott je Team: Abschüsse geben Schrott, Geschütze kosten welchen
let phase = 'menu', phaseT = 0, now = 0, missionStart = 0;
// Zeitgesteuerte Aufgaben in Spielzeit: pausieren mit dem Spiel, laufen in Zeitlupe langsamer, verfallen mit einem neuen Einsatz
let timers = [];
function later(sec, fn) { timers.push({ t: now + sec, fn }); }
function runTimers() {
  if (!timers.some(x => x.t <= now)) return;
  const due = timers.filter(x => x.t <= now); timers = timers.filter(x => x.t > now);
  for (const x of due) x.fn();
}
let sector = 0, sectorActive = false, waveIdx = 0, waveDelay = 0, checkpoint = 0, boss = null, failT = 0, afterUpgrade = null;
let shots = [], lobs = [], zones = [], fx = [], parts = [], nums = [], decals = [], feed = [], powerups = [], beams = [], drops = [];
let cam = { x: W * TS / 2, y: H * TS - 300 };
let shake = 0, slowT = 0, hurtT = 0;
const ROLL = { dist: 175, T: .3, cd: 2.2 };

function makeHero(cls, name, isPlayer, team = 'A') {
  // Rivalen (Rot) tragen rote Akzente, damit man die Teams sofort unterscheidet
  const c = team === 'A' ? CLASSES[cls] : Object.assign({}, CLASSES[cls], { accent: '#ff3b4b' });
  const h = { team, kind: 'hero', name, cls, c, isPlayer, r: R, x: 0, y: 0, a: -Math.PI / 2, hp: c.hp, max: c.hp, alive: true, downed: false, reviveP: 0,
    ammo: MAX_AMMO, ammoP: 0, heat: 0, over: false, cd: 0, sup: 0, lastCombat: -9, faceT: 0, burst: null, dash: null, roll: null, rollCd: 0, cloak: 0, autoT: 0,
    vx: 0, vy: 0, ws: [c.weapon, null], wi: 0, kick: 0, pickP: 0,
    kills: 0, downs: 0, dealt: 0, revives: 0, flashT: 0, prot: 0, buffs: { dmg: 0, speed: 0, rapid: 0 }, shield: 0, shieldT: 0, sgT: 0, droneT: 0,
    up: Object.fromEntries(UPGRADE_IDS.map(k => [k, 0])),
    z: 0, jump: null, jumpCd: 0, flag: null, respawnT: 0,
    bot: isPlayer ? null : { path: [], repath: 0, see: null, react: 0, strafe: 1, strafeT: 0, cover: null, slot: 0, dodgeT: 0, role: 'att' } };
  if (isPlayer) applyPerm(h);   // dauerhafte Werkstatt-Upgrades
  return h;
}
function makeEnemy(kind, x, y, elite) {
  const e = kind === 'boss' ? Object.assign({ hp: 30000 }, LV.boss) : ENEMIES[kind], hp = Math.round(e.hp * DIFF[diff].hp * (kind === 'boss' ? 1 : 1 + level * .12) * (elite ? 2.2 : 1));
  return { team: 'B', kind, e, name: elite ? 'Elite-' + e.name : e.name, elite: !!elite, r: elite ? Math.round(e.r * 1.2) : e.r, x, y, a: Math.PI / 2, hp, max: hp, alive: true, vx: 0, vy: 0,
    cd: rnd(.6, 1.6), flashT: 0, prot: .7, buffs: { dmg: 0, speed: 0, rapid: 0 }, shield: 0, shieldT: 0, lastCombat: -9, faceT: 0,
    ai: { path: [], repath: rnd(0, .5), strafe: Math.random() < .5 ? 1 : -1, strafeT: 0, burst: 0, burstT: 0, ang: 0, fuse: 0,
      charge: null, windup: 0, chargeCd: rnd(2, 4), stun: 0, ringT: 2, aimT: 1, spinT: 6, spin: 0, spinA: 0, summonT: 9, shellT: 3, phase: 1 } };
}
// heroes(): das eigene Team (Blau). In der Flaggenjagd gibt es zusätzlich Rivalen (kind 'hero', team 'B').
// Helden-Listen werden oft pro Bild abgefragt: zwischengespeichert, bis sich units ändert (neues Array oder andere Länge).
// Die Ergebnisse nur lesen, nicht verändern (für eigene Listen .slice()).
let heroMemo = { arr: null, len: -1, A: null, all: null };
function heroLists() {
  if (heroMemo.arr !== units || heroMemo.len !== units.length) heroMemo = { arr: units, len: units.length, A: units.filter(u => u.kind === 'hero' && u.team === 'A'), all: units.filter(u => u.kind === 'hero') };
  return heroMemo;
}
const heroes = () => heroLists().A;
const allHeroes = () => heroLists().all;
// Liste an Ort und Stelle ausdünnen (statt filter: kein neues Array pro Bild, weniger Ruckler durch Speicherbereinigung)
function prune(a, keep) { let j = 0; for (let i = 0; i < a.length; i++) if (keep(a[i])) a[j++] = a[i]; a.length = j; return a; }
const foes = () => units.filter(u => u.team === 'B' && u.alive);
const friends = () => units.filter(u => u.team === 'A' && u.alive);
const opps = u => units.filter(o => o.alive && o.team !== u.team);
const mates = u => units.filter(o => o.kind === 'hero' && o.team === u.team);

function newMission(lv = 0, from = 0) {
  mode = 'koop'; feed = []; timers = []; scrap = { A: 0, B: 0 }; ctf = null;
  const others = CLASS_IDS.filter(c => c !== myClass).sort(() => Math.random() - .5);
  player = makeHero(myClass, 'Du', true);
  units = [player, makeHero(others[0], ALLY_NAMES[0]), makeHero(others[1], ALLY_NAMES[1])];
  units[1].bot.slot = -1; units[2].bot.slot = 1;
  // Wer später einsteigt, bekommt die Upgrades der übersprungenen Sektoren zufällig dazu
  const skipped = lv * 3 + from;
  const got = [];
  for (const h of units) for (let i = 0; i < skipped; i++) { const id = randomUpgrades(h, 1)[0]; if (id) { applyUpgrade(h, id); if (h.isPlayer) got.push(UPGRADES[id].name); } }
  missionStart = now; score = 0; streak = 0; resetSession();
  loadLevel(lv);
  startSector(from);
  if (got.length) later(2, () => showMsg('Startausrüstung: ' + got.join(', '), 3, 'A'));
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
function loadLevel(i, L) {
  parseLevel(i, L);
  grid = baseGrid.map(r => r.slice()); gridVer++;
  buildLevel3D();
  preloadModels();
}
function startSector(s) {
  sector = s; checkpoint = s; sectorActive = false; boss = null; failT = 0;
  units = heroes().slice();
  shots = []; lobs = []; zones = []; fx = []; parts = []; nums = []; decals = []; powerups = []; beams = []; drops = [];
  grid = baseGrid.map(r => r.slice()); gridVer++; resetHazards();
  for (let i = 0; i < s; i++) openGate(i, true);
  if (s === 0) { showIntro(); lvStats = { t0: now, downs: 0, score0: score }; }
  setTrack(s === 2 ? 'boss' : 'lv' + level);
  const st = SECTOR_START[s];
  units.forEach((u, i) => {
    Object.assign(u, { x: st.x + (i - 1) * 44, y: st.y + (i === 1 ? 0 : 20) - (i === 0 ? 20 : 0), a: -Math.PI / 2, hp: u.max, alive: true, downed: false, reviveP: 0,
      ammo: maxAmmo(u), ammoP: 0, heat: 0, over: false, cd: 0, burst: null, dash: null, roll: null, cloak: 0, vx: 0, vy: 0, z: 0, jump: null, flashT: 0, prot: 0, buffs: { dmg: 0, speed: 0, rapid: 0 }, shield: 0, shieldT: 0, lastCombat: -9 });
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
  if (elites) later(.9, () => { showMsg(elites > 1 ? `${elites} Elite-Gegner!` : 'Elite-Gegner!', 1.4, 'B'); cue('elite'); });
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
  gainXP(50 + 25 * diff);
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
  later(1.3, () => { if (phase === 'live' || phase === 'won') openUpgradeMenu(); });
}
function openUpgradeMenu() {
  clearSticks(); const opts = randomUpgrades(player, 3);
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
