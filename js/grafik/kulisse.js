// Grenzposten · Höhenebenen und Kulisse rund um die Karte (je Stil des Einsatzes)
'use strict';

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
    for (let z = 180; z < MH - 100; z += 620) { part(box(340, 30, 560), std(0x10142a, { metalness: .7 }), -380, -2, z, sc, false); part(box(344, 3, 3), neon(0x00e5ff), -380, 14, z - 280, sc, false); part(box(344, 3, 3), neon(0x00e5ff), -380, 14, z + 280, sc, false); part(box(60, 70, 120), std(0x1c2340), -380, 40, z + 300, sc, false); blinkLight(sc, -380, 90, z + 300, 0xff2bd6, 30, 1.5); }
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
    for (let z = 300; z < MH; z += 700) for (const x of [-520, MW + 520]) { part(box(220, 2, 300), new T3.MeshBasicMaterial({ color: 0x000000 }), x, 0, z, sc, false); part(box(224, 3, 3), neon(0x3cff7a), x, 1, z - 150, sc, false); part(box(224, 3, 3), neon(0x3cff7a), x, 1, z + 150, sc, false); const g = glowSprite(0x3cff7a, 220); g.position.set(x, -30, z); g.material.opacity = .5; sc.add(g); }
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
    for (const [y, sp, op] of [[-380, .006, .8], [-800, .003, .6]]) { const ctx2 = cloud.clone(); ctx2.needsUpdate = true; ctx2.repeat.set(4, 6); bigPlane(sc, 9000, 12000, y, new T3.MeshBasicMaterial({ map: ctx2, transparent: true, opacity: op, depthWrite: false })); sceneAnim.push(() => { ctx2.offset.x = (now * sp) % 1; }); }
    // Aufzugskabel mit aufsteigenden Lichtpulsen, Stationsring
    const ex = MW / 2, ez = -520;
    part(cyl(30, 30, 6000, 16), new T3.MeshBasicMaterial({ color: 0x0a3a5a, toneMapped: false }), ex, 1200, ez, sc, false);
    part(cyl(8, 8, 6000, 8), neon(0x7defff), ex, 1200, ez, sc, false);
    part(geo('skyring', () => new T3.TorusGeometry(330, 14, 10, 64).rotateX(Math.PI / 2)), std(0x2a3550, { metalness: .9 }), ex, -40, ez, sc, false);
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
