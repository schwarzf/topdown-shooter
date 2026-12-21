// Grenzposten · 3D-Szene (three.js): Renderer, Licht, Nachleuchten, Wände, Container, Tore
'use strict';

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
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = gfx === 2 ? T3.PCFSoftShadowMap : T3.PCFShadowMap;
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
  renderer.shadowMap.type = gfx === 2 ? T3.PCFSoftShadowMap : T3.PCFShadowMap;   // weiche Schatten nur auf „Hoch“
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
let levelObjs = [], builtLevel = null, propsBuilt = null;   // gemerkt wird das Level-Objekt (LV), nicht die Nummer: die Arena teilt sich Nummer 0
const PROP_FILES = ['AC', 'Antenna_1', 'Antenna_2', 'Sign_1', 'Sign_2', 'Computer', 'TV_1', 'Pipe_1', 'Light_Street_1'];
// Grafikspeicher freigeben. Gemeinsam genutzte Geometrie/Materialien lädt three.js bei Bedarf einfach neu hoch,
// deshalb darf hier alles freigegeben werden; geo = false lässt Geometrie stehen (Figuren teilen sie mit dem Modell).
function disposeTree(o, geo = true) {
  o.traverse(c => {
    if (c.isSkinnedMesh && c.skeleton) c.skeleton.dispose();
    if (c.isInstancedMesh) c.dispose();
    else if (geo && c.geometry) c.geometry.dispose();
    for (const m of [].concat(c.material || [])) m.dispose();
  });
}
function addLevel(o) { scene.add(o); levelObjs.push(o); return o; }
function buildLevel3D() {
  if (builtLevel === LV) return;
  builtLevel = LV; propsBuilt = null;
  for (const o of levelObjs) { scene.remove(o); disposeTree(o); }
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
  // (je Torreihe ein Feld, drei Linien und ein Leuchtstreifen statt je Kachel: spart rund 50 Draw Calls)
  for (let y = 0; y < H; y++) {
    const xs = []; for (let x = 0; x < W; x++) if (baseGrid[y][x] === 4) xs.push(x);
    if (!xs.length) continue;
    const x0 = xs[0], n = xs[xs.length - 1] - x0 + 1, cx = (x0 + n / 2) * TS, cz = (y + .5) * TS;
    const field = new T3.Mesh(geo('gate' + n, () => new T3.PlaneGeometry(TS * n, WALL3)), gateMat());
    field.position.set(cx, WALL3 / 2, cz);
    const lines = [];
    for (let i = 0; i < 3; i++) { const l = part(box(TS * n, 2, 2), neon(0xff4d7a), cx, 12 + i * 18, cz, scene, false); levelObjs.push(l); lines.push(l); }
    const openGlow = flat('rect', T.top, .22, true); openGlow.scale.set(TS * n, 1, TS); openGlow.position.set(x0 * TS, .6, cz);
    addLevel(field); addLevel(openGlow);
    gateMeshes.push({ x: x0, y, field, lines, openGlow });
  }
  buildHeights(); buildScenery(); buildHazards3D(); buildWeather();
  gridSeen = -1;
}
