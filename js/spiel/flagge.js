// Grenzposten · Flaggenjagd (Capture the Flag): 3 gegen 3, Blau (du + 2 Bots) gegen Rot (3 Bots)
// Regeln und Werte stehen in daten/arena.js (CTF). Wird nach der Grafik geladen, weil die Flaggen 3D-Modelle brauchen.
'use strict';

let ctf = null;   // { flags: { A, B }, score: { A, B }, end, sudden, powerT }
const RIVAL_NAMES = ['Vipera', 'Rost', 'Glitch'];
const rivalParams = () => [{ react: .62, aim: .17, lead: .4, super: .5 }, { react: .42, aim: .1, lead: .6, super: .8 }, { react: .3, aim: .06, lead: .75, super: 1 }][diff];
const otherTeam = t => t === 'A' ? 'B' : 'A';
const TEAM_COL = { A: '#00e5ff', B: '#ff3b4b' }, TEAM_NAME = { A: 'Blau', B: 'Rot' };

function startCTF() {
  mode = 'ctf'; feed = []; timers = []; scrap = { A: 0, B: 0 }; score = 0; streak = 0; boss = null; resetSession();
  const pool = CLASS_IDS.filter(c => c !== myClass).sort(() => Math.random() - .5);
  player = makeHero(myClass, 'Du', true);
  const a1 = makeHero(pool[0], ALLY_NAMES[0]), a2 = makeHero(pool[1], ALLY_NAMES[1]);
  Object.assign(a1.bot, { role: 'att', slot: -1 }); Object.assign(a2.bot, { role: 'def', slot: 1 });
  const rc = CLASS_IDS.slice().sort(() => Math.random() - .5);
  const rivals = RIVAL_NAMES.map((n, i) => { const h = makeHero(rc[i], n, false, 'B'); Object.assign(h.bot, { role: i === 2 ? 'def' : 'att', slot: i - 1 }); return h; });
  units = [player, a1, a2, ...rivals];
  loadLevel(0, ARENA);
  shots = []; lobs = []; zones = []; fx = []; parts = []; nums = []; decals = []; powerups = []; beams = []; drops = [];
  grid = baseGrid.map(r => r.slice()); gridVer++; resetHazards();
  for (const u of units) respawnAt(u, true);
  const flag = t => ({ team: t, hx: flagPts[t].x, hy: flagPts[t].y, x: flagPts[t].x, y: flagPts[t].y, carrier: null, home: true, dropT: 0 });
  ctf = { flags: { A: flag('A'), B: flag('B') }, score: { A: 0, B: 0 }, end: 0, sudden: false, powerT: 6 };
  missionStart = now; lvStats = { t0: now, downs: 0, score0: 0 };
  setTrack('lv3');
  cam.x = player.x; cam.y = player.y;
  phase = 'start'; phaseT = 2.5;
  showMsg('Flaggenjagd: Hol die rote Flagge und bring sie zu deiner!', 2.6, 'A');
}
function ctfBegin() { ctf.end = now + CTF.time; cue('wave'); }
// Start- und Wiedereinstiegspunkt je Team
function respawnAt(u, first) {
  const pts = u.team === 'A' ? startPts : redPts, i = mates(u).indexOf(u), p = pts[(i + (first ? 0 : Math.floor(Math.random() * pts.length))) % pts.length];
  Object.assign(u, { x: p.x + rnd(-8, 8), y: p.y + rnd(-8, 8), a: u.team === 'A' ? -Math.PI / 2 : Math.PI / 2, hp: u.max, alive: true, downed: false, reviveP: 0, respawnT: 0,
    ammo: maxAmmo(u), ammoP: 0, heat: 0, over: false, cd: 0, burst: null, dash: null, roll: null, cloak: 0, vx: 0, vy: 0, z: 0, jump: null, flag: null,
    flashT: 0, prot: first ? 0 : 2, buffs: { dmg: 0, speed: 0, rapid: 0 }, shield: 0, shieldT: 0, lastCombat: -9 });
  if (u.bot) Object.assign(u.bot, { path: [], repath: 0, see: null, cover: null });
}
// Ausgeschaltet: Flagge fällt, nach CTF.respawn Sekunden geht es an der eigenen Basis weiter
function ctfDown(o) {
  o.respawnT = now + CTF.respawn;
  dropFlag(o);
  if (o.isPlayer) { showMsg(`Ausgeschaltet! Zurück in ${CTF.respawn} s`, 2, 'B'); cue('down'); }
}
function dropFlag(o) {
  if (!o.flag) return;
  const f = o.flag; o.flag = null; f.carrier = null; f.x = o.x; f.y = o.y; f.dropT = now;
  showMsg(`${TEAM_NAME[f.team]}e Flagge verloren!`, 1.6, f.team === 'A' ? 'A' : 'B');
}
function flagHomeAgain(f, by) {
  if (f.carrier) f.carrier.flag = null;
  f.carrier = null; f.home = true; f.x = f.hx; f.y = f.hy;
  fx.push({ x: f.x, y: f.y, r: 70, t: .5, T: .5, col: f.team === 'A' ? '0,229,255' : '255,59,75', ring: true });
  if (by) { showMsg(`${by.name} bringt die ${TEAM_NAME[f.team].toLowerCase()}e Flagge zurück`, 1.6, f.team); if (by.isPlayer) addScore(150, by.x, by.y); }
}
function ctfUpdate(dt) {
  // Wiedereinstieg
  for (const h of allHeroes()) if (h.downed && h.respawnT && now >= h.respawnT) { respawnAt(h, false); burst(h.x, h.y - 10, 14, TEAM_COL[h.team], 200, 4, .6); if (h.isPlayer) cue('revive'); }
  for (const t of ['A', 'B']) {
    const f = ctf.flags[t];
    if (f.carrier) { f.x = f.carrier.x; f.y = f.carrier.y; continue; }
    if (!f.home && now - f.dropT > CTF.returnT) { flagHomeAgain(f, null); showMsg(`${TEAM_NAME[t]}e Flagge ist wieder an der Basis`, 1.4, t); }
    for (const h of allHeroes()) {
      if (!h.alive || h.z > JUMP.dodge || Math.hypot(h.x - f.x, h.y - f.y) > R + 24) continue;
      if (h.team !== t && !h.flag) {   // gegnerische Flagge aufnehmen
        f.carrier = h; f.home = false; h.flag = f;
        showMsg(h.team === 'A' ? `${h.name === 'Du' ? 'Du hast' : h.name + ' hat'} die rote Flagge!` : `${h.name} hat eure Flagge!`, 1.8, h.team === 'A' ? 'A' : 'B');
        cue(h.team === 'A' ? 'pickup' : 'elite', 'shield');
        break;
      }
      if (h.team === t && !f.home) { flagHomeAgain(f, h); cue('gate', f); break; }   // eigene Flagge zurückbringen
    }
  }
  // Einnahme: Träger erreicht die eigene Basis, während die eigene Flagge dort steht
  for (const t of ['A', 'B']) {
    const f = ctf.flags[otherTeam(t)], c = f.carrier, mine = ctf.flags[t];
    if (!c || !mine.home || Math.hypot(c.x - mine.hx, c.y - mine.hy) > 56) continue;
    ctf.score[t]++;
    flagHomeAgain(f, null);
    burst(mine.hx, mine.hy - 10, 30, TEAM_COL[t], 320, 5, .9); addShake(8, mine.hx, mine.hy);
    showMsg(`${TEAM_NAME[t]} erobert die Flagge! ${ctf.score.A} : ${ctf.score.B}`, 2.4, t);
    cue(t === 'A' ? 'streak' : 'down', 4);
    if (t === 'A') { addScore(c.isPlayer ? 1000 : 400, c.x, c.y); if (c.isPlayer) stat('captures'); gainXP(c.isPlayer ? 150 : 60); }
    if (ctf.score[t] >= CTF.win || ctf.sudden) { ctfFinish(t === 'A'); return; }
  }
  // Power-ups an festen Punkten
  ctf.powerT -= dt;
  if (ctf.powerT <= 0) {
    ctf.powerT = CTF.powerT;
    const free = CTF.powerPts.filter(([x, y]) => !powerups.some(p => Math.hypot(p.x - (x + .5) * TS, p.y - (y + .5) * TS) < 30));
    if (free.length) { const [x, y] = pick(free); powerups.push({ x: (x + .5) * TS, y: (y + .5) * TS, type: pick(POWER_IDS) }); }
  }
  // Bot-Verteidiger beider Teams bauen Geschütze an ihrer Basis (Richtung Kartenmitte)
  for (const h of allHeroes()) if (h.bot && h.alive && h.bot.role === 'def' && scrap[h.team] >= BUILD.cost * (h.team === 'A' ? 2 : 1) && !builtBy(h) && Math.hypot(h.x - flagPts[h.team].x, h.y - flagPts[h.team].y) < 200) { h.a = h.team === 'B' ? Math.PI / 2 : -Math.PI / 2; build(h); }
  // Zeit
  if (!ctf.sudden && now >= ctf.end) {
    if (ctf.score.A === ctf.score.B) { ctf.sudden = true; showMsg('Verlängerung: Die nächste Flagge entscheidet!', 2.6); cue('boss'); }
    else ctfFinish(ctf.score.A > ctf.score.B);
  }
}
function ctfFinish(won) {
  phase = 'won'; phaseT = 1e9;
  for (const t of ['A', 'B']) { const f = ctf.flags[t]; if (f.carrier) f.carrier.flag = null; f.carrier = null; }
  showMsg(won ? 'Sieg! Blau gewinnt die Flaggenjagd.' : 'Niederlage. Rot gewinnt die Flaggenjagd.', 3, won ? 'A' : 'B');
  if (won) { stat('ctfWins'); gainXP(400); }
  gainXP(Math.round(score / 20));
  later(3, () => { if (phase === 'won') ctfOver(won); });
}
function ctfOver(won) {
  phase = 'over';
  $('overT').textContent = won ? 'Flaggenjagd gewonnen' : 'Flaggenjagd verloren';
  $('overP').textContent = `Endstand Blau ${ctf.score.A} : ${ctf.score.B} Rot nach ${fmt(now - missionStart)}. ${score.toLocaleString('de-DE')} Punkte. Du: ${player.kills} Abschüsse, ${player.downs}× ausgeschaltet. ${rewardText()}`;
  $('bRetry').hidden = true;
  $('over').classList.add('on');
  saveProfile();
}
// Ziel eines Bots in der Flaggenjagd. force: auch im Kampf weiterlaufen. near: Abstand, ab dem er stehen bleibt.
function ctfGoal(u) {
  const me = u.team, my = ctf.flags[me], their = ctf.flags[otherTeam(me)], home = flagPts[me], role = u.bot.role;
  if (u.flag) return { x: home.x, y: home.y, force: true, near: 16 };
  if (my.carrier && (role === 'def' || dist(u, my.carrier) < 520)) return { x: my.carrier.x, y: my.carrier.y, force: dist(u, my.carrier) > 260 };
  if (!my.carrier && !my.home && (role === 'def' || dist(u, my) < 420)) return { x: my.x, y: my.y, force: true, near: 8 };
  if (role === 'def') { const a = now * .5 + u.bot.slot * 2; return { x: home.x + Math.cos(a) * 100, y: home.y + (me === 'A' ? -120 : 120) + Math.sin(a) * 40, near: 40 }; }
  if (their.carrier) return { x: their.carrier.x, y: their.carrier.y, near: 80 };
  // Angreifer: nah an der Flagge durchziehen statt sich festzukämpfen; mit wenig Leben erst zurückweichen
  if (u.hp < u.max * .3 && dist(u, their) > 260) return { x: home.x, y: home.y, near: 120 };
  return { x: their.x, y: their.y, force: dist(u, their) < 520, near: 8 };
}

// ---------- Darstellung: Flaggen als Mast mit Tuch und Leuchtring ----------
const flagVis = {};
function flagMesh(t) {
  if (flagVis[t]) return flagVis[t];
  const col = t === 'A' ? 0x00e5ff : 0xff3b4b, g = new T3.Group();
  part(cyl(1.6, 1.6, 70, 6), std(0xd8e0ee, { metalness: .9, roughness: .25 }), 0, 35, 0, g);
  const cloth = new T3.Mesh(geo('flagcloth', () => new T3.PlaneGeometry(30, 18, 6, 1).translate(15, 0, 0)), new T3.MeshBasicMaterial({ color: col, side: T3.DoubleSide, toneMapped: false }));
  cloth.position.y = 60; g.add(cloth);
  const ring = new T3.Mesh(geo('flagring', () => new T3.RingGeometry(22, 26, 32).rotateX(-Math.PI / 2)), new T3.MeshBasicMaterial({ color: col, transparent: true, opacity: .7, toneMapped: false }));
  ring.position.y = 1.5; g.add(ring);
  const glow = glowSprite(col, 60); glow.position.y = 60; g.add(glow);
  // Sockel an der Basis
  const base = new T3.Mesh(geo('flagbase', () => new T3.RingGeometry(30, 36, 32).rotateX(-Math.PI / 2)), new T3.MeshBasicMaterial({ color: col, transparent: true, opacity: .35, toneMapped: false }));
  scene.add(base);
  flagVis[t] = { g, cloth, ring, base };
  scene.add(g);
  return flagVis[t];
}
function drawFlags() {
  for (const t of ['A', 'B']) {
    const on = mode === 'ctf' && ctf && phase !== 'menu';
    if (!on) { if (flagVis[t]) { flagVis[t].g.visible = false; flagVis[t].base.visible = false; } continue; }
    const f = ctf.flags[t], v = flagMesh(t), c = f.carrier;
    v.g.visible = true; v.base.visible = true;
    v.base.position.set(f.hx, elevAt(f.hx, f.hy) + 1, f.hy);
    const y = c ? elevAt(c.x, c.y) + (c.z || 0) + 30 : elevAt(f.x, f.y);
    v.g.position.set(c ? c.x - Math.cos(c.a) * 10 : f.x, y, c ? c.y - Math.sin(c.a) * 10 : f.y);
    v.g.scale.setScalar(c ? .7 : 1);
    v.ring.visible = !c;
    v.cloth.rotation.y = Math.sin(now * 3 + (t === 'A' ? 0 : 2)) * .35 + (c ? Math.PI - c.a : 0);
    const p = v.cloth.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sin(now * 8 - x * .25) * x * .08); }
    p.needsUpdate = true;
  }
}
