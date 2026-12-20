// Grenzposten · Figuren: Ersatzfiguren, Quaternius-Modelle, Skelett der Helden, Waffenmodelle
'use strict';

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
  const ring = flat('ring', heroRing(u), u.isPlayer ? .9 : .55, true); ring.scale.setScalar(20); ring.position.y = 1; root.add(ring);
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
const heroRing = u => u.isPlayer ? 0xb6ff3b : u.team === 'A' ? 0x00e5ff : 0xff3b4b;
function preloadModels() {
  const team = allHeroes().map(h => h.c.model);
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
    v.ring = flat('ring', heroRing(u), u.isPlayer ? .9 : .55, true); v.ring.scale.setScalar(20); v.ring.position.y = 1; root.add(v.ring);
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
  if (v.gunId !== u.ws[u.wi]) { if (v.gunMesh) { v.gun.remove(v.gunMesh); disposeTree(v.gunMesh, false); } v.gunMesh = makeGun(u.ws[u.wi], lvl); if (v.gunMesh) { v.gun.add(v.gunMesh); v.gunId = u.ws[u.wi]; } }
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
  // Außerhalb des Bildes: ausblenden und nicht animieren (spart Rechenzeit für Skelette und Schattenpass)
  const off = u.kind !== 'boss' && (Math.abs(u.x - cam.x) > viewR || Math.abs(u.y - cam.y) > viewR * .8);
  if (off) { v.root.visible = false; return; }
  v.root.position.set(u.x, elevAt(u.x, u.y) + (u.z || 0), u.y);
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
  if (u.kind === 'sentry') { v.root.scale.setScalar(u.life < .4 ? Math.max(.1, u.life / .4) : 1); }
  // Schild
  if (u.shield > 0) {
    if (!v.shield) { v.shield = new T3.Mesh(sph(u.r + 10), new T3.MeshBasicMaterial({ color: 0xffe14d, transparent: true, opacity: .18, depthWrite: false, blending: T3.AdditiveBlending, toneMapped: false })); v.shield.position.y = 26; v.root.add(v.shield); }
    v.shield.visible = true; v.shield.material.opacity = .12 + .06 * Math.sin(now * 8);
  } else if (v.shield) v.shield.visible = false;
}
function dropUnit(u) {
  const v = u.vis;
  if (v) { scene.remove(v.root); if (v.mixer) { v.mixer.stopAllAction(); v.mixer.uncacheRoot(v.mixer.getRoot()); } disposeTree(v.root, false); u.vis = null; }
  visUnits.delete(u);
}
