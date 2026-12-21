// Grenzposten · Eingabe: Tastatur, Maus, Touch-Sticks
'use strict';

// ---------- Eingabe ----------
const keys = {}, mouse = { x: 0, y: 0, down: false, right: false, seen: false };
const sticks = { move: null, atk: null, sup: null };
const STICK = 60, DEAD = .28;
let touchMode = matchMedia('(pointer: coarse)').matches;
const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
const atkPos = () => ({ x: cw - 105, y: ch - 100 });
const supPos = () => cw < 560 ? { x: cw - 105, y: ch - 215 } : { x: cw - 225, y: ch - 62 };
const swPos = () => cw < 560 ? { x: cw / 2, y: ch - 205 } : { x: cw - 215, y: ch - 168 };
const dgPos = () => cw < 560 ? { x: cw - 42, y: ch - 290 } : { x: cw - 85, y: ch - 215 };
// Sprung und Bauen: hochkant über den Sticks, auf flachen Bildschirmen (Handy quer) tiefer, damit oben nichts überlappt
const jpPos = () => cw < 560 ? { x: cw - 118, y: ch - 312 } : ch < 520 ? { x: cw - 172, y: ch - 236 } : { x: cw - 150, y: ch - 285 };
const bdPos = () => cw < 560 ? { x: cw / 2, y: ch - 278 } : ch < 520 ? { x: cw - 305, y: ch - 120 } : { x: cw - 290, y: ch - 245 };
function moveInput() {
  let mx = 0, my = 0;
  if (keys.w || keys.arrowup) my -= 1;
  if (keys.s || keys.arrowdown) my += 1;
  if (keys.a || keys.arrowleft) mx -= 1;
  if (keys.d || keys.arrowright) mx += 1;
  const L = stickVec(sticks.move);
  if (L.m > .12) { const f = Math.min(1, (L.m - .12) / .38); mx = L.x / L.m * f; my = L.y / L.m * f; }   // voller Lauf ab halbem Weg, auch am Bildschirmrand
  const m = Math.hypot(mx, my);
  if (m > 1) { mx /= m; my /= m; }
  return { mx, my, m: Math.min(1, m) };
}

addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (keys[k]) return;
  keys[k] = true;
  if (!player || phase === 'menu' || phase === 'over') return;
  if (k === 'i' || (k === 'escape' && paused)) { toggleGear(); return; }
  if (paused) return;
  if (k === ' ') { e.preventDefault(); playerAuto(); }
  if (k === 'shift' || k === 'f') { e.preventDefault(); const mi = moveInput(); dodge(player, mi.mx, mi.my); }
  if (k === 'c') { e.preventDefault(); jump(player); }
  if (k === 'b') { e.preventDefault(); build(player); }
  if (k === 'q' || k === 'tab' || k === '1' || k === '2') { e.preventDefault(); if (k === '1' ? player.wi !== 0 : k === '2' ? player.wi !== 1 : true) switchWeapon(player); }
});
addEventListener('wheel', () => { if (player && phase !== 'menu' && phase !== 'over') switchWeapon(player); }, { passive: true });
addEventListener('keyup', e => {
  const k = e.key.toLowerCase(); keys[k] = false;
  if (k === 'e' && player && !touchMode) playerSuperAtCursor();
});
function clearSticks() { sticks.move = sticks.atk = sticks.sup = null; }
addEventListener('blur', () => { for (const k in keys) keys[k] = false; mouse.down = mouse.right = false; clearSticks(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) clearSticks(); });
// iOS verschluckt manchmal das Loslassen (Menü geht auf, Systemgeste, Finger rutscht auf einen Knopf).
// Liegt kein Finger mehr auf dem Bildschirm, sind alle Sticks frei – egal, ob ein pointerup kam.
for (const ev of ['touchend', 'touchcancel']) addEventListener(ev, e => { if (!e.touches || e.touches.length === 0) clearSticks(); }, { passive: true });

cv.addEventListener('pointerdown', e => {
  initAudio();
  if (e.pointerType === 'touch') {
    touchMode = true;
    const sp = supPos(), x = e.clientX, y = e.clientY;
    const st = { id: e.pointerId, ox: x, oy: y, x, y, max: 0 }, sw = swPos();
    if (player && Math.hypot(x - sw.x, y - sw.y) < 34) { switchWeapon(player); return; }
    const dg = dgPos();
    if (player && Math.hypot(x - dg.x, y - dg.y) < 36) { const mi = moveInput(); dodge(player, mi.mx, mi.my); return; }
    const jp = jpPos(), bd = bdPos();
    if (player && Math.hypot(x - jp.x, y - jp.y) < 32) { jump(player); return; }
    if (player && Math.hypot(x - bd.x, y - bd.y) < 30) { build(player); return; }
    // Ein neuer Finger auf einer Seite ersetzt einen alten Stick dort: hängengebliebene Sticks lösen sich so von selbst
    if (Math.hypot(x - sp.x, y - sp.y) < 52 && (!sticks.sup || !sticks.atk)) sticks.sup = st;
    else if (x > cw * .5) sticks.atk = st;
    else sticks.move = st;
  } else {
    touchMode = false;
    mouse.x = e.clientX; mouse.y = e.clientY; mouse.seen = true;
    if (e.button === 0) mouse.down = true;
    if (e.button === 2) mouse.right = true;
  }
  try { cv.setPointerCapture(e.pointerId); } catch {}
});
cv.addEventListener('pointermove', e => {
  for (const k in sticks) {
    const s = sticks[k];
    if (s && s.id === e.pointerId) { s.x = e.clientX; s.y = e.clientY; s.max = Math.max(s.max, stickVec(s).m); }
  }
  if (e.pointerType !== 'touch') { mouse.x = e.clientX; mouse.y = e.clientY; mouse.seen = true; }
});
const release = e => {
  const cancel = e.type === 'pointercancel';
  for (const k of ['atk', 'sup']) {
    const s = sticks[k];
    if (!s || s.id !== e.pointerId) continue;
    sticks[k] = null;
    if (cancel || !player) continue;
    const v = stickVec(s);
    const range = k === 'atk' ? wpn(player).range : player.c.sup.range;
    if (s.max < DEAD) k === 'atk' ? playerAuto() : playerSuperAuto();
    else if (v.m >= DEAD && !(k === 'atk' && wpn(player).auto)) k === 'atk' ? attack(player, Math.atan2(v.y, v.x)) : useSuper(player, Math.atan2(v.y, v.x), v.m * range);
  }
  if (sticks.move && sticks.move.id === e.pointerId) sticks.move = null;
  if (e.pointerType !== 'touch') {
    if (e.button === 2 && mouse.right) { mouse.right = false; if (!cancel) playerSuperAtCursor(); }
    if (e.button === 0) mouse.down = false;
  }
};
cv.addEventListener('pointerup', release);
cv.addEventListener('pointercancel', release);
cv.addEventListener('lostpointercapture', e => { if (e.pointerType === 'touch') release({ type: 'pointercancel', pointerId: e.pointerId, pointerType: e.pointerType }); });
cv.addEventListener('contextmenu', e => e.preventDefault());

function stickVec(s) {
  if (!s) return { x: 0, y: 0, m: 0 };
  let dx = (s.x - s.ox) / STICK, dy = (s.y - s.oy) / STICK;
  const m = Math.hypot(dx, dy);
  if (m > 1) { dx /= m; dy /= m; }
  return { x: dx, y: dy, m: Math.min(1, m) };
}
function playerAuto() {
  if (!player.alive) return;
  const k = wpn(player);
  if (k.auto) { player.autoT = .55; return; }   // Dauerfeuer: kurzer Feuerstoß aufs nächste Ziel
  const aim = autoAim(player, k.range, k.speed || 0);
  attack(player, aim ? aim.a : player.a);
}
function playerSuperAuto() {
  if (!player.alive || player.sup < 1) return;
  const s = player.c.sup;
  if (s.type === 'heal') {
    const h = heroes().filter(o => o !== player && (o.downed || o.hp < o.max * .7) && dist(o, player) < s.range)
      .sort((a, b) => (a.downed ? -1 : a.hp / a.max) - (b.downed ? -1 : b.hp / b.max))[0];
    useSuper(player, h ? Math.atan2(h.y - player.y, h.x - player.x) : player.a, h ? dist(h, player) : 0); return;
  }
  const aim = autoAim(player, s.range, s.type === 'pierce' ? s.speed : 0, s.type === 'grenade' ? 0 : .8);
  useSuper(player, aim ? aim.a : player.a, aim ? aim.d : s.range);
}
function playerSuperAtCursor() {
  if (!player || !player.alive || !mouse.seen) return;
  const w = cursorWorld();
  useSuper(player, Math.atan2(w.y - player.y, w.x - player.x), Math.hypot(w.x - player.x, w.y - player.y));
}

function playerUpdate(dt) {
  const u = player;
  if (!u.alive || u.dash || u.roll) return;
  let { mx, my, m } = moveInput();
  if (phase === 'start') { mx = 0; my = 0; }
  moveUnit(u, mx * spd(u), my * spd(u), dt);
  const A = stickVec(sticks.atk), S = stickVec(sticks.sup), k = wpn(u);
  if (A.m >= DEAD) u.a = Math.atan2(A.y, A.x);
  else if (S.m >= DEAD) u.a = Math.atan2(S.y, S.x);
  else if (!touchMode && mouse.seen && (mouse.down || mouse.right || keys.e)) { const w = cursorWorld(); u.a = Math.atan2(w.y - u.y, w.x - u.x); }
  else if (u.faceT <= 0 && m > .1) turnTo(u, Math.atan2(my, mx), 14, dt);
  if (!touchMode && mouse.down && mouse.seen) { const w = cursorWorld(); attack(u, Math.atan2(w.y - u.y, w.x - u.x)); }
  if (k.auto) {
    // Dauerfeuer: Stick gezogen halten oder Leertaste halten
    if (A.m >= DEAD) attack(u, Math.atan2(A.y, A.x));
    else if (u.autoT > 0 || keys[' ']) {
      u.autoT -= dt;
      const aim = autoAim(u, k.range, k.speed || 0);
      attack(u, aim ? aim.a : u.a);
    }
  }
}
