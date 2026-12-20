// Rendert die Tracks aus komponist.js in Chromium (OfflineAudioContext) und wandelt sie mit ffmpeg in MP3.
// Aufruf: node tools/musik/render.js [name …]   (ohne Namen: alle)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const OUT = { fabrik: 'music_lv2.mp3', kern: 'music_lv3.mp3', regen: 'music_lv4.mp3', himmel: 'music_lv5.mp3' };
const root = path.join(__dirname, '..', '..'), tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'musik-'));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.setContent('<!doctype html><title>Musik</title>');
  await p.addScriptTag({ path: path.join(__dirname, 'komponist.js') });
  const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(OUT);
  for (const n of names) {
    const t0 = Date.now();
    const res = await p.evaluate(async n => { const buf = await window.komponiere(n); const wav = window.alsWav(buf); let s = ''; for (let i = 0; i < wav.length; i += 0x8000) s += String.fromCharCode.apply(null, wav.subarray(i, i + 0x8000)); return { b64: btoa(s), meta: buf.meta }; }, n);
    const wav = path.join(tmp, n + '.wav');
    fs.writeFileSync(wav, Buffer.from(res.b64, 'base64'));
    // auf die Lautheit der übrigen Tracks bringen (-14,5 LUFS, Spitzen ≤ -1 dBTP)
    execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', wav, '-af', 'loudnorm=I=-14.5:TP=-1:LRA=9', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '160k', path.join(root, OUT[n])]);
    console.log(n, res.meta.title, res.meta.bpm + ' BPM', res.meta.seconds.toFixed(1) + ' s', ((Date.now() - t0) / 1000).toFixed(0) + ' s Rechenzeit');
  }
  await b.close();
})();
