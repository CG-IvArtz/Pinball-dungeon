// ---------- Modo creativo (oculto, para pruebas) ----------
// Entrada: en el menú principal escribe «pirula» con el teclado, o toca 7 veces seguidas el título del juego.
// Mesa libre contra un muñeco que no muere ni ataca. Nada de lo que pase aquí se guarda: al salir, el progreso
// (almas, grimorio, estadísticas) vuelve a como estaba y la partida normal guardada sigue intacta.
const CREA = {meta: null, lvl: 1, tab: 'items', btn: null};
EN.dummy = {id: 'dummy', act: 0, name: 'Muñeco de pruebas', hp: 1, color: '#b08a5a', body: 'box', extras: [], scale: 1, moves: [{t: 'idle'}]};
const isCrea = () => !!(G && G.creative);

function startCreative() {
  if (isCrea()) return;
  CREA.meta = JSON.stringify(META);
  const ch = CH[selChar] ? selChar : Object.keys(CH)[0];
  G = {char: ch, act: 0, map: null, pos: null, row: 0, threat: 0, tut: -1, creative: true,
    P: {hp: 9999, max: 9999, gold: 0, armor: 0, relics: [], weak: 0, poison: 0},
    slots: [2, 1, 1.5, 1, 2], customs: {}, board: Array.from({length: ROWS}, () => Array(COLS).fill(null)), bag: [],
    stats: {kills: 0, maxHit: 0, maxCombo: 0, fights: 0}, rerolls: 0, locks: 0, ban: []};
  creaFight(); creaButton(); toast('Modo creativo');
  setTimeout(() => openCreative(), 300);
}
// Combate nuevo contra el muñeco (se conserva la mesa y la mochila): sirve también para volver a editar la mesa.
function creaFight() {
  if (hand) { addBag(hand); hand = null; }
  startCombat({type: 'combat', enc: ['dummy']});
  for (const e of CB.enemies) { e.hp = e.max = Number.MAX_VALUE; }
}
function exitCreative() {
  if (!isCrea()) return;
  try { const m = JSON.parse(CREA.meta); for (const k of Object.keys(META)) delete META[k]; Object.assign(META, m); } catch (e) {}
  C.chainInf = false; G = null; CB = null;
  if (CREA.btn) CREA.btn.hidden = true;
  saveMeta();
}
function creaButton() {
  if (!CREA.btn) {
    const b = document.createElement('button'); b.className = 'btn sm crea-btn'; b.id = 'bCrea'; b.textContent = 'Creativo';
    b.addEventListener('click', () => openCreative()); $('#bFight').after(b); CREA.btn = b;
  }
  CREA.btn.hidden = false;
}

function openCreative() {
  if (!isCrea()) return;
  const RC = {common: '#b9b2c8', rare: '#5aa8ff', epic: '#c27bff', legendary: '#ffb347', curse: '#e0484f'}, ORD = {common: 0, rare: 1, epic: 2, legendary: 3, curse: 4};
  const items = DATA.items.filter(d => !d.id.startsWith('fx')).sort((a, b) => (ORD[a.rarity] ?? 5) - (ORD[b.rarity] ?? 5) || a.name.localeCompare(b.name, 'es'));
  const rels = DATA.relics.slice().sort((a, b) => a.name.localeCompare(b.name, 'es'));
  const tab = (id, t) => `<button class="btn sm ${CREA.tab === id ? 'go' : ''}" data-m="tab" data-i="${id}">${t}</button>`;
  let body = '';
  if (CREA.tab === 'items') {
    body = `<div class="crea-bar"><input id="creaQ" type="search" placeholder="Buscar pieza…" autocomplete="off">
      <span>Nivel</span>${[1, 2, 3].map(l => `<button class="btn sm ${CREA.lvl === l ? 'go' : ''}" data-m="lvl" data-i="${l}">${l}</button>`).join('')}
      <span class="crea-n">Mochila ${G.bag.length}/${bagCap()}</span></div>
      <div class="crea-grid">${items.map(d => `<button class="crea-it" data-m="add" data-i="${d.id}" data-q="${d.name.toLowerCase()} ${d.id}" style="--rc:${RC[d.rarity] || '#888'}">${itemImg(d.id, CREA.lvl, 56)}<b>${d.name}</b></button>`).join('')}</div>`;
  } else if (CREA.tab === 'relics') {
    body = `<div class="crea-bar"><input id="creaQ" type="search" placeholder="Buscar reliquia…" autocomplete="off"><span class="crea-n">${G.P.relics.length} activas</span></div>
      <div class="crea-grid">${rels.map(r => `<button class="crea-it ${has(r.id) ? 'on' : ''}" data-m="rel" data-i="${r.id}" data-q="${r.name.toLowerCase()} ${r.id}" data-tt="${r.name}|${(r.text || '').replace(/"/g, '&quot;')}"><b>${r.name}</b></button>`).join('')}</div>`;
  } else {
    body = `<div class="crea-opts">
      <label>Personaje <select id="creaCh">${Object.values(CH).map(c => `<option value="${c.id}" ${G.char === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}</select></label>
      <button class="btn sm ${C.chainInf ? 'go' : ''}" data-m="inf">Bucle infinito real: ${C.chainInf ? 'sí' : 'no'}</button>
      <button class="btn sm" data-m="clearBoard">Vaciar mesa</button>
      <button class="btn sm" data-m="clearBag">Vaciar mochila</button>
      <button class="btn sm red" data-m="exit">Salir del modo creativo</button></div>`;
  }
  modal(`<div class="frame crea"><h2>Modo creativo</h2>
    <div class="crea-tabs">${tab('items', 'Piezas')}${tab('relics', 'Reliquias')}${tab('opts', 'Opciones')}
      <button class="btn sm" data-m="edit">Editar mesa</button><button class="btn sm" data-m="close">Cerrar</button></div>${body}</div>`, {
    tab(_, b) { CREA.tab = b.dataset.i; openCreative(); }, // los ids van en b.dataset.i (el primer argumento llega convertido a número)
    lvl(i) { CREA.lvl = +i; openCreative(); },
    add(_, b) {
      const id = b.dataset.i;
      if (G.bag.length >= bagCap()) { toast('Mochila llena'); sfx.deny(); return; }
      G.bag.push(mk(id, CREA.lvl)); sfx.ui(); renderSide(); const n = document.querySelector('#mbox .crea-n'); if (n) n.textContent = `Mochila ${G.bag.length}/${bagCap()}`;
    },
    rel(_, b) { const id = b.dataset.i, i = G.P.relics.indexOf(id); if (i >= 0) G.P.relics.splice(i, 1); else G.P.relics.push(id); hud(); openCreative(); },
    inf() { C.chainInf = !C.chainInf; openCreative(); },
    clearBoard() { eachCell((cl, c, r) => { G.board[r][c] = null; }); creaFight(); openCreative(); },
    clearBag() { G.bag = []; renderSide(); openCreative(); },
    edit() { closeModal(); creaFight(); },
    close() { closeModal(); },
    exit() { closeModal(); exitCreative(); goTitle(); },
  });
  document.querySelectorAll('#mbox .crea-it[data-m=add]').forEach(b => { b.addEventListener('pointerenter', ev => showTT(itemTT(mk(b.dataset.i, CREA.lvl)), ev.clientX, ev.clientY)); b.addEventListener('pointerleave', () => hideTT()); });
  const q = $('#creaQ'); if (q) { q.addEventListener('input', () => { const v = q.value.trim().toLowerCase(); document.querySelectorAll('#mbox .crea-it').forEach(b => { b.hidden = !!v && !b.dataset.q.includes(v); }); }); }
  const ch = $('#creaCh'); if (ch) ch.addEventListener('change', () => { G.char = ch.value; hud(); renderSide(); });
}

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
