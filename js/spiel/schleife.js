// Grenzposten · Spielschleife: update(dt), Bewegung, Aufsammeln, Phasen
'use strict';

// ---------- Spielschleife ----------
// Pro Bild für jeden Helden: Munition, Hitze, Ausweichen, Tarnung und die Upgrades
function heroTick(u, dt) {
  const k = wpn(u), rm = rateMul(u);
  u.cd = Math.max(0, u.cd - dt);
  u.kick = Math.max(0, u.kick - dt * 30);
  u.rollCd -= dt; u.jumpCd -= dt; u.cloak = Math.max(0, u.cloak - dt);
  if (u.jump) { u.jump.t += dt; u.z = Math.sin(Math.PI * Math.min(1, u.jump.t / JUMP.T)) * JUMP.h; if (u.jump.t >= JUMP.T) land(u); }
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
  runTimers();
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
  if (mode !== 'ctf') for (const d of heroes()) {
    if (!d.downed) continue;
    const helper = heroes().find(h => h !== d && h.alive && dist(h, d) < 60);
    if (helper && phase === 'live') {
      d.reviveP += dt / 2.5;
      if (d.reviveP >= 1) { helper.revives++; if (helper.isPlayer) stat('revives'); revive(d); }
    } else d.reviveP = Math.max(0, d.reviveP - dt * .4);
  }
  if (phase === 'start' || phase === 'live' || phase === 'won') {
    playerUpdate(dt); hazardsUpdate(dt);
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
        hitBarrel(Math.floor(s.x / TS), Math.floor(s.y / TS), s.dmg, s.owner);
        if (s.splash) { splashAt(s.x - s.dx * 6, s.y - s.dy * 6, s); break; }
        const hc = s.k ? hexCss(s.k.col) : s.team === 'A' ? '#7defff' : '#ff6bd6';
        fx.push({ x: s.x, y: s.y, r: s.k && s.k.fx === 'plasma' ? 14 : 9, t: .18, T: .18, col: s.k ? rgbStr(s.k.col) : s.team === 'A' ? '120,240,255' : '255,80,200' });
        burst(s.x - s.dx * 4, s.y - s.dy * 4, s.k ? 7 : 4, hc, 160, 3, .4);
        if (s.k && s.k.fx === 'tracer') burst(s.x - s.dx * 4, s.y - s.dy * 4, 3, '#fff2c0', 260, 2, .25);
        break;
      }
      for (const o of units) {
        if (!o.alive || o.team === s.team || (o.z > JUMP.dodge && !s.splash)) continue;   // im Sprung fliegt die Kugel drunter durch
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
    for (const o of mates({ team: z.team })) if (Math.hypot(o.x - z.x, o.y - z.y) < z.r) { if (o.downed && mode !== 'ctf') revive(o, .5); else heal(o, z.heal * dt); }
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
    if (mode === 'ctf') ctfBegin(); else activateSector(sector);
  } else if (phase === 'live' && mode === 'ctf') ctfUpdate(dt);
  else if (phase === 'live') {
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
