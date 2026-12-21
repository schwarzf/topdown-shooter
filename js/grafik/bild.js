// Grenzposten · Kamera und 3D-Bild je Frame: Einheiten, Schüsse, Effekte, Power-ups
'use strict';

// ---------- Kamera und Bild ----------
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');   // einmal abfragen, nicht in jedem Frame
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
  dpr = Math.min(touchMode ? 1.5 : 2, devicePixelRatio || 1);   // 2D-Ebene (Balken, Zahlen, Sticks): 1,5 reicht auf Touch für scharfe Schrift
  cw = innerWidth; ch = innerHeight;
  cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
  scale = Math.max(.45, Math.min(Math.max(cw, ch) / 1100, Math.min(cw, ch) / 500));
  if (renderer) {
    // Touchgeräte haben sehr dichte Bildschirme: dort reicht eine etwas geringere Auflösung, die Kantenglättung gleicht das aus
    const pr = gfx === 2 ? Math.min(dpr, touchMode ? 1.6 : 2) : gfx === 1 ? Math.min(dpr, touchMode ? 1.3 : 1.6) : Math.min(dpr, touchMode ? 1 : 1.1);
    const prS = Math.max(.75, pr * prScale);
    renderer.setPixelRatio(prS); renderer.setSize(cw, ch, false);
    if (composer) { composer.setPixelRatio(prS); composer.setSize(cw, ch); }
  }
  camera.aspect = cw / Math.max(1, ch); camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();
const TILT = .98;
let camZoom = 1, camLead = null, shadowTick = 0, viewR = 1e9, frameNo = 0;   // etwa 56° von oben; viewR: Sichtweite, außerhalb wird nicht animiert
const _v3 = new T3.Vector3();
function toScreen(x, h, y) { _v3.set(x, h + elevAt(x, y), y).project(camera); return { x: (_v3.x + 1) / 2 * cw, y: (1 - _v3.y) / 2 * ch, ok: _v3.z < 1 }; }
const _ndc = new T3.Vector2(), ray = new T3.Raycaster(), aimPlane = new T3.Plane(new T3.Vector3(0, 1, 0), -24), _hit = new T3.Vector3();
function cursorWorld() {
  ray.setFromCamera(_ndc.set(mouse.x / cw * 2 - 1, -(mouse.y / ch) * 2 + 1), camera);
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
  if (player.alive || mode === 'ctf') return player;   // Flaggenjagd: Kamera bleibt bis zum Wiedereinstieg beim Spieler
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
  drawFlags();
  const v = player ? viewUnit() : null;
  let tx = W * TS / 2 + Math.cos(now * .1) * 260, ty = H * TS * .55 + Math.sin(now * .06) * 1000;
  if (v) { tx = v.x; ty = v.y - (camLead != null ? camLead : touchMode ? 75 : 95); }   // Blick nach vorn (oben): die Figur steht unter der Bildmitte
  const k = phase === 'menu' ? .02 : .12;
  cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k;
  const reduce = reduceMotion.matches;
  const sx = reduce ? 0 : (Math.random() - .5) * shake, sy = reduce ? 0 : (Math.random() - .5) * shake;
  const hh = ch / 2 / scale, D = Math.max(520, hh * 1.75, 230 / (Math.tan(camera.fov * Math.PI / 360) * camera.aspect)) * camZoom * 1.15;
  camera.position.set(cam.x + sx, Math.sin(TILT) * D, cam.y + Math.cos(TILT) * D + sy);
  camera.lookAt(cam.x + sx, 0, cam.y + sy);
  scene.fog.near = D * .9; scene.fog.far = D * 2.3;
  sun.position.set(cam.x - 380, 760, cam.y + 260); sun.target.position.set(cam.x, 0, cam.y);
  const sc = sun.shadow.camera, ext = D * .75; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 10; sc.far = 2200; sc.updateProjectionMatrix();
  // Schatten nicht in jedem Bild neu berechnen: auf „Hoch“ jedes zweite, sonst jedes dritte (Schattenpass = gut ein Drittel der Draw Calls)
  if (renderer) { renderer.shadowMap.autoUpdate = false; if (++shadowTick >= (gfx === 2 && !touchMode ? 2 : 3) || phase === 'menu') { shadowTick = 0; renderer.shadowMap.needsUpdate = true; } }
  viewR = D * 1.05;
  if (v) { playerLight.position.set(v.x, 40, v.y); playerLight.color.set(muzzleT > 0 && v === player ? muzzleCol : v.c.accent); playerLight.intensity = muzzleT > 0 && v === player ? 9 : 2.5; playerLight.visible = true; } else playerLight.visible = false;

  syncGrid(); drawHazards(); drawWeather(dt);
  for (const f of sceneAnim) f(dt);
  for (const g of gateMeshes) {
    const closed = grid[g.y][g.x] === 4, fl = .55 + .25 * Math.sin(now * 9 + g.y * 1.7);
    g.field.visible = closed; g.field.material.opacity = .22 * fl + .1;
    g.lines.forEach((l, i) => { l.visible = closed; l.position.y = 12 + i * 18 + Math.sin(now * 4 + g.x + i) * 3; });
    g.openGlow.visible = !closed;
  }
  // Figuren
  // Figuren abgleichen ohne neue Arrays/Sets pro Bild: jede gezeichnete Einheit bekommt den Bildzähler
  frameNo++;
  for (const u of units) if (u.alive || u.downed) { u.seenF = frameNo; syncUnit(u, dt); }
  for (const u of visUnits) if (u.seenF !== frameNo) dropUnit(u);   // nicht mehr im Spiel (auch nach Levelwechsel); Löschen beim Durchlaufen ist bei Set erlaubt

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
  for (const d of [...dropVis]) if (!drops.includes(d)) { scene.remove(d.vis); disposeTree(d.vis, false); dropVis.delete(d); }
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

  // Leuchten (Bloom) nur auf „Hoch“: es braucht mehrere Zusatzdurchgänge in voller Auflösung, auf Tablets der größte Einzelposten
  if (renderer) { if (composer && gfx === 2) composer.render(dt); else renderer.render(scene, camera); }
  drawOverlay();
}
