// ---------- Estado ----------
let uidN = 1;
const mk = (id, lvl = 1, rot = 0) => { seeItem(id); return {id, lvl, rot, uid: uidN++, flash: 0, disabled: false, hits: 0, cd: 0, sq: 0, used: 0}; };
let G = null, CB = null, time = 0, btime = 0; // time: reloj real (animaciones); btime: reloj de la mesa, que se acelera en los tiros
const has = id => !!G && G.P.relics.includes(id);
const isChar = id => !!G && G.char === id;
const relicCap = () => C.relicSlots + (META.upg.hueco || 0);
const bagCap = () => G && G.creative ? 20 : C.bagCap + 5 * (META.upg.mochila || 0);
const T = () => G ? G.threat : 0;

function newRun(charId, tut) {
  const ch = CH[charId], u = META.upg;
  clearRun();
  G = {char: charId, act: 0, map: null, pos: null, threat: tut ? 0 : META.threat, tut: tut ? 0 : -1,
    P: {hp: ch.hp, max: ch.hp, gold: 0, armor: 0, relics: [], weak: 0, poison: 0},
    slots: [2, 1, 1.5, 1, 2], customs: {}, board: Array.from({length: ROWS}, () => Array(COLS).fill(null)), bag: [],
    stats: {kills: 0, maxHit: 0, maxCombo: 0, fights: 0}};
  G.P.max += (u.vida || 0) * 3; G.P.hp = G.P.max;
  G.rerolls = 1 + 3 * (u.dados || 0); G.locks = u.veto || 0; G.ban = [];
  G.P.gold += (u.oro || 0) * 10;
  G.slots[2] += (u.tronera || 0) * .5;
  const spots = [[3, 1], [2, 2], [4, 2]];
  ch.start.forEach((id, i) => { const [c, r] = spots[i]; G.board[r][c] = mk(id); });
  if (u.reliquia && !tut) gainRelic(randomRelic(), true);
  G.map = genMap(0);
  META.runs++; cstat(G.char).runs++; saveMeta();
  if (u.eleccion && !tut) {
    const ch3 = rollItems(3, 2).map(id => mk(id));
    modal(`<div class="frame"><h2>Herencia</h2><div class="cards">${ch3.map((c, i) => itemCard(c, `data-m="pick" data-i="${i}"`, '', i)).join('')}</div></div>`, {pick(i) { addBag(ch3[i]); goMap(); }});
    return;
  }
  goMap();
}
function continueRun() {
  const s = loadRun(); if (!s) return;
  G = s; let mx = 0;
  G.P.relics = G.P.relics.filter(id => RL[id]);
  if ((G.P.rbag || []).length) { G.P.gold += 15 * G.P.rbag.length; } delete G.P.rbag; // partidas antiguas: el relicario se vende
  delete G.gems; // partidas antiguas: ya no hay gemas
  if (G.rerolls == null) { G.rerolls = 1 + 3 * (META.upg.dados || 0); G.locks = META.upg.veto || 0; } G.ban = G.ban || [];
  for (const [id, def] of Object.entries(G.customs || {})) registerCustom(id, def);
  while (G.board.length < ROWS) G.board.push(Array(COLS).fill(null));
  if (G.board.length > ROWS) { for (const row of G.board.slice(ROWS)) for (const c of row) if (c) G.bag.push(c); G.board.length = ROWS; }
  for (const row of G.board) for (const c of row) if (c) mx = Math.max(mx, c.uid);
  for (const c of G.bag) mx = Math.max(mx, c.uid);
  uidN = mx + 1;
  if (G.cb && G.node && resumeCombat()) return;
  goMap();
}

