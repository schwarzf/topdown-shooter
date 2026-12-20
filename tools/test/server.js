// Kleiner statischer Server für die Tests (ohne Abhängigkeiten). serve() → { url, close }
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.mp3': 'audio/mpeg', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.woff2': 'font/woff2', '.txt': 'text/plain' };
module.exports.serve = () => new Promise(res => {
  const srv = http.createServer((q, r) => {
    const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html'));
    if (!f.startsWith(ROOT)) { r.writeHead(403); return r.end(); }
    fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
  }).listen(0, '127.0.0.1', () => res({ url: `http://127.0.0.1:${srv.address().port}/index.html`, close: () => srv.close() }));
});
// Browser für Tests: Software-WebGL, Musik ohne Tippen erlaubt
module.exports.launch = () => require('playwright').chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--autoplay-policy=no-user-gesture-required'] });
// Zeit im Browser beschleunigen: jeder Frame ist 33 ms Spielzeit, egal wie langsam gerendert wird
module.exports.FAST = `(()=>{let T=0;performance.now=()=>T;window.requestAnimationFrame=cb=>setTimeout(()=>{T+=33;cb(T)},0);})()`;
module.exports.watchErrors = p => { const errs = []; p.on('pageerror', e => errs.push(e.message + ' @ ' + (e.stack || '').split('\n')[1])); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); }); return errs; };
