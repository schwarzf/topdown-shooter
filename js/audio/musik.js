// Grenzposten · Musik: Tracks je Einsatz und Boss, Überblenden
'use strict';

// Musik wird gestreamt (zwei <audio>-Elemente im Wechsel), nicht komplett entpackt:
// ein entpackter Track bräuchte 35–60 MB Arbeitsspeicher, gestreamt sind es wenige hundert KB.
// Beide Elemente werden beim ersten Tippen freigeschaltet, damit iOS später Trackwechsel ohne Tippen erlaubt.
let musicOn = true, wantTrack = 'main', musicTrack = null, deckI = 0;
const TRACKS = { main: 'music.mp3', boss: 'music_boss.mp3?v=1' };
LEVELS.forEach((L, i) => { TRACKS['lv' + i] = L.track || 'music.mp3'; });
const MUSIC_VOL = { boss: .46 }, decks = [];
try { musicOn = localStorage.getItem('grenzposten-musik') !== 'aus'; } catch {}

function markMusic() {
  const b = $('bMusic'); if (!b) return;
  b.setAttribute('aria-pressed', musicOn); b.textContent = musicOn ? '♪ Musik an' : '♪ Musik aus';
}
// Aus einer Nutzergeste aufrufen (initAudio tut das)
function unlockMusic() {
  if (!ac || decks.length) return;
  for (let i = 0; i < 2; i++) {
    const el = new Audio(); el.loop = true; el.preload = 'auto'; el.crossOrigin = 'anonymous';
    const g = ac.createGain(); g.gain.value = 0;
    try { ac.createMediaElementSource(el).connect(g); } catch { return; }
    g.connect(musicBus || ac.destination);
    el.addEventListener('error', () => { if (el.dataset.fallback !== '1' && !/^music\.mp3/.test(el.getAttribute('src') || '')) { el.dataset.fallback = '1'; el.src = 'music.mp3'; if (decks[deckI] && decks[deckI].el === el) el.play().catch(() => {}); } });
    const t = i ? 'boss' : wantTrack; el.src = TRACKS[t];
    el.play().catch(() => {}); el.pause();   // Freischalten (braucht eine Quelle)
    decks.push({ el, g, track: t });
  }
}
function fade(g, to, sec) { const t = ac.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(to, t + sec); }
function playMusic() {
  if (!ac || !musicOn || !decks.length) return;
  const cur = decks[deckI];
  if (cur.track && TRACKS[cur.track] === TRACKS[wantTrack] && !cur.el.paused) { cur.track = musicTrack = wantTrack; return; }   // gleicher Track: weiterlaufen lassen
  stopMusic(.8);   // alter Track blendet aus, neuer ein
  deckI = 1 - deckI;
  const d = decks[deckI];
  if (d.track === null || TRACKS[d.track] !== TRACKS[wantTrack]) { d.el.dataset.fallback = ''; d.el.src = TRACKS[wantTrack]; }
  d.el.currentTime = 0; d.track = musicTrack = wantTrack;
  d.el.play().catch(() => {});
  fade(d.g, MUSIC_VOL[wantTrack] || .42, 1.2);
}
function stopMusic(sec = 0) {
  const d = decks[deckI]; if (!d || d.el.paused) { musicTrack = null; return; }
  musicTrack = null;
  if (sec) { fade(d.g, 0, sec); const el = d.el; setTimeout(() => { if (decks[deckI].el !== el || !musicTrack) el.pause(); }, sec * 1000 + 60); }
  else { d.g.gain.value = 0; d.el.pause(); }
}
function setTrack(t) { wantTrack = t; if (musicOn && decks.length) playMusic(); }
function toggleMusic() {
  initAudio(); musicOn = !musicOn;
  try { localStorage.setItem('grenzposten-musik', musicOn ? 'an' : 'aus'); } catch {}
  markMusic(); musicOn ? playMusic() : stopMusic();
}
$('bMusic').addEventListener('click', e => { toggleMusic(); e.currentTarget.blur(); });
addEventListener('keydown', e => { if (e.key.toLowerCase() === 'm' && !e.repeat) toggleMusic(); });
document.addEventListener('visibilitychange', () => {
  if (!ac) return;
  const d = decks[deckI];
  if (document.hidden) { ac.suspend().catch(() => {}); if (d) d.el.pause(); }
  else { ac.resume().catch(() => {}); if (d && musicOn && musicTrack) d.el.play().catch(() => {}); }
});
markMusic();
