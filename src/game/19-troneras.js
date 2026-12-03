// ---------- Troneras: cinco bocas de piedra con su multiplicador ----------
const TRON_H = 56;
// Arte de la mesa (imágenes); si no han cargado, se dibuja por código
const BOARD_ART = {}; for (const [k, src] of [['frame', 'assets/mesa_marco.webp'], ['bg', 'assets/mesa_fondo.webp'], ['tron', 'assets/tronera.webp'], ['pin', 'assets/pivote.webp']]) { const im = new Image(); im.src = src; BOARD_ART[k] = im; }
const bart = k => { const im = BOARD_ART[k]; return im && im.complete && im.naturalWidth ? im : null; };
// Dibujo en 9 partes: esquinas intactas, lados estirados (sc = borde de origen, dc = borde de destino)
function nine(g, im, x, y, w, h, sc, dc) {
  const W0 = im.naturalWidth, H0 = im.naturalHeight, sx = [0, sc, W0 - sc, W0], sy = [0, sc, H0 - sc, H0], dx = [x, x + dc, x + w - dc, x + w], dy = [y, y + dc, y + h - dc, y + h];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { if (i === 1 && j === 1) continue; g.drawImage(im, sx[i], sy[j], sx[i + 1] - sx[i], sy[j + 1] - sy[j], dx[i], dy[j], dx[i + 1] - dx[i], dy[j + 1] - dy[j]); }
}
// Geometría de la tronera pintada (fracciones de la imagen): centro y radio del aro, y altura del número
const TRON_ART = {ringX: .501, ringY: .269, ringR: .107, numY: .74};
function drawTroneras(g) {
  const sw = (WR - WL) / G.slots.length;
  G.slots.forEach((m, i) => {
    const x = WL + i * sw, cx = x + sw / 2, sealed = i === CB.sealed, mb = m + ((CB.slotB && CB.slotB[i]) || 0) + (has('ojodragon') ? RV('ojodragon', .5) : 0);
    const col = sealed ? '#ff6b6b' : mb >= 3 ? '#ff7ad9' : mb >= 2 ? '#ffd257' : mb > 1 ? '#45d6cf' : '#8a7a80';
    const T = bart('tron');
    if (T) {
      const tw = sw - 2, th2 = tw * T.naturalHeight / T.naturalWidth, ty = SLOT_Y + TRON_H - th2 - 1, gyA = ty + TRON_ART.ringY * th2, rr = TRON_ART.ringR * tw;
      if (mb >= 2 && !sealed) { const gg = g.createRadialGradient(cx, ty + th2 * .75, 2, cx, ty + th2 * .75, tw * .45); gg.addColorStop(0, hexA(col, .35 + .1 * Math.sin(time * 3 + i))); gg.addColorStop(1, hexA(col, 0)); g.fillStyle = gg; g.fillRect(x, ty, sw, th2); }
      g.drawImage(T, x + 1, ty, tw, th2);
      if (slotFlash[i]) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = slotFlash[i] * .35; g.drawImage(T, x + 1, ty, tw, th2); g.restore(); }
      txt(sealed ? 'sellada' : '×' + fmt(+mb.toFixed(2)), cx, ty + TRON_ART.numY * th2, col, sealed ? 18 : (mb >= 10 ? 20 : 24));
      if (sealed) { g.strokeStyle = '#ff6b6bcc'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 14, ty + 6); g.lineTo(x + sw - 14, ty + th2 - 6); g.moveTo(x + sw - 14, ty + 6); g.lineTo(x + 14, ty + th2 - 6); g.stroke(); }
      return;
    }
    // boca de piedra
    g.fillStyle = '#0c060a'; g.fillRect(x + 2, SLOT_Y, sw - 4, TRON_H - 2);
    const gl = g.createLinearGradient(0, SLOT_Y, 0, SLOT_Y + TRON_H); gl.addColorStop(0, '#2a1a22'); gl.addColorStop(1, '#120a0e'); g.fillStyle = gl; g.fillRect(x + 4, SLOT_Y + 2, sw - 8, TRON_H - 6);
    if (slotFlash[i]) { g.fillStyle = `rgba(255,255,255,${slotFlash[i] * .18})`; g.fillRect(x + 4, SLOT_Y + 2, sw - 8, TRON_H - 6); }
    g.fillStyle = '#3a2830'; g.fillRect(x, SLOT_Y, 2, TRON_H); g.fillRect(x + sw - 2, SLOT_Y, 2, TRON_H);
    g.fillStyle = col; g.fillRect(x + 6, SLOT_Y + TRON_H - 7, sw - 12, 3);
    if (mb >= 2 && !sealed) { g.fillStyle = hexA(col, .12 + .06 * Math.sin(time * 3 + i)); g.fillRect(x + 4, SLOT_Y + TRON_H - 24, sw - 8, 18); }
    // multiplicador
    txt(sealed ? 'sellada' : '×' + fmt(+mb.toFixed(2)), cx, SLOT_Y + 48, col, sealed ? 20 : (mb >= 10 ? 22 : 28));
    if (sealed) { g.strokeStyle = '#ff6b6b99'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 8, SLOT_Y + 6); g.lineTo(x + sw - 8, SLOT_Y + TRON_H - 8); g.moveTo(x + sw - 8, SLOT_Y + 6); g.lineTo(x + 8, SLOT_Y + TRON_H - 8); g.stroke(); }
  });
}
function land(b) {
  const sw = (WR - WL) / G.slots.length, i = Math.max(0, Math.min(G.slots.length - 1, Math.floor((b.x - WL) / sw)));
  CB.shot.dmg += C.ballDmg || 0; (CB.shot.slots = CB.shot.slots || []).push(i === CB.sealed ? 'sellada' : null);
  const m = i === CB.sealed ? 1 : G.slots[i] + (has('ojodragon') ? RV('ojodragon', .5) : 0) + ((CB.slotB && CB.slotB[i]) || 0); slotFlash[i] = 1;
  if (has('amuleto') && !CB.shot.amu && !b.reb) { CB.shot.amu = true; b.reb = true; b.x = LX; b.y = LY; const a = .4 + Math.random() * 2.3; b.vx = Math.cos(a) * C.ballSpeed; b.vy = Math.sin(a) * C.ballSpeed; b.trail = []; relicPing('amuleto'); rs('amuleto', 1); float(WL + sw * (i + .5), SLOT_Y - 44, '¡rebote!', '#45d6cf', 24); return true; }
  if (m !== 1) { CB.shot.mult += m - 1; float(WL + sw * (i + .5), SLOT_Y - 20, '×' + fmt(m) + ' mult', '#ff5a6a', 28); }
  if (has('ojodragon') && i !== CB.sealed) rs('ojodragon', RV('ojodragon', .5));
  if (i === CB.sealed) float(WL + sw * (i + .5), SLOT_Y - 20, 'sellada', '#ff6b6b', 24);
  burst(b.x, FLOOR_Y, '#45d6cf', 18); sfx.slot();
  return false;
}
const weakMul = () => G.P.weak > 0 && !has('antidoto') ? .75 : 1;
const finalMul = () => weakMul() * (has('abismo') ? 1 + RV('abismo', 1) : 1) * (has('doblefilo') ? 1 + RV('doblefilo', .5) : 1) * (has('reloj') && CB.turn % 3 === 0 ? 1 + RV('reloj', 1) : 1);
// Producto que no se rompe con infinitos: ∞ × 0 cuenta como ∞ si hay algo de daño.
const infMul = (a, b) => (!isFinite(a) && b > 0) || (!isFinite(b) && a > 0) ? Infinity : (a * b) || 0;
const endMul = () => 1 + ((CB.shot && CB.shot.endPct) || 0) / 100;
const projected = () => CB.shot && CB.shot.loopInf ? {main: Infinity, aoe: Infinity} : CB.shot ? {main: Math.round(infMul(CB.shot.dmg, CB.shot.mult * finalMul() * endMul())), aoe: Math.round(infMul(CB.shot.aoe, CB.shot.mult * finalMul() * endMul() * (has('polvora') ? 1 + RV('polvora', .5) : 1)))} : {main: 0, aoe: 0};
const isInf = () => { if (!CB || !CB.shot) return false; const p = projected(); return !isFinite(p.main) || !isFinite(p.aoe); };
async function endShot() {
  CB.mode = 'resolve';
  const hp0 = new Map(CB.enemies.map(o => [o, o.hp]));
  const sh = CB.shot, {main, aoe} = projected(), total = main + aoe;
  { const tg = tgt(); sh.final = {main, aoe, x: sh.dmg + sh.aoe, m: sh.mult, lethal: !!tg && main + aoe >= tg.hp + tg.armor}; }
  if (has('templado') && G.P.armor > (CB.shot.arm0 || 0)) { const x = Math.round((G.P.armor - (CB.shot.arm0 || 0)) * RV('templado', 1)); G.P.armor += x; rs('templado', x); relicPing('templado'); float(PX, PY - 110, `armadura ×${fmt(1 + RV('templado', 1))}`, '#7fb2ff', 24); }
  CB.best = Math.max(CB.best || 0, isFinite(total) ? total : Number.MAX_VALUE); CB.bestCombo = Math.max(CB.bestCombo || 0, sh.hits);
  { const fm = finalMul(); if (has('reloj') && CB.turn % 3 === 0) rs('reloj', Math.round(total - total / 2));
    if (has('doblefilo')) rs('doblefilo', Math.round(total - total / 1.5));
    if (has('polvora')) rs('polvora', Math.round(aoe - aoe / 1.5));
    sh.rs = sh.rs || {}; G.rsLast = sh.rs; }
  clog(`Tu tiro: <b>${bigN(main)}</b> de daño${aoe ? ` + <b>${bigN(aoe)}</b> a todos` : ''} · ${bigN(sh.hits)} golpes${sh.crits ? ` · ${bigN(sh.crits)} críticos` : ''}${sh.healed ? ` · +${bigN(sh.healed)} vida` : ''}${(sh.slots || []).includes('sellada') ? ' · cayó en tronera sellada' : ''}`, '#ffe9b0', 'shot');
  G.stats.maxCombo = Math.max(G.stats.maxCombo, sh.hits); G.stats.maxHit = Math.max(G.stats.maxHit, isFinite(total) ? total || 0 : Number.MAX_VALUE);
  const t0 = tgt();
  if (total > 0) {
    const sz = Math.min(26, 7 + Math.sqrt(total) * 1.6);
    if (main > 0 && t0) strikes.push({x0: PX + 30, y0: PY - 20, x1: t0.x, y1: t0.y, t: 0, dur: .42, sz, col: total >= 100 ? '#ffd257' : '#ffffff'});
    if (aoe > 0) for (const e of CB.enemies) if (e.alive) strikes.push({x0: PX + 30, y0: PY - 20, x1: e.x, y1: e.y, t: 0, dur: .5, sz: sz * .7, col: '#ff9a3c'});
    sfx.strike();
    await sleep(440);
  }
  if (total >= 60) whiteFlash = .35;
  if (aoe) for (const e of CB.enemies) if (e.alive) dealTo(e, aoe, true);
  if (sh.pierce || has('flecha')) { let rem = main; const order = [t0, ...CB.enemies.filter(e => e.alive && e !== t0)].filter(Boolean); for (const e of order) { if (rem <= 0) break; rem = dealTo(e, rem, true); } }
  else if (t0 && main) dealTo(t0, main, true);
  if (total) { addShake(Math.min(24, 4 + Math.log2(total + 1) * 2)); sfx.impact(total); }
  // Barril de pólvora / Ánfora de peste: la quemadura o el veneno que ya tienen los enemigos sube un %
  for (const [k, col, nm] of [['endBurn', '#ff9a3c', 'quemadura'], ['endPoison', '#8de05a', 'veneno']]) {
    if (!sh[k]) continue;
    for (const e of CB.enemies) { if (!e.alive) continue; const cur = k === 'endBurn' ? e.burn : e.poison, add = Math.max(cur > 0 ? 1 : 0, Math.round(cur * sh[k] / 100)); if (add <= 0) continue;
      if (k === 'endBurn') e.burn += add; else e.poison += add; float(e.x, e.y - 90, `+${bigN(add)} ${nm}`, col, 28); }
  }

  { const frac = CB.enemies.reduce((a, o) => a + Math.max(0, ((hp0.get(o) ?? o.hp) - Math.max(0, o.hp))) / Math.max(1, o.max), 0);
    const lp = (sh.leech || 0) * 2 + (has('sed') ? RV('sed', 6) : 0) + (isChar('vampiresa') ? 8 : 0);
    if (lp && frac > 0) { const h = Math.max(1, Math.round(G.P.max * lp / 100 * frac)); if (has('sed')) rs('sed', Math.round(G.P.max * RV('sed', 6) / 100 * frac)); float(PX, PY - 110, `+${bigN(healP(h))} vida`, '#e0484f', 26); }
    if (has('caliz') && frac > 0) { const h = Math.max(1, Math.round(G.P.max * RV('caliz', 6) / 100 * frac)); rs('caliz', h); relicPing('caliz'); float(PX, PY - 80, `+${healP(h)} vida`, '#8de05a', 26); } }
  if (sh.hits >= 15) big = {txt: `Combo ×${bigN(sh.hits)}`, life: 1.2};
  for (const e of CB.enemies) if (e.alive && e.thorns && sh.hits >= 10) { const raw = Math.min(Math.floor(sh.hits / 10) * e.thorns, Math.ceil(G.P.max * .35)), bl = Math.min(G.P.armor, raw), dmg = raw - bl; G.P.armor -= bl; G.P.hp = Math.max(0, G.P.hp - dmg); hitLog(`${e.d.name} · espinas`, dmg); plHurt = 1; float(PX, PY - 90, dmg ? `-${bigN(dmg)} espinas` : 'espinas bloqueadas', '#ff9a3c', 26); sfx.thorns(); }
  if (G.P.hp <= 0) return endRun(false);
  for (const e of CB.enemies) { e.armor = 0; if (e.vuln) e.vuln--; }
  if (G.P.weak > 0) G.P.weak--;
  if (G.P.wound > 0) G.P.wound--;
  coachEvent('resolved');
  await sleep(520);
  let dot = false;
  for (const e of CB.enemies) {
    if (!e.alive) continue;
    if (e.burn > 0) { if (has('yesca')) rs('yesca', Math.round(e.burn * RV('yesca', .5))); const bd = Math.round(e.burn * (has('yesca') ? 1 + RV('yesca', .5) : 1)); stt('burn', Math.min(bd, e.hp)); clog(`${e.d.name} arde: ${bigN(bd)} de quemadura`, '#ff9a3c'); dealTo(e, bd, false, '#ff9a3c'); if (has('carbon')) { const sp = Math.round(bd * RV('carbon', .25)); if (sp) for (const o of CB.enemies) if (o.alive && o !== e) { dealTo(o, sp, false, '#ff9a3c'); rs('carbon', sp); } } if (!isChar('piromana')) e.burn = Math.floor(e.burn / 2); dot = true; }
    if (e.alive && e.poison > 0) { stt('poison', Math.min(e.poison, e.hp)); clog(`${e.d.name} sufre ${bigN(e.poison)} de veneno`, '#8de05a'); dealTo(e, e.poison, false, '#8de05a'); if (!has('matraz')) e.poison--; else rs('matraz', 1); dot = true; }
  }
  if (dot) { sfx.dot(); await sleep(440); }
  if (!CB.enemies.some(e => e.alive)) return winCombat();
  if (CB.turn === furyT() + 1) { big = {txt: '¡Furia!', life: 1.4}; addShake(8); clog(`Los enemigos entran en furia: +10% de daño cada turno`, '#ff6b6b'); }
  if (has('iniciativa') && CB.turn === 1) { relicPing('iniciativa'); rs('iniciativa', 1); float(SW / 2, 120, 'Capa de sombras', '#c27bff', 26); await sleep(500); { const kept = has('muralla') ? Math.floor(G.P.armor * Math.min(1, RV('muralla', .3))) : 0; rs('muralla', kept); G.P.armor = kept; } return startAim(); }
  for (const e of CB.enemies) {
    if (!e.alive) continue;
    if (e.d.id === 'dummy') continue; // el muñeco no ataca
    CB.acting = CB.enemies.indexOf(e); renderTurns();
    if (e.affix === 'blindado') { e.armor += 6; float(e.x, e.y - 66, '+6 armadura', '#7fb2ff', 22); }
    if (e.affix === 'furioso' && !(e.str > 0)) { e.str = 1; e.strNew = true; float(e.x, e.y - 66, 'Fortalecido', '#c27bff', 22); }
    e.shell = false; e.thorns = 0;
    if (e.ctlRes) e.ctlRes--;
    if (e.stunned || e.frozen) {
      float(e.x, e.y - 80, e.frozen ? 'Congelado' : 'Aturdido', e.frozen ? '#bfe8ff' : '#ffd257', 28); sfx.stunned();
      clog(`${e.d.name} ${e.frozen ? 'está congelado' : 'está aturdido'} y pierde el turno`, '#bfe8ff');
      e.stunned = false; e.frozen = false; e.ctlRes = e.d.boss ? 2 : 1; e.turn++; hud(); await sleep(440); continue;
    }
    const mv = curMove(e);
    if (!['atk', 'multi', 'release'].includes(mv.t)) clog(`${e.d.name}: ${moveDesc(mv) || mv.t}`, '#c9b6bd');
    e.lunge = 1;
    if (mv.t === 'charge') { float(e.x, e.y - 66, 'cargando…', '#ffd257', 24); sfx.charge(); addShake(4); }
    if (mv.t === 'atk' || mv.t === 'multi' || mv.t === 'release') {
      if (mv.t === 'release') { addShake(18); whiteFlash = .3; }
      const n = mv.t === 'multi' ? mv.n : 1;
      for (let k = 0; k < n; k++) {
        const v = atkVal(mv, e), bl = Math.min(mv.t === 'release' ? Math.floor(G.P.armor / 2) : G.P.armor, v), dmg = v - bl;
        G.P.armor -= bl; stt('blocked', bl); G.P.hp -= dmg; hitLog(`${e.d.name} · ${mv.t === 'release' ? 'golpe cargado' : mv.t === 'multi' ? 'ataque múltiple' : 'ataque'}${bl ? ` (${bigN(bl)} bloqueado)` : ''}`, dmg); addShake(5 + dmg / 2); if (dmg) redFlash = Math.min(.6, .2 + dmg / 30);
        if (!dmg && has('coraza')) { const cz = Math.max(5, Math.round(e.max * RV('coraza', .04))); rs('coraza', cz); dealTo(e, cz, false, '#7fb2ff'); relicPing('coraza'); }
        slashes.push({x: PX + (k - (n - 1) / 2) * 30, y: PY, life: .35}); plHurt = 1;
        float(PX + (k - (n - 1) / 2) * 30, PY - 80 - k * 10, dmg ? `-${dmg}` : 'bloqueado', dmg ? '#ff6b6b' : '#7fb2ff', 32);
        dmg ? sfx.hurt(k) : sfx.block();
        if (n > 1) await sleep(190);
        if (!e.alive) break;
      }
    } else if (mv.t === 'def') { e.armor += mv.v; float(e.x, e.y - 66, `+${mv.v} armadura`, '#7fb2ff', 24); sfx.armor(); }
    else if (mv.t === 'defall') { for (const o of CB.enemies) if (o.alive) { o.armor += mv.v; float(o.x, o.y - 66, `+${mv.v} armadura`, '#7fb2ff', 22); } sfx.armor(); }
    else if (mv.t === 'buf') { e.str = (e.str || 0) + mv.v; e.strNew = true; float(e.x, e.y - 66, `Fortalecido ${mv.v} turno${mv.v > 1 ? 's' : ''}`, '#c27bff', 24); sfx.buff(); }
    else if (mv.t === 'regen') { const half = e.burn > 0 || e.poison > 0, h = Math.round(e.max * mv.v / 100 * (half ? .5 : 1)); e.hp = Math.min(e.max, e.hp + h); float(e.x, e.y - 66, `+${bigN(h)}${half ? ' (a medias)' : ''}`, '#8de05a', 22); sfx.heal(); }
    else if (mv.t === 'heal') { for (const o of CB.enemies) if (o.alive) { o.hp = Math.min(o.max, o.hp + mv.v); float(o.x, o.y - 66, `+${mv.v}`, '#8de05a', 22); } sfx.heal(); }
    else if (mv.t === 'weak') { if (has('antidoto')) float(PX, PY - 90, 'inmune', '#8de05a', 26); else { G.P.weak += mv.v; float(PX, PY - 90, `Debilidad ${mv.v}`, '#c27bff', 28); } sfx.debuff(); }
    else if (mv.t === 'ppoison') { if (has('antidoto')) float(PX, PY - 90, 'inmune', '#8de05a', 26); else { const pv = Math.max(1, Math.round(mv.v * C.enemyDmgMul)); G.P.poison += pv; float(PX, PY - 90, `+${pv} veneno`, '#8de05a', 28); } sfx.poison(); }
    else if (mv.t === 'web') {
      if (has('tijeras')) float(PX, PY - 90, 'tijeras', '#c8c8d0', 24);
      else { const L = []; eachCell(cl => { if (IT[cl.id].rarity !== 'curse' && !cl.spent) L.push(cl); }); for (const cl of shuffle(L).slice(0, mv.v)) { cl.webbed = true; cl.flash = 1; } float(PX, PY - 90, `${Math.min(mv.v, L.length)} piezas envueltas`, '#c8c8d0', 24); }
      sfx.web();
    }
    else if (mv.t === 'wound') { G.P.wound = Math.max(G.P.wound || 0, mv.v); float(PX, PY - 90, `Herida ${mv.v}`, '#e0484f', 28); sfx.debuff(); }
    else if (mv.t === 'shell') { e.shell = true; e.str = (e.str || 0) + mv.v; e.strNew = true; float(e.x, e.y - 66, `caparazón · fortalecido ${mv.v}`, '#ffd257', 24); sfx.armor(); }
    else if (mv.t === 'thorns') { e.thorns = mv.v; float(e.x, e.y - 66, `espinas ${mv.v}`, '#ff9a3c', 24); sfx.thorns(); }
    else if (mv.t === 'drain') { CB.drain = true; float(PX, PY - 90, 'multiplicador drenado', '#c27bff', 26); sfx.debuff(); }
    else if (mv.t === 'summon') { const k = Math.min((mv.n || 1) - CB.enemies.filter(o => o.alive && o.d.id === mv.id).length, 5 - CB.enemies.filter(o => o.alive).length); if (k > 0) { const tgE = CB.enemies[CB.target]; CB.enemies = CB.enemies.filter(o => o.alive || o === e); for (let j = 0; j < k; j++) { const ne = mkEnemy(mv.id, 0, 3); ne.minion = true; ne.hp = ne.max = Math.round(ne.max * .6); CB.enemies.push(ne); seeEn(mv.id); } { const ti = CB.enemies.indexOf(tgE); CB.target = ti >= 0 && tgE.alive ? ti : CB.enemies.indexOf(e); } layoutEnemies(); float(e.x, e.y - 66, 'invoca', '#c27bff', 24); renderTurns(); } sfx.summon(); }
    e.turn++; if (e.eweak) e.eweak--; if (e.str > 0 && !e.strNew) e.str--; e.strNew = false; hud();
    await sleep(440);
    if (G.P.hp <= 0) break;
  }
  CB.acting = null; renderTurns();
  if (!CB.enemies.some(e => e.alive)) return winCombat();
  if (G.P.hp > 0 && G.P.poison > 0) { G.P.hp -= G.P.poison; hitLog('Veneno', G.P.poison); float(PX, PY - 90, `-${G.P.poison} veneno`, '#8de05a', 28); G.P.poison--; redFlash = .25; hud(); await sleep(350); }
  if (G.P.hp <= 0) { G.P.hp = 0; hud(); await sleep(600); return endRun(false); }
  { const kept = has('muralla') ? Math.floor(G.P.armor * Math.min(1, RV('muralla', .3))) : 0; rs('muralla', kept); G.P.armor = kept; }
  startAim();
}
// Furia: los combates largos tienen reloj. Guardianes desde el turno 15, el resto desde el 25: +10% de daño por turno, acumulativo.
const furyT = () => CB && CB.kind === 'boss' ? 15 : 25;
const furyF = () => CB && CB.turn > furyT() ? Math.pow(1.1, CB.turn - furyT()) : 1;
// Fuerza: mientras dure, sus ataques hacen un 50% más. En el infinito, además, cada nivel suma un 3% de tu vida máxima a cada golpe.
const endlessL = () => G && G.act >= C.acts ? G.act - C.acts + 1 : 0;
const atkVal = (mv, e) => Math.max(1, Math.round(((mv.v * e.dmgMul * actDmgF() + (T() >= 2 ? 1 : 0)) * C.enemyDmgMul + G.P.max * .03 * endlessL()) * (e.str > 0 ? 1.5 : 1) * (e.eweak ? .75 : 1) * furyF())) + (has('doblefilo') ? 1 : 0);
const addShake = v => { if (OPT.shake) shake = Math.max(shake, v); };
function dealTo(e, v, useArmor, col = '#fff') {
  if (v !== v) v = 0;
  if (useArmor && e.shell && v > 0) { float(e.x, e.y - 40, 'caparazón', '#ffd257', 24); sfx.clank(); return 0; }
  if (e.vuln > 0) v = Math.round(v * (1 + vulnF()));
  if (e.frozen && v > 0) v = Math.round(v * 1.25);
  if (has('grilletes') && (e.stunned || e.frozen)) { const x = Math.round(v * RV('grilletes', .5)); v += x; rs('grilletes', x); }
  if (useArmor && e.armor > 0) { const a = Math.min(e.armor, v); v -= a; e.armor -= a; if (a) float(e.x - 34, e.y - 40, `${a} bloq.`, '#7fb2ff', 22); }
  const dealt = Math.min(e.hp, v); e.hp -= dealt; if (e.d.id === 'dummy') { if (e.max === Number.MAX_VALUE) e.hp = e.max; else e.hp = Math.max(0, e.hp); } // el muñeco del creativo: infinito o con vida, pero nunca muere if (CB) { CB.dmgAll = Math.min(Number.MAX_VALUE, (CB.dmgAll || 0) + dealt); if (!useArmor) CB.dmgDot = Math.min(Number.MAX_VALUE, (CB.dmgDot || 0) + dealt); } e.hurt = 1; e.kx = (Math.random() < .5 ? -1 : 1) * Math.min(14, 4 + dealt / 6);
  if (dealt) { float(e.x + ri(-16, 16), e.y - 24, '-' + bigN(dealt), col, Math.min(56, 32 + Math.log10(dealt + 1) * 6)); burst(e.x, e.y, col === '#fff' ? '#e0484f' : col, 10 + Math.min(dealt, 30)); }
  if (e.d.phase2 && !e.ph2 && e.hp > 0 && e.hp <= e.max * e.d.phase2.at) { e.ph2 = true; e.turn = 0; if (e.d.phase2.str) { e.str = (e.str || 0) + e.d.phase2.str; e.strNew = true; } big = {txt: '¡' + e.d.name + ' se enfurece!', life: 1.6}; whiteFlash = .4; addShake(14); float(e.x, e.y - 100, e.d.phase2.text, '#ff9a3c', 22); }
  if (e.hp <= 0 && e.alive && CB && e.d.id !== 'dummy') {
    const others = CB.enemies.filter(o => o.alive && o !== e && o.hp > 0);
    if (has('mortaja') && e.poison > 0 && others.length) { const o = rnd(others); o.poison += e.poison; rs('mortaja', e.poison); relicPing('mortaja'); float(o.x, o.y - 70, `+${e.poison} veneno`, '#8de05a', 22); }
    if (has('fenix') && e.burn > 0 && others.length) { for (const o of others) o.burn += e.burn; rs('fenix', e.burn * others.length); relicPing('fenix'); }
  }
  if (e.hp <= 0 && e.alive && e.d.id !== 'dummy') { e.alive = false; G.stats.kills++; clog(`${ico('skull', 13, '#ffd257')} ${e.d.name} ${FEM.has(e.d.id) ? 'derrotada' : 'derrotado'}`, '#ffd257'); if (CB) { if (e.d.boss || (CB.kind === 'elite' && !e.minion)) { const bk = G.stats.bk = G.stats.bk || {}, kk = (e.d.boss ? 'k:' : 'e:') + e.d.id; bk[kk] = (bk[kk] || 0) + 1; } if (e.d.boss) { addSouls('bosses', 8, e.x, e.y - 110); G.stats.bosses = (G.stats.bosses || 0) + 1; } else if (CB.kind === 'elite' && !e.minion) { addSouls('elites', 3, e.x, e.y - 110); G.stats.elites = (G.stats.elites || 0) + 1; } else addSouls('kills', 1, e.x, e.y - 110); } if (has('cazador') && CB && !CB.hunted) { CB.hunted = true; G.P.gold += RVi('cazador', 8); rs('cazador', RVi('cazador', 8)); relicPing('cazador'); float(e.x, e.y - 90, '+8 oro', '#f2c14e', 24); } sfx.kill(); noise(.4, .06, 500); burst(e.x, e.y, e.d.color, 50); }
  return v - dealt;
}
async function winCombat() {
  CB.mode = 'won'; delete G.cb; G.stats.fights++; checkChallenges(); clog(`Victoria en ${CB.turn} ${CB.turn === 1 ? 'turno' : 'turnos'}`, '#8de05a', 'end');
  if ((CB.kind === 'elite' || CB.kind === 'boss') && !CB.taken) stt('flawless', 1);
  if (CB.turn <= 1) { stt('oneTurn', 1); if (CB.kind === 'elite') stt('eliteOne', 1); }
  G.log = G.log || []; G.log.push({dt: CB.dmgAll || 0, dot: CB.dmgDot || 0, d: CB.best || 0, c: CB.bestCombo || 0, ehp: CB.enemies.reduce((a, x) => Math.min(Number.MAX_VALUE, a + x.max), 0), e: CB.enemies.map(x => x.d.id).join('+'), k: CB.kind, a: G.act + 1, r: G.row || 0, tu: CB.turn, hp: G.P.hp, mh: G.P.max});
  if (has('reliquiario')) { const v = Math.min(pctHp(RV('reliquiario', 8)), G.P.max - G.P.hp); G.P.hp += v; rs('reliquiario', v); relicPing('reliquiario'); }
  if (CB.kind === 'boss') { if (G.act >= C.acts) addSouls('endless', Math.max(4, 16 - 2 * (G.act - C.acts + 1))); else addSouls('acts', 5 * (G.act + 1)); }
  big = {txt: 'Victoria', life: 1.5}; sfx.victory();
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (G.board[r][c] && IT[G.board[r][c].id].rarity === 'curse') G.board[r][c] = null;
  G.P.weak = 0; G.P.poison = 0;
  await sleep(1200);
  const base = CB.kind === 'boss' ? 40 : CB.kind === 'elite' ? 25 : ri(9, 13);
  const gold = Math.round(base * (isChar('tahur') ? 1.5 : 1)), extra = has('avaro') ? RVi('avaro', 6) : 0; rs('avaro', extra);
  G.P.gold += gold + extra; hud();
  openReward(gold, 0, extra);
}
// Probabilidad de que una pieza salga ya a nivel 2: muy baja al principio y menor cuanto más rara es la pieza.
const lvl2Chance = (rar, kind) => { const hi = rar === 'epic' || rar === 'legendary', early = G.act === 0 && kind === 'combat'; return (early ? .04 : .06 + G.act * .08) * (hi ? (G.act < 2 ? .35 : .5) : 1); };
function openReward(base, interest, extra) {
  const kind = CB.kind, boost = kind === 'elite' ? 4 : kind === 'boss' ? 8 : 0;
  let ids = rollItems(3, boost);
  if (G.tut >= 0 && G.stats.fights === 1) ids[0] = 'escudo';
  const NEW = new Set(ids.filter(id => !META.seen.includes(id))); // nunca vistas en ninguna partida
  const choices = ids.map(id => mk(id, Math.random() < lvl2Chance(IT[id].rarity, kind) ? 2 : 1));
  const relic = null;
  const after = () => {
    if (kind === 'elite') return pickRelic('Botín de élite', relicChoices(3), finishNode);
    if (kind === 'boss' && !CB.bossRelic) { CB.bossRelic = true; { const bc = relicChoices(3, ['b']); if (bc.length < 3) bc.push(...relicChoices(3 - bc.length, ['r'])); return pickRelic('Reliquia del guardián', bc, () => bossBlessing(after)); } }
    if (kind === 'boss') {
      G.P.hp = Math.min(G.P.max, G.P.hp + Math.round(G.P.max * .5));
      if (G.act + 1 >= C.acts && !CB.askedEnd) {
        if (!G.endless && cstat(G.char).wins === 0) return endRun(true);
        CB.askedEnd = true;
        const first = !G.endless;
        return modal(`<div class="frame" style="max-width:520px;margin:auto"><h2>${first ? '¡Has vencido!' : `${actLabel()} superado`}</h2>
        <p class="dim">${first ? 'La mazmorra está limpia. Puedes cerrar la partida o seguir bajando en modo infinito: los actos se repiten y los enemigos se hacen cada vez más fuertes, sin final.' : 'Puedes cerrar la partida aquí y cobrar tus almas, o seguir bajando: el siguiente acto será aún más duro.'}</p>
        <div class="row" style="margin-top:14px"><button class="btn" data-m="end">Terminar partida</button><button class="btn go" data-m="inf">${first ? 'Continuar en modo infinito' : 'Seguir bajando'}</button></div></div>`, {
          end: () => endRun(true),
          inf: () => { G.endless = true; recordWin(); saveRun && saveRun(); after(); },
        });
      }
      return modal(`<div class="frame" style="max-width:500px;margin:auto"><h2>${G.act + 1 >= C.acts ? `Infinito ${G.act + 2 - C.acts}` : `Acto ${G.act + 2}`}</h2><p class="dim">${DATA.acts[AI(G.act + 1)].name}. Recuperas la mitad de tu vida.</p>${kind === 'boss' ? `<p class="dim">Antes de bajar, puedes mejorar una tronera.</p>` : ''}<button class="btn go" data-m="go" style="margin-top:14px">Continuar</button></div>`, {
        go: () => pickSlot('Tronera', () => { G.act++; if (has('corazon')) { const v = pctHp(RV('corazon', 8)); G.P.max += v; G.P.hp += v; rs('corazon', v); } G.map = genMap(G.act); G.pos = null; goMap(); }),
      });
    }
    finishNode();
  };
  const hyCls = c => IT[c.id].rarity === 'legendary' ? ' hype-leg' : '';
  // Cambiar: nuevas opciones. Bloquear: esa pieza no vuelve a salir en la partida y se sustituye por otra.
  const fresh = (n, avoid) => { let ids = []; for (let k = 0; k < 6 && ids.length < n; k++) ids = [...new Set([...ids, ...rollItems(n + 2, boost).filter(id => !avoid.includes(id))])].slice(0, n); ids.forEach(id => { if (!META.seen.includes(id)) NEW.add(id); }); return ids.map(id => mk(id, Math.random() < lvl2Chance(IT[id].rarity, kind) ? 2 : 1)); };
  let banMode = false;
  const RAR = {common: 'Común', rare: 'Rara', epic: 'Épica', legendary: 'Legendaria', evo: 'Evolución', starter: 'Inicial', curse: 'Maldita'};
  const RR = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 0 0-14.5-4.5L4 8"/><path d="M4 3v5h5"/><path d="M4 13a8 8 0 0 0 14.5 4.5L20 16"/><path d="M20 21v-5h-5"/></svg>';
  const LK = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  const SK = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h12"/><path d="M12 6l6 6-6 6"/></svg>';
  // Diseño «billetes»: filas anchas con franja de rareza, icono que sobresale y acciones redondas a la derecha (estilo Megabonk).
  const tk = (c, i) => { const d = IT[c.id]; return `<button class="rwb-tk${hyCls(c)}" style="--rc:${RCOL[d.rarity]}" data-m="pick" data-i="${i}"><span class="rwb-ic">${itemImg(c.id, c.lvl, 60)}</span><span class="rwb-tx"><b>${esc(d.name)}</b><small>${RAR[d.rarity] || ''}${c.lvl > 1 ? ` · nivel ${c.lvl}` : ''}</small></span>${NEW.has(c.id) ? '<span class="rwb-new">Nueva</span>' : ''}</button>`; };
  const act = (m, icon, label, n, on, tt, extra = '') => `<button class="rwb-act${extra}" data-m="${m}" ${on ? '' : 'disabled'} title="${tt}">${icon}${n != null ? `<i>${n}</i>` : ''}<span>${label}</span></button>`;
  const render = () => { modal(`<div class="frame rw">
    <div class="rw-head"><h2>¡Victoria!</h2><span class="rw-gold">+${base} oro${interest ? ` · +${interest} interés` : ''}${extra ? ` · +${extra}` : ''}</span></div>
    <p class="rw-hint${banMode ? ' ban' : ''}">${banMode ? 'Elige la pieza que no quieres volver a ver en esta partida' : 'Elige una pieza para tu mochila'}</p>
    <div class="rwb-body"><div class="rwb-list${banMode ? ' banmode' : ''}">${choices.map(tk).join('')}</div>
    <div class="rwb-acts">
      ${act('reroll', RR, 'Cambiar', G.rerolls, G.rerolls > 0 && !banMode, G.rerolls > 0 ? 'Saca tres piezas nuevas' : 'Sin cambios: consigue más en el campamento')}
      ${act('ban', LK, banMode ? 'Cancelar' : 'Bloquear', banMode ? null : G.locks, G.locks > 0 || banMode, G.locks > 0 ? 'Esa pieza no volverá a salir en la partida' : 'Sin bloqueos: consigue más en el campamento', banMode ? ' on' : '')}
      ${act('skip', SK, 'Saltar', null, !banMode, 'Saltar · +5 oro')}
    </div></div></div>`, {
    pick(i) {
      hideTT();
      if (banMode) { const id = choices[i].id; G.ban.push(id); G.locks--; banMode = false; const nw = fresh(1, choices.map(c => c.id)); if (nw[0]) choices[i] = nw[0]; else choices.splice(i, 1); toast(`${IT[id].name} bloqueada en esta partida`); saveRun(); return render(); }
      addBag(choices[i]); sfx.pickup(); coachEvent('pick'); after();
    },
    skip() { G.P.gold += 5; coachEvent('pick'); after(); },
    reroll() { if (G.rerolls <= 0) return; G.rerolls--; choices.splice(0, choices.length, ...fresh(3, [])); sfx.ui(); saveRun(); render(); },
    ban() { banMode = !banMode; hideTT(); render(); },
  });
  // La descripción completa solo al pasar el ratón
  document.querySelectorAll('#mbox .rwb-tk').forEach(el => { const c = choices[+el.dataset.i]; if (!c) return; const sh = e => showTT(itemTT(c), e.clientX, e.clientY); el.onpointerenter = sh; el.onpointermove = sh; el.onpointerleave = hideTT; });
  };
  render();
  { const r = choices.map(c => IT[c.id].rarity); if (r.includes('legendary')) stt('legSeen', 1); else if (r.includes('epic')) stt('epicSeen', 1); }
  coachEvent('reward');
}
function recordWin() {
  if (G.winRec) return ''; G.winRec = true; META.wins++; { const st = cstat(G.char); st.wins++; if (!st.threats.includes(G.threat)) st.threats.push(G.threat); } let u = '';
  { const cs = cstat(G.char), m = tmaxOf(G.char); if (G.threat >= m && m < 5) { cs.tmax = G.threat + 1; cs.tsel = cs.tmax; u = `<p style="color:${THREATS[cs.tmax].c}" class="fd">Amenaza ${cs.tmax} (${THREATS[cs.tmax].n}) desbloqueada con ${CH[G.char].name}</p>`; } }
  META.threatMax = Math.max(META.threatMax || 0, ...DATA.chars.map(x => tmaxOf(x.id)));
  saveMeta(); return u;
}
