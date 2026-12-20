// Grenzposten · Klang: Effekte (Aufnahmen + Synthesizer), räumliche Mischung, Ereignissignale
'use strict';

// ---------- Klang ----------
let ac = null, noise = null, master = null, rev = null;
// mainLP: Gesamtfilter (dämpft beim Ausgeschaltetsein), musicBus: Musik-Lautstärke (weicht bei Explosionen)
let mainLP = null, musicBus = null, sndSrc = null, lastSnd = {}, muffled = false, hbT = 0;
// Handy/Tablet: größerer Audiopuffer, weniger gleichzeitige Stimmen, kürzerer Hall (spart Rechenzeit, verhindert Aussetzer)
const LITE = matchMedia('(pointer: coarse)').matches;
const VOICES = LITE ? 14 : 28;
let voices = [], irBuf = null, outChain = [], probe = null, probeBuf = null;
function initAudio() {
  try {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      try { ac = new AC({ latencyHint: LITE ? 'playback' : 'interactive' }); } catch { ac = new AC(); }
      noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      // Hall: frühe Reflexionen plus dichter, links/rechts verschiedener Ausklang (Halle aus Metall)
      const L = Math.floor(ac.sampleRate * (LITE ? .7 : 1.4)); irBuf = ac.createBuffer(2, L, ac.sampleRate);
      for (let c = 0; c < 2; c++) {
        const x = irBuf.getChannelData(c);
        for (let i = 0; i < L; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / L, 3.2) * .55;
        for (const [ms, a] of [[11, .7], [19, .5], [27, .45], [41, .35], [53, .3], [71, .22]]) { const k = Math.floor(ac.sampleRate * (ms + c * 4) / 1000); x[k] += a * (Math.random() < .5 ? -1 : 1); }
      }
      buildChain();
      ac.addEventListener('statechange', () => { if (ac.state !== 'running' && ac.state !== 'closed' && !document.hidden) ac.resume().catch(() => {}); });
      setInterval(audioWatch, 1500);
    }
    if (ac.state !== 'running') ac.resume().catch(() => {});
    loadSfx();
    unlockMusic();
  } catch { ac = null; }
}
// Ausgangskette (Kompressor, Gesamtfilter, Begrenzer, Hall). Lässt sich neu aufbauen, falls sie verstummt.
function buildChain() {
  for (const n of outChain) try { n.disconnect(); } catch {}
  // Kompressor gegen Übersteuern
  master = ac.createDynamicsCompressor(); master.threshold.value = -14; master.knee.value = 10; master.ratio.value = 5;
  master.attack.value = .002; master.release.value = .15;
  // Gesamtfilter: dämpft alles, wenn du ausgeschaltet bist; Musik hat einen eigenen Bus, der bei großen Explosionen kurz nachgibt
  mainLP = ac.createBiquadFilter(); mainLP.type = 'lowpass'; mainLP.frequency.value = muffled ? 650 : 20000; mainLP.Q.value = .5;
  const out = ac.createDynamicsCompressor(); out.threshold.value = -3; out.knee.value = 2; out.ratio.value = 12; out.attack.value = .001; out.release.value = .08;
  master.connect(mainLP); mainLP.connect(out).connect(ac.destination);
  musicBus = ac.createGain(); musicBus.connect(mainLP);
  rev = ac.createConvolver(); rev.buffer = irBuf; const rlp = ac.createBiquadFilter(); rlp.type = 'lowpass'; rlp.frequency.value = 6500;
  const rg = ac.createGain(); rg.gain.value = .55; rev.connect(rlp).connect(rg).connect(master);
  probe = ac.createAnalyser(); probe.fftSize = 256; probeBuf = new Float32Array(probe.fftSize); out.connect(probe);
  outChain = [master, mainLP, out, musicBus, rev, rlp, rg, probe];
  if (typeof decks !== 'undefined') for (const d of decks) { try { d.g.disconnect(); } catch {} d.g.connect(musicBus); }
}
// Wächter: Ton wieder einschalten, wenn das System ihn angehalten hat (iOS: „interrupted“),
// und die Kette neu aufbauen, wenn ein Filter durch einen ungültigen Wert dauerhaft verstummt ist
function audioWatch() {
  if (!ac || document.hidden) return;
  if (ac.state !== 'running') { ac.resume().catch(() => {}); return; }
  probe.getFloatTimeDomainData(probeBuf);
  for (let i = 0; i < probeBuf.length; i += 8) if (!Number.isFinite(probeBuf[i])) { buildChain(); voices = []; return; }
}
// Nach Unterbrechungen (Anruf, Siri, anderer Tab) braucht iOS eine Berührung zum Fortsetzen
for (const ev of ['pointerdown', 'touchend', 'keydown']) addEventListener(ev, () => { if (ac && ac.state !== 'running' && !document.hidden) ac.resume().catch(() => {}); }, { passive: true });
// Stimmenlimit: bei viel Action werden leise, fremde Klänge weggelassen statt das Gerät zu überlasten
function voice(prio, len = .45) {
  const t = ac.currentTime;
  if (voices.length > 6) voices = voices.filter(e => e > t);
  if (voices.length >= VOICES && !prio) return false;
  if (voices.length >= VOICES * 1.5) return false;
  voices.push(t + len); return true;
}
// Aufgenommene Klänge (CC0, SFX Kit by Wyzowl), liegen in sfx/
// Dazu Kenneys Sci-Fi-Sounds (CC0): Laserschüsse, Explosionen, Metalltreffer, Kraftfelder, Zaps
const SFX = ['boom', 'boom2', 'slam', 'kill', 'thump', 'punch', 'tick', 'whoosh', 'slide', 'latch', 'ratchet', 'lock', 'static', 'interf', 'thunder', 'powerup',
  'lf0', 'lf1', 'ff0', 'ff1', 'ff2', 'thr', 'zp0', 'zp1', 'zp2', 'pd0', 'pd1', 'pd2'];
for (const k of ['ls', 'll', 'lr', 'ex', 'im']) for (let i = 0; i < 5; i++) SFX.push(k + i);
const any = (k, n) => k + Math.floor(Math.random() * n);
const sfxBuf = {};
let sfxLoading = false;
function loadSfx() {
  if (sfxLoading || !ac) return; sfxLoading = true;
  for (const n of SFX) fetch(`sfx/${n}.mp3?v=1`).then(r => r.arrayBuffer()).then(ab => new Promise((res, rej) => ac.decodeAudioData(ab, res, rej))).then(b => { sfxBuf[n] = b; }).catch(() => {});
}
function smp(name, t, vol, dest, rate = 1, len = 0) {
  const b = sfxBuf[name]; if (!b) return false;
  if (!(vol > 0) || !(rate > 0)) return true;
  const n = ac.createBufferSource(), g = ac.createGain();
  n.buffer = b; n.playbackRate.value = rate; g.gain.value = vol;
  if (len) { g.gain.setValueAtTime(vol, t + len * .7); g.gain.linearRampToValueAtTime(0, t + len); }
  n.connect(g).connect(dest); n.start(t); if (len) n.stop(t + len + .02);
  return true;
}
// Ausgang mit Lautstärke und Hallanteil
function bus(vol, wet, src = sndSrc, lp = 0) {
  const g = ac.createGain(); g.gain.value = Number.isFinite(vol) ? vol : 0;
  const v = viewUnit(); let pan = 0, d = 0;
  if (src && v && src.x != null && src !== v) { pan = Math.max(-.8, Math.min(.8, (src.x - v.x) / 620)); d = Math.hypot(src.x - v.x, src.y - v.y); }
  if (!Number.isFinite(pan) || !Number.isFinite(d)) { pan = 0; d = 0; }
  let out = g;
  if (pan) { const p = ac.createStereoPanner(); p.pan.value = pan; out = out.connect(p); }
  // Handy: kein Entfernungsfilter (spart Knoten), nur der feste Tiefpass gegen Quietschen
  const cut = Math.min(lp || 2e4, d > 260 && !LITE ? Math.max(1800, 16000 - d * 13) : 2e4);   // Entfernung dämpft, lp begrenzt zusätzlich (z. B. für Gegnerschüsse)
  if (cut < 2e4) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cut; out = out.connect(f); }
  out.connect(master);
  const wv = LITE && src && !src.isPlayer ? 0 : (wet || 0) * (1 + Math.min(1.2, d / 900));   // Handy: Hall nur für eigene und Ereignisklänge
  if (wv) { const w = ac.createGain(); w.gain.value = wv; out.connect(w).connect(rev); }
  return g;
}
// Musik kurz zurücknehmen (große Explosion, Boss)
function duckMusic(depth = .45, len = .6) {
  if (!musicBus) return; const t = ac.currentTime, g = musicBus.gain;
  g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(depth, t + .03); g.linearRampToValueAtTime(1, t + .03 + len);
}
// Alles gedämpft, solange du ausgeschaltet bist
function setMuffle(on) {
  if (!mainLP || on === muffled) return; muffled = on;
  const t = ac.currentTime; mainLP.frequency.cancelScheduledValues(t); mainLP.frequency.setTargetAtTime(on ? 650 : 20000, t, on ? .15 : .4);
}
function nz(t, len, type, f0, f1, q, vol, dest) {
  if (!(vol > 0) || !(f0 > 0) || !(f1 > 0)) return null;
  const n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  n.buffer = noise; f.type = type; f.Q.value = q;
  f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
  n.connect(f).connect(g).connect(dest); n.start(t, Math.random() * 1.2); n.stop(t + len + .02);
  return g;
}
function osc(t, type, f0, f1, len, vol, dest, att = .002, lp = 0) {
  if (!(vol > 0) || !(f0 > 0) || !(f1 > 0)) return null;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(.001, t + len);
  let src = o;
  if (lp) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; o.connect(f); src = f; }
  src.connect(g).connect(dest); o.start(t); o.stop(t + len + .02);
  return o;
}
function tone(type, f0, f1, len, vol) { osc(ac.currentTime, type, f0, f1, len, vol, bus(1, 0)); }
function vol3(src, base) {
  const v = viewUnit(), d = v ? Math.hypot(src.x - v.x, src.y - v.y) : 0;
  return Math.max(0, 1 - d / 1300) * base;
}
// Waffenklänge aus Aufnahmen; fehlt eine (noch nicht geladen), springt der Synthesizer ein
function gunSound0(kind, src) {
  const own = src && src.isPlayer, mate = !own && src && src.team === 'A';
  // Mitspieler-Bots: deutlich leiser, seltener und ohne Nebengeräusche (Wechseln, Ausweichen, Nachladen, Drohne)
  if (mate && (kind === 'switch' || kind === 'dodge' || kind === 'drone' || kind === 'overheat')) return;
  const v = vol3(src, own ? .5 : mate ? .17 : .3);
  if (v < .01) return;
  if (!own) { const k = mate ? 'mate' : 'g' + kind, tt = ac.currentTime; if (tt - (lastSnd[k] || 0) < (mate ? .11 : .05)) return; lastSnd[k] = tt; }
  if (!voice(own || kind === 'boom')) return;
  sndSrc = src;
  if (kind === 'boom') duckMusic(.55, .5);
  const t = ac.currentTime + .005, r = rnd(.95, 1.05);
  let ok = true;
  if (kind === 'rifle') {          // Pulsgewehr: kurzer Laser mit Schlag darunter
    const o = bus(v, .25);
    ok = smp(any('ls', 5), t, 1, o, .9 * r); smp('thump', t, .8, o, 1.3 * r, .2);
  } else if (kind === 'gatling') { // schnell, hell, trocken
    const o = bus(v * .6, .15);
    ok = smp(any('ls', 5), t, .9, o, 1.25 * r, .14); smp('punch', t, .6, o, 1.4 * r, .1);
  } else if (kind === 'shotgun') { // Plasma-Schrot: Explosion kurz und hoch, dazu Schlag und Nachladen
    const o = bus(v * 1.1, .35);
    ok = smp(any('ex', 5), t, 1, o, 1.5 * r, .35); smp('thump', t, 1.2, o, .85 * r, .3); smp(any('ll', 5), t, .35, o, .7, .3);
    if (own) smp('ratchet', t + .3, .6, o, 1.1);
  } else if (kind === 'rail') {    // Railgun: großer Laser, Metallknall, Bass
    const o = bus(v, .45);
    ok = smp(any('ll', 5), t, 1.1, o, .85 * r); smp(any('im', 5), t, .5, o, 1.2); smp('punch', t, 1, o, .8);
  } else if (kind === 'laser') {   // Zwillingsblaster: Retro-Laser
    const o = bus(v * .9, .2);
    ok = smp(any('lr', 5), t, 1, o, r);
  } else if (kind === 'beam') {    // Laserlanze: Kraftfeld und großer Laser zusammen
    const o = bus(v, .35);
    ok = smp(any('ff', 3), t, .9, o, 1.4 * r, .4); smp(any('ll', 5), t, .8, o, .65 * r, .45);
  } else if (kind === 'rocket') {  // Abschuss mit Triebwerk
    const o = bus(v, .3);
    ok = smp('thr', t, 1.1, o, 1.2 * r); smp('thump', t, .9, o, .8);
  } else if (kind === 'boom') {    // Explosion: Knirschen plus tiefer Donner
    const o = bus(vol3(src, .55), .5);
    ok = smp(any('ex', 5), t, 1.1, o, rnd(.85, 1)); smp(any('lf', 2), t, 1, o, rnd(.9, 1.05), 1.2);
  } else if (kind === 'tesla') {   // Zap mit elektrischem Rauschen
    const o = bus(v * .9, .3);
    ok = smp(any('zp', 3), t, .9, o, 1.3 * r, .4); smp('static', t, .6, o, 1.2, .3);
  } else if (kind === 'switch') {
    const o = bus(v * .8, .1);
    ok = smp('slide', t, .9, o, 1.3, .3); smp('latch', t + .18, 1, o, 1);
  } else if (kind === 'smg') {     // Hornisse: kurzer, hoher Laser
    const o = bus(v * .6, .15);
    ok = smp(any('lr', 5), t, .8, o, 1.35 * r, .12); smp('punch', t, .35, o, 1.6 * r, .08);
  } else if (kind === 'flame') {   // Plasmawerfer: Fauchen
    if ((src.autoSnd || 0) % 2) return;
    const o = bus(v * .7, .2);
    nz(t, .16, 'bandpass', 1400 * r, 500, .7, .9, o); ok = true;
    smp('static', t, .25, o, .7, .15);
  } else if (kind === 'ray') {     // Dauerlaser: Summen
    const o = bus(v * .5, .2);
    ok = smp(any('ff', 3), t, .6, o, 1.9 * r, .22);
  } else if (kind === 'overheat') {
    const o = bus(v, .2);
    nz(t, .5, 'highpass', 5000, 1500, .7, .6, o); ok = smp('static', t, .8, o, .8, .5);
  } else if (kind === 'dodge') {
    const o = bus(v * .8, .1);
    ok = smp('whoosh', t, .7, o, 1.6, .3);
  } else if (kind === 'drone') {
    const o = bus(v * .35, .1);
    ok = smp(any('lr', 5), t, .5, o, 1.9 * r, .08);
  } else ok = false;
  if (!ok) synthGun(kind, src);
}
function synthGun(kind, src) {
  if (!ac || ac.state !== 'running') return;
  sndSrc = src;
  const own = src && src.isPlayer, v = vol3(src, own ? .5 : .32);
  if (v < .01) return;
  const t = ac.currentTime + .005, r = rnd(.94, 1.06);
  if (kind === 'rifle') {
    const o = bus(v, .3);
    nz(t, .045, 'highpass', 4200, 1800, .8, 1.1, o);           // Knall
    nz(t, .16, 'lowpass', 3000 * r, 260, 1.2, .9, o);          // Körper
    smp('thump', t, 1.1, o, 1.25 * r, .22);                    // aufgenommener Schlag
    osc(t, 'sine', 170 * r, 48, .13, 1.2, o);                  // Druck
    osc(t, 'sawtooth', 1300 * r, 300, .05, .12, o, .001, 3000); // Puls-Anteil
  } else if (kind === 'gatling') {
    const o = bus(v * .7, .2);
    nz(t, .03, 'highpass', 4500, 2000, .8, 1, o);
    nz(t, .09, 'lowpass', 2600 * r, 300, 1, .8, o);
    smp('punch', t, .9, o, 1.3 * r, .12);
    osc(t, 'sine', 140 * r, 55, .08, 1, o);
  } else if (kind === 'shotgun') {
    const o = bus(v * 1.1, .4);
    nz(t, .06, 'highpass', 3500, 1200, .7, 1.2, o);
    nz(t, .38, 'lowpass', 2200 * r, 120, 1, 1.2, o);
    osc(t, 'sine', 115 * r, 34, .3, 1.6, o);
    osc(t, 'sawtooth', 700, 90, .18, .2, o, .001, 1500);       // Plasma-Zischen
    smp('thump', t, 1.4, o, .85 * r, .3);
    if (!smp('ratchet', t + .28, .7, o, 1.1)) { nz(t + .3, .025, 'highpass', 5000, 3000, 2, .35, o); nz(t + .4, .03, 'bandpass', 2500, 1800, 3, .4, o); }
  } else if (kind === 'rail') {
    const o = bus(v * 1.05, .5);
    osc(t, 'sine', 500, 2600, .07, .25, o, .03);               // Aufladen
    nz(t + .06, .09, 'highpass', 7000, 2200, .8, 1.2, o);      // Knall
    smp('punch', t + .06, 1.2, o, .9);
    osc(t + .06, 'sawtooth', 2600 * r, 70, .45, .45, o, .001, 5000);
    osc(t + .06, 'square', 1300 * r, 40, .3, .15, o, .001, 2500);
    osc(t + .06, 'sine', 95, 28, .35, 1.3, o);
  } else if (kind === 'laser') {
    const o = bus(v * .9, .25);
    osc(t, 'square', 1900 * r, 240, .14, .35, o, .001, 4500);
    osc(t, 'sawtooth', 1950 * r, 250, .14, .2, o, .001, 4500);
    osc(t, 'sine', 3800 * r, 900, .08, .25, o);
    nz(t, .02, 'highpass', 6000, 4000, 1, .3, o);
  } else if (kind === 'beam') {
    const o = bus(v * .9, .35);
    osc(t, 'sawtooth', 165, 120, .32, .35, o, .01, 2400);
    osc(t, 'sawtooth', 168, 122, .32, .35, o, .01, 2400);
    osc(t, 'sine', 3200 * r, 1300, .28, .25, o, .005);
    osc(t, 'square', 640 * r, 520, .3, .12, o, .005, 1800);
    nz(t, .05, 'highpass', 6000, 3000, 1, .5, o);
  } else if (kind === 'rocket') {
    const o = bus(v, .35);
    osc(t, 'sine', 130, 40, .22, 1.3, o);
    nz(t, .12, 'lowpass', 1600, 200, 1, .9, o);
    smp('thump', t, 1, o, .8);
    if (!smp('whoosh', t + .02, 1.2, o, .9)) nz(t + .02, .5, 'bandpass', 500, 2600, 1.4, .9, o);
  } else if (kind === 'boom') {
    const o = bus(vol3(src, .55), .5);
    if (smp(Math.random() < .5 ? 'boom' : 'boom2', t, 1.3, o, rnd(.9, 1.08))) { nz(t, .05, 'highpass', 3000, 1000, .7, .6, o); }
    else { nz(t, .05, 'highpass', 3000, 1000, .7, 1, o); nz(t, .9, 'lowpass', 2200, 60, .8, 1.5, o); osc(t, 'sine', 95, 26, .8, 1.8, o); }
  } else if (kind === 'tesla') {
    const o = bus(v * .9, .3), g = ac.createGain(); g.connect(o);
    for (let i = 0; i < 16; i++) g.gain.setValueAtTime(Math.random() < .55 ? rnd(.4, 1) : 0, t + i * .016);
    g.gain.setValueAtTime(0, t + .27);
    nz(t, .28, 'bandpass', 3800, 2400, 1.5, 1.4, g);           // Knistern
    smp('static', t, .9, o, 1.2, .3);
    osc(t, 'sawtooth', 110, 95, .26, .3, o, .005, 1200);       // Brummen
    osc(t, 'sine', 5200, 700, .07, .3, o);
  } else if (kind === 'switch') {
    const o = bus(v * .8, .1);
    if (smp('slide', t, .9, o, 1.3, .3)) smp('latch', t + .18, 1, o, 1);
    else { nz(t, .02, 'highpass', 3500, 2500, 2, .6, o); nz(t + .07, .03, 'bandpass', 1800, 1400, 4, .7, o); osc(t + .07, 'sine', 900, 1500, .06, .15, o); }
  }
}
function sound0(type, src) {
  const vol = vol3(src, .3);
  if (vol < .01) return;
  const t = ac.currentTime;
  sndSrc = src;
  const thr = (k, gap) => { if (t - (lastSnd[k] || 0) < gap) return true; lastSnd[k] = t; return false; };
  if (!voice(type === 9 || type === 8 || (src && (src.isPlayer || src.kind === 'boss')))) return;
  if (type === 0) { const k = src && src.team === 'A' && !src.isPlayer ? .45 : 1.4; if (thr('p0', .25)) return; if (smp('powerup', t, vol * k, bus(1, .15), 1.15, .6)) return; tone('sine', 660, 1320, .25, vol * .5); return; }   // Heilen, Power-up, Tor
  if (type === 6) { tone('square', 220, 880, .3, vol * .45); return; }         // Super
  if (type === 8) { if (smp(any('im', 5), t, .16, bus(1, 0), rnd(1.6, 1.9), .12)) return; tone('square', 1500, 900, .06, .07); return; }   // eigener Treffer: Metallklang
  if (type === 9) {                                                            // selbst getroffen: dumpfer Schlag, Rüstung klirrt
    if (thr('hurt', .09)) return;
    const o = bus(.42, .1, null);
    if (!smp('punch', t, .9, o, rnd(.62, .72), .22)) osc(t, 'sine', 140, 50, .16, .9, o);
    nz(t, .12, 'lowpass', 900, 200, 1, .7, o); smp(any('im', 5), t, .12, o, rnd(.7, .8), .1);
    return;
  }
  if (type === 11) {                                                           // Gegnerschuss: tiefer Laser
    if (thr('e', .055) || thr('e' + (src.kind || ''), .1)) return;
    // Tonhöhe höchstens 1: höher abgespielte Phaser quietschen. Tiefpass nimmt die Schärfe.
    const pr = { drone: .95, sprengling: .9, guard: .85, schuetze: .8, turret: .75, brute: .66, cannon: .6, boss: .55 }[src.kind] || .85;
    const big = pr < .7, ob = bus(1, big ? .35 : .2, src, big ? 2600 : 3400);
    if (smp(any('pd', 3), t, vol * (big ? 1.5 : 1.1), ob, pr * rnd(.97, 1.03), big ? .4 : .24)) { if (big) smp('thump', t, vol * 1.4, ob, .7); else smp('punch', t, vol * .5, ob, .9, .08); return; }
    const o = bus(vol * .7, .2, src, 2400);
    osc(t, 'square', 420, 120, .12, .3, o, .001, 1800); osc(t, 'sawtooth', 210, 70, .12, .2, o, .001, 1200);
    return;
  }
  if (type === 12) { tone('sawtooth', 90, 420, .6, vol * .6); return; }        // Sturmangriff kündigt sich an
  if (type === 7) {                                                            // Zerstörung
    if (src.kind === 'boss') { duckMusic(.25, 1.6); const o = bus(vol3(src, .6), .6); smp('slam', t, 1.4, o); smp('thunder', t + .1, .8, o); smp(any('lf', 2), t + .05, 1, o, .7); return; }
    if (src.elite || src.kind === 'brute' || src.kind === 'cannon') duckMusic(.6, .4);
    const o = bus(vol, .35); if (smp(any('ex', 5), t, 1.1, o, rnd(.9, 1.1))) { smp('kill', t, .8, o, 1, .6); return; } if (!smp('kill', t, 1.2, o, rnd(.95, 1.1), .8)) gunSound('boom', src); return;
  }
  const o = bus(vol, .3);
  nz(t, .2, 'lowpass', 1500, 150, 1, 1, o);
}

// Ereignisklänge: Rückmeldung für Abschüsse, Serien, Wellen, Tore, Wiederbeleben
const NOTE = m => 440 * Math.pow(2, (m - 69) / 12);
function cue0(name, arg) {
  if (!voice(true)) return;
  const t = ac.currentTime + .005; sndSrc = null;
  const o = bus(.3, .2, null), note = (m, at, len, v = .35, type = 'triangle') => osc(t + at, type, NOTE(m), NOTE(m) * 1.002, len, v, o, .004);
  if (name === 'kill') { note(84, 0, .07, .18, 'square'); note(91, .05, .12, .16, 'square'); smp('tick', t, .5, o, 1.6); }
  else if (name === 'streak') { const n = Math.min(arg, 5); for (let i = 0; i < n + 1; i++) note([72, 76, 79, 84, 88, 91][i], i * .055, .16, .3, 'sawtooth'); smp('powerup', t + n * .055, .5, o, 1.4, .4); }
  else if (name === 'wave') { for (let i = 0; i < 2; i++) { note(76, i * .32, .14, .22, 'square'); note(81, i * .32 + .15, .14, .22, 'square'); } }
  else if (name === 'elite') { const b = bus(.35, .4, null); osc(t, 'sawtooth', 98, 92, .8, .5, b, .05, 900); osc(t, 'sawtooth', 147, 139, .8, .35, b, .05, 900); smp('interf', t, .5, b, .8, .6); }
  else if (name === 'gate') { const b = bus(.45, .45, arg); smp('slam', t, .8, b, .9); smp('latch', t + .12, .8, b, .8); osc(t + .1, 'sine', 220, 660, .7, .3, b, .2); }
  else if (name === 'revive') { [67, 71, 74, 79].forEach((m, i) => note(m, i * .07, .35, .22, 'sine')); smp('powerup', t, .4, o, 1.3, .5); }
  else if (name === 'down') { const b = bus(.4, .5, null); osc(t, 'sawtooth', 220, 55, .9, .35, b, .01, 1200); smp('thump', t, 1, b, .6); }
  else if (name === 'boss') { duckMusic(.3, 2); const b = bus(.6, .6, null); smp('thunder', t, 1, b, .8); osc(t, 'sawtooth', 55, 41, 2, .5, b, .4, 400); osc(t, 'sawtooth', 82, 61, 2, .35, b, .4, 500); }
  else if (name === 'pickup') { const m = { dmg: 76, speed: 81, shield: 72, rapid: 79, heal: 84 }[arg] || 79; note(m, 0, .12, .25, 'square'); note(m + 7, .07, .12, .22, 'square'); note(m + 12, .14, .25, .22, 'triangle'); }
  else if (name === 'upgrade') { [60, 64, 67, 72, 76].forEach((m, i) => note(m + 12, i * .04, .6, .14, 'sawtooth')); smp('powerup', t, .6, o, 1, .7); }
  else if (name === 'ui') { note(88, 0, .04, .12, 'square'); }
  else if (name === 'heart') { const b = bus(.5, 0, null); osc(t, 'sine', 62, 38, .16, .9, b, .005); osc(t + .2, 'sine', 55, 36, .14, .6, b, .005); }
}

// Öffentliche Einstiege: ein Fehler im Klang darf nie das Spiel anhalten
function gunSound(kind, src) { if (ac && ac.state === 'running') try { gunSound0(kind, src); } catch { /* Klang auslassen */ } }
function sound(type, src) { if (ac && ac.state === 'running') try { sound0(type, src); } catch { /* Klang auslassen */ } }
function cue(name, arg) { if (ac && ac.state === 'running') try { cue0(name, arg); } catch { /* Klang auslassen */ } }
