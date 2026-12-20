// Grenzposten · 2D-Ebene über der 3D-Szene: Lebensbalken, Zahlen, Sticks, Knöpfe
'use strict';

// ---------- 2D-Ebene über der 3D-Szene: Lebensbalken, Zahlen, Steuerung ----------
function bar(c, p, u, col, label, us) {
  const bw = Math.max(46, u.r * 3) * us, by = p.y;
  c.fillStyle = 'rgba(5,6,14,.8)'; c.fillRect(p.x - bw / 2 - 2, by - 2, bw + 4, 9 * us);
  c.fillStyle = col; c.fillRect(p.x - bw / 2, by, bw * Math.max(0, u.hp) / u.max, 5 * us);
  if (u.shield > 0) { c.fillStyle = '#ffe14d'; c.fillRect(p.x - bw / 2, by, bw * Math.min(1, u.shield / u.max), 2 * us); }
  c.font = `700 ${Math.round(12 * us)}px "Chakra Petch",sans-serif`; c.textAlign = 'center';
  c.lineWidth = 3; c.strokeStyle = 'rgba(5,6,14,.9)'; c.fillStyle = '#fff';
  const t = label ? `${label} ${Math.ceil(u.hp)}` : String(Math.ceil(u.hp));
  c.strokeText(t, p.x, by - 4); c.fillText(t, p.x, by - 4);
}
function drawOverlay() {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cw, ch);
  const us = Math.max(.8, Math.min(1.2, Math.min(cw, ch) / 480));
  if (phase !== 'menu') {
    for (const u of units) {
      if (u.downed && mode === 'ctf') {
        if (!u.isPlayer) continue;
        const p = toScreen(u.x, 30, u.y); if (!p.ok) continue;
        ctx.font = `700 ${Math.round(14 * us)}px "Chakra Petch",sans-serif`; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(5,6,14,.9)'; ctx.fillStyle = '#7defff';
        const t = `Neu in ${Math.max(0, Math.ceil(u.respawnT - now))} s`; ctx.strokeText(t, p.x, p.y); ctx.fillText(t, p.x, p.y);
        continue;
      }
      if (u.downed) {
        const p = toScreen(u.x, 12, u.y); if (!p.ok) continue;
        const r = 22 * us;
        ctx.strokeStyle = 'rgba(0,229,255,.25)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.stroke();
        ctx.strokeStyle = '#00e5ff'; ctx.beginPath(); ctx.arc(p.x, p.y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * u.reviveP); ctx.stroke();
        ctx.font = `700 ${Math.round(11 * us)}px "Chakra Petch",sans-serif`; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(5,6,14,.9)'; ctx.fillStyle = '#7defff';
        const t = u.isPlayer ? 'Hilfe kommt…' : `${u.name}: Wiederbeleben`;
        ctx.strokeText(t, p.x, p.y - r - 8); ctx.fillText(t, p.x, p.y - r - 8);
        continue;
      }
      if (!u.alive || u.kind === 'boss' || !u.vis || (u.cloak > 0 && !u.isPlayer)) continue;
      const p = toScreen(u.x, u.vis.h + (u.vis.hover || 0), u.y); if (!p.ok) continue;
      if (u.kind === 'hero') bar(ctx, p, u, u.isPlayer ? '#b6ff3b' : u.team === 'A' ? '#00e5ff' : '#ff3b4b', u.isPlayer ? null : u.name + (u.flag ? ' ⚑' : ''), us);
      else if (u.kind === 'sentry') bar(ctx, p, u, '#ff7a1a', null, us);
      else bar(ctx, p, u, '#ff2b6b', null, us);
      if (u.isPlayer) {
        const bw = 46 * us, by = p.y + 9 * us, mA = maxAmmo(u);
        if (wpn(u).auto) {
          ctx.fillStyle = 'rgba(5,6,14,.8)'; ctx.fillRect(p.x - bw / 2, by, bw, 5 * us);
          ctx.fillStyle = u.over ? (Math.sin(now * 20) > 0 ? '#ff3b3b' : '#7a1a1a') : u.heat > .7 ? '#ff8a2a' : '#ffd24a';
          ctx.fillRect(p.x - bw / 2, by, bw * u.heat, 5 * us);
        } else for (let i = 0; i < mA; i++) {
          const sx = p.x - bw / 2 + i * (bw / mA), sw = bw / mA - 2;
          ctx.fillStyle = 'rgba(5,6,14,.8)'; ctx.fillRect(sx, by, sw, 5 * us);
          const f = i < u.ammo ? 1 : i === u.ammo ? u.ammoP : 0;
          ctx.fillStyle = i < u.ammo ? '#ffb020' : '#6a4a10'; ctx.fillRect(sx, by, sw * f, 5 * us);
        }
      }
      if (u.ai && u.ai.stun > 0) {
        ctx.strokeStyle = 'rgba(0,229,255,.9)'; ctx.lineWidth = 1.5;
        for (let k = 0; k < 3; k++) { const t = now * 8 + k * 2; ctx.beginPath(); ctx.arc(p.x + Math.cos(t) * 14 * us, p.y - 18 * us + Math.sin(t) * 3, 2.5, 0, 7); ctx.stroke(); }
      }
    }
    ctx.textAlign = 'center'; ctx.lineWidth = 4;
    for (const n of nums) {
      const p = toScreen(n.x, n.h, n.y); if (!p.ok) continue;
      const pop = n.big ? 1 + Math.max(0, n.t - .7) * 3 : 1;
      ctx.font = `700 ${Math.round((n.big ? 22 : 17) * pop * us)}px "Chakra Petch",sans-serif`;
      ctx.globalAlpha = Math.min(1, n.t * 2.5);
      ctx.strokeStyle = 'rgba(5,6,14,.9)'; ctx.strokeText(n.txt, p.x, p.y); ctx.fillStyle = n.col; ctx.fillText(n.txt, p.x, p.y);
    }
    ctx.globalAlpha = 1;
    // Wegweiser zum offenen Tor
    // Flaggenjagd: Pfeil zum nächsten Ziel (rote Flagge, mit Flagge zur Basis, eigene gestohlene Flagge)
    let goal = null;
    if (mode === 'ctf' && ctf && phase === 'live' && player && player.alive) {
      const my = ctf.flags.A, th = ctf.flags.B;
      goal = player.flag ? { x: my.hx, y: my.hy, c: '#00e5ff' } : !my.home ? { x: my.x, y: my.y, c: '#ffd24a' } : { x: th.x, y: th.y, c: '#ff3b4b' };
    } else if (mode === 'koop' && phase === 'live' && !sectorActive && sector < 2 && player && player.alive) goal = { x: 15 * TS, y: GATES[sector] * TS + TS / 2, c: '#00e5ff' };
    if (goal) {
      const gx = goal.x, gy = goal.y;
      if (Math.hypot(gx - player.x, gy - player.y) > 200) {
        const a0 = toScreen(player.x, 20, player.y), a1 = toScreen(gx, 20, gy), a = Math.atan2(a1.y - a0.y, a1.x - a0.x);
        ctx.save(); ctx.translate(a0.x + Math.cos(a) * 70 * us, a0.y + Math.sin(a) * 70 * us); ctx.rotate(a); ctx.globalAlpha = .6 + .3 * Math.sin(now * 6);
        ctx.fillStyle = goal.c; ctx.beginPath(); ctx.moveTo(14 * us, 0); ctx.lineTo(-7 * us, -9 * us); ctx.lineTo(-2 * us, 0); ctx.lineTo(-7 * us, 9 * us); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    }
  }
  if (phase !== 'menu') for (const d of drops) {
    const k = WEAPONS[d.id], q = toScreen(d.x, 58, d.y);
    ctx.font = `700 ${Math.round(12 * us)}px "Chakra Petch",sans-serif`; ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(5,6,13,.7)'; const w = ctx.measureText(k.name).width + 10 * us; ctx.fillRect(q.x - w / 2, q.y - 12 * us, w, 17 * us);
    ctx.fillStyle = hexCss(k.col); ctx.fillText(k.name, q.x, q.y);
    if (player && player.ws[1] && Math.hypot(d.x - player.x, d.y - player.y) < 80 && !player.ws.includes(d.id)) { ctx.fillStyle = '#e6f1ff'; ctx.font = `600 ${Math.round(10 * us)}px "Chakra Petch",sans-serif`; ctx.fillText('draufstellen zum Tauschen', q.x, q.y + 15 * us); }
  }
  if (player && player.cloak > 0) { ctx.fillStyle = `rgba(106,59,255,${.12 + .05 * Math.sin(now * 9)})`; ctx.fillRect(0, 0, cw, ch); }
  drawUpgrades();
  if (player && phase !== 'menu') {
    const low = player.alive && player.hp < player.max * .3;
    const a = Math.max(hurtT * 1.4, low ? .28 + .12 * Math.sin(now * 5) : 0, !player.alive ? .35 : 0);
    if (a > 0) {
      const gr = ctx.createRadialGradient(cw / 2, ch / 2, Math.min(cw, ch) * .35, cw / 2, ch / 2, Math.max(cw, ch) * .7);
      gr.addColorStop(0, 'rgba(255,20,80,0)'); gr.addColorStop(1, `rgba(255,20,80,${Math.min(.6, a)})`);
      ctx.fillStyle = gr; ctx.fillRect(0, 0, cw, ch);
    }
  }
  if (player && player.alive && phase !== 'menu' && phase !== 'over') {
    if (touchMode) {
      const mv = sticks.move || { ox: 110, oy: ch - 110 }, mvv = stickVec(sticks.move);
      ringS(mv.ox, mv.oy, STICK, sticks.move ? .5 : .22, '#7defff');
      knob(mv.ox + mvv.x * STICK, mv.oy + mvv.y * STICK, 26, sticks.move ? .55 : .25, '#7defff');
      const ap = atkPos(), av = stickVec(sticks.atk);
      ringS(ap.x, ap.y, STICK, .5, '#ff2b6b');
      knob(ap.x + av.x * STICK, ap.y + av.y * STICK, 30, .8, player.ammo >= 1 ? '#ff2b6b' : '#5a1a2e');
      const sp = supPos(), sv = stickVec(sticks.sup), ready = player.sup >= 1;
      ctx.globalAlpha = .85; ctx.strokeStyle = '#141a30'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(sp.x, sp.y, 36, 0, 7); ctx.stroke();
      ctx.strokeStyle = '#ffe14d'; ctx.beginPath(); ctx.arc(sp.x, sp.y, 36, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * player.sup); ctx.stroke();
      knob(sp.x + sv.x * 36, sp.y + sv.y * 36, 24, ready ? .6 + .3 * Math.sin(now * 8) : .3, ready ? '#ffe14d' : '#6a5a1a');
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#05060d'; ctx.font = '700 12px "Chakra Petch",sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('SUPER', sp.x + sv.x * 36, sp.y + sv.y * 36 + 4);
      // Waffenwechsel
      const sw = swPos(), k0 = wpn(player), k1 = player.ws[1] ? WEAPONS[player.ws[1 - player.wi]] : null;
      ctx.globalAlpha = k1 ? .9 : .35; ctx.fillStyle = '#0b0f20'; ctx.beginPath(); ctx.arc(sw.x, sw.y, 26, 0, 7); ctx.fill();
      ctx.strokeStyle = hexCss(k0.col); ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = '#e6f1ff'; ctx.font = '700 20px "Chakra Petch",sans-serif'; ctx.fillText('⇄', sw.x, sw.y + 7);
      ctx.globalAlpha = 1; ctx.font = '700 11px "Chakra Petch",sans-serif'; ctx.fillStyle = hexCss(k0.col);
      ctx.fillText(k0.name, sw.x, sw.y - 34);
      if (k1) { ctx.fillStyle = 'rgba(230,241,255,.55)'; ctx.fillText(k1.name, sw.x, sw.y + 42); }
      // Ausweichen
      const dg = dgPos(), rdy = player.rollCd <= 0;
      ctx.globalAlpha = rdy ? .9 : .45; ctx.fillStyle = '#0b0f20'; ctx.beginPath(); ctx.arc(dg.x, dg.y, 28, 0, 7); ctx.fill();
      ctx.strokeStyle = '#7defff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(dg.x, dg.y, 28, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (rdy ? 1 : 1 - player.rollCd / ROLL.cd)); ctx.stroke();
      ctx.globalAlpha = 1; ctx.fillStyle = '#e6f1ff'; ctx.font = '700 22px "Chakra Petch",sans-serif'; ctx.fillText('»', dg.x, dg.y + 7);
      roundBtn(jpPos(), 24, '⤒', '#b6ff3b', player.jumpCd <= 0 ? 1 : 1 - player.jumpCd / JUMP.cd, null);
      roundBtn(bdPos(), 22, '▣', '#ff9a3a', Math.min(1, scrap.A / BUILD.cost), `${scrap.A}/${BUILD.cost}`);
    } else {
      const bx = cw / 2, by = ch - 26;
      ctx.fillStyle = 'rgba(8,10,22,.85)'; ctx.fillRect(bx - 110, by - 12, 220, 22);
      ctx.fillStyle = '#ffe14d'; ctx.fillRect(bx - 106, by - 8, 212 * player.sup, 14);
      ctx.fillStyle = player.sup >= 1 ? '#05060d' : '#e6f1ff'; ctx.font = '700 13px "Chakra Petch",sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(player.sup >= 1 ? 'Super bereit · Rechtsklick oder E' : `Super ${Math.floor(player.sup * 100)} %`, bx, by + 4);
      const k0 = wpn(player), k1 = player.ws[1] ? WEAPONS[player.ws[1 - player.wi]] : null;
      ctx.font = '700 14px "Chakra Petch",sans-serif'; ctx.fillStyle = hexCss(k0.col);
      ctx.fillText(k1 ? `${k0.name}   ⇄ ${k1.name} (Q / Mausrad)` : k0.name, bx, by - 22);
      ctx.font = '600 12px "Chakra Petch",sans-serif'; ctx.fillStyle = player.rollCd <= 0 ? '#7defff' : 'rgba(125,239,255,.4)';
      ctx.fillText('Ausweichen: Umschalt', bx + 200, by + 4);
      ctx.fillStyle = player.jumpCd <= 0 ? '#b6ff3b' : 'rgba(182,255,59,.4)'; ctx.fillText('Springen: C', bx - 200, by + 4);
      ctx.fillStyle = scrap.A >= BUILD.cost ? '#ff9a3a' : 'rgba(255,154,58,.5)'; ctx.fillText(`Bauen: B (Schrott ${scrap.A}/${BUILD.cost})`, bx - 200, by - 16);
    }
  }
}
// Upgrades des Spielers als kleine Symbole unten links
function drawUpgrades() {
  if (!player || phase === 'menu') return;
  const ids = UPGRADE_IDS.filter(k => player.up[k]);
  if (!ids.length) return;
  const x0 = touchMode ? 14 : 14, y0 = touchMode ? 56 + (cw < 720 ? 46 : 0) : ch - 40;
  ctx.font = '700 15px "Chakra Petch",sans-serif'; ctx.textAlign = 'center';
  ids.forEach((k, i) => {
    const U = UPGRADES[k], x = x0 + 14 + i * 34, y = touchMode ? y0 + 80 : y0;
    ctx.fillStyle = 'rgba(8,10,22,.8)'; ctx.fillRect(x - 14, y - 14, 30, 28);
    ctx.strokeStyle = U.col; ctx.lineWidth = 1.5; ctx.strokeRect(x - 14, y - 14, 30, 28);
    ctx.fillStyle = U.col; ctx.fillText(U.icon, x + 1, y + 4);
    if (player.up[k] > 1) { ctx.font = '700 10px "Chakra Petch",sans-serif'; ctx.fillStyle = '#fff'; ctx.fillText(player.up[k], x + 11, y + 12); ctx.font = '700 15px "Chakra Petch",sans-serif'; }
  });
}
// Runder Touch-Knopf mit Ladering; frac 1 = bereit
function roundBtn(p, r, icon, col, frac, sub) {
  const rdy = frac >= 1;
  ctx.globalAlpha = rdy ? .9 : .45; ctx.fillStyle = '#0b0f20'; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p.x, p.y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, Math.min(1, frac))); ctx.stroke();
  ctx.globalAlpha = 1; ctx.fillStyle = '#e6f1ff'; ctx.font = '700 19px "Chakra Petch",sans-serif'; ctx.textAlign = 'center'; ctx.fillText(icon, p.x, p.y + 7);
  if (sub) { ctx.font = '700 10px "Chakra Petch",sans-serif'; ctx.fillStyle = col; ctx.fillText(sub, p.x, p.y + r + 12); }
}
function ringS(x, y, r, a, col) { ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
function knob(x, y, r, a, col) { ctx.globalAlpha = a; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
