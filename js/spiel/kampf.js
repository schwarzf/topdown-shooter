// Grenzposten · Kampf: Schüsse, Schaden, Abschüsse, Super, Explosionen, Punkte und Serien
'use strict';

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
// Sprung: über Schächte und Container, hoch in der Luft fliegen Kugeln drunter durch
function jump(u) {
  if (!u.alive || u.jump || u.dash || u.roll || u.jumpCd > 0 || (phase !== 'live' && phase !== 'won')) return false;
  u.jump = { t: 0, sx: u.x, sy: u.y }; u.jumpCd = JUMP.cd;
  burst(u.x, u.y, 8, '#c9d6ea', 120, 3, .35);
  gunSound('dodge', u);
  if (u.isPlayer) stat('jumps');
  return true;
}
function land(u) {
  const from = u.jump || { sx: u.x, sy: u.y }; u.jump = null; u.z = 0;
  // Auf einem Schacht oder Container gelandet: zum nächsten freien Platz (sonst zurück zum Absprung)
  if (hitsWall(u.x, u.y, u.r)) { const p = freeSpot(u.x, u.y); if (p && Math.hypot(p.x - u.x, p.y - u.y) < 90) { u.x = p.x; u.y = p.y; } else { u.x = from.sx; u.y = from.sy; } }
  burst(u.x, u.y, 10, '#c9d6ea', 160, 3, .4);
  fx.push({ x: u.x, y: u.y, r: 34, t: .3, T: .3, col: '200,220,255', ring: true });
}
// Geschütz aufstellen (Super von Bastion oder gebaut mit Schrott)
function placeSentry(u, ang, life, hp, built) {
  const dx = Math.cos(ang), dy = Math.sin(ang), p = freeSpot(u.x + dx * 60, u.y + dy * 60) || { x: u.x, y: u.y };
  const col = u.team === 'A' ? '#ff7a1a' : '#ff2b55';
  const t = { team: u.team, kind: 'sentry', e: ENEMIES.sentry, owner: u, built: !!built, name: 'Geschütz', r: 16, x: p.x, y: p.y, a: ang, hp, max: hp, alive: true, vx: 0, vy: 0,
    cd: .3, life, flashT: 0, prot: .3, buffs: { dmg: 0, speed: 0, rapid: 0 }, shield: 0, shieldT: 0, lastCombat: -9, faceT: 0, up: u.up };
  units.push(t);
  fx.push({ x: p.x, y: p.y, r: 60, t: .5, T: .5, col: u.team === 'A' ? '255,122,26' : '255,43,85', ring: true });
  burst(p.x, p.y - 10, 16, col, 220, 4, .6);
  return t;
}
const builtBy = u => units.filter(o => o.kind === 'sentry' && o.alive && o.built && o.owner === u).length;
// Bauen: kostet Schrott des Teams, höchstens BUILD.max gebaute Geschütze pro Figur
function build(u) {
  if (!u.alive || u.dash || u.roll || (phase !== 'live' && phase !== 'won')) return false;
  const need = BUILD.cost;
  if (scrap[u.team] < need) { if (u.isPlayer) { nums.push({ x: u.x, y: u.y, h: 92, txt: `Schrott ${scrap[u.team]}/${need}`, t: .9, col: '#ff8a2a' }); cue('ui'); } return false; }
  if (builtBy(u) >= BUILD.max) { if (u.isPlayer) { nums.push({ x: u.x, y: u.y, h: 92, txt: `Höchstens ${BUILD.max} Geschütze`, t: .9, col: '#ff8a2a' }); cue('ui'); } return false; }
  scrap[u.team] -= need;
  const life = BUILD.life * (u.pm ? u.pm.build : 1), hp = Math.round(BUILD.hp * (1 + .15 * Math.max(0, level)));
  placeSentry(u, u.a, life, hp, true);
  gunSound('switch', u); sound(6, u);
  if (u.isPlayer) { stat('builds'); nums.push({ x: u.x, y: u.y, h: 92, txt: 'Geschütz gebaut', t: 1, col: '#ff9a3a' }); }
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
  else if (s.type === 'cloak') { u.cloak = s.dur; burst(u.x, u.y - 10, 22, '#a66bff', 200, 5, .7); for (const e of opps(u)) if (e.ai) e.ai.path = []; }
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
  } else if (s.type === 'sentry') placeSentry(u, ang, s.dur, 2500 + 400 * Math.max(0, level));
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
  if (src && src.pm) dmg *= src.pm.dmg;
  if (src && src.cloak > 0) dmg *= 1.6;
  if (o.flag) dmg *= CTF.carryArmor;   // Flaggenträger halten mehr aus, damit Eroberungen gelingen
  if (src && hasElev) dmg *= highBonus(src, o);   // Anhöhe: je Stufe darüber +10 %
  dmg = Math.round(dmg);
  let taken = dmg;
  if (o.shield > 0) { const a = Math.min(o.shield, taken); o.shield -= a; taken -= a; }
  o.hp -= taken; o.lastCombat = now; o.flashT = .12;
  if (src && src.kind === 'hero') { src.sup = Math.min(1, src.sup + dmg / src.c.fill * (1 + .3 * src.up.super) * (src.pm ? src.pm.sup : 1)); src.lastCombat = now; src.dealt += dmg; }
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
  // Schrott fürs Bauen: Abschüsse füllen den Vorrat des Teams
  if (by && by.team) { scrap[by.team] = Math.min(99, scrap[by.team] + (o.kind === 'hero' ? 2 : o.elite ? 3 : o.kind === 'boss' ? 0 : 1)); }
  if (by && (by.isPlayer || by.owner === player) && o.team !== 'A') stat('kills');
  if (o.kind === 'hero') {
    o.downed = true; o.reviveP = 0; o.downs++; o.jump = null; o.z = 0; if (o.isPlayer) { lvStats.downs++; streak = 0; }
    if (mode === 'ctf') { ctfDown(o); return; }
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
      try { const done = JSON.parse(localStorage.getItem('grenzposten-done') || '[]'); if (!done.includes(level)) { done.push(level); localStorage.setItem('grenzposten-done', JSON.stringify(done)); } prof.stats.levels = done.length; } catch {}
      const stars = levelStars(), bonus = stars * 1000 * (1 + diff);
      stat('bosses'); stat('levels', 0); if (stars === 3) stat('stars3'); if (diff === 2) stat('hard');
      addScore(bonus);
      try { const best = JSON.parse(localStorage.getItem('grenzposten-best') || '{}'), b = best[level] || { s: 0, st: 0 }; best[level] = { s: Math.max(b.s, score - lvStats.score0), st: Math.max(b.st, stars) }; localStorage.setItem('grenzposten-best', JSON.stringify(best)); } catch {}   // s = Punkte nur dieses Einsatzes
      showMsg(`${o.name} zerstört! ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)} +${bonus}`, 3.4, 'A');
      if (level < LEVELS.length - 1) {
        queueUpgrade(() => { showMsg(`Weiter zum nächsten Einsatz: ${LEVELS[level + 1].name}`, 2.2, 'A'); later(2.2, () => { if (phase === 'won') { loadLevel(level + 1); startSector(0); } }); });
      } else later(3.2, () => { if (phase === 'won') missionOver(true); });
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
let score = 0, streak = 0, streakT = 0, lvStats = { t0: 0, downs: 0, score0: 0 };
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
    later(.09, () => cue('streak', streak));
    if (streak === 5) stat('streak5');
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
    if (tx < 1 || ty < 1 || tx >= W - 1 || ty >= H - 1 || (grid[ty][tx] !== 2 && grid[ty][tx] !== 3)) continue;
    if (Math.hypot((tx + .5) * TS - x, (ty + .5) * TS - y) > r + TS * .5) continue;
    if (grid[ty][tx] === 3) { const bx = tx, by = ty; later(.12, () => explodeBarrel(bx, by, null)); continue; }   // Kettenreaktion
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

const spd = u => (u.c ? u.c.speed * (1 + .12 * u.up.speed) * (u.cloak > 0 ? 1.25 : 1) * (u.pm ? u.pm.speed : 1) * (u.flag ? CTF.carrySlow : 1) : u.e.speed) * (u.buffs.speed > 0 ? 1.3 : 1);
// Schaden von oben: je volle Höhenstufe (18) darüber +10 %, höchstens +30 %
const highBonus = (a, b) => { const dh = elevAt(a.x, a.y) - elevAt(b.x, b.y); return dh > 8 ? 1 + Math.min(.3, Math.round(dh / RISE) * .1) : 1; };
function moveUnit(u, vx, vy, dt) {
  u.vx = vx; u.vy = vy;
  const dx = vx * dt, dy = vy * dt, air = u.z > 20;
  if (!hitsWall(u.x + dx, u.y, u.r, air)) u.x += dx;
  if (!hitsWall(u.x, u.y + dy, u.r, air)) u.y += dy;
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
