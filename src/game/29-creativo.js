// ---------- Modo creativo (oculto, para pruebas) ----------
// Entrada: en el menú principal escribe «pirula» con el teclado, o toca 7 veces seguidas el título del juego.
// Mesa libre contra un muñeco que no muere ni ataca. Nada de lo que pase aquí se guarda: al salir, el progreso
// (almas, grimorio, estadísticas) vuelve a como estaba y la partida normal guardada sigue intacta.
const CREA = {fa: null, fb: null, flvl: 1, meta: null, lvl: 1, rlvl: 1, tab: 'items', btn: null, open: true, q: '', pHp: 9999, dHp: Infinity};
EN.dummy = {id: 'dummy', act: 0, name: 'Muñeco de pruebas', hp: 1, color: '#b08a5a', body: 'box', extras: [], scale: 1, moves: [{t: 'idle'}]};
const isCrea = () => !!(G && G.creative);

function startCreative() {
  if (isCrea()) return;
  CREA.meta = JSON.stringify(META);
  const ch = CH[selChar] ? selChar : Object.keys(CH)[0];
  G = {char: ch, act: 0, map: null, pos: null, row: 0, threat: 0, tut: -1, creative: true,
    rlv: {}, P: {hp: CREA.pHp, max: CREA.pHp, gold: 0, armor: 0, relics: [], weak: 0, poison: 0},
    slots: [2, 1, 1.5, 1, 2], customs: {}, board: Array.from({length: ROWS}, () => Array(COLS).fill(null)), bag: [],
    stats: {kills: 0, maxHit: 0, maxCombo: 0, fights: 0}, rerolls: 0, locks: 0, ban: []};
  creaFight(); creaButton(); toast('Modo creativo');
  setTimeout(() => openCreative(), 300);
}
// Combate nuevo contra el muñeco (se conserva la mesa y la mochila): sirve también para volver a editar la mesa.
// Diseño de mesa en texto para compartir: «PDM1:» + JSON {ch: personaje, rel: reliquias, b: [[col, fila, id, nivel, giro], …]}.
function boardCode() {
  const b = []; eachCell((cl, c, r) => b.push([c, r, cl.id, cl.lvl, cl.rot || 0]));
  const cu = {}; for (const x of b) if (IT[x[2]] && IT[x[2]].rarity === 'fusion') cu[x[2]] = IT[x[2]]; // las amalgamas viajan con su receta
  return 'PDM1:' + JSON.stringify({ch: G.char, rel: G.P.relics, rlv: G.rlv || {}, cu, b});
}
function applyBoardCode(txt) {
  const m = String(txt || '').trim().match(/^PDM1:(.+)$/s); if (!m) return 'El texto no empieza por PDM1:';
  let o; try { o = JSON.parse(m[1]); } catch (e) { return 'El diseño está mal copiado (no se puede leer)'; }
  if (!o || !Array.isArray(o.b)) return 'Al diseño le falta la mesa';
  if (o.cu && typeof o.cu === 'object') for (const id in o.cu) if (/^fx/.test(id) && o.cu[id] && o.cu[id].rarity === 'fusion') { G.customs = G.customs || {}; G.customs[id] = o.cu[id]; registerCustom(id, o.cu[id]); }
  const bad = o.b.filter(x => !IT[x[2]]).map(x => x[2]); if (bad.length) return 'Piezas desconocidas: ' + bad.join(', ');
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) G.board[r][c] = null;
  for (const [c, r, id, lvl, rot] of o.b) if (r >= 0 && r < ROWS && c >= 0 && c < COLS) G.board[r][c] = mk(id, Math.max(1, Math.min(3, lvl || 1)), rot || 0);
  if (Array.isArray(o.rel)) G.P.relics = o.rel.filter(id => RL[id]);
  G.rlv = {}; if (o.rlv && typeof o.rlv === 'object') for (const k in o.rlv) if (RL[k]) G.rlv[k] = Math.max(1, Math.min(5, +o.rlv[k] || 1));
  if (o.ch && CH[o.ch]) G.char = o.ch;
  creaFight(); hud(); return '';
}
function creaFight() {
  if (hand) { addBag(hand); hand = null; }
  startCombat({type: 'combat', enc: ['dummy']});
  dummyHp();
}
// Vida del muñeco: infinita (no baja nunca) o un número; si llega a 0 no muere, se rellena al empezar tu siguiente turno.
function dummyHp() { if (!CB) return; for (const e of CB.enemies) if (e.d.id === 'dummy') { e.hp = e.max = isFinite(CREA.dHp) ? CREA.dHp : Number.MAX_VALUE; e.alive = true; } }
function exitCreative() {
  if (!isCrea()) return;
  try { const m = JSON.parse(CREA.meta); for (const k of Object.keys(META)) delete META[k]; Object.assign(META, m); } catch (e) {}
  C.chainInf = false; G = null; CB = null;
  if (CREA.btn) CREA.btn.hidden = true;
  const d = $('#creaDock'); if (d) d.hidden = true;
  saveMeta();
}
function creaButton() {
  if (!CREA.btn) {
    const b = document.createElement('button'); b.className = 'btn sm crea-btn'; b.id = 'bCrea'; b.textContent = 'Creativo';
    b.addEventListener('click', () => { if (CREA.open && creaDocked()) { CREA.open = false; creaVis(); } else openCreative(); }); $('#bFight').after(b); CREA.btn = b;
  }
  CREA.btn.hidden = false;
}

// Panel creativo. En PC va acoplado en el escenario (a la izquierda) y las piezas se arrastran directamente a la mesa;
// en móvil se abre como ventana. El botón «Creativo» lo muestra u oculta; durante el tiro se esconde solo.
function creaHTML() {
  const RC = {common: '#b9b2c8', rare: '#5aa8ff', epic: '#c27bff', legendary: '#ffb347', curse: '#e0484f'}, ORD = {common: 0, rare: 1, epic: 2, legendary: 3, curse: 4};
  const items = DATA.items.filter(d => !d.id.startsWith('fx')).sort((a, b) => (ORD[a.rarity] ?? 5) - (ORD[b.rarity] ?? 5) || a.name.localeCompare(b.name, 'es'));
  const rels = DATA.relics.slice().sort((a, b) => a.name.localeCompare(b.name, 'es'));
  const tab = (id, t) => `<button class="btn sm ${CREA.tab === id ? 'go' : ''}" data-c="tab" data-v="${id}">${t}</button>`;
  let body = '';
  if (CREA.tab === 'items') {
    body = `<div class="crea-bar"><input id="creaQ" type="search" placeholder="Buscar pieza…" autocomplete="off" value="${CREA.q || ''}">
      <span>Nivel</span>${[1, 2, 3].map(l => `<button class="btn sm ${CREA.lvl === l ? 'go' : ''}" data-c="lvl" data-v="${l}">${l}</button>`).join('')}</div>
      <p class="crea-hint">Arrastra una pieza a la mesa, Shift + clic para ponerla en el primer hueco libre o clic para la mochila (${G.bag.length}/${bagCap()}).</p>
      <div class="crea-grid">${items.map(d => `<button class="crea-it" data-c="add" data-v="${d.id}" data-q="${d.name.toLowerCase()} ${d.id}" style="--rc:${RC[d.rarity] || '#888'}">${itemImg(d.id, CREA.lvl, 56)}<b>${d.name}</b></button>`).join('')}</div>`;
  } else if (CREA.tab === 'fuse') {
    const base = items.filter(d => d.rarity !== 'curse' && d.rarity !== 'fusion');
    const slot = (id, k) => `<button class="crea-it crea-slot" data-c="fclr" data-v="${k}">${id ? itemImg(id, CREA.lvl, 56) + `<b>${IT[id].name}</b>` : '<span class="dim" style="font-size:34px">+</span>'}</button>`;
    let prev = '<p class="dim">Elige dos piezas distintas</p>', ok = false;
    if (CREA.fa && CREA.fb) {
      const a = mk(CREA.fa, CREA.lvl), b = mk(CREA.fb, CREA.lvl), f = fusionResult(a, b);
      if (CREA.fa === CREA.fb) prev = '<p class="dim">Dos piezas iguales no se fusionan (súbeles el nivel)</p>';
      else if (f.blocked) prev = '<p class="dim">Una amalgama no se puede volver a fusionar</p>';
      else if (f.evo) { prev = itemCard({id: f.id, lvl: CREA.flvl, rot: 0}, 'disabled data-static'); ok = true; }
      else { IT.__creaPrev = f.def; prev = itemCard({id: '__creaPrev', lvl: CREA.flvl, rot: 0}, 'disabled data-static'); ok = true; }
    }
    body = `<div class="crea-bar"><span>Nivel de las piezas</span>${[1, 2, 3].map(l => `<button class="btn sm ${CREA.lvl === l ? 'go' : ''}" data-c="lvl" data-v="${l}">${l}</button>`).join('')}
      <span>Nivel del resultado</span>${[1, 2, 3].map(l => `<button class="btn sm ${CREA.flvl === l ? 'go' : ''}" data-c="flvl" data-v="${l}">${l}</button>`).join('')}</div>
      <div class="crea-fuse">${slot(CREA.fa, 'a')}<span>+</span>${slot(CREA.fb, 'b')}<span>=</span><div class="crea-prev">${prev}</div>
        <div class="crea-fbtn"><button class="btn sm go" data-c="fmk" data-v="board" ${ok ? '' : 'disabled'}>A la mesa</button><button class="btn sm" data-c="fmk" data-v="bag" ${ok ? '' : 'disabled'}>A la mochila</button></div></div>
      <div class="crea-bar"><input id="creaQ" type="search" placeholder="Buscar pieza…" autocomplete="off" value="${CREA.q || ''}"></div>
      <p class="crea-hint">Clic en una pieza para ponerla en el primer hueco (A o B). Clic en un hueco para vaciarlo. Si la pareja es una receta, sale su evolución, como en el altar.</p>
      <div class="crea-grid">${base.map(d => `<button class="crea-it" data-c="fpick" data-v="${d.id}" data-q="${d.name.toLowerCase()} ${d.id}" style="--rc:${RC[d.rarity] || '#888'}">${itemImg(d.id, CREA.lvl, 56)}<b>${d.name}</b></button>`).join('')}</div>`;
  } else if (CREA.tab === 'relics') {
    body = `<div class="crea-bar"><input id="creaQ" type="search" placeholder="Buscar reliquia…" autocomplete="off" value="${CREA.q || ''}">
      <span>Nivel</span>${[1, 2, 3, 4, 5].map(l => `<button class="btn sm ${CREA.rlvl === l ? 'go' : ''}" data-c="rlvl" data-v="${l}">${l}</button>`).join('')}<span class="crea-n">${G.P.relics.length} activas</span></div>
      <p class="crea-hint">Clic: activa la reliquia al nivel elegido. Si ya está activa, le pone ese nivel; si ya lo tiene, la quita.</p>
      <div class="crea-grid">${rels.map(r => `<button class="crea-it ${has(r.id) ? 'on' : ''}" data-c="rel" data-v="${r.id}" data-q="${r.name.toLowerCase()} ${r.id}" data-tt="${esc(r.name)}|${esc(r.text || '')}"><b>${r.name}</b>${has(r.id) ? `<small>Nv ${RLV(r.id)}</small>` : ''}</button>`).join('')}</div>`;
  } else {
    body = `<div class="crea-opts">
      <div class="crea-bar"><label>Vida del personaje <input id="creaPHp" type="number" min="1" step="1" value="${G.P.max}"></label>
        <label>Vida del muñeco <input id="creaDHp" type="text" inputmode="numeric" placeholder="∞ (vacío)" value="${isFinite(CREA.dHp) ? CREA.dHp : ''}"></label>
        <button class="btn sm go" data-c="hp">Aplicar vida</button></div>
      <label>Personaje <select id="creaCh">${Object.values(CH).map(c => `<option value="${c.id}" ${G.char === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}</select></label>
      <button class="btn sm ${C.chainInf ? 'go' : ''}" data-c="inf">Bucle infinito real: ${C.chainInf ? 'sí' : 'no'}</button>
      <button class="btn sm" data-c="clearBoard">Vaciar mesa</button>
      <button class="btn sm" data-c="clearBag">Vaciar mochila</button>
      <button class="btn sm" data-c="reset">Combate nuevo (quita estados)</button>
      <div class="crea-code"><b>Diseño de mesa</b>
        <textarea id="creaCode" rows="4" spellcheck="false" placeholder="Pega aquí un diseño (PDM1:…)"></textarea>
        <div class="crea-bar"><button class="btn sm go" data-c="paste">Cargar diseño</button><button class="btn sm" data-c="copy">Copiar diseño actual</button><span id="creaMsg" class="crea-n"></span></div></div>
      <button class="btn sm red" data-c="exit">Salir del modo creativo</button></div>`;
  }
  return `<div class="crea-tabs">${tab('items', 'Piezas')}${tab('fuse', 'Amalgamas')}${tab('relics', 'Reliquias')}${tab('opts', 'Opciones')}<button class="btn sm crea-x" data-c="close" aria-label="Ocultar">✕</button></div>${body}`;
}
const creaDocked = () => LAY.desk && $('#sceneSlot') && $('#sceneSlot').offsetWidth > 0;
function creaHost() {
  let d = $('#creaDock');
  if (!d) { d = document.createElement('div'); d.id = 'creaDock'; d.className = 'frame crea crea-dock'; d.hidden = true; d.addEventListener('click', creaClick); d.addEventListener('pointerdown', creaDown); d.addEventListener('dragstart', e => e.preventDefault()); $('#sceneSlot').appendChild(d); }
  return d;
}
function openCreative() {
  if (!isCrea()) return;
  CREA.open = true;
  if (creaDocked()) { const d = creaHost(); d.innerHTML = creaHTML(); creaBind(d); creaVis(); return; }
  modal(`<div class="frame crea"><h2>Modo creativo</h2>${creaHTML()}</div>`, {});
  const box = $('#mbox'); if (!box.__crea) { box.__crea = 1; box.addEventListener('click', creaClick); box.addEventListener('pointerdown', creaDown); box.addEventListener('dragstart', e => { if (e.target.closest('.crea-it')) e.preventDefault(); }); } creaBind(box);
}
// Visible solo mientras se prepara o se apunta; durante el tiro y el turno enemigo se oculta para ver el combate.
function creaVis() { const d = $('#creaDock'); if (d) { const h = !(isCrea() && CREA.open && CB && (CB.mode === 'prep' || CB.mode === 'aim')); if (d.hidden !== h) d.hidden = h; } }
{ const tick = () => { if (isCrea()) creaVis(); requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
function creaBind(root) {
  const q = root.querySelector('#creaQ');
  const filt = () => { const v = (CREA.q = q.value).trim().toLowerCase(); root.querySelectorAll('.crea-it[data-q]').forEach(b => { b.hidden = !!v && !b.dataset.q.includes(v); }); };
  if (q) { q.addEventListener('input', filt); filt(); }
  root.querySelectorAll('.crea-it[data-c=add], .crea-it[data-c=fpick]').forEach(b => { b.addEventListener('pointerenter', ev => { if (!drag) showTT(itemTT(mk(b.dataset.v, CREA.lvl)), ev.clientX, ev.clientY); }); b.addEventListener('pointerleave', () => hideTT()); });
  const ch = root.querySelector('#creaCh'); if (ch) ch.addEventListener('change', () => { G.char = ch.value; hud(); renderSide(); });
}
function creaClick(ev) {
  const b = ev.target.closest('[data-c]'); if (!b || !isCrea()) return;
  const v = b.dataset.v, A = {
    tab() { CREA.tab = v; CREA.q = ''; },
    lvl() { CREA.lvl = +v; },
    add() { if (CREA.dragged) return;
      if (ev.shiftKey) { if (CB.mode === 'aim') toEdit(); if (CB.mode === 'prep') placeFirstEmpty(mk(v, CREA.lvl)); return 'keep'; }
      if (G.bag.length >= bagCap()) { toast('Mochila llena'); sfx.deny(); return; } G.bag.push(mk(v, CREA.lvl)); sfx.ui(); renderSide(); const h = document.querySelector('.crea-hint'); if (h) h.textContent = `Arrastra una pieza a la mesa, Shift + clic para ponerla en el primer hueco libre o clic para la mochila (${G.bag.length}/${bagCap()}).`; return 'keep'; },
    rlvl() { CREA.rlvl = +v; },
    flvl() { CREA.flvl = +v; },
    fpick() { if (!CREA.fa) CREA.fa = v; else if (!CREA.fb) CREA.fb = v; else CREA.fb = v; sfx.select(); },
    fclr() { if (v === 'a') { CREA.fa = CREA.fb; CREA.fb = null; } else CREA.fb = null; },
    fmk() {
      if (!CREA.fa || !CREA.fb || CREA.fa === CREA.fb) return;
      const f = fusionResult(mk(CREA.fa, CREA.lvl), mk(CREA.fb, CREA.lvl)); if (f.blocked) return;
      const res = makeFused(mk(CREA.fa, CREA.lvl), mk(CREA.fb, CREA.lvl)); res.lvl = CREA.flvl;
      if (v === 'board') { if (CB.mode === 'aim') toEdit(); if (CB.mode === 'prep') placeFirstEmpty(res); }
      else { if (G.bag.length >= bagCap()) { toast('Mochila llena'); sfx.deny(); return 'keep'; } G.bag.push(res); renderSide(); }
      jingle(); return 'keep';
    },
    rel() { G.rlv = G.rlv || {}; const i = G.P.relics.indexOf(v);
      if (i < 0) { G.P.relics.push(v); G.rlv[v] = CREA.rlvl; }
      else if (RLV(v) !== CREA.rlvl) G.rlv[v] = CREA.rlvl;
      else { G.P.relics.splice(i, 1); delete G.rlv[v]; }
      hud(); },
    hp() {
      const ph = Math.max(1, Math.round(+$('#creaPHp').value || 1)), dv = ($('#creaDHp').value || '').trim().replace(/[.\s]/g, '').replace(',', '.');
      const dh = dv === '' || dv === '∞' ? Infinity : Math.max(1, Number(dv)); if (!isFinite(dh) && dv !== '' && dv !== '∞') { toast('Vida del muñeco no válida'); return 'keep'; }
      CREA.pHp = ph; G.P.max = G.P.hp = ph; CREA.dHp = dh; dummyHp(); hud(); toast('Vida aplicada'); },
    inf() { C.chainInf = !C.chainInf; },
    clearBoard() { eachCell((cl, c, r) => { G.board[r][c] = null; }); if (CB.mode !== 'prep') toEdit(); renderSide(); },
    clearBag() { G.bag = []; renderSide(); },
    reset() { creaFight(); },
    paste() { const err = applyBoardCode($('#creaCode').value); const m = $('#creaMsg'); if (err) { if (m) m.textContent = err; sfx.deny(); return 'keep'; } toast('Diseño cargado'); sfx.ui(); },
    copy() { const code = boardCode(), t = $('#creaCode'); t.value = code; t.select(); try { navigator.clipboard.writeText(code); } catch (e) {} const m = $('#creaMsg'); if (m) m.textContent = 'Copiado'; return 'keep'; },
    close() { CREA.open = false; if (!$('#modal').hidden) closeModal(); creaVis(); return 'keep'; },
    exit() { if (!$('#modal').hidden) closeModal(); exitCreative(); goTitle(); return 'keep'; },
  };
  if (!A[b.dataset.c]) return;
  if (A[b.dataset.c]() !== 'keep') openCreative();
}
// Arrastrar desde el panel: al moverse unos píxeles la pieza pasa a la mano y se suelta en la mesa como cualquier otra.
function creaDown(ev) {
  const b = ev.target.closest('.crea-it[data-c=add]'); if (!b || !isCrea()) return;
  CREA.dragged = false;
  const sx = ev.clientX, sy = ev.clientY, id = b.dataset.v;
  const mv = e => {
    if (hand || Math.hypot(e.clientX - sx, e.clientY - sy) < 8) return;
    if (CB.mode === 'aim') toEdit(); if (CB.mode !== 'prep') return;
    hideTT(); CREA.dragged = true; hand = mk(id, CREA.lvl); drag = {sx, sy, moved: true, from: 'crea'};
    const [x, y] = posB(e); aimPt = {x, y}; hover = cellAt(x, y);
  };
  const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); setTimeout(() => { CREA.dragged = false; }, 0); };
  addEventListener('pointermove', mv); addEventListener('pointerup', up);
}
// El muñeco con vida finita no muere: al empezar tu siguiente turno vuelve a tener la vida completa.
{ const _sa = startAim; startAim = function () { if (isCrea() && CB) for (const e of CB.enemies) if (e.d.id === 'dummy' && e.hp <= 0) { e.hp = e.max; float(e.x, e.y - 90, 'Vida restaurada', '#8de05a', 24); } return _sa.apply(this, arguments); }; }

// Entradas secretas
{
  let buf = '', taps = [];
  addEventListener('keydown', e => {
    if (scene !== 'sTitle' || !e.key || e.key.length !== 1) return;
    buf = (buf + e.key.toLowerCase()).slice(-6);
    if (buf === 'pirula') { buf = ''; startCreative(); }
  });
  const logo = document.querySelector('#sTitle .logo');
  if (logo) logo.addEventListener('click', () => {
    const now = performance.now(); taps = taps.filter(t => now - t < 2500); taps.push(now);
    if (taps.length >= 7) { taps = []; startCreative(); }
  });
}
