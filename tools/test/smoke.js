// Schnelltest (~1 min): Seite laden, jeden Einsatz starten, kurz spielen, Boss-Arena betreten.
// Meldet Skriptfehler. Aufruf: node tools/test/smoke.js
const { serve, launch, FAST, watchErrors } = require('./server');
(async () => {
  const s = await serve(), b = await launch(); let bad = 0;
  for (let lv = 0; lv < 5; lv++) {
    const p = await b.newPage({ viewport: { width: 1000, height: 600 } }), errs = watchErrors(p);
    await p.addInitScript(FAST);
    await p.addInitScript(l => { localStorage.setItem('grenzposten-grafik', '0'); localStorage.setItem('grenzposten-koop', JSON.stringify({ level: l, cls: ['vektor', 'bollwerk', 'optik', 'nano', 'phantom'][l], diff: 1 })); }, lv);
    await p.goto(s.url); await p.waitForTimeout(400); await p.click('#bStart');
    await p.evaluate(() => { const g = window.__grenzposten; g.player.bot = { path: [], repath: 0, see: null, react: 0, strafe: 1, strafeT: 0, cover: null, slot: 0 }; });
    const until = async (fn, ms) => { const t = Date.now(); while (Date.now() - t < ms && !(await p.evaluate(fn))) await p.waitForTimeout(250); };
    await until(() => window.__grenzposten.score > 0, 40000);                       // erster Abschuss
    await p.evaluate(() => window.__grenzposten.startSector(2));
    await until(() => { const g = window.__grenzposten; return g.phase === 'live' && g.boss; }, 40000);   // Boss-Arena läuft
    await p.waitForTimeout(3000);
    const st = await p.evaluate(() => { const g = window.__grenzposten; return { lv: g.level, ph: g.phase, sec: g.sector, units: g.units.length, boss: !!g.boss, score: g.score }; });
    const ok = !errs.length && st.score > 0 && st.boss; bad += ok ? 0 : 1;
    console.log(ok ? '✓' : '✗', JSON.stringify(st), errs.slice(0, 3).join(' | '));
    await p.close();
  }
  await b.close(); s.close(); process.exit(bad ? 1 : 0);
})();
