// Langer Test: die Bots spielen einen ganzen Einsatz samt Boss (Spieler wird ebenfalls vom Bot gesteuert).
// Aufruf: node tools/test/lauf.js [einsatz 0–4] [max. Sekunden, Standard 900]
const { serve, launch, FAST, watchErrors } = require('./server');
const LV = +(process.argv[2] || 0), MAX = +(process.argv[3] || 900);
(async () => {
  const s = await serve(), b = await launch(), p = await b.newPage({ viewport: { width: 1000, height: 600 } }), errs = watchErrors(p);
  await p.addInitScript(FAST);
  await p.addInitScript(l => { localStorage.setItem('grenzposten-grafik', '0'); localStorage.setItem('grenzposten-koop', JSON.stringify({ level: l, cls: 'vektor', diff: 1 })); }, LV);
  await p.goto(s.url); await p.waitForTimeout(400); await p.click('#bStart');
  await p.evaluate(() => { const g = window.__grenzposten; g.player.bot = { path: [], repath: 0, see: null, react: 0, strafe: 1, strafeT: 0, cover: null, slot: 0 }; });
  const t0 = Date.now(); let last = '';
  while ((Date.now() - t0) / 1000 < MAX) {
    await p.waitForTimeout(250);
    const st = await p.evaluate(() => { const g = window.__grenzposten, hs = g.units.filter(u => u.kind === 'hero');
      hs.forEach(h => { if (!h.downed && h.hp < h.max * .5) h.hp = h.max; });   // Bots am Leben halten
      if (!g.active && g.phase === 'live') { const gy = [43, 21][g.sector]; if (gy) hs.forEach((h, i) => { h.x = 560 + i * 40; h.y = (gy - 1.5) * 40; }); }   // zum Tor schieben
      return { lv: g.level, ph: g.phase, sec: g.sector, w: g.wave, boss: g.boss ? Math.round(g.boss.hp) : '-', score: g.score }; });
    if (st.ph.startsWith('upgrade') && await p.$('#upList button')) await p.click('#upList button').catch(() => {});
    const k = `${st.lv}/${st.sec}/${st.ph}`; if (k !== last) { console.log(Math.round((Date.now() - t0) / 1000) + ' s', JSON.stringify(st)); last = k; }
    if (st.ph === 'over' || st.lv > LV) break;
  }
  console.log(errs.length ? 'Fehler:\n' + errs.slice(0, 10).join('\n') : 'keine Fehler');
  await b.close(); s.close(); process.exit(errs.length ? 1 : 0);
})();
