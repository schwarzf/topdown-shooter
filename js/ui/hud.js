// Grenzposten · HUD, Menüs, Ausrüstungsübersicht, Power-up-Anzeige
'use strict';

// ---------- HUD und Menüs ----------
const $ = id => document.getElementById(id);
let msgTimer = 0;
function showMsg(t, dur, team) {
  const m = $('msg'); if (!m) return;
  m.textContent = t; m.style.color = team === 'A' ? '#7defff' : team === 'B' ? '#ff6b9a' : '#e6f1ff';
  m.classList.add('on'); clearTimeout(msgTimer); msgTimer = setTimeout(() => m.classList.remove('on'), dur * 1000);
}
let hudT = 0, feedKey = '', paused = false, buffKey = '';
// Aktive Power-ups oben unter der Statusleiste: Name und Restzeit
function buffHud() {
  const box = $('buffs'); if (!box || !player) return;
  const items = [];
  for (const k of ['dmg', 'speed', 'rapid']) if (player.buffs[k] > 0) items.push({ k, n: POWERS[k].name, c: POWERS[k].col, f: player.buffs[k] / POWERS[k].dur });
  if (player.shield > 0) items.push({ k: 'shield', n: `Schild ${Math.round(player.shield)}`, c: POWERS.shield.col, f: player.shieldT / POWERS.shield.dur });
  if (player.cloak > 0) items.push({ k: 'cloak', n: 'Getarnt', c: '#b6a4ff', f: Math.min(1, player.cloak / 4) });
  const hb = player.alive && hasElev ? Math.min(3, Math.round(elevAt(player.x, player.y) / RISE)) : 0;
  if (hb) items.push({ k: 'high' + hb, n: `Anhöhe ${hb}: bis +${hb * 10} %`, c: '#9fe8ff', f: hb / 3 });
  if (scrap.A >= BUILD.cost && !touchMode) items.push({ k: 'scrap', n: `Bauen bereit (B)`, c: '#ff9a3a', f: 1 });
  if (now - streakT < 3 && streak >= 2) items.push({ k: 'streak', n: `Serie ×${streak}`, c: '#ffd24a', f: 1 - (now - streakT) / 3 });
  const key = items.map(i => i.k).join();
  if (key !== buffKey) {
    buffKey = key; box.textContent = '';
    for (const i of items) { const d = document.createElement('div'); d.style.color = i.c; d.dataset.k = i.k; d.innerHTML = '<b></b><i><u></u></i>'; box.append(d); }
  }
  items.forEach((i, n) => { const d = box.children[n]; if (!d) return; d.firstChild.textContent = i.n; d.lastChild.firstChild.style.width = `${Math.max(0, Math.min(1, i.f)) * 100}%`; });
}
// Ausrüstungsübersicht (Taste I oder ⚙-Knopf), pausiert das Spiel
function gearList() {
  const box = $('gearList'); if (!box || !player) return;
  const row = (icon, col, name, desc) => `<div class="gi"><i style="color:${col}">${icon}</i><b>${name}</b><span>${desc}</span></div>`;
  let h = '<h3>Waffen</h3>' + player.ws.filter(Boolean).map((w, i) => row(i === player.wi ? '▶' : '·', '#00e5ff', WEAPONS[w].name, i === player.wi ? 'in der Hand' : 'zweite Waffe')).join('');
  h += `<h3>Cyborg</h3>${row('◆', player.c.accent, player.c.name, `${Math.round(player.hp)}/${player.max} Leben · Super: ${player.c.sup.name || ''} ${Math.round(player.sup * 100)} %`)}`;
  const ups = UPGRADE_IDS.filter(k => player.up[k]);
  h += '<h3>Upgrades (bleiben für den Einsatz)</h3>' + (ups.length ? ups.map(k => { const U = UPGRADES[k]; return row(U.icon, U.col, `${U.name} ${'▮'.repeat(player.up[k])}${'▯'.repeat(U.max - player.up[k])}`, U.desc); }).join('') : '<p>Noch keine. Nach jedem gesicherten Sektor wählst du eins.</p>');
  const act = [];
  for (const k of ['dmg', 'speed', 'rapid']) if (player.buffs[k] > 0) act.push(row('●', POWERS[k].col, POWERS[k].name, `noch ${Math.ceil(player.buffs[k])} s`));
  if (player.shield > 0) act.push(row('●', POWERS.shield.col, 'Schild', `${Math.round(player.shield)} Punkte, noch ${Math.ceil(player.shieldT)} s`));
  h += '<h3>Aktive Power-ups</h3>' + (act.join('') || '<p>Keine. Power-ups fallen von Gegnern, Elite-Gegnern und zerstörten Kisten.</p>');
  h += `<h3>Punkte</h3><p>${score.toLocaleString('de-DE')} Punkte · ${player.kills} Abschüsse</p>`;
  box.innerHTML = h;
}
function toggleGear(on = !paused) {
  if (!player || phase === 'menu' || phase === 'over' || (on && phase.startsWith('upgrade'))) return;
  paused = on; clearSticks(); $('gear').classList.toggle('on', on);
  if (on) { gearList(); for (const k in keys) keys[k] = false; sticks.move = sticks.atk = sticks.sup = null; }
}
const fmt = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
function hud(dt) {
  hudT -= dt; if (hudT > 0) return; hudT = .1;
  const key = feed.map(f => f.t).join();
  if (key !== feedKey) {
    feedKey = key;
    const box = $('feed'); box.textContent = '';
    for (const f of feed.slice(-4)) {
      const d = document.createElement('div');
      const a = document.createElement('span'); a.className = f.bt === 'A' ? 'a' : 'b'; a.textContent = f.by;
      const b = document.createElement('span'); b.className = f.ot === 'A' ? 'a' : 'b'; b.textContent = f.o;
      d.append(a, ' › ', b); box.append(d);
    }
  }
  const gb = $('bGear'); if (gb) gb.hidden = !player || phase === 'menu' || phase === 'over';
  if (!player) return;
  if (mode === 'ctf' && ctf) {
    $('sec').textContent = 'Flaggenjagd';
    const fA = ctf.flags.A, fB = ctf.flags.B, st = f => f.carrier ? '⚑ unterwegs' : f.home ? '⚑ Basis' : '⚑ liegt';
    $('foes').innerHTML = `<span style="color:#7defff">Blau ${ctf.score.A}</span> : <span style="color:#ff6b7a">${ctf.score.B} Rot</span>`;
    $('foes').title = `Blaue Flagge: ${st(fA)} · Rote Flagge: ${st(fB)}`;
    $('timer').textContent = phase === 'start' ? fmt(CTF.time) : ctf.sudden ? 'Verlängerung' : fmt(Math.max(0, ctf.end - now));
    $('score').textContent = score.toLocaleString('de-DE');
    buffHud(); $('boss').classList.remove('on');
    return;
  }
  $('sec').textContent = `${LV.name} ${sector + 1}/3`;
  const left = foes().length;
  $('foes').textContent = phase === 'start' ? 'Bereit machen' : sectorActive ? (sector === 2 ? 'Endboss' : `Welle ${Math.max(1, waveIdx)}/${LV.waves[sector].length} · ${left} Gegner`) : sector < 2 ? 'Tor offen ↑' : 'Geschafft';
  $('timer').textContent = fmt(now - missionStart);
  $('score').textContent = score.toLocaleString('de-DE');
  buffHud();
  const b = $('boss');
  if (boss && boss.alive) { b.classList.add('on'); $('bossN').textContent = boss.name; $('bossB').style.width = `${Math.max(0, boss.hp / boss.max * 100)}%`; }
  else b.classList.remove('on');
}

// Menü: Cyborg und Schwierigkeit
const startGame = () => { initAudio(); playMusic(); $('menu').classList.remove('on'); if (mode === 'ctf') startCTF(); else newMission(startLevel, 0); };
$('bStart').addEventListener('click', startGame);
{
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem('grenzposten-koop') || '{}'); } catch {}
  if (CLASSES[saved.cls]) myClass = saved.cls;
  if (DIFF[saved.diff]) diff = saved.diff;
  if (LEVELS[saved.level]) startLevel = saved.level;
  if (saved.mode === 'ctf') mode = 'ctf';
  const cl = $('classes');
  if (cl) cl.innerHTML = CLASS_IDS.map(id => {
    const c = CLASSES[id];
    return `<button data-c="${id}" style="border-left-color:${c.accent}"><img src="img/${id}.png?v=1" alt="" onerror="this.remove()"><b>${c.name}</b><span class="role" style="color:${c.accent}">${c.role} · ${c.hp}</span></button>`;
  }).join('');
  const lv = $('levels');
  let done = []; try { done = JSON.parse(localStorage.getItem('grenzposten-done') || '[]'); } catch {}
  let best = {}; try { best = JSON.parse(localStorage.getItem('grenzposten-best') || '{}'); } catch {}
  if (lv) lv.innerHTML = LEVELS.map((L, i) => { const b = best[i], st = b ? `<em>${'★'.repeat(b.st)}${'☆'.repeat(3 - b.st)} ${b.s.toLocaleString('de-DE')}</em>` : done.includes(i) ? '<em>✓</em>' : '';
    return `<button data-l="${i}" style="background-image:linear-gradient(rgba(4,5,12,.15),rgba(4,5,12,.85)),url(img/m${i + 1}.jpg?v=2)">${st}${i + 1}. ${L.name}<small>Boss: ${L.boss.name}</small></button>`; }).join('');
  const mark = () => {
    document.querySelectorAll('#classes [data-c]').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === myClass));
    document.querySelectorAll('#diffs [data-d]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.d === diff));
    document.querySelectorAll('#levels [data-l]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.l === startLevel));
    document.querySelectorAll('#gfxs [data-g]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.g === gfx));
    document.querySelectorAll('#modes [data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === mode));
    document.body.classList.toggle('ctf', mode === 'ctf');
    $('bStart').textContent = mode === 'ctf' ? 'Flaggenjagd starten' : 'Einsatz starten';
    const cd = $('cdesc'); if (cd) cd.textContent = CLASSES[myClass].desc + (startLevel ? ' Wer später einsteigt, bekommt die Upgrades der früheren Sektoren zufällig dazu.' : '');
    try { localStorage.setItem('grenzposten-koop', JSON.stringify({ cls: myClass, diff, level: startLevel, mode })); localStorage.setItem('grenzposten-grafik', gfx); } catch {}
  };
  document.addEventListener('click', e => {
    const c = e.target.closest('#classes [data-c]'), d = e.target.closest('#diffs [data-d]'), l = e.target.closest('#levels [data-l]'), gg = e.target.closest('#gfxs [data-g]'), mo = e.target.closest('#modes [data-m]');
    if (mo && mo.dataset.m !== mode) { mode = mo.dataset.m; if (phase === 'menu') { if (mode === 'ctf') loadLevel(0, ARENA); else loadLevel(startLevel); } }
    if (c) myClass = c.dataset.c;
    if (d) diff = +d.dataset.d;
    if (l) { startLevel = +l.dataset.l; if (phase === 'menu') { loadLevel(startLevel); } }
    if (gg) { gfx = +gg.dataset.g; applyGfx(); }
    if (c || d || l || gg || mo) mark();
  });
  mark(); profBar();
}
function missionOver(won) {
  phase = 'over';
  $('overT').textContent = won ? 'Einsatz erfolgreich' : 'Einsatz gescheitert';
  gainXP(Math.round(score / 20));
  const team = heroes(), rate = h => h.kills * 800 + h.dealt + h.revives * 1500;   // nicht 'score' nennen: das ist der Punktestand
  const mvp = team.slice().sort((a, b) => rate(b) - rate(a))[0];
  $('overP').textContent = (won ? `Alle Einsätze geschafft, ${LV.boss.name} ist zerstört. Zeit ${fmt(now - missionStart)} auf ${DIFF[diff].name}, ${score.toLocaleString('de-DE')} Punkte. ` : `Euer Team ist in ${LV.name}, Sektor ${sector + 1} gefallen. ${score.toLocaleString('de-DE')} Punkte. `)
    + `Du: ${player.kills} Abschüsse, ${player.dealt} Schaden, ${player.revives}× wiederbelebt, ${player.downs}× ausgeschaltet. Bester im Team: ${mvp.name}. ${rewardText()}`;
  saveProfile();
  $('bRetry').hidden = won;
  $('bRetry').textContent = `Ab Sektor ${checkpoint + 1} wiederholen`;
  $('over').classList.add('on');
}
$('bRetry').addEventListener('click', () => { initAudio(); playMusic(); $('over').classList.remove('on'); for (const h of heroes()) h.sup = 0; startSector(checkpoint); });
$('bAgain').addEventListener('click', () => { $('over').classList.remove('on'); startGame(); });
$('bMenu').addEventListener('click', () => { $('over').classList.remove('on'); phase = 'menu'; player = null; units = []; boss = null; $('boss').classList.remove('on'); $('menu').classList.add('on'); profBar(); if (mode === 'ctf') loadLevel(0, ARENA); else loadLevel(startLevel); });
$('bShop').addEventListener('click', () => { shopList(); $('shop').classList.add('on'); });
$('bShopX').addEventListener('click', () => { $('shop').classList.remove('on'); profBar(); });
// Vollbild: wo der Browser es kann (iPad-Safari ab iPadOS 16.4, Android, Computer). Auf dem iPhone: zum Home-Bildschirm hinzufügen.
{
  const de = document.documentElement, fsOn = () => document.fullscreenElement || document.webkitFullscreenElement;
  const req = de.requestFullscreen || de.webkitRequestFullscreen, exit = document.exitFullscreen || document.webkitExitFullscreen;
  const b = $('bFull');
  if (!req || matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone) b.hidden = true;
  const label = () => { b.textContent = innerWidth < 900 ? '⛶' : fsOn() ? '⛶ Fenster' : '⛶ Vollbild'; };   // schmal: nur das Symbol, sonst verdeckt er die Statusleiste
  label(); addEventListener('resize', label);
  b.addEventListener('click', () => { try { const r = fsOn() ? exit.call(document) : req.call(de, { navigationUI: 'hide' }); if (r && r.catch) r.catch(() => {}); } catch {} b.blur(); });
  document.addEventListener('fullscreenchange', label); document.addEventListener('webkitfullscreenchange', label);
}
$('bGear').addEventListener('click', e => { toggleGear(); e.currentTarget.blur(); });
$('bGearX').addEventListener('click', () => toggleGear(false));
$('buffs').addEventListener('click', () => toggleGear(true));
