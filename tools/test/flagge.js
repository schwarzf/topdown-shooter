// Test der Flaggenjagd: Bots spielen eine ganze Partie (der Spieler wird ebenfalls vom Bot gesteuert).
// Aufruf: node tools/test/flagge.js [max. Sekunden, Standard 600]
const { serve, launch, FAST, watchErrors } = require('./server');
const MAX = +(process.argv[2] || 600);
(async () => {
  const s = await serve(), b = await launch(), p = await b.newPage({ viewport: { width: 480, height: 300 } }), errs = watchErrors(p);
  await p.addInitScript(FAST);
  await p.addInitScript(() => { localStorage.setItem('grenzposten-grafik', '0'); localStorage.setItem('grenzposten-koop', JSON.stringify({ level: 0, cls: 'vektor', diff: 1, mode: 'ctf' })); });
  await p.goto(s.url); await p.waitForTimeout(400); await p.click('#bStart');
  await p.evaluate(() => { const g = window.__grenzposten; g.player.bot = { path: [], repath: 0, see: null, react: 0, strafe: 1, strafeT: 0, cover: null, slot: 0, dodgeT: 0, role: 'att' }; });
  const t0 = Date.now(); let last = '';
  while ((Date.now() - t0) / 1000 < MAX) {
    await p.waitForTimeout(500);
    const st = await p.evaluate(() => { const g = window.__grenzposten, c = g.ctf;
      return { ph: g.phase, mode: g.mode, A: c && c.score.A, B: c && c.score.B, fa: c && (c.flags.A.carrier ? c.flags.A.carrier.name : c.flags.A.home ? 'home' : 'drop'), fb: c && (c.flags.B.carrier ? c.flags.B.carrier.name : c.flags.B.home ? 'home' : 'drop'),
        down: g.units.filter(u => u.downed).length, sentries: g.units.filter(u => u.kind === 'sentry').length, scrap: JSON.stringify(g.scrap), t: Math.round(g.now) }; });
    const k = `${st.ph}/${st.A}:${st.B}/${st.fa}/${st.fb}`; if (k !== last || process.env.V) { console.log(Math.round((Date.now() - t0) / 1000) + ' s', JSON.stringify(st)); last = k; }
    if (st.ph === 'over') { console.log(await p.textContent('#overP')); break; }
  }
  console.log(errs.length ? 'Fehler:\n' + errs.slice(0, 10).join('\n') : 'keine Fehler');
  await b.close(); s.close(); process.exit(errs.length ? 1 : 0);
})();
