// Grenzposten · Fortschritt über alle Partien: Rang (EP), Credits, Werkstatt (dauerhafte Upgrades), Erfolge, Tagesauftrag
// Gespeichert in localStorage 'grenzposten-profil'. Ereignisse melden: stat(name) und gainXP(n).
'use strict';

const PERM = {
  hp:    { name: 'Panzerung',   icon: '⬢', col: '#7defff', desc: '+6 % Leben je Stufe', max: 5, cost: 120 },
  dmg:   { name: 'Kaliber',     icon: '✦', col: '#ff6b9a', desc: '+5 % Schaden je Stufe', max: 5, cost: 140 },
  speed: { name: 'Servos',      icon: '»', col: '#3cff7a', desc: '+3 % Lauftempo je Stufe', max: 5, cost: 110 },
  sup:   { name: 'Kondensator', icon: '⚡', col: '#ffe14d', desc: '+8 % schnellerer Super je Stufe', max: 5, cost: 120 },
  build: { name: 'Baukit',      icon: '▣', col: '#ff9a3a', desc: 'Geschütze halten 20 % länger, +2 Schrott zum Start', max: 3, cost: 150 },
};
const PERM_IDS = Object.keys(PERM);
const permCost = (id, lv) => PERM[id].cost * (lv + 1);
const RANKS = ['Rekrut', 'Gefreiter', 'Späher', 'Kämpfer', 'Stoßtrupp', 'Veteran', 'Elite', 'Spezialist', 'Kommandant', 'Phantomjäger', 'Legende', 'Neon-Legende'];
const rankNeed = n => 400 + 250 * n;   // EP von Rang n auf n+1
// Erfolge: k = Zähler in prof.stats, n = Ziel, cr = Belohnung in Credits
const ACH = [
  { id: 'k1', name: 'Erster Treffer', desc: 'Schalte einen Gegner aus', k: 'kills', n: 1, cr: 50 },
  { id: 'k250', name: 'Kammerjäger', desc: '250 Gegner ausgeschaltet', k: 'kills', n: 250, cr: 200 },
  { id: 'k1000', name: 'Vernichter', desc: '1000 Gegner ausgeschaltet', k: 'kills', n: 1000, cr: 600 },
  { id: 'b1', name: 'Bossjäger', desc: 'Besiege einen Endboss', k: 'bosses', n: 1, cr: 200 },
  { id: 'lv5', name: 'Grenzgänger', desc: 'Schaffe alle fünf Einsätze', k: 'levels', n: 5, cr: 800 },
  { id: 's3', name: 'Perfektion', desc: 'Drei Sterne in einem Einsatz', k: 'stars3', n: 1, cr: 300 },
  { id: 'hard', name: 'Eisern', desc: 'Besiege einen Endboss auf Schwer', k: 'hard', n: 1, cr: 400 },
  { id: 'c1', name: 'Flaggenträger', desc: 'Erobere eine Flagge', k: 'captures', n: 1, cr: 150 },
  { id: 'c10', name: 'Flaggenmeister', desc: 'Erobere 10 Flaggen', k: 'captures', n: 10, cr: 400 },
  { id: 'w1', name: 'Teamsieg', desc: 'Gewinne eine Flaggenjagd', k: 'ctfWins', n: 1, cr: 250 },
  { id: 'w10', name: 'Arena-Champion', desc: 'Gewinne 10 Flaggenjagden', k: 'ctfWins', n: 10, cr: 700 },
  { id: 'bu10', name: 'Baumeister', desc: 'Baue 10 Geschütze', k: 'builds', n: 10, cr: 200 },
  { id: 'j100', name: 'Luftakrobat', desc: 'Springe 100-mal', k: 'jumps', n: 100, cr: 150 },
  { id: 'r25', name: 'Sanitäter der Herzen', desc: 'Belebe 25-mal ein Teammitglied wieder', k: 'revives', n: 25, cr: 250 },
  { id: 'st5', name: 'Unaufhaltsam', desc: 'Erreiche eine Serie ×5', k: 'streak5', n: 1, cr: 200 },
  { id: 'd7', name: 'Pflichtbewusst', desc: 'Erledige 7 Tagesaufträge', k: 'dailies', n: 7, cr: 500 },
];
const DAILY = [
  { k: 'kills', n: 60, t: 'Schalte 60 Gegner aus' }, { k: 'jumps', n: 25, t: 'Springe 25-mal' }, { k: 'builds', n: 4, t: 'Baue 4 Geschütze' },
  { k: 'captures', n: 2, t: 'Erobere 2 Flaggen' }, { k: 'revives', n: 4, t: 'Belebe 4-mal ein Teammitglied wieder' }, { k: 'bosses', n: 1, t: 'Besiege einen Endboss' },
  { k: 'ctfWins', n: 1, t: 'Gewinne eine Flaggenjagd' },
];
const DAILY_REWARD = { cr: 250, xp: 150 };

let prof = loadProfile(), sess = { xp: 0, cr: 0 }, saveT = 0;
function loadProfile() {
  let p = {}; try { p = JSON.parse(localStorage.getItem('grenzposten-profil') || '{}'); } catch {}
  p.xp = p.xp || 0; p.rank = p.rank || 0; p.credits = p.credits || 0;
  p.perm = Object.assign(Object.fromEntries(PERM_IDS.map(k => [k, 0])), p.perm);
  p.stats = p.stats || {}; p.ach = p.ach || [];
  return p;
}
function saveProfile() { clearTimeout(saveT); try { localStorage.setItem('grenzposten-profil', JSON.stringify(prof)); } catch {} }
const saveSoon = () => { clearTimeout(saveT); saveT = setTimeout(saveProfile, 1500); };
const dayNo = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
function daily() {
  const d = dayNo();
  if (!prof.daily || prof.daily.day !== d) prof.daily = { day: d, i: d % DAILY.length, p: 0, done: false };
  return prof.daily;
}
function resetSession() { sess = { xp: 0, cr: 0 }; }
// Dauerhafte Upgrades auf den Spieler-Cyborg anwenden (beim Erzeugen der Figur)
function applyPerm(u) {
  const p = prof.perm;
  u.pm = { dmg: 1 + .05 * p.dmg, speed: 1 + .03 * p.speed, sup: 1 + .08 * p.sup, build: 1 + .2 * p.build };
  u.max = u.hp = Math.round(u.max * (1 + .06 * p.hp));
  scrap.A += 2 * p.build;
}
function gainXP(n) {
  if (!(n > 0)) return;
  const cr = Math.round(n * .6);
  prof.xp += n; prof.credits += cr; sess.xp += n; sess.cr += cr;
  while (prof.xp >= rankNeed(prof.rank)) {
    prof.xp -= rankNeed(prof.rank); prof.rank++; prof.credits += 100; sess.cr += 100;
    showMsg(`Rang aufgestiegen: ${rankName()}! +100 Credits`, 2.6, 'A'); cue('upgrade');
  }
  saveSoon();
}
const rankName = (r = prof.rank) => RANKS[Math.min(r, RANKS.length - 1)] + (r >= RANKS.length ? ` ${r - RANKS.length + 2}` : '');
const XP_FOR = { kills: 4, builds: 6, jumps: 0, revives: 25, captures: 0, bosses: 300 };
function stat(k, n = 1) {
  prof.stats[k] = (prof.stats[k] || 0) + n;
  if (XP_FOR[k]) gainXP(XP_FOR[k] * n);
  const d = daily();
  if (!d.done && DAILY[d.i].k === k) {
    d.p += n;
    if (d.p >= DAILY[d.i].n) {
      d.done = true; prof.credits += DAILY_REWARD.cr; sess.cr += DAILY_REWARD.cr; gainXP(DAILY_REWARD.xp);
      prof.stats.dailies = (prof.stats.dailies || 0) + 1;
      later(.5, () => { showMsg(`Tagesauftrag erledigt! +${DAILY_REWARD.cr} Credits`, 2.6, 'A'); cue('upgrade'); });
    }
  }
  for (const a of ACH) if (!prof.ach.includes(a.id) && (prof.stats[a.k] || 0) >= a.n) {
    prof.ach.push(a.id); prof.credits += a.cr; sess.cr += a.cr;
    later(1.2 + prof.ach.length % 3 * .4, () => { showMsg(`Erfolg: ${a.name} · +${a.cr} Credits`, 2.4, 'A'); cue('streak', 3); });
  }
  saveSoon();
}
const rewardText = () => `+${sess.xp} EP, +${sess.cr} Credits · Rang ${prof.rank + 1}: ${rankName()}.`;

// ---------- Menü: Profilzeile, Werkstatt und Erfolge ----------
function profBar() {
  const el = $('prof'); if (!el) return;
  const d = daily(), D = DAILY[d.i], need = rankNeed(prof.rank);
  el.innerHTML = `<div class="pr"><b>Rang ${prof.rank + 1} · ${rankName()}</b><i><u style="width:${Math.round(prof.xp / need * 100)}%"></u></i><span>${prof.xp}/${need} EP</span><em>◈ ${prof.credits}</em></div>`
    + `<div class="pd">${d.done ? '✓' : '◎'} Tagesauftrag: ${D.t} <span>${Math.min(d.p, D.n)}/${D.n}</span> · Belohnung ${DAILY_REWARD.cr} ◈</div>`;
}
function shopList() {
  const box = $('shopList'); if (!box) return;
  const row = (icon, col, name, desc, right) => `<div class="gi"><i style="color:${col}">${icon}</i><b>${name}</b><span>${desc}</span>${right || ''}</div>`;
  let h = `<p>◈ <b>${prof.credits}</b> Credits · Rang ${prof.rank + 1}: ${rankName()}. Credits gibt es für Erfahrung, Erfolge und Tagesaufträge. Die Werkstatt verbessert deinen Cyborg dauerhaft, egal welche Klasse.</p><h3>Werkstatt</h3>`;
  h += PERM_IDS.map(id => {
    const P = PERM[id], lv = prof.perm[id], full = lv >= P.max, c = permCost(id, lv);
    return row(P.icon, P.col, `${P.name} ${'▮'.repeat(lv)}${'▯'.repeat(P.max - lv)}`, P.desc, `<button data-buy="${id}" ${full || prof.credits < c ? 'disabled' : ''}>${full ? 'voll' : c + ' ◈'}</button>`);
  }).join('');
  h += `<h3>Erfolge (${prof.ach.length}/${ACH.length})</h3>` + ACH.map(a => {
    const got = prof.ach.includes(a.id), v = Math.min(prof.stats[a.k] || 0, a.n);
    return row(got ? '★' : '☆', got ? '#ffd24a' : '#56607a', a.name, `${a.desc} · ${got ? 'geschafft' : `${v}/${a.n}`} · ${a.cr} ◈`);
  }).join('');
  box.innerHTML = h;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-buy]'); if (!b) return;
  const id = b.dataset.buy, lv = prof.perm[id], c = permCost(id, lv);
  if (lv >= PERM[id].max || prof.credits < c) return;
  prof.credits -= c; prof.perm[id]++; saveProfile(); cue('upgrade'); shopList(); profBar();
});
