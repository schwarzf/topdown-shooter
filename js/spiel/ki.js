// Grenzposten · KI: verbündete Bots und Gegner, Wegsuche
'use strict';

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
  const b = u.bot, p = u.team === 'A' ? ALLY : rivalParams(), c = u.c, speed = spd(u);
  b.repath -= dt;
  let target = null, sc0 = 1e9, best = 0;
  const reach = mode === 'ctf' ? (u.flag ? 380 : 620) : 800;
  for (const o of opps(u)) {
    if (o.cloak > 0 && dist(u, o) > 70) continue;
    const d = dist(u, o); if (d > reach) continue;
    const sc = d - (1 - o.hp / o.max) * 200 + (los(u, o) ? 0 : 300) - (o.kind === 'boss' ? 100 : 0);
    if (sc < sc0) { sc0 = sc; target = o; best = d; }
  }
  const down = mode === 'ctf' ? null : nearest(mates(u).filter(h => h.downed), u, 1200);
  botDodge(u, dt);
  const danger = target && best < 240;
  let moved = hazardDodge(u, speed, dt);   // Starkstrom: erst runter vom Feld
  // Flaggenjagd: Ziel aus der Rolle (Flagge holen, zurückbringen, verteidigen, begleiten)
  const obj = mode === 'ctf' ? ctfGoal(u) : null;
  if (!moved && obj && !(down && !danger) && (obj.force || !target || best > 420)) {
    if (dist(u, obj) > (obj.near || 30)) { pathTo(b, u, obj.x, obj.y, .45); if (!followPath(u, speed, dt, b.path)) moveUnit(u, 0, 0, dt); } else moveUnit(u, 0, 0, dt);
    moved = true;
  }
  if (!moved && down && !danger) {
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
    const leader = player && player.alive ? player : heroes().find(h => h.alive && h !== u) || player;
    if (!moved && leader) {
      const pw = padFor(u) || nearest(powerups, u, 420) || (!u.ws[1] && nearest(drops.filter(d => !d.taken), u, 380));   // angeschlagen: zur Reparaturstation
      const gx = leader.x + b.slot * 60, gy = leader.y + 50;
      if (pw) { pathTo(b, u, pw.x, pw.y, .5); followPath(u, speed, dt, b.path); }
      else if (Math.hypot(u.x - gx, u.y - gy) > 110 && !solidAt(gx, gy)) { pathTo(b, u, gx, gy, .6); followPath(u, speed, dt, b.path); }
      else if (dist(u, leader) > 170) { pathTo(b, u, leader.x, leader.y, .6); followPath(u, speed, dt, b.path); }
      else moveUnit(u, 0, 0, dt);
    }
  }
  if (u.sup >= 1 && c.sup.type === 'heal' && mates(u).some(h => h !== u && (h.downed || (h.alive && h.hp < h.max * .5)) && dist(h, u) < c.sup.range)) allySuper(u, null, 0, false);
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
    if (Math.random() < (s.big || s.splash ? .7 : .35)) { const side = Math.random() < .5 ? 1 : -1; if (s.splash || Math.random() > .35 || !jump(u)) dodge(u, -s.dy * side, s.dx * side); }
    return;
  }
  for (const e of opps(u)) if (e.ai && e.ai.windup > 0 && dist(e, u) < 300 && Math.random() < .6) { const a = e.ai.ang; dodge(u, -Math.sin(a), Math.cos(a)); return; }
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
    for (const h of mates(u)) {
      if (dist(u, h) > s.range) continue;
      const sc = h.downed ? -1 : h.alive && h.hp < h.max * .6 ? h.hp / h.max : 1e9;
      if (sc < bs) { bs = sc; best = h; }
    }
    if (best && bs < 1e9) useSuper(u, Math.atan2(best.y - u.y, best.x - u.x), dist(u, best));
    return;
  }
  if (s.type === 'cloak') { if (target && (u.hp < u.max * .5 || d < 300)) useSuper(u, u.a, 0); return; }
  if (s.type === 'nova') { if (opps(u).filter(o => dist(o, u) < s.radius).length >= (d < 140 ? 1 : 2)) useSuper(u, u.a, 0); return; }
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
  for (const o of opps(u)) { if (o.downed) continue; const d = dist(u, o); if (d < bd && los(u, o)) { bd = d; t = o; } }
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
