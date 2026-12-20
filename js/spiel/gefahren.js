// Grenzposten · Gefahren und Hilfen im Level: Sprengfässer (b), Starkstromfelder (z), Reparaturstationen (h)
// Logik und 3D-Darstellung. Lädt nach der Grafik (braucht T3, scene, addLevel).
'use strict';

// ---------- Werte (Balancing) ----------
const HAZ = {
  barrel: { hp: 150, r: 125, dmg: 1200, heroK: .45 },          // heroK: Anteil des Schadens an Helden
  zap: { period: 7, warn: 1.5, on: 1.6, dps: 700 },           // Takt: aus → Warnung → Strom
  pad: { r: 46, rate: 300, cap: 2400, regen: 70 },             // Reparatur je Sekunde, Vorrat, Nachladen
};
const barrelHp = new Map();
let padState = [];

// ---------- Abfragen ----------
const flies = u => !!(u.e && /Flying/.test(u.e.file || ''));
// Zustand eines Starkstromfelds: 0 aus, 1 Warnung, 2 Strom. Felder in verschiedenen Kartenstreifen sind versetzt getaktet.
function zapPhase(ty) {
  const Z = HAZ.zap, t = ((now + ((ty / 7) | 0) * 2.3) % Z.period + Z.period) % Z.period, off = Z.period - Z.warn - Z.on;
  return t < off ? 0 : t < off + Z.warn ? 1 : 2;
}
function zapAt(x, y) {
  const tx = Math.floor(x / TS), ty = Math.floor(y / TS);
  return zapGrid && zapGrid[ty] && zapGrid[ty][tx] ? zapPhase(ty) : 0;
}

// ---------- Sprengfässer ----------
function hitBarrel(tx, ty, dmg, by) {
  if (!grid[ty] || grid[ty][tx] !== 3) return;
  const k = ty * W + tx, hp = (barrelHp.has(k) ? barrelHp.get(k) : HAZ.barrel.hp) - dmg;
  barrelHp.set(k, hp);
  burst((tx + .5) * TS, (ty + .5) * TS, 3, '#ffb020', 140, 3, .3);
  if (hp <= 0) explodeBarrel(tx, ty, by);
}
function explodeBarrel(tx, ty, by) {
  if (!grid[ty] || grid[ty][tx] !== 3) return;
  grid[ty][tx] = 0; gridVer++; barrelHp.delete(ty * W + tx);
  const B = HAZ.barrel, x = (tx + .5) * TS, y = (ty + .5) * TS, src = by && by.alive !== undefined ? (by.kind === 'sentry' ? by.owner : by) : null;
  fx.push({ x, y, r: B.r, t: .5, T: .5, col: '255,150,40' });
  fx.push({ x, y, r: B.r * 1.3, t: .55, T: .55, col: '255,230,170', ring: true });
  burst(x, y, 30, '#ff8a2a', 340, 6, .8); burst(x, y, 14, '#ffe2a0', 260, 3, .5); burst(x, y, 12, '#3a3f53', 140, 9, 1.1);
  decals.push({ x, y, r: B.r * .5, t: now });
  addShake(9, x, y); gunSound('boom', { x, y });
  for (const o of units) {
    if (!o.alive) continue;
    const d = Math.hypot(o.x - x, o.y - y); if (d > B.r + o.r) continue;
    const f = 1 - .5 * Math.min(1, d / B.r), a = Math.atan2(o.y - y, o.x - x);
    if (o.kind === 'hero') damage(o, B.dmg * B.heroK * f, src && src.team !== o.team ? src : null, Math.cos(a) * 2, Math.sin(a) * 2);
    else damage(o, B.dmg * f, src && src.team !== o.team ? src : null, Math.cos(a) * 2, Math.sin(a) * 2);
  }
  destroyCrates(x, y, B.r * .6);
  if (src && src.isPlayer) stat('barrels');
}

// ---------- Je Simulationsschritt ----------
function hazardsUpdate(dt) {
  // Strom: trifft alles am Boden (auch Gegner) – wer springt oder fliegt, bleibt verschont
  if (zapTiles.length) for (const o of units) {
    if (!o.alive || flies(o) || (o.z || 0) > JUMP.dodge || o.kind === 'turret' || o.kind === 'cannon' || o.kind === 'sentry') continue;
    if (zapAt(o.x, o.y) !== 2) continue;
    damage(o, HAZ.zap.dps * dt * (o.team === 'A' ? 1 : 1.3), null, null, null, true);
    if (Math.random() < dt * 14) burst(o.x, o.y - 10, 3, '#9ff4ff', 220, 3, .3);
    if (o.isPlayer && Math.random() < dt * 4) sound(9, o);
  }
  // Reparaturstationen: heilen Helden in der Nähe, der Vorrat lädt langsam nach
  for (const p of padState) {
    p.charge = Math.min(HAZ.pad.cap, p.charge + HAZ.pad.regen * dt);
    for (const h of units) {
      if (h.kind !== 'hero' || !h.alive || (mode !== 'ctf' && h.team !== 'A') || h.hp >= h.max || p.charge < 1) continue;
      if (Math.hypot(h.x - p.x, h.y - p.y) > HAZ.pad.r) continue;
      const amt = Math.min(HAZ.pad.rate * dt, p.charge, h.max - h.hp); h.hp += amt; p.charge -= amt;
      if (Math.random() < dt * 10) burst(h.x, h.y - 20, 1, '#3cff7a', 60, 4, .6);
    }
  }
}
function resetHazards() { barrelHp.clear(); padState = healPts.map(p => ({ x: p.x, y: p.y, charge: HAZ.pad.cap })); }

// ---------- Bots: Strom ausweichen, zum Heilen an die Station ----------
function hazardDodge(u, speed, dt) {
  if (!zapTiles.length || (u.z || 0) > 0 || zapAt(u.x, u.y) === 0) return false;
  const tx = Math.floor(u.x / TS), ty = Math.floor(u.y / TS);
  let best = null, bd = 1e9;
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
    const nx = tx + dx, ny = ty + dy;
    if (solid(nx, ny) || (zapGrid[ny] && zapGrid[ny][nx])) continue;
    const d = Math.hypot((nx + .5) * TS - u.x, (ny + .5) * TS - u.y); if (d < bd) { bd = d; best = { x: (nx + .5) * TS, y: (ny + .5) * TS }; }
  }
  if (!best) return false;
  const a = Math.atan2(best.y - u.y, best.x - u.x);
  moveUnit(u, Math.cos(a) * speed, Math.sin(a) * speed, dt);
  return true;
}
function padFor(u) {
  if (u.hp > u.max * .5) return null;
  let best = null, bd = 520;
  for (const p of padState) { const d = Math.hypot(p.x - u.x, p.y - u.y); if (p.charge > 400 && d < bd) { bd = d; best = p; } }
  return best;
}

// ---------- 3D ----------
const barrelBodyMat = std(0xb8321a, { metalness: .7, roughness: .35, emissive: 0x3a0800, emissiveIntensity: .6 });
const barrelBandMat = neon(0xffb020);
const zapTex = canvasTex(64, 64, (g, w, h) => {
  g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#fff'; g.lineWidth = 2;
  g.strokeRect(3, 3, w - 6, h - 6);
  g.globalAlpha = .55; g.beginPath(); for (let i = 0; i < 4; i++) { g.moveTo(8 + i * 16, 6); g.lineTo(2 + i * 16, 32); g.lineTo(12 + i * 16, 32); g.lineTo(6 + i * 16, 58); } g.stroke();
});
const zapMat = new T3.MeshBasicMaterial({ map: zapTex, transparent: true, depthWrite: false, blending: T3.AdditiveBlending, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 });
let hz3 = null;
function buildHazards3D() {
  hz3 = { ver: -1, barrels: null, bands: null, zap: null, pads: [] };
  resetHazards();
  const nB = baseGrid.reduce((a, r) => a + r.filter(v => v === 3).length, 0);
  if (nB) {
    hz3.barrels = addLevel(new T3.InstancedMesh(cyl(13, 13, 34, 14), barrelBodyMat, nB));
    hz3.bands = addLevel(new T3.InstancedMesh(cyl(13.6, 13.6, 4, 14), barrelBandMat, nB * 2));
    hz3.barrels.castShadow = true; hz3.barrels.receiveShadow = true;
  }
  if (zapTiles.length) {
    hz3.zap = addLevel(new T3.InstancedMesh(new T3.PlaneGeometry(TS - 2, TS - 2).rotateX(-Math.PI / 2), zapMat, zapTiles.length));
    const m4 = new T3.Matrix4();
    zapTiles.forEach((p, k) => { hz3.zap.setMatrixAt(k, m4.makeTranslation(p.x, tileElev(p.tx, p.ty) + 1, p.y)); hz3.zap.setColorAt(k, new T3.Color(0)); });
    hz3.zap.renderOrder = 2;
  }
  for (const p of healPts) {
    const g = new T3.Group(); g.position.set(p.x, elevAt(p.x, p.y), p.y);
    part(cyl(30, 34, 5, 24), std(0x1c2a24, { metalness: .8, roughness: .3 }), 0, 2.5, 0, g, false);
    const disc = flat('disc', 0x3cff7a, .35, true); disc.scale.setScalar(HAZ.pad.r); disc.position.y = 5.5; g.add(disc);
    const ring = flat('ring', 0x3cff7a, .9, true); ring.scale.setScalar(HAZ.pad.r); ring.position.y = 5.8; g.add(ring);
    const cross = new T3.Group(); cross.position.y = 42; g.add(cross);
    part(box(22, 7, 7), neon(0x3cff7a), 0, 0, 0, cross, false); part(box(7, 22, 7), neon(0x3cff7a), 0, 0, 0, cross, false);
    const glow = glowSprite(0x3cff7a, 70); glow.position.y = 42; g.add(glow);
    addLevel(g); hz3.pads.push({ g, disc, ring, cross, glow });
  }
}
const _bm = new T3.Matrix4(), _bc = new T3.Color();
function drawHazards() {
  if (!hz3) return;
  if (hz3.barrels && hz3.ver !== gridVer) {
    hz3.ver = gridVer; let n = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (grid[y][x] === 3) {
      const e = tileElev(x, y), px = (x + .5) * TS, pz = (y + .5) * TS;
      hz3.barrels.setMatrixAt(n, _bm.makeTranslation(px, e + 17, pz));
      hz3.bands.setMatrixAt(n * 2, _bm.makeTranslation(px, e + 9, pz)); hz3.bands.setMatrixAt(n * 2 + 1, _bm.makeTranslation(px, e + 27, pz));
      n++;
    }
    hz3.barrels.count = n; hz3.bands.count = n * 2; hz3.barrels.instanceMatrix.needsUpdate = true; hz3.bands.instanceMatrix.needsUpdate = true;
  }
  if (hz3.barrels) barrelBandMat.color.setRGB(1, .55 + .25 * Math.sin(now * 6), .1);
  if (hz3.zap) {
    zapTiles.forEach((p, k) => {
      const s = zapPhase(p.ty);
      if (s === 2) _bc.setRGB(.5, .95, 1).multiplyScalar(.75 + .25 * Math.sin(now * 40 + k));
      else if (s === 1) _bc.setRGB(1, .8, .1).multiplyScalar(Math.sin(now * 18) > 0 ? .8 : .25);
      else _bc.setRGB(.05, .16, .25);
      hz3.zap.setColorAt(k, _bc);
    });
    hz3.zap.instanceColor.needsUpdate = true;
    if (Math.random() < .5) for (const p of zapTiles) if (zapPhase(p.ty) === 2 && Math.random() < .08) burst(p.x + rnd(-20, 20), p.y + rnd(-20, 20), 2, '#bff8ff', 200, 3, .25);
  }
  padState.forEach((p, i) => {
    const v = hz3.pads[i]; if (!v) return;
    const f = p.charge / HAZ.pad.cap;
    v.cross.rotation.y = now * 1.5; v.cross.position.y = 42 + Math.sin(now * 2 + i) * 4;
    v.disc.material.opacity = .12 + .3 * f; v.glow.material.opacity = .3 + .7 * f; v.ring.scale.setScalar(HAZ.pad.r * (.4 + .6 * f));
  });
}
