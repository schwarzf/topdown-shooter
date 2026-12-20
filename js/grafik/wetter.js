// Grenzposten · Wetter und Atmosphäre je Stil: Regen, Nieselregen, Datenfunken, Glut, Höhenwind
// Ein einziger Draw Call je Level; die Teilchen wandern mit der Kamera mit.
'use strict';

const WEATHER = {
  rain:    { kind: 'line', n: 520, col: 0xa9c8ff, op: .32, vy: -980, vx: -90, len: 26 },
  harbor:  { kind: 'line', n: 220, col: 0x8fe9ff, op: .22, vy: -760, vx: -140, len: 18 },
  sky:     { kind: 'wind', n: 110, col: 0xffffff, op: .16, vx: 900, len: 90 },
  factory: { kind: 'dot', n: 170, col: 0x3cff7a, op: .75, vy: 26, size: 6 },
  core:    { kind: 'dot', n: 200, col: 0xff5a2a, op: .85, vy: 60, size: 7 },
};
let wx = null;
function buildWeather() {
  if (wx) { scene.remove(wx.obj); wx.obj.geometry.dispose(); wx.obj.material.dispose(); wx = null; }
  const W8 = WEATHER[LV.theme.style]; if (!W8) return;
  const n = Math.round(W8.n * (touchMode ? .6 : 1)), R = 900;
  const seg = W8.kind !== 'dot', pos = new Float32Array(n * (seg ? 6 : 3)), p = [];
  for (let i = 0; i < n; i++) p.push({ x: cam.x + rnd(-R, R), y: rnd(0, 420), z: cam.y + rnd(-R, R), s: rnd(.7, 1.3), ph: rnd(0, 6.3) });
  const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.BufferAttribute(pos, 3));
  const mat = seg ? new T3.LineBasicMaterial({ color: W8.col, transparent: true, opacity: W8.op, depthWrite: false, blending: T3.AdditiveBlending, toneMapped: false, fog: false })
    : new T3.PointsMaterial({ color: W8.col, size: W8.size, map: glowTex, transparent: true, opacity: W8.op, depthWrite: false, blending: T3.AdditiveBlending, toneMapped: false });
  const obj = seg ? new T3.LineSegments(g, mat) : new T3.Points(g, mat);
  obj.frustumCulled = false; scene.add(obj);
  wx = { obj, p, pos, W8, R, seg };
}
function drawWeather(dt) {
  if (!wx) return;
  const { p, pos, W8, R, seg } = wx, d = Math.min(dt, .05), wrap = (v, c) => c + ((v - c + R) % (2 * R) + 2 * R) % (2 * R) - R;
  wx.obj.visible = gfx > 0 || W8.kind === 'line';
  for (let i = 0; i < p.length; i++) {
    const q = p[i];
    if (W8.kind === 'line') { q.y += W8.vy * q.s * d; q.x += W8.vx * d; if (q.y < 0) { q.y += 420; if (Math.random() < (touchMode ? .08 : .2)) parts.push({ x: q.x, y: q.z, z: 1, vx: rnd(-30, 30), vy: rnd(-30, 30), vz: rnd(40, 90), t: .25, T: .25, col: '#9fc4ff', size: 2.5 }); } }
    else if (W8.kind === 'wind') { q.x += W8.vx * q.s * d; }
    else { q.y += W8.vy * q.s * d; q.x += Math.sin(now * 1.3 + q.ph) * 14 * d; if (q.y > 300) q.y -= 300; }
    q.x = wrap(q.x, cam.x); q.z = wrap(q.z, cam.y);
    if (seg) {
      const k = i * 6, L = W8.len * q.s;
      if (W8.kind === 'wind') { pos[k] = q.x; pos[k + 1] = q.y; pos[k + 2] = q.z; pos[k + 3] = q.x - L; pos[k + 4] = q.y; pos[k + 5] = q.z; }
      else { pos[k] = q.x; pos[k + 1] = q.y; pos[k + 2] = q.z; pos[k + 3] = q.x - W8.vx / W8.vy * L * -1; pos[k + 4] = q.y + L; pos[k + 5] = q.z; }
    } else { const k = i * 3; pos[k] = q.x; pos[k + 1] = q.y; pos[k + 2] = q.z; }
  }
  wx.obj.geometry.attributes.position.needsUpdate = true;
}
