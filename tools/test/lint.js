// Prüft alle Spielskripte gemeinsam (in Ladereihenfolge aus index.html) mit ESLint:
// undefinierte Namen, ungenutzte Variablen, doppelte Schlüssel usw.
// Einmalig: npm i --no-save eslint@9 globals   Aufruf: node tools/test/lint.js
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const F = JSON.parse(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/F = (\[[^\]]*\])/)[1].replace(/'/g, '"'));
const { ESLint } = require('eslint'), globals = require('globals');
// Zuerst jede Datei einzeln auf Syntax prüfen (sonst meldet ESLint nur die Gesamtdatei)
const { execFileSync } = require('child_process');
for (const f of F) { try { execFileSync(process.execPath, ['--check', path.join(ROOT, 'js', f + '.js')], { stdio: 'pipe' }); } catch (e) { console.log(`Syntaxfehler js/${f}.js\n${String(e.stderr).split('\n').slice(0, 5).join('\n')}`); process.exit(1); } }
let src = '', map = [];
for (const f of F) { const t = fs.readFileSync(path.join(ROOT, 'js', f + '.js'), 'utf8').replace(/^'use strict';$/m, ''); map.push([src.split('\n').length, f]); src += t + '\n'; }
const where = line => { let r = map[0]; for (const m of map) if (m[0] <= line) r = m; return `js/${r[1]}.js:${line - r[0] + 1}`; };
(async () => {
  const es = new ESLint({ cwd: ROOT, overrideConfigFile: true, overrideConfig: [{ languageOptions: { ecmaVersion: 2023, sourceType: 'script', globals: { ...globals.browser, THREE: 'readonly' } },
    rules: { 'no-undef': 'error', 'no-unused-vars': ['warn', { args: 'none', caughtErrors: 'none' }], 'no-redeclare': 'error', 'no-dupe-keys': 'error', 'no-unreachable': 'error',
      'no-self-assign': 'error', 'no-dupe-else-if': 'error', 'no-duplicate-case': 'error', 'use-isnan': 'error', 'valid-typeof': 'error', 'no-unsafe-negation': 'error' } }] });
  const [r] = await es.lintText('"use strict";\n' + src, { filePath: path.join(ROOT, 'alle-skripte.js') });
  for (const m of r.messages) console.log(`${m.severity === 2 ? 'Fehler' : 'Hinweis'} ${where(m.line - 1)}  ${m.message}`);
  console.log(`${r.errorCount} Fehler, ${r.warningCount} Hinweise`); process.exit(r.errorCount ? 1 : 0);
})();
