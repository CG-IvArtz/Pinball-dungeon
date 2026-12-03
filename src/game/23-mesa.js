// ---------- Edición de la mesa ----------
function rotate(dir = 1) {
  if (!CB || CB.mode !== 'prep') return;
  const nr = C.offsetGrid ? 6 : 4;
  if (hand) hand.rot = (hand.rot + dir + nr) % nr;
  else if (hover) { const cl = G.board[hover[1]][hover[0]]; if (cl && IT[cl.id].links) cl.rot = (cl.rot + dir + nr) % nr; }
  sfx.rotate(); renderSide(); coachEvent('rotate');
}
function placeAt(c, r) {
  const cur = G.board[r][c];
  if (cur && IT[cur.id].rarity === 'curse') return false;
  if (sameMerge(hand, cur)) {
    const n = mk(cur.id, cur.lvl + 1, cur.rot); G.board[r][c] = n; hand = null; n.flash = 1; n.sq = 1;
    burst(...center(c, r), '#ffd257', 46); jingle(); whiteFlash = .2; coachEvent('fused');
    renderSide(); return true;
  }
  const placed = hand; G.board[r][c] = hand; hand = cur || null; if (placed) placed.sq = 1; sfx.place();
  if (placed) coachEvent('placed', placed.id);
  renderSide(); return true;
}
// Shift + clic: la pieza va directa al primer hueco libre de la mesa (de arriba abajo, de izquierda a derecha).
function placeFirstEmpty(cl) {
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (!G.board[r][c]) { const keep = hand; hand = cl; placeAt(c, r); hand = keep; renderSide(); return true; }
  toast('No hay huecos libres en la mesa'); sfx.deny(); return false;
}
function pickFromBoard(c, r) {
  const cur = G.board[r][c]; if (!cur || IT[cur.id].rarity === 'curse') return false;
  hand = cur; G.board[r][c] = null; sfx.lift(); renderSide(); return true;
}
function toBag() { if (!hand) return; addBag(hand); hand = null; renderSide(); }
function renderTurns() {
  const tb = $('#turnBar'); if (!tb) return;
  if (!G || !CB) { tb.innerHTML = ''; return; }
  const me = CB.acting == null && CB.mode !== 'won';
  let h = `<span class="tchip me ${me ? 'act' : ''}" data-tt="${esc(CH[G.char].name)}|Tu turno: prepara la mesa y lanza.">${portraitImg(G.char, 28)}<b>Tú</b></span>`;
  CB.enemies.forEach((e, i) => {
    if (!e.alive) return;
    const mv = curMove(e);
    const it = e.stunned || e.frozen ? (e.frozen ? 'Congelado' : 'Aturdido') : mv.t === 'atk' || mv.t === 'release' ? `${ico('sword', 14, '#ff8a8a')} ${bigN(atkVal(mv, e))}` : mv.t === 'charge' ? `${ico('hourglass', 14, '#ffd257')} …` : mv.t === 'multi' ? `${ico('sword', 14, '#ff8a8a')} ${atkVal(mv, e)}×${mv.n}` : ({def: ico('shield', 14, '#7fb2ff'), defall: ico('shield', 14, '#7fb2ff'), buf: ico('up', 14, '#ff9a3c'), heal: ico('heart', 14, '#8de05a'), regen: ico('heart', 14, '#8de05a'), weak: ico('down', 14, '#c27bff'), ppoison: ico('drop', 14, '#8de05a'), web: ico('web', 14, '#d8cfc0'), shell: ico('shield', 14, '#ffd257'), thorns: ico('spikes', 14, '#ff9a3c'), drain: ico('down', 14, '#45d6cf'), summon: ico('skull', 14, '#d8cfc0'), wound: ico('fang', 14, '#ff6b6b')})[mv.t] || '?';
    h += `<span class="tarr">›</span><button class="tchip ${i === CB.target ? 'tgt' : ''} ${CB.acting === i ? 'act' : ''}" data-tgt="${i}" data-tt="${esc(e.d.name)}|${esc(moveDesc(mv))}. Pulsa para apuntarle.">${enemyImg(e.d.id, 28)}<b>${esc(e.d.name)}</b><i>${it}</i></button>`;
  });
  tb.innerHTML = h;
}
$('#turnBar').addEventListener('click', e => {
  const b = e.target.closest('[data-tgt]'); if (!b || !CB) return;
  const i = +b.dataset.tgt; if (CB.enemies[i] && CB.enemies[i].alive) { CB.target = i; sfx.target(); renderSide(); }
});
function renderSide() {
  renderTurns();
  if (!G || !CB) return;
  const prep = CB.mode === 'prep', cap = bagCap();
  let h = '';
  for (let i = 0; i < Math.max(cap, G.bag.length); i++) {
    const cl = G.bag[i];
    h += cl ? `<button class="bi" data-i="${i}" ${prep ? '' : 'disabled'} aria-label="${esc(IT[cl.id].name)}">${itemImg(cl.id, cl.lvl, LAY.desk ? 96 : 40)}</button>` : '<span class="bi empty"></span>';
  }
  $('#bag').innerHTML = h; $('#bag').style.setProperty('--bagn', Math.min(12, Math.max(cap, G.bag.length)));
  $('#bag').classList.toggle('drop', !!hand && prep);
  $('#bagCnt').textContent = `${G.bag.length}/${cap}`;
  $('#bRot').disabled = !prep; $('#bSell').disabled = !prep || !hand;
  $('#bSell').textContent = hand ? `Vender · ${sellPrice(hand)}` : 'Vender';
  $('#bFight').disabled = !prep && CB.mode !== 'aim';
  $('#bFight').classList.toggle('go', prep);
  $('#bFight').innerHTML = prep ? (CB.started ? 'Volver a tirar' : 'Combatir') : CB.mode === 'aim' ? 'Reorganizar mesa' : '…';
  const ch = CH[G.char];

}
$('#bag').addEventListener('pointerdown', e => {
  if (!CB || CB.mode !== 'prep') return;
  audio();
  const b = e.target.closest('.bi:not(.empty)');
  if (!b) { if (hand) toBag(); return; }
  e.preventDefault(); hideTT();
  const i = +b.dataset.i, cl = G.bag[i];
  if (e.shiftKey && !hand) { G.bag.splice(i, 1); if (!placeFirstEmpty(cl)) { G.bag.splice(i, 0, cl); renderSide(); } return; }
  if (hand) {
    if (sameMerge(hand, cl)) { G.bag[i] = mk(cl.id, cl.lvl + 1); hand = null; jingle(); coachEvent('fused'); renderSide(); return; }
    G.bag[i] = hand; hand = cl; renderSide(); return;
  }
  G.bag.splice(i, 1); hand = cl; drag = {sx: e.clientX, sy: e.clientY, moved: false, from: 'bag'};
  sfx.lift(); renderSide();
});
$('#bag').addEventListener('pointerover', e => { const b = e.target.closest('.bi:not(.empty)'); if (b && G && !drag) { const r = b.getBoundingClientRect(); showTT(itemTT(G.bag[+b.dataset.i]), r.left, r.bottom - 6); } });
$('#bag').addEventListener('pointerout', e => { if (e.target.closest('.bi')) hideTT(); });
$('#bRot').addEventListener('click', () => rotate());
$('#bSell').addEventListener('click', () => { if (!hand) return; G.P.gold += sellPrice(hand); hand = null; sfx.coin(); noise(.08, .03, 3000); hud(); renderSide(); });
$('#bFight').addEventListener('click', () => { audio(); if (CB && CB.mode === 'aim') toEdit(); else beginFight(); });
function toEdit() { if (!CB || CB.mode !== 'aim') return; CB.mode = 'prep'; sfx.ui(); renderSide(); }

// Coordenadas lógicas según la zona bajo el puntero (escenario o mesa); posB siempre en las de la mesa (arrastrar piezas).
const pos = e => { const rc = cv.getBoundingClientRect(), px = e.clientX - rc.left, py = e.clientY - rc.top; return px >= LAY.split ? fromScrB(px, py) : fromScrS(px, py); };
const posB = e => { const rc = cv.getBoundingClientRect(); return fromScrB(e.clientX - rc.left, e.clientY - rc.top); };
function enemyAt(x, y) { if (!CB) return -1; let best = -1, bd = 1e9; CB.enemies.forEach((e, i) => { if (!e.alive) return; const d = Math.hypot(x - e.x, y - e.y); if (d < 64 * e.s && d < bd) { bd = d; best = i; } }); return best; }
function canvasTT(e, x, y) {
  if (!CB || drag) return hideTT();
  const cl = hover && G.board[hover[1]][hover[0]], ei = x < SW ? enemyAt(x, y) : -1;
  const it = CB.enemies.find(en => en.alive && Math.abs(x - en.x) < 36 && Math.abs(y - intentY(en)) < 17);
  const stE = CB.enemies.find(en => en.alive && Math.abs(y - (GROUND + 44)) < 14 && Math.abs(x - en.x) < 60);
  if (it) { const mv = curMove(it), [t, d] = intentInfo(mv, it); showTT(`<b>${t}</b><span class="dim">${d}</span>`, e.clientX, e.clientY); return; }
  if (stE && (stE.armor || stE.burn || stE.poison || stE.str || stE.vuln)) { showTT(`<b>Estados</b><ul>${stE.armor ? `<li>Armadura ${stE.armor}: bloquea daño de tu próximo tiro.</li>` : ''}${stE.burn ? `<li>Quemadura ${stE.burn}: al final del turno hace su valor y se reduce a la mitad.</li>` : ''}${stE.poison ? `<li>Veneno ${stE.poison}: al final del turno hace su valor y baja 1.</li>` : ''}${stE.str ? `<li>Fortalecido (${stE.str} turno${stE.str > 1 ? 's' : ''}): sus ataques hacen un 50% más de daño.</li>` : ''}${stE.vuln ? `<li>Vulnerable (${stE.vuln} turno${stE.vuln > 1 ? 's' : ''}): recibe un ${Math.round(vulnF() * 100)}% más de daño.</li>` : ''}</ul>`, e.clientX, e.clientY); return; }
  if (Math.abs(x - PX) < 60 && y > PY - 70 && y < GROUND + 60 && x < SW) { showTT(`<b>${esc(CH[G.char].name)}</b><span class="dim">${Math.max(0, G.P.hp)}/${G.P.max} vida · ${esc(CH[G.char].passive)}</span><ul>${G.P.armor ? `<li>Armadura ${G.P.armor}: bloquea daño este turno.</li>` : ''}${G.P.weak ? `<li>Debilidad ${G.P.weak}: tu próximo tiro hace −25%.</li>` : ''}${G.P.poison ? `<li>Veneno ${G.P.poison}: pierdes vida al final de cada turno.</li>` : ''}</ul>`, e.clientX, e.clientY); return; }
  if (cl && CB.mode !== 'shot') {
    showTT(itemTT(cl, sameMerge(hand, cl) ? `<div class="fus">Soltar aquí: sube a nivel ${cl.lvl + 1}</div>` : ''), e.clientX, e.clientY);
  } else if (ei >= 0) {
    const en = CB.enemies[ei], mv = curMove(en);
    const pas = (en.affix && en.affix !== 'regenera' ? `<br><span style="color:#ff9a3c">${DATA.affixes[en.affix].name}: ${DATA.affixes[en.affix].text}</span>` : '') + (en.d.boss && CB.curse && DATA.curses[CB.curse] ? `<br><span style="color:#ff8a8a">${esc(DATA.curses[CB.curse].name)}: ${esc(DATA.curses[CB.curse].text)}</span>` : '');
    showTT(`<b>${esc(en.d.name)}</b><span class="dim">${bigN(en.hp)}/${bigN(en.max)} vida</span>${pas}${en.d.phase2 && !en.ph2 ? `<br><span style="color:#ff9a3c">Al bajar del ${Math.round(en.d.phase2.at * 100)}% de vida: ${esc(en.d.phase2.text)}</span>` : ''}`, e.clientX, e.clientY);
  } else if (y > SLOT_Y && y < SLOT_Y + TRON_H && x > WL && x < WR) {
    const sw = (WR - WL) / G.slots.length, i = Math.max(0, Math.min(4, Math.floor((x - WL) / sw)));
    showTT(`<b>Tronera ×${fmt(G.slots[i])}</b><span class="dim">${i === CB.sealed ? 'Sellada este turno: no multiplica.' : `Cada bola que cae aquí suma +${fmt(G.slots[i] - 1)} al multiplicador.`}</span>`, e.clientX, e.clientY);
  } else hideTT();
}
cv.addEventListener('pointermove', e => {
  if (!CB) return;
  const [x, y] = pos(e); hover = cellAt(x, y); aimPt = {x, y};
  if (CB.mode === 'aim' && x > WL - 10) setAimFrom(x, y);
  canvasTT(e, x, y);
});
window.addEventListener('pointermove', e => {
  if (!drag) return;
  if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 6) drag.moved = true;
  const [x, y] = posB(e); aimPt = {x, y}; hover = cellAt(x, y);
});
window.addEventListener('pointerup', e => {
  if (drag && hand && CB && CB.mode === 'prep' && drag.moved) {
    const [x, y] = posB(e), at = cellAt(x, y), el = document.elementFromPoint(e.clientX, e.clientY), overBag = !!(el && el.closest('#bag'));
    const slot = el && el.closest('#bag .bi:not(.empty)'), tgtBag = slot ? G.bag[+slot.dataset.i] : null;
    if (tgtBag && sameMerge(hand, tgtBag)) { const i = G.bag.indexOf(tgtBag); G.bag[i] = mk(tgtBag.id, tgtBag.lvl + 1); hand = null; jingle(); coachEvent('fused'); renderSide(); drag = null; return; }
    if (at) { if (!placeAt(...at)) returnHand(drag.from); }
    else if (overBag || drag.from === 'bag') toBag();
    else returnHand(drag.from);
  }
  drag = null;
});
// Del panel creativo (from 'crea'): soltar fuera de la mesa es cancelar.
function returnHand(from) { if (!hand) return; if (from === 'crea') { hand = null; renderSide(); return; } if (Array.isArray(from) && !G.board[from[1]][from[0]]) { G.board[from[1]][from[0]] = hand; hand = null; renderSide(); } else toBag(); }
cv.addEventListener('pointerleave', () => { hover = null; hideTT(); });
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('wheel', e => { if (CB && CB.mode === 'prep') { e.preventDefault(); rotate(e.deltaY > 0 ? 1 : -1); } }, {passive: false});
cv.addEventListener('pointerdown', e => {
  if (!CB) return;
  audio(); hideTT();
  const [x, y] = pos(e); hover = cellAt(x, y); aimPt = {x, y};
  if (CB.mode === 'prep') {
    if (e.button === 2) return rotate();
    if (CB.started && x < SW && !hand) { const ei = enemyAt(x, y); if (ei >= 0) { CB.target = ei; sfx.target(); return; } }
    const at = cellAt(x, y); if (!at) return;
    if (hand) { placeAt(...at); return; }
    if (pickFromBoard(...at)) drag = {sx: e.clientX, sy: e.clientY, moved: false, from: at};
    return;
  }
  if (CB.mode === 'aim' && e.button === 0) {
    const ei = x < SW ? enemyAt(x, y) : -1;
    if (ei >= 0) { CB.target = ei; sfx.target(); renderSide(); return; }
    if (x > WL - 10) { setAimFrom(x, y); pressed = true; cv.setPointerCapture(e.pointerId); }
  }
});
cv.addEventListener('pointerup', e => { if (CB && CB.mode === 'aim' && pressed) { const [x, y] = pos(e); setAimFrom(x, y); launch(); } pressed = false; });
const keysDown = {};
addEventListener('keydown', e => {
  keysDown[e.key] = true;
  const k = e.key;
  if (k === 'f' || k === 'F') fastHeld = true;
  if (!$('#sChars').hidden && $('#modal').hidden && charKey(k)) { e.preventDefault(); return; }
  if ((k === 'l' || k === 'L') && G && $('#modal').hidden && !$('#hud').hidden) { openLog(); return; }
  if (!$('#modal').hidden) {
    if (k === 'Escape' && MH.close) { MH.close(); return; }
    if (/^[1-9]$/.test(k)) { const el = [...$('#mbox').querySelectorAll('.card[data-m]:not([disabled]), .btn[data-m="opt"]:not([disabled])')][+k - 1]; if (el) { e.preventDefault(); el.click(); } return; }
    if (k === 'Enter' && !e.target.closest('button')) { const el = $('#mbox').querySelector('.btn.go[data-m]:not([disabled])'); if (el) { e.preventDefault(); el.click(); } }
    return;
  }
  if (k === 'Escape') { if (G && (scene === 'sMap' || scene === 'sCombat')) { if (hand && CB && CB.mode === 'prep') toBag(); else openPause(); } else if (scene !== 'sTitle') goTitle(); return; }
  if (scene !== 'sCombat' || !CB) return;
  if (CB.mode === 'prep') {
    if ((k === 'e' || k === 'E') && CB.started) beginFight();
    else if (k === 'r' || k === 'R') rotate(1);
    else if (k === 'q' || k === 'Q') rotate(-1);
    else if (k === ' ' || k === 'Enter') { e.preventDefault(); audio(); beginFight(); }
  } else if (CB.mode === 'aim') {
    if (k === ' ' || k === 'Enter') { e.preventDefault(); audio(); launch(); }
    else if (k === 'Tab') { e.preventDefault(); cycleTarget(e.shiftKey ? -1 : 1); }
    else if (k === 'e' || k === 'E') toEdit();
    else if (/^[1-3]$/.test(k)) { const i = +k - 1; if (CB.enemies[i] && CB.enemies[i].alive) { CB.target = i; sfx.target(); renderSide(); } }
  }
});
addEventListener('keyup', e => { keysDown[e.key] = false; if (e.key === 'f' || e.key === 'F') fastHeld = false; });
// Élites regeneradoras: la curación es un movimiento más de su ciclo, no una pasiva.
const REGEN_MOVES = new WeakMap();
const movesOf = e => {
  const M = e.ph2 && e.d.phase2 ? e.d.phase2.moves : e.d.moves;
  if (e.affix !== 'regenera') return M;
  if (!REGEN_MOVES.has(M)) REGEN_MOVES.set(M, [...M.slice(0, 2), {t: 'regen', v: 15}, ...M.slice(2)]);
  return REGEN_MOVES.get(M);
};
const curMove = e => { const M = movesOf(e); return M[e.turn % M.length]; };
function intentInfo(mv, e) {
  const v = mv.t === 'atk' || mv.t === 'multi' ? atkVal(mv, e) : mv.v;
  return {
    atk: ['Ataque', `Va a atacar por ${v} de daño.`],
    multi: ['Ataque múltiple', `Va a atacar ${mv.n} veces por ${v} de daño.`],
    def: ['Defensa', `Va a ganar ${v} de armadura, que bloquea daño de tu próximo tiro.`],
    defall: ['Protección', `Va a dar ${v} de armadura a todos los enemigos.`],
    buf: ['Fortalecer', `Se fortalece ${v} turno${v > 1 ? 's' : ''}: mientras dure, sus ataques hacen un 50% más de daño.`],
    heal: ['Curación', `Va a curar ${v} de vida a todos los enemigos.`],
    regen: ['Regenerarse', `Va a curarse un ${v}% de su vida máxima. Si arde o está envenenado, solo la mitad.`],
    weak: ['Debilitar', `Te aplicará ${v} de Debilidad: tus tiros hacen un 25% menos de daño.`],
    ppoison: ['Envenenar', `Te aplicará ${v} de veneno: pierdes vida al final de cada turno.`],
    charge: ['Cargando', 'Está acumulando fuerza para un golpe devastador. No sabrás cuánto hasta que vaya a golpear: mátalo, aturdelo, congélalo o prepara armadura.'],
    release: ['Golpe cargado', `Va a descargar un golpe de ${v} de daño.`],
    wound: ['Herida', `Te herirá: durante ${v} turnos tu curación se reduce a la mitad.`],
    web: ['Telarañas', `Envolverá ${v} piezas de tu mesa: no se activarán en tu próximo tiro.`],
    shell: ['Caparazón', `Se esconde en su caparazón: tu próximo tiro no le hace daño, y se fortalece ${v} turnos (+50% de daño). El veneno y la quemadura sí le afectan.`],
    thorns: ['Espinas', `Se cubre de espinas: en tu próximo tiro recibes ${v} de daño por cada 10 golpes (como mucho, un 35% de tu vida máxima).`],
    drain: ['Drenar', 'Te drenará: tu próximo tiro empieza con el multiplicador a la mitad.'],
    summon: ['Invocar', `Invocará ${EN[mv.id] ? EN[mv.id].name.toLowerCase() : 'aliado'}s hasta tener ${mv.n || 1} a su lado.`],
  }[mv.t];
}
function moveText(mv, e) {
  const v = mv.t === 'atk' || mv.t === 'multi' ? atkVal(mv, e) : mv.v;
  return {atk: `ataca por ${v}`, multi: `ataca ${mv.n}× por ${v}`, def: `se protege ${v}`, defall: `protege a todos ${v}`, buf: `se fortalece ${v}`, heal: `cura ${v} a todos`, regen: `se regenera un ${v}%`, weak: `te debilita ${v}`, ppoison: `te envenena ${v}`, web: `envuelve ${v} piezas`, charge: 'carga…', release: `golpe cargado ${v}`, wound: `herida ${v}`, shell: 'se acoraza', thorns: `espinas ${v}`, drain: 'drena', summon: 'invoca'}[mv.t];
}

