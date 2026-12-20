/**
 * Komponist für Grenzposten: eigene Hardstyle-Tracks, komplett per Web Audio
 * synthetisiert (keine Samples, kein KI-Modell). Jeder Track ist als Ereignis-
 * liste in Takten beschrieben und wird in einem OfflineAudioContext gerendert.
 *
 * Bausteine: verzerrte Hardstyle-Kick mit Tonhöhen-Hüllkurve, Reverse-Bass auf
 * dem Offbeat (der „Tok“), Supersaw-Lead mit Stereo-Stimmen, Screech-Lead mit
 * Filter-LFO, Arpeggio, Pad, Clap, Hi-Hats, Snare-Rolls, Riser und Impacts,
 * künstlicher Hall (Faltung mit erzeugter Impulsantwort) und Ping-Pong-Echo.
 *
 * Verwendung im Browser: window.komponiere(name) → Promise<AudioBuffer>,
 * window.alsWav(buffer) → Uint8Array (16 Bit PCM). tools/musik/render.js
 * ruft das per Playwright auf und wandelt das Ergebnis in MP3.
 */
(function (global) {
  'use strict';
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

  // Akkorde relativ zum Grundton (natürliches Moll): Stufe → Intervalle
  const DEG = { i: [0, 3, 7], III: [3, 7, 10], iv: [5, 8, 12], v: [7, 10, 14], VI: [8, 12, 15], VII: [10, 14, 17], ii0: [2, 5, 8], V: [7, 11, 14] };
  const ROOT = { i: 0, III: 3, iv: 5, v: 7, VI: 8, VII: 10, ii0: 2, V: 7 };

  // ---------- Die Tracks ----------
  // key: MIDI-Grundton (Bass-Oktave), prog: Akkordfolge (1 Takt je Akkord),
  // lead: Motiv als [Achtel-Start, Länge in Achteln, Stufe in der Tonleiter] über 4 Takte,
  // style: steuert Klangfarben und welche Elemente in welchem Teil spielen.
  const TRACKS = {
    // Einsatz 2, Datenfabrik: mechanisch, metallisch, Screech im zweiten Drop
    fabrik: {
      title: 'Assembly Line Riot', bpm: 152, key: 33, seed: 3,   // A
      prog: ['i', 'VI', 'III', 'VII'],
      lead: [[0, 2, 7], [2, 1, 9], [3, 1, 7], [4, 2, 11], [6, 2, 9], [8, 3, 7], [11, 1, 6], [12, 2, 4], [14, 2, 6],
             [16, 2, 7], [18, 1, 9], [19, 1, 11], [20, 2, 14], [22, 2, 11], [24, 4, 9], [28, 2, 7], [30, 2, 6]],
      style: { screech: true, metal: true, arpSpeed: 4, saw: 0.9, cut: 5200, rev: 0.22, kickDrive: 9 },
    },
    // Einsatz 3, Der Kern: dunkler Rawstyle, tiefer, langsamer Aufbau, schwerer Kick
    kern: {
      title: 'Core Meltdown', bpm: 150, key: 30, seed: 7,   // F#
      prog: ['i', 'i', 'VI', 'v'],
      lead: [[0, 3, 7], [3, 1, 8], [4, 4, 7], [8, 2, 5], [10, 2, 3], [12, 4, 4],
             [16, 3, 7], [19, 1, 8], [20, 2, 10], [22, 2, 8], [24, 3, 7], [27, 1, 5], [28, 4, 4]],
      style: { screech: true, metal: false, raw: true, arpSpeed: 2, saw: 0.75, cut: 3800, rev: 0.3, kickDrive: 14 },
    },
    // Einsatz 4, Regenviertel: euphorischer, mit Synthwave-Arpeggio und Glocken im Break
    regen: {
      title: 'Neon Rain', bpm: 150, key: 36, seed: 11,   // C
      prog: ['VI', 'VII', 'i', 'i'],
      lead: [[0, 2, 9], [2, 2, 11], [4, 3, 12], [7, 1, 11], [8, 2, 9], [10, 2, 7], [12, 4, 9],
             [16, 2, 9], [18, 2, 11], [20, 3, 12], [23, 1, 14], [24, 4, 16], [28, 2, 14], [30, 2, 12]],
      style: { screech: false, bells: true, arpSpeed: 4, saw: 1, cut: 6500, rev: 0.34, kickDrive: 8, euphoric: true },
    },
    // Einsatz 5, Himmelsturm: schneller, episch, Rückung im zweiten Drop
    himmel: {
      title: 'Skybreaker', bpm: 158, key: 35, seed: 17,   // H
      prog: ['i', 'VII', 'VI', 'VII'],
      lead: [[0, 1, 7], [1, 1, 9], [2, 2, 11], [4, 2, 14], [6, 2, 11], [8, 2, 12], [10, 2, 11], [12, 4, 9],
             [16, 1, 7], [17, 1, 9], [18, 2, 11], [20, 2, 14], [22, 2, 16], [24, 3, 14], [27, 1, 12], [28, 4, 11]],
      style: { screech: true, epic: true, arpSpeed: 4, saw: 1, cut: 7000, rev: 0.3, kickDrive: 10, lift: true },
    },
  };
  // Aufbau (Takte). Der Track endet auf einem Aufbau, der beim Schleifen nahtlos in den Anfang zurückfällt.
  const FORM = [
    { n: 'intro', bars: 8 }, { n: 'drop1', bars: 16 }, { n: 'break', bars: 8 },
    { n: 'build', bars: 8 }, { n: 'drop2', bars: 16 }, { n: 'tail', bars: 8 },
  ];

  const SCALE = [0, 2, 3, 5, 7, 8, 10];   // natürliches Moll
  const deg2midi = (key, d) => key + SCALE[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7);

  function rng(seed) { let s = seed * 9301 + 49297; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

  function tanhCurve(drive, ceil = 1) {
    const n = 4096, c = new Float32Array(n), norm = Math.tanh(drive);
    for (let i = 0; i < n; i++) c[i] = Math.tanh((i / (n - 1) * 2 - 1) * drive) / norm * ceil;
    return c;
  }
  function noiseBuf(ctx, sec, seed) {
    const n = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(2, n, ctx.sampleRate), r = rng(seed);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = r() * 2 - 1; }
    return b;
  }
  function impulse(ctx, sec, decay, seed) {
    const n = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(2, n, ctx.sampleRate), r = rng(seed);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      for (let i = 0; i < n; i++) { const t = i / n; d[i] = (r() * 2 - 1) * Math.pow(1 - t, decay) * (i < 400 ? i / 400 : 1); }
    }
    return b;
  }

  async function komponiere(name, opts = {}) {
    const T = TRACKS[name]; if (!T) throw new Error('Unbekannter Track: ' + name);
    const S = T.style, beat = 60 / T.bpm, bar = beat * 4;
    let start = 0; const sec = {}; for (const f of FORM) { sec[f.n] = { start, bars: f.bars }; start += f.bars; }
    const totalBars = start, dur = totalBars * bar;
    const SR = opts.sampleRate || 44100;
    // Hall- und Echofahnen werden ans Ende gerendert und dann auf den Anfang gefaltet (nahtlose Schleife)
    const tailSec = 3;
    const ctx = new OfflineAudioContext(2, Math.ceil((dur + tailSec) * SR), SR);
    const R = rng(T.seed);

    // ---------- Mischpult ----------
    const master = ctx.createGain(); master.gain.value = 0.8;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.12; comp.knee.value = 6;
    const lim = ctx.createWaveShaper(); lim.curve = tanhCurve(1.3, 0.97); lim.oversample = '4x';
    const air = ctx.createBiquadFilter(); air.type = 'highshelf'; air.frequency.value = 5000; air.gain.value = 7;
    const mud = ctx.createBiquadFilter(); mud.type = 'peaking'; mud.frequency.value = 320; mud.Q.value = 1; mud.gain.value = -3;
    master.connect(mud).connect(air).connect(comp).connect(lim).connect(ctx.destination);
    const bus = (v, dest = master) => { const g = ctx.createGain(); g.gain.value = v; g.connect(dest); return g; };
    // Sidechain: alles außer Kick wird bei jedem Kick kurz weggedrückt
    const duck = ctx.createGain(); duck.connect(master);
    const verb = ctx.createConvolver(); verb.buffer = impulse(ctx, 2.6, 3.2, T.seed + 1);
    const verbHP = ctx.createBiquadFilter(); verbHP.type = 'highpass'; verbHP.frequency.value = 350;
    verbHP.connect(verb); verb.connect(bus(1, duck));
    const verbSend = v => bus(v, verbHP);
    // Ping-Pong-Echo im Achteltakt (punktiert)
    const dl = ctx.createDelay(2), dr = ctx.createDelay(2), fb = ctx.createGain(), dlp = ctx.createBiquadFilter();
    dl.delayTime.value = beat * 0.75; dr.delayTime.value = beat * 0.75; fb.gain.value = 0.38; dlp.type = 'lowpass'; dlp.frequency.value = 4200;
    const pl = ctx.createStereoPanner(), pr = ctx.createStereoPanner(); pl.pan.value = -0.7; pr.pan.value = 0.7;
    dl.connect(pl).connect(duck); dl.connect(dr); dr.connect(pr).connect(duck); dr.connect(dlp).connect(fb).connect(dl);
    const echoSend = v => bus(v, dl);

    const kickBus = bus(0.8), bassBus = bus(0.5, duck), leadBus = bus(0.5 * S.saw, duck), padBus = bus(0.13, duck),
      arpBus = bus(0.14, duck), drumBus = bus(0.6), screechBus = bus(0.2, duck), fxBus = bus(0.3, duck), bellBus = bus(0.18, duck);
    const kickDrive = ctx.createWaveShaper(); kickDrive.curve = tanhCurve(S.kickDrive, 1); kickDrive.oversample = '4x';
    const kickLP = ctx.createBiquadFilter(); kickLP.type = 'lowpass'; kickLP.frequency.value = 6500;
    kickDrive.connect(kickLP).connect(kickBus);
    const bassDrive = ctx.createWaveShaper(); bassDrive.curve = tanhCurve(6, 1); bassDrive.oversample = '2x';
    const bassLP = ctx.createBiquadFilter(); bassLP.type = 'lowpass'; bassLP.frequency.value = 2400; bassLP.Q.value = 1.2;
    bassDrive.connect(bassLP).connect(bassBus);
    const scrDrive = ctx.createWaveShaper(); scrDrive.curve = tanhCurve(8, 1); scrDrive.oversample = '2x';
    const scrHP = ctx.createBiquadFilter(); scrHP.type = 'highpass'; scrHP.frequency.value = 300;
    scrDrive.connect(scrHP).connect(screechBus); scrHP.connect(verbSend(0.25));
    const noise = noiseBuf(ctx, 2, T.seed + 5);

    // ---------- Instrumente ----------
    const env = (p, t, a, peak, h, r) => { p.setValueAtTime(0.0001, t); p.exponentialRampToValueAtTime(peak, t + a); p.setValueAtTime(peak, t + a + h); p.exponentialRampToValueAtTime(0.0001, t + a + h + r); };
    function osc(type, f, t, len, dest, det = 0) { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = det; o.connect(dest); o.start(t); o.stop(t + len); return o; }
    function noiseHit(t, vol, type, f, len, dest, q = 1, pan = 0) {
      const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(), p = ctx.createStereoPanner();
      s.buffer = noise; fl.type = type; fl.frequency.value = f; fl.Q.value = q; p.pan.value = pan;
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      s.connect(fl).connect(g).connect(p).connect(dest); s.start(t, (t * 0.37) % 1.5); s.stop(t + len + 0.02);
      return g;
    }
    function sidechain(t, depth = 0.25) {
      duck.gain.cancelScheduledValues(t); duck.gain.setValueAtTime(depth, t);
      duck.gain.linearRampToValueAtTime(0.85, t + beat * 0.45); duck.gain.linearRampToValueAtTime(1, t + beat * 0.95);
    }
    // Hardstyle-Kick: Klick, Punch mit fallender Tonhöhe, verzerrter Schwanz
    function kick(t, v = 1, tailNote = T.key + 12) {
      const o = ctx.createOscillator(), g = ctx.createGain(), tail = mtof(tailNote - 24);
      o.type = 'sine';
      o.frequency.setValueAtTime(420, t); o.frequency.exponentialRampToValueAtTime(110, t + 0.025);
      o.frequency.exponentialRampToValueAtTime(tail * 1.25, t + 0.07); o.frequency.exponentialRampToValueAtTime(tail, t + 0.16);
      g.gain.setValueAtTime(v, t); g.gain.setValueAtTime(v * 0.9, t + 0.12); g.gain.exponentialRampToValueAtTime(0.0001, t + beat * 0.92);
      o.connect(g).connect(kickDrive); o.start(t); o.stop(t + beat);
      noiseHit(t, 0.5 * v, 'highpass', 2500, 0.015, kickBus);
      sidechain(t, S.raw ? 0.12 : 0.22);
    }
    function softKick(t, v = 0.7) {   // ruhiger Kick für Intro und Break (unverzerrt, kurz)
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.1);
      g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      o.connect(g).connect(kickBus); o.start(t); o.stop(t + 0.4); sidechain(t, 0.5);
    }
    // Reverse-Bass: auf dem Offbeat anschwellend, verzerrt, endet hart vor dem nächsten Kick
    function revBass(t, midi, v = 1) {
      const g = ctx.createGain(), len = beat * 0.5;
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + len * 0.85); g.gain.linearRampToValueAtTime(0.0001, t + len * 0.98);
      osc('sawtooth', mtof(midi), t, len, g, -6); osc('sawtooth', mtof(midi), t, len, g, 6); osc('sine', mtof(midi - 12), t, len, g);
      g.connect(bassDrive);
    }
    function rollingBass(t, midi, v = 0.8) {   // Achtelbass für Intro/Tail ohne harten Kick
      const g = ctx.createGain(), f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(220, t + beat * 0.45);
      env(g.gain, t, 0.005, v, beat * 0.2, beat * 0.2);
      osc('sawtooth', mtof(midi), t, beat * 0.5, f); f.connect(g).connect(bassBus);
    }
    function supersaw(t, midi, len, v, cut, pan = 0, sendR = 0.25, sendE = 0.12) {
      const f = ctx.createBiquadFilter(), g = ctx.createGain(), p = ctx.createStereoPanner(); p.pan.value = pan;
      f.type = 'lowpass'; f.Q.value = 0.7; f.frequency.setValueAtTime(Math.min(16000, cut * 1.6), t); f.frequency.exponentialRampToValueAtTime(cut * 0.8, t + len);
      env(g.gain, t, 0.006, v, Math.max(0.01, len - 0.06), 0.09);
      const voices = [-24, -12, -5, 0, 5, 12, 24];
      voices.forEach((c, i) => { const vp = ctx.createStereoPanner(); vp.pan.value = (i / (voices.length - 1) * 2 - 1) * 0.8; vp.connect(f); osc('sawtooth', mtof(midi), t, len + 0.2, vp, c + (R() - 0.5) * 3); });
      osc('sawtooth', mtof(midi - 12), t, len + 0.2, f, 0);
      f.connect(g).connect(p).connect(leadBus); g.connect(verbSend(sendR)); g.connect(echoSend(sendE));
    }
    function screech(t, midi, len, v = 1) {   // „Screech“: verzerrter Rechteck mit wanderndem Bandpass
      const f = ctx.createBiquadFilter(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain();
      f.type = 'bandpass'; f.Q.value = 6; f.frequency.value = 1400;
      l.frequency.value = T.bpm / 60 * 2; lg.gain.value = 900; l.connect(lg).connect(f.frequency); l.start(t); l.stop(t + len + 0.1);
      env(g.gain, t, 0.01, v, len * 0.8, 0.06);
      const o = osc('square', mtof(midi), t, len + 0.1, f, 0);
      o.frequency.setValueAtTime(mtof(midi + 7), t); o.frequency.exponentialRampToValueAtTime(mtof(midi), t + 0.08);
      osc('sawtooth', mtof(midi + 0.15), t, len + 0.1, f, 0);
      f.connect(g).connect(scrDrive);
    }
    function pad(t, notes, len, v, cut = 1800) {
      const f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = 'lowpass'; f.frequency.value = cut;
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.4); g.gain.setValueAtTime(v, t + len - 0.2); g.gain.linearRampToValueAtTime(0.0001, t + len + 0.6);
      notes.forEach((m, i) => { const p = ctx.createStereoPanner(); p.pan.value = i % 2 ? 0.5 : -0.5; p.connect(f); osc('sawtooth', mtof(m), t, len + 0.7, p, -8); osc('sawtooth', mtof(m), t, len + 0.7, p, 8); });
      f.connect(g).connect(padBus); g.connect(verbSend(0.6));
    }
    function pluck(t, midi, v, cut, pan = 0) {
      const f = ctx.createBiquadFilter(), g = ctx.createGain(), p = ctx.createStereoPanner(); p.pan.value = pan;
      f.type = 'lowpass'; f.Q.value = 6; f.frequency.setValueAtTime(cut, t); f.frequency.exponentialRampToValueAtTime(300, t + 0.18);
      env(g.gain, t, 0.002, v, 0.02, 0.14);
      osc('square', mtof(midi), t, 0.3, f, -5); osc('sawtooth', mtof(midi), t, 0.3, f, 5);
      f.connect(g).connect(p).connect(arpBus); g.connect(echoSend(0.3));
    }
    function bell(t, midi, v) {
      [1, 2.76, 5.4, 8.9].forEach((r, i) => { const g = ctx.createGain(); env(g.gain, t, 0.002, v / (1 + i * 1.6), 0.01, 1.6 / (1 + i)); osc('sine', mtof(midi) * r, t, 2.2, g); g.connect(bellBus); g.connect(verbSend(0.5)); });
    }
    function clap(t, v = 1) {
      [0, 0.011, 0.022].forEach((d, i) => noiseHit(t + d, 0.55 * v * (i === 2 ? 1 : 0.6), 'bandpass', 1700, i === 2 ? 0.22 : 0.02, drumBus, 1.3));
      noiseHit(t + 0.022, 0.25 * v, 'highpass', 5000, 0.12, drumBus);
      const g = noiseHit(t + 0.022, 0.18 * v, 'bandpass', 1800, 0.3, verbSend(1), 1);
    }
    const hat = (t, v, open) => noiseHit(t, (open ? 0.5 : 0.4) * v, 'highpass', open ? 7000 : 9000, open ? 0.18 : 0.04, drumBus, 0.8, (R() - 0.5) * 0.5);
    const snare = (t, v) => { noiseHit(t, 0.4 * v, 'bandpass', 2200, 0.12, drumBus, 0.9); noiseHit(t, 0.15 * v, 'highpass', 5000, 0.06, drumBus); };
    function metal(t, v) {   // Metallschlag (Fabrik): inharmonische Rechtecke mit Bandpass
      const f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = 'bandpass'; f.frequency.value = 3200; f.Q.value = 3;
      env(g.gain, t, 0.001, v, 0.01, 0.25);
      [263, 400, 527, 845, 1120].forEach(fq => osc('square', fq, t, 0.4, f)); f.connect(g).connect(drumBus); g.connect(verbSend(0.4));
    }
    function riser(t, len, v = 0.5) {
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; s.loop = true;
      f.type = 'bandpass'; f.Q.value = 2; f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(9000, t + len);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + len); g.gain.linearRampToValueAtTime(0.0001, t + len + 0.05);
      s.connect(f).connect(g).connect(fxBus); g.connect(verbSend(0.4)); s.start(t); s.stop(t + len + 0.1);
      const o = ctx.createOscillator(), og = ctx.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(mtof(T.key + 24), t); o.frequency.exponentialRampToValueAtTime(mtof(T.key + 48), t + len);
      og.gain.setValueAtTime(0.0001, t); og.gain.exponentialRampToValueAtTime(v * 0.15, t + len); og.gain.linearRampToValueAtTime(0.0001, t + len + 0.05);
      o.connect(og).connect(fxBus); o.start(t); o.stop(t + len + 0.1);
    }
    function impact(t, v = 1) {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(28, t + 1.2);
      g.gain.setValueAtTime(v * 0.9, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6); o.connect(g).connect(kickBus); o.start(t); o.stop(t + 1.7);
      noiseHit(t, 0.5 * v, 'lowpass', 1800, 1.4, verbSend(1.2));
      noiseHit(t, 0.4 * v, 'highpass', 3000, 0.4, drumBus);
    }

    // ---------- Arrangement ----------
    const B = (s, b, beatOff = 0) => (sec[s].start + b) * bar + beatOff * beat;
    const chordAt = b => T.prog[b % T.prog.length];
    const lift = s => (S.lift && s === 'drop2' ? 2 : 0);   // Rückung um einen Ganzton im zweiten Drop
    const chordNotes = (c, sh) => DEG[c].map(i => T.key + 36 + i + sh);
    const bassNote = (c, sh) => T.key + 12 + ROOT[c] + sh;

    for (const f of FORM) {
      const s = f.n;
      for (let b = 0; b < f.bars; b++) {
        const t = B(s, b), c = chordAt(b), sh = lift(s), last4 = b >= f.bars - 4, lastBar = b === f.bars - 1;
        const drop = s === 'drop1' || s === 'drop2';
        // Drums
        if (drop) {
          for (let k = 0; k < 4; k++) { if (!(lastBar && k === 3)) kick(t + k * beat, 1, bassNote(c, sh) + 12); revBass(t + (k + 0.5) * beat, bassNote(c, sh), 0.9); }
          clap(t + beat); clap(t + 3 * beat);
          for (let k = 0; k < 4; k++) { hat(t + (k + 0.5) * beat, 1, true); hat(t + (k + 0.25) * beat, 0.5); hat(t + (k + 0.75) * beat, 0.5); }
          if (S.metal && b % 2 === 1) metal(t + 3.5 * beat, 0.25);
          if (b % 8 === 0) impact(t, b === 0 ? 1 : 0.5);
        } else if (s === 'intro' || s === 'tail') {
          const k4 = s === 'intro' ? b >= 4 : b < 6;
          for (let k = 0; k < 4; k++) {
            if (k4) { kick(t + k * beat, 0.75, bassNote(c, 0) + 12); if (s === 'tail') revBass(t + (k + 0.5) * beat, bassNote(c, 0), 0.55); }
            else softKick(t + k * beat, 0.6);
            hat(t + (k + 0.5) * beat, 0.7, false);
            if (!k4) rollingBass(t + (k + 0.5) * beat, bassNote(c, 0), 0.5);
          }
          if (b % 2 === 1) clap(t + 3 * beat, 0.6);
          if (S.metal && b % 4 === 3) metal(t + 2.5 * beat, 0.2);
        } else if (s === 'build') {
          // Snare-Roll, der sich verdichtet: Viertel → Achtel → Sechzehntel → Zweiunddreißigstel
          const div = b < 2 ? 1 : b < 4 ? 2 : b < 6 ? 4 : 8;
          for (let k = 0; k < 4 * div; k++) snare(t + k * beat / div, 0.3 + 0.7 * (b + k / (4 * div)) / f.bars);
          for (let k = 0; k < 4; k++) softKick(t + k * beat, b < 6 ? 0.5 : 0);
        }
        // Harmonie
        if (s === 'break' || s === 'build') pad(t, chordNotes(c, 0), bar, s === 'break' ? 0.5 : 0.45, s === 'build' ? 900 + 4000 * b / f.bars : 2200);
        if (s === 'intro') pad(t, chordNotes(c, 0), bar, 0.4, 600 + 1600 * b / f.bars);
        if (drop) pad(t, chordNotes(c, sh), bar, 0.28, 2400);
        // Arpeggio
        if (s === 'intro' || s === 'break' || (s === 'drop1' && S.euphoric) || s === 'tail') {
          const notes = chordNotes(c, s === 'tail' ? 0 : sh), n = 4 * S.arpSpeed;
          const cutA = s === 'intro' ? 800 + 3000 * b / f.bars : s === 'tail' ? 2500 - 1500 * b / f.bars : 3200;
          for (let k = 0; k < n; k++) pluck(t + k * beat * 4 / n, notes[k % 3] + 12 + (k % 6 > 2 ? 12 : 0), s === 'drop1' ? 0.35 : 0.6, cutA, k % 2 ? 0.35 : -0.35);
        }
        if (S.bells && s === 'break' && b % 2 === 0) bell(t, chordNotes(c, 0)[2] + 24, 0.5);
        // Lead: Motiv über 4 Takte
        const leadOn = drop || (s === 'break' && b >= 4) || (s === 'build' && b >= 4);
        if (leadOn) {
          const part = b % 4, oct = s === 'drop2' ? 12 : 0, quiet = s === 'break' ? 0.45 : s === 'build' ? 0.35 : 1;
          for (const [st, ln, d] of T.lead) {
            if (Math.floor(st / 8) !== part) continue;
            const tt = t + (st % 8) * beat / 2, len = ln * beat / 2 * 0.95, m = deg2midi(T.key + 36, d) + sh + oct;
            if (s === 'build' && (st % 2)) continue;
            const cut = s === 'build' ? 1200 + 2500 * b / f.bars : S.cut;
            supersaw(tt, m, len, 0.55 * quiet, cut, 0, s === 'break' ? 0.5 : 0.25, s === 'break' ? 0.25 : 0.12);
            if (drop) supersaw(tt, m + 12, len, 0.18, S.cut * 1.2, 0, 0.2, 0.05);
          }
        }
        // Screech: im zweiten Drop jede zweite Phrase als Antwort
        if (S.screech && s === 'drop2' && b % 4 >= 2) {
          const m = bassNote(c, sh) + 36;
          [0, 0.75, 1.5, 2.5, 3].forEach((o, i) => screech(t + o * beat, m + (i === 3 ? 3 : 0), beat * (i === 2 ? 0.9 : 0.6), 0.7));
        }
        // Übergänge
        if (lastBar && (s === 'intro' || s === 'build' || s === 'tail')) riser(t, bar, s === 'build' ? 0.6 : 0.35);
        if (s === 'build' && b === 0) riser(t, bar * 8, 0.35);
      }
    }
    const buf = await ctx.startRendering();
    // Fahnen hinter dem Ende auf den Anfang addieren: so klingt der Übergang beim Schleifen natürlich
    const N = Math.round(dur * SR), out = new AudioBuffer({ length: N, numberOfChannels: 2, sampleRate: SR });
    for (let c = 0; c < 2; c++) {
      const src = buf.getChannelData(c), dst = out.getChannelData(c);
      dst.set(src.subarray(0, N));
      for (let i = 0; i < src.length - N; i++) dst[i] += src[N + i];
    }
    out.meta = { title: T.title, bpm: T.bpm, bars: totalBars, seconds: dur };
    return out;
  }

  function alsWav(buf) {
    const n = buf.length, ch = buf.numberOfChannels, sr = buf.sampleRate, data = new DataView(new ArrayBuffer(44 + n * ch * 2));
    const w = (o, s) => { for (let i = 0; i < s.length; i++) data.setUint8(o + i, s.charCodeAt(i)); };
    w(0, 'RIFF'); data.setUint32(4, 36 + n * ch * 2, true); w(8, 'WAVE'); w(12, 'fmt '); data.setUint32(16, 16, true); data.setUint16(20, 1, true);
    data.setUint16(22, ch, true); data.setUint32(24, sr, true); data.setUint32(28, sr * ch * 2, true); data.setUint16(32, ch * 2, true); data.setUint16(34, 16, true);
    w(36, 'data'); data.setUint32(40, n * ch * 2, true);
    const chans = [...Array(ch)].map((_, c) => buf.getChannelData(c));
    let o = 44; for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++) { const v = Math.max(-1, Math.min(1, chans[c][i])); data.setInt16(o, v < 0 ? v * 0x8000 : v * 0x7fff, true); o += 2; }
    return new Uint8Array(data.buffer);
  }

  global.komponiere = komponiere; global.alsWav = alsWav; global.MUSIK_TRACKS = TRACKS;
})(typeof window !== 'undefined' ? window : globalThis);
