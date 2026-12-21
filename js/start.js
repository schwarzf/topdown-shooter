// Grenzposten · Start: Spielschleife, Neuladen überstehen, Test-Schnittstelle
'use strict';

// ---------- Neuladen der Seite überstehen ----------
const hot = window.claude && window.claude.hot;
if (hot) hot.snapshot(() => (player && phase !== 'menu' && phase !== 'over') ? { diff, cls: myClass, sector: checkpoint, level } : {});

function start(data) {
  if (data && DIFF[data.diff] && CLASSES[data.cls] && data.sector >= 0 && data.sector <= 2) {
    diff = data.diff; myClass = data.cls;
    $('menu').classList.remove('on');
    newMission(LEVELS[data.level] ? data.level : 0, data.sector);
  } else { loadLevel(startLevel); }
  let last = performance.now();
  function frame(t) {
    // Touchgeräte mit 120 Hz (iPad Pro): höchstens 60 Bilder pro Sekunde, halbiert dort die Last und schont den Akku
    if (touchMode && t - last < 1000 / 66) { requestAnimationFrame(frame); return; }
    const raw = (t - last) / 1000, dt = Math.min(.05, raw); last = t;
    if (!paused) perfWatch(raw);
    if (!document.hidden) update(dt);
    draw(dt); hud(dt);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});

// Für automatische Tests
window.__grenzposten = {
  get phase() { return phase; }, get sector() { return sector; }, get active() { return sectorActive; }, get wave() { return waveIdx; },
  get units() { return units; }, get boss() { return boss; }, get player() { return player; },
  get music() { const d = decks[deckI]; return { playing: !!(d && !d.el.paused), track: musicTrack, src: d ? d.el.getAttribute('src') : null, state: ac && ac.state }; },
  findPath, startSector, enemyPts, turretPts, set zoom(z) { camZoom = z; }, set lead(l) { camLead = l; }, get modelsReady() { return modelsReady; }, get sfxLoaded() { return Object.keys(sfxBuf).length; },
  get level() { return level; }, get score() { return score; }, get paused() { return paused; }, toggleGear, loadLevel, newMission, applyUpgrade, openUpgradeMenu, dodge, get models() { return models; }, get shots() { return shots; }, spawnEnemy,
  setPhase(p) { phase = p; }, set gfx(g) { gfx = g; applyGfx(); },
  get mode() { return mode; }, get ctf() { return ctf; }, get scrap() { return scrap; }, get prof() { return prof; }, get now() { return now; }, startCTF, jump, build,
};
