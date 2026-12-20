// Grenzposten · Bodentextur je Einsatz (2D-Canvas, wird als Textur auf den Boden gelegt)
'use strict';

// ---------- Darstellung ----------
const hash2 = (x, y) => { const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return s - Math.floor(s); };
// Boden je Einsatz vorzeichnen: Metallplatten, Leiterbahnen, Schächte, Markierungen
const ground = document.createElement('canvas');
const floorImg = new Image();
floorImg.onload = () => { if (typeof LV !== 'undefined' && LV && typeof floorTex !== 'undefined') { paintGround(); floorTex.needsUpdate = true; } };
floorImg.src = 'img/floor.jpg?v=1';
function paintGround() {
  const T = LV.theme;
  const GS = gfx === 2 ? 1.5 : 1;
  if (ground.width && (ground.width !== W * TS * GS || ground.height !== H * TS * GS) && typeof floorTex !== 'undefined') floorTex.dispose();   // Größe ändert sich: Textur neu anlegen
  ground.width = W * TS * GS; ground.height = H * TS * GS;
  const g = ground.getContext('2d');
  g.setTransform(GS, 0, 0, GS, 0, 0);
  g.fillStyle = '#0a0c18'; g.fillRect(0, 0, W * TS, H * TS);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const h = hash2(x + level * 7, y), px = x * TS, py = y * TS;
    g.fillStyle = `hsl(${T.hue + h * 10},${T.sat + h * 8}%,${9 + h * 3}%)`;
    g.fillRect(px + 1, py + 1, TS - 2, TS - 2);
    g.fillStyle = 'rgba(255,255,255,.035)'; g.fillRect(px + 1, py + 1, TS - 2, 2);
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(px + 1, py + TS - 3, TS - 2, 2);
    if (h > .86) { g.fillStyle = `rgba(${T.trace[0]},.06)`; g.fillRect(px + 6, py + 6, TS - 12, TS - 12); }
    if (h < .05) { g.fillStyle = `rgba(${T.trace[1]},.55)`; g.fillRect(px + TS - 8, py + 6, 3, 3); }
    if (h > .5 && h < .53) { g.fillStyle = 'rgba(0,0,0,.35)'; for (let i = 0; i < 4; i++) g.fillRect(px + 8, py + 10 + i * 6, TS - 16, 2); }
  }
  // Bodenplatten-Textur (selbst erzeugt), per Überlagerung auf die Farbe des Einsatzes
  if (floorImg.complete && floorImg.naturalWidth) {
    const pat = g.createPattern(floorImg, 'repeat');
    pat.setTransform(new DOMMatrix().scale(TS * 4 / floorImg.naturalWidth));
    g.save(); g.globalCompositeOperation = 'overlay'; g.globalAlpha = .9; g.fillStyle = pat; g.fillRect(0, 0, W * TS, H * TS); g.restore();
  }
  // Leiterbahnen
  g.lineWidth = 2;
  for (let i = 0; i < 90; i++) {
    let x = Math.floor(hash2(i, 3 + level) * W) * TS + TS / 2, y = Math.floor(hash2(7 + level, i) * H) * TS + TS / 2;
    const col = `rgba(${T.trace[i % 3 ? 0 : 1]},.14)`;
    g.strokeStyle = col; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 4; k++) {
      const L = (2 + Math.floor(hash2(k, i) * 4)) * TS * (hash2(i + k, 9) > .5 ? 1 : -1);
      if (hash2(i, k) > .5) x += L; else y += L;
      g.lineTo(x, y);
    }
    g.stroke();
    g.fillStyle = col; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill();
  }
  // Schächte: tiefe, leuchtende Flüssigkeit mit Rand
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (baseGrid[y][x] === 6) {
    const px = x * TS, py = y * TS, [r, gg, b] = T.pit;
    const gr = g.createLinearGradient(px, py, px, py + TS);
    gr.addColorStop(0, `rgb(${r * .3},${gg * .3},${b * .3})`); gr.addColorStop(1, `rgb(${r},${gg},${b})`);
    g.fillStyle = gr; g.fillRect(px, py, TS, TS);
    if (T.style === 'sky') {   // Abgrund: tief unten die Lichter der Stadt
      g.fillStyle = '#02040a'; g.fillRect(px, py, TS, TS);
      for (let i = 0; i < 7; i++) { const h = hash2(x * 7 + i, y); g.fillStyle = h > .6 ? 'rgba(255,210,74,.8)' : 'rgba(0,229,255,.7)'; g.fillRect(px + hash2(i, x + y) * TS, py + hash2(y, i + x) * TS, 1.5, 1.5); }
    }
    g.strokeStyle = `rgba(${T.pitGlow},.35)`; g.lineWidth = 1.5;
    if (T.style !== 'sky') for (let i = 0; i < 3; i++) { const yy = py + 8 + i * 12 + hash2(x, y + i) * 4; g.beginPath(); g.moveTo(px, yy); g.bezierCurveTo(px + 13, yy - 3, px + 27, yy + 3, px + TS, yy); g.stroke(); }
    const edge = (dx, dy) => baseGrid[y + dy] && baseGrid[y + dy][x + dx] !== 6;
    g.fillStyle = `rgba(${T.pitGlow},.8)`;
    if (edge(0, -1)) g.fillRect(px, py, TS, 3);
    if (edge(0, 1)) g.fillRect(px, py + TS - 3, TS, 3);
    if (edge(-1, 0)) g.fillRect(px, py, 3, TS);
    if (edge(1, 0)) g.fillRect(px + TS - 3, py, 3, TS);
  }
  // Stil des Einsatzes auf dem Boden
  const st = T.style, nearPit = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => baseGrid[y + dy] && baseGrid[y + dy][x + dx] === 6);
  const hazard = (px, py, w, h) => { g.save(); g.beginPath(); g.rect(px, py, w, h); g.clip(); g.fillStyle = 'rgba(20,16,8,.9)'; g.fillRect(px, py, w, h); g.fillStyle = 'rgba(255,200,40,.75)'; for (let k = -h; k < w + h; k += 12) { g.beginPath(); g.moveTo(px + k, py); g.lineTo(px + k + 6, py); g.lineTo(px + k + 6 - h, py + h); g.lineTo(px + k - h, py + h); g.fill(); } g.restore(); };
  if (st === 'harbor' || st === 'sky' || st === 'factory') {   // Warnstreifen an Kanten zu Wasser und Abgrund
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (baseGrid[y][x] !== 6 && baseGrid[y][x] !== 1 && nearPit(x, y)) {
      const px = x * TS, py = y * TS;
      if (baseGrid[y - 1][x] === 6) hazard(px, py, TS, 6); if (baseGrid[y + 1][x] === 6) hazard(px, py + TS - 6, TS, 6);
      if (baseGrid[y][x - 1] === 6) hazard(px, py, 6, TS); if (baseGrid[y][x + 1] === 6) hazard(px + TS - 6, py, 6, TS);
    }
  }
  if (st === 'harbor') {   // Kai-Markierungen
    g.strokeStyle = 'rgba(255,210,74,.22)'; g.lineWidth = 3; g.setLineDash([22, 14]);
    for (const xx of [5, 24]) { g.beginPath(); g.moveTo(xx * TS, TS); g.lineTo(xx * TS, (H - 1) * TS); g.stroke(); }
    g.setLineDash([]);
  }
  if (st === 'core') {   // rotes Sechseckgitter
    g.strokeStyle = `rgba(${T.trace[0]},.09)`; g.lineWidth = 1.5; const R6 = 34, hx = R6 * 1.732;
    for (let yy = 0, row = 0; yy < H * TS + R6; yy += R6 * 1.5, row++) for (let xx = row % 2 ? hx / 2 : 0; xx < W * TS + hx; xx += hx) {
      g.beginPath(); for (let k = 0; k <= 6; k++) { const a = k * Math.PI / 3 + Math.PI / 6; g[k ? 'lineTo' : 'moveTo'](xx + Math.cos(a) * R6, yy + Math.sin(a) * R6); } g.stroke();
    }
  }
  if (st === 'factory') {   // leuchtende Leiterbahnen mit Knoten
    g.lineWidth = 3;
    for (let i = 0; i < 40; i++) {
      let x = Math.floor(hash2(i, 31) * W) * TS, y = Math.floor(hash2(31, i) * H) * TS;
      g.strokeStyle = `rgba(${T.trace[i % 2]},.32)`; g.shadowColor = `rgb(${T.trace[i % 2]})`; g.shadowBlur = 8;
      g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 3; k++) { const L = (3 + Math.floor(hash2(k, i + 5) * 5)) * TS * (hash2(i, k + 9) > .5 ? 1 : -1); if (k % 2) y += L; else x += L; g.lineTo(x, y); }
      g.stroke(); g.fillStyle = g.strokeStyle; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill();
    }
    g.shadowBlur = 0;
  }
  if (st === 'rain') {   // Pfützen mit Neon-Spiegelungen
    for (let i = 0; i < 70; i++) {
      const x = TS + hash2(i, 77) * (W - 2) * TS, y = TS + hash2(77, i) * (H - 2) * TS, tx = Math.floor(x / TS), ty = Math.floor(y / TS);
      if (baseGrid[ty][tx] === 1 || baseGrid[ty][tx] === 6) continue;
      const rx = 18 + hash2(i, 3) * 38, ry = rx * (.4 + hash2(3, i) * .3), c = i % 3 ? T.trace[0] : T.trace[1];
      const gr = g.createRadialGradient(x, y, 0, x, y, rx);
      gr.addColorStop(0, `rgba(${c},.32)`); gr.addColorStop(.7, `rgba(${c},.12)`); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill();
      g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill();
      g.strokeStyle = `rgba(${c},.35)`; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, rx * .6, ry * .6, 0, 0, 7); g.stroke();
    }
  }
  if (st === 'sky') {   // Landemarkierungen
    for (const p of [SECTOR_START[1], SECTOR_START[2]]) if (p) {
      const cx = p.x, cy = p.y - 40;
      g.strokeStyle = 'rgba(255,210,74,.45)'; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, 52, 0, 7); g.stroke();
      g.fillStyle = 'rgba(255,210,74,.45)'; g.fillRect(cx - 18, cy - 22, 7, 44); g.fillRect(cx + 11, cy - 22, 7, 44); g.fillRect(cx - 11, cy - 4, 22, 7);
    }
  }
  // Startplattform
  const xs = startPts.map(p => p.x), ys = startPts.map(p => p.y);
  const x0 = Math.min(...xs) - TS * .9, y0 = Math.min(...ys) - TS * .9, x1 = Math.max(...xs) + TS * .9, y1 = Math.max(...ys) + TS * .9;
  g.strokeStyle = `rgba(${T.trace[0]},.6)`; g.lineWidth = 3; g.strokeRect(x0, y0, x1 - x0, y1 - y0);
  g.fillStyle = `rgba(${T.trace[0]},.07)`; g.fillRect(x0, y0, x1 - x0, y1 - y0);
  // Arena des Endbosses
  g.strokeStyle = `rgba(${T.trace[1]},.28)`; g.lineWidth = 2;
  for (const r of [120, 190, 260]) {
    g.beginPath();
    for (let k = 0; k <= 6; k++) { const a = k * Math.PI / 3 + Math.PI / 6; g[k ? 'lineTo' : 'moveTo'](bossPt.x + Math.cos(a) * r, bossPt.y + Math.sin(a) * r * .8); }
    g.stroke();
  }
  // Teleporter der Gegner
  for (const s of enemyPts) for (const p of s) {
    g.fillStyle = 'rgba(255,43,214,.12)'; g.beginPath(); g.arc(p.x, p.y, 16, 0, 7); g.fill();
    g.strokeStyle = 'rgba(255,43,214,.5)'; g.lineWidth = 2; g.stroke();
  }
}
