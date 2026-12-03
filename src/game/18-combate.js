// ---------- Combate ----------
const cv = $('#cv'), ctx = cv.getContext('2d');
let CS = 1;
// Resolución del canvas de combate: a pantalla completa con pantallas grandes o de alta densidad salían 7–8 millones
// de píxeles por fotograma (tres veces más que antes) y el juego iba a tirones. Se limita el total de píxeles y,
// si aun así los fotogramas van lentos, se baja un poco más la calidad sola (y se recupera cuando va sobrado).
const PXMAX = 3.6e6;
let RSC = DPR, QUAL = 1;
function perfWatch(dt) {
  const P = perfWatch; P.n = (P.n || 0) + 1; P.sum = (P.sum || 0) + dt;
  if (P.sum < 2) return; const avg = P.sum / P.n; P.n = 0; P.sum = 0;
  if (avg > .022 && QUAL > .6) { QUAL = Math.max(.6, QUAL * .85); P.good = 0; fitCanvas(); }
  else if (avg < .0175 && QUAL < 1 && ++P.good >= 4) { QUAL = Math.min(1, QUAL / .85); P.good = 0; fitCanvas(); }
}
// Disposición: en PC el canvas ocupa toda la pantalla y el escenario y la mesa tienen cada uno su escala (LAY, en px CSS del canvas).
// En móvil, una sola escala como siempre.
const LAY = {desk: false, ks: 1, sx: 0, sy: 0, kb: 1, bx: 0, by: 0, split: SW, vx0: 0, vx1: SW, vy0: 0, vy1: H};
const bbox = () => [WL - 24, CEIL - 24, WR + 24, SLOT_Y + TRON_H + 24]; // caja lógica de la mesa con su marco
const isMob = () => document.documentElement.classList.contains('mob');
function uiScale() {
  const R = document.documentElement, desk = !isMob(); R.classList.toggle('desk', desk);
  R.style.setProperty('--gz', desk ? Math.max(1, Math.min(2.2, innerWidth / 1500, innerHeight / 860)).toFixed(3) : '1');
}
uiScale(); addEventListener('resize', uiScale);
function layoutCombat() {
  const cw = $('#sCombat .cwrap'); if (!cw) return;
  const desk = !isMob(); document.documentElement.classList.toggle('desk', desk);
  if (!desk) return;
  document.documentElement.style.setProperty('--hudh', ($('#hud') ? $('#hud').getBoundingClientRect().height : 0) + 'px');
  const BBOX = bbox(), ch = cw.clientHeight, st = $('#sCombat .cstrip'), bw0 = BBOX[2] - BBOX[0], bh0 = BBOX[3] - BBOX[1];
  for (let k = 0; k < 3; k++) { // la altura de la tira depende del ancho de la columna: dos pasadas bastan
    const hs = st ? st.getBoundingClientRect().height : 0, kb = Math.max(.6, (ch - hs - 34) / bh0);
    const bw = Math.round(Math.max(420, Math.min(kb * bw0, innerWidth * .46))) + 28;
    if (cw.style.getPropertyValue('--bw') === bw + 'px') break;
    cw.style.setProperty('--bw', bw + 'px');
  }
}
function computeLay() {
  const r = cv.getBoundingClientRect(); if (!r.width) return;
  const desk = !isMob() && $('#sceneSlot') && $('#sceneSlot').offsetWidth > 0;
  LAY.desk = desk;
  if (!desk) { const k = r.width / W; Object.assign(LAY, {ks: k, sx: 0, sy: 0, kb: k, bx: 0, by: 0, split: SW * k, vx0: 0, vx1: SW, vy0: 0, vy1: H}); return; }
  const BBOX = bbox(), sr = $('#sceneSlot').getBoundingClientRect(), br = $('#boardSlot').getBoundingClientRect();
  const kb = Math.min(br.width / (BBOX[2] - BBOX[0]), br.height / (BBOX[3] - BBOX[1]));
  const bx = br.left - r.left + (br.width - (BBOX[2] - BBOX[0]) * kb) / 2 - BBOX[0] * kb, by = br.top - r.top - BBOX[1] * kb;
  // escenario: cabe entero (0..SW × 0..H), centrado en horizontal y apoyado abajo para que el suelo quede bajo
  const ks = Math.min(sr.width / SW, sr.height / H);
  const sx = sr.left - r.left + (sr.width - SW * ks) / 2, sy = sr.bottom - r.top - H * ks;
  document.documentElement.style.setProperty('--stl', Math.max(0, sx + (PX + 70) * ks - (sr.left - r.left)) + 'px');
  document.documentElement.style.setProperty('--uiz', Math.max(.85, Math.min(1.7, ks / 1.45)).toFixed(3));
  Object.assign(LAY, {ks, sx, sy, kb, bx, by, split: bx + (SW + 8) * kb, vx0: -sx / ks, vx1: (r.width - sx) / ks, vy0: -sy / ks, vy1: (r.height - sy) / ks});
}
function fitCanvas() {
  const r = cv.getBoundingClientRect(); if (!r.width) return;
  RSC = Math.max(.5, Math.min(DPR, Math.sqrt(PXMAX / (r.width * r.height))) * QUAL);
  const w = Math.round(r.width * RSC), h = Math.round(r.height * RSC);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  CS = w / W; computeLay();
}
new ResizeObserver(() => { layoutCombat(); fitCanvas(); }).observe($('#cvwrap'));
addEventListener('resize', () => { layoutCombat(); fitCanvas(); });
// lógico <-> pantalla (px CSS relativos al canvas)
const toScr = (x, y) => x >= SW ? [LAY.bx + x * LAY.kb, LAY.by + y * LAY.kb] : [LAY.sx + x * LAY.ks, LAY.sy + y * LAY.ks];
const fromScrB = (px, py) => [(px - LAY.bx) / LAY.kb, (py - LAY.by) / LAY.kb];
const fromScrS = (px, py) => [(px - LAY.sx) / LAY.ks, (py - LAY.sy) / LAY.ks];
const pins = [];
const offX = r => C.offsetGrid ? (r % 2 === 0 ? HW / 2 : 0) : 0;
const center = (c, r) => C.offsetGrid ? [HX + HW * (c + .5) + offX(r), HY + HS * r] : [GX + CELL * (c + .5), GY + CELL * (r + .5)];
if (C.offsetGrid) { for (let r = 0; r < ROWS; r++) for (let i = 0; i <= COLS; i++) pins.push([HX + i * HW + offX(r), HY + HS * r - HR / 2]); }
else for (let i = 0; i <= COLS; i++) for (let j = 1; j <= ROWS; j++) pins.push([GX + i * CELL, GY + j * CELL]);
const PIN_ROWS = Array.from({length: ROWS}, (_, r) => C.offsetGrid ? pins.slice(r * (COLS + 1), (r + 1) * (COLS + 1)) : []);
const hexPath = (g, x, y, rr) => { g.beginPath(); for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); };
const cellAt = (x, y) => {
  if (C.offsetGrid) { let best = null, bd = HR * HR; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const [cx, cy] = center(c, r), d2 = (x - cx) ** 2 + (y - cy) ** 2; if (d2 < bd) { bd = d2; best = [c, r]; } } return best; }
  const c = Math.floor((x - GX) / CELL), r = Math.floor((y - GY) / CELL); return (c >= 0 && c < COLS && r >= 0 && r < ROWS) ? [c, r] : null; };
const eachCell = fn => { for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (G.board[r][c]) fn(G.board[r][c], c, r); };
let parts = [], floats = [], beams = [], slashes = [], strikes = [], slotFlash = [0, 0, 0, 0, 0], shake = 0, big = null, redFlash = 0, whiteFlash = 0, motes = [];
let aimAng = Math.PI / 2, aimPt = {x: LX, y: 250}, hover = null, pressed = false, hand = null, drag = null, fastHeld = false;
for (let i = 0; i < 40; i++) motes.push({x: Math.random() * W, y: Math.random() * H, v: 4 + Math.random() * 10, a: Math.random()});
const setAimFrom = (x, y) => { aimAng = Math.atan2(Math.max(y - LY, 10), x - LX); clampAim(); };
const clampAim = () => { aimAng = Math.max(.12, Math.min(Math.PI - .12, aimAng)); };

// Vida extra en el infinito: ×10 por acto infinito y cada vez más (como Balatro tras la apuesta 8).
const endlessHp = () => { const L = G.act - C.acts + 1; return L > 0 ? Math.pow(10, L + C.endlessHpK * L * L) : 1; };
function startCombat(door) {
  eachCell(cl => { cl.spent = false; cl.disabled = false; cl.pcUsed = 0; });
  const t = T(), rowMul = 1 + .09 * (G.row || 0), n = door.enc.length;
  CB = {kind: door.type, curse: door.curse || null, mode: 'prep', target: 0, balls: [], queue: [], shot: null, shotT: 0, sealed: -1, turn: 0,
    enemies: door.enc.map((id, i) => mkEnemy(id, i, n, door))};
  for (const e of CB.enemies) e.y = GROUND - 56 * e.s;
  CB._door = door;
  startCombat2();
}
// Nunca empieza soltando un ataque cargado: si toca, empieza cargándolo.
const startTurn = d => { if (d.boss) return 0; let t = ri(0, d.moves.length - 1); if (d.moves[t].t === 'release') t = (t + d.moves.length - 1) % d.moves.length; return t; };
function mkEnemy(id, i, n, door = {}) {
      const t = T(), d = EN[id], actMul = 1 + .7 * Math.max(0, AI() - d.act);
      const hp = Math.round(d.hp * C.hpMul * Math.pow(C.hpGrowth, G.act * C.mapRows + (d.boss ? C.mapRows : (G.row || 0))) * (t >= 1 ? 1.15 : 1) * (d.boss && t >= 5 ? 1.25 : 1) * (has('ojodragon') ? 1.1 : 1) * (has('abismo') ? 1.25 : 1) * C.actHp[Math.min(G.act, C.acts - 1)] * endlessHp());
      return {d, hp: Math.min(hp, Number.MAX_VALUE), max: Math.min(hp, Number.MAX_VALUE), armor: 0, burn: 0, poison: 0, str: 0, dmgMul: actMul, turn: startTurn(d), hurt: 0, lunge: 0, dead: 0, alive: true, kx: 0,
        affix: (door.affix && i === 0) ? door.affix : null, x: 205 + 285 * (i + .5) / n, y: 0, s: Math.min(1.45, d.scale * (n >= 3 ? 1 : n === 2 ? 1.15 : 1.35))};
}
function layoutEnemies() {
  const L = CB.enemies, n = L.length;
  const wt = e => e.d.boss ? 1.7 : 1, tot = L.reduce((a, e) => a + wt(e), 0); let acc = 0;
  L.forEach((e, i) => { e.slotW = 285 * wt(e) / tot; e.x = 205 + acc + e.slotW / 2; acc += e.slotW; e.s = Math.min(1.45, e.d.scale * (n >= 3 ? (n >= 4 ? .85 : 1) : n === 2 ? 1.15 : 1.35)); e.y = GROUND - 56 * e.s; });
}
function startCombat2() {
  const door = CB._door;
  layoutEnemies();
  if (G) { G.cnum = (G.cnum || 0) + 1; clog(`${CB.kind === 'boss' ? 'Guardián' : CB.kind === 'elite' ? 'Élite' : 'Combate'} · ${actLabel()}: ${CB.enemies.map(e => e.d.name).join(', ')}`, '', 'head'); }
  eachCell(cl => { cl.disabled = false; cl.used = 0; cl.echoUsed = 0; cl.hits = 0; cl.flash = 0; });
  CB.started = false;
  for (const e of CB.enemies) seeEn(e.d.id);
  G.P.armor = 0; hand = null; drag = null;
  if (G.tut >= 0 && G.stats.fights === 0) addBag(mk('espada'));
  if (G.tut >= 0 && G.stats.fights === 1) addBag(mk('piedra'));
  show('sCombat'); hud(); renderSide();
  setSong((door.type === 'boss' ? 'boss' : 'fight') + AI());
  coachEvent('prep');
  if (door.type === 'elite' || door.type === 'boss') setTimeout(() => tip(door.type), 400);
  snapCombat(); saveRun();
}
function beginFight() {
  if (!CB || CB.mode !== 'prep') return;
  if (hand) { addBag(hand); hand = null; }
  if (CB.started) { CB.mode = 'aim'; sfx.ui(); renderSide(); return; }
  CB.started = true;
  G.P.armor = 0; if (has('egida') && G.egidaAct !== G.act) { G.egidaAct = G.act; G.P.armor = pctHp(RV('egida', 20)); rs('egida', G.P.armor); relicPing('egida'); }
  if (has('brasas')) { for (const e of CB.enemies) { e.burn += RVi('brasas', 4); rs('brasas', RVi('brasas', 4)); } relicPing('brasas'); }
  if (has('esporas')) { for (const e of CB.enemies) { e.poison += RVi('esporas', 5); rs('esporas', RVi('esporas', 5)); } relicPing('esporas'); }
  sfx.fightStart();
  coachEvent('fight'); startAim();
}
function startAim() {
  if (CB.curse === 'vacio') { const L = []; eachCell(cl => { if (!cl.spent) L.push(cl); }); for (const cl of shuffle(L).slice(0, 2)) cl.voided = true; }
  eachCell(cl => { cl.webNow = !!cl.webbed; cl.disabled = !!cl.spent || !!cl.voided || !!cl.webbed; cl.voided = false; cl.webbed = false; cl.hits = 0; cl.cd = 0; cl.used = 0; cl.echoUsed = 0; cl.bh = 0; cl.imb = null; cl.boost = 0; cl.gShot = 0; cl.mulShot = 0; });
  CB.balls = []; CB.queue = []; CB.mode = 'aim'; CB.turn++;
  if (has('baluarte')) { let n = 0; eachCell(cl => { if ((IT[cl.id].kw || []).includes('armadura')) n++; }); const a = n * RVi('baluarte', 2); if (a) { G.P.armor += a; rs('baluarte', a); relicPing('baluarte'); } }
  CB.sealed = CB.curse === 'sello' ? ri(0, G.slots.length - 1) : -1;
  if (!CB.enemies[CB.target] || !CB.enemies[CB.target].alive) { const m = CB.enemies.findIndex(e => e.alive && !e.minion); CB.target = m >= 0 ? m : CB.enemies.findIndex(e => e.alive); } // nunca salta solo a un invocado si queda alguien que no lo es
  CB.shot = null; renderSide(); hud();
  snapCombat(); saveRun();
}
const tgt = () => { const e = CB.enemies[CB.target]; return e && e.alive ? e : CB.enemies.find(x => x.alive && !x.minion) || CB.enemies.find(x => x.alive); };
function cycleTarget(dir = 1) {
  const alive = CB.enemies.map((e, i) => e.alive ? i : -1).filter(i => i >= 0); if (alive.length < 2) return;
  CB.target = alive[(alive.indexOf(CB.target) + dir + alive.length) % alive.length]; sfx.target(); renderSide();
}
const grav = () => C.gravity * (CB && CB.curse === 'gravedad' ? 1.35 : 1) * (has('plomo') ? 1.2 : 1);
function launch() {
  if (!CB || CB.mode !== 'aim') return;
  const mkb = da => ({x: LX, y: LY, vx: Math.cos(aimAng + da) * C.ballSpeed, vy: Math.sin(aimAng + da) * C.ballSpeed, slow: 0, trail: []});
  CB.balls = has('doble') ? [mkb(-.09), mkb(.09)] : [mkb(0)];
  if (has('pacto')) { G.P.hp = Math.max(1, G.P.hp - 1); relicPing('pacto'); float(PX, PY - 90, '-1 vida', '#ff6b6b', 22); }
  CB.shot = {arm0: G.P.armor, rs: {}, dmg: 0, aoe: 0, mult: (CB.curse === 'ceniza' ? -.5 : 0) + 1 + (has('pluma') ? RV('pluma', .3) : 0) + (has('laurel') ? RV('laurel', .5) : 0) + (isChar('exploradora') && CB.turn === 1 ? 1 : 0), hits: 0, last: null, metro: 0, dealtHeal: 0}; CB.shot.m0 = CB.shot.mult;
  CB.shotT = 0; CB.mode = 'shot'; CB.flush = false; CB.lastHit = btime; CB.qmap = new Map();
  if (has('reloj') && CB.turn % 3 === 0) { relicPing('reloj'); float(SW / 2, 120, 'Reloj de arena: ×2', '#ffd257', 26); }
  if (CB.drain) { CB.drain = false; CB.shot.mult *= .5; float(SW / 2, 150, 'Multiplicador drenado ×0,5', '#c27bff', 24); }
  if (has('pacto')) { CB.shot.mult += RV('pacto', 1); rs('pacto', RV('pacto', 1)); }
  { const t0 = tgt(); if (has('combustion') && t0 && t0.burn >= 5) { const m = Math.floor(t0.burn / 5) * RV('combustion', .1); CB.shot.mult += m; rs('combustion', m); relicPing('combustion'); } }
  if (has('berserker')) { const m = Math.floor((1 - G.P.hp / G.P.max) * 10) * RV('berserker', .3); if (m > 0) { CB.shot.mult += m; rs('berserker', m); relicPing('berserker'); } }
  if (has('pluma')) rs('pluma', RV('pluma', .3));
  sfx.launch(); renderSide();
  coachEvent('launch');
}
// La armadura de piezas crece con el daño enemigo del acto, para que defender siga valiendo la pena.
const defScale = () => !G ? 1 : endlessL() ? Math.min(C.actDmg[C.acts - 1] * Math.pow(C.endlessDmg, endlessL() * .5), 1e300) : Math.min(actDmgF(), 1e300);
const FEM = new Set(['rata', 'arana', 'sombra', 'quimera', 'reina_arana', 'tortuga', 'tortuga_lava', 'salamandra', 'gargola', 'abominacion']);
function clog(txt, col, kind) { if (!G) return; G.clog = G.clog || []; G.clog.push({c: G.cnum || 0, t: CB ? CB.turn : 0, s: txt, col: col || '', k: kind || ''}); if (G.clog.length > 900) G.clog.splice(0, G.clog.length - 900); }
function openLog() {
  const L = (G && G.clog) || [], byC = {};
  for (const x of L) (byC[x.c] = byC[x.c] || []).push(x);
  const ids = Object.keys(byC).map(Number).sort((a, b) => b - a);
  const body = ids.length ? ids.map((c, i) => { const E = byC[c], head = E.find(x => x.k === 'head'), res = E.find(x => x.k === 'end');
    let lastT = -1;
    const rows = E.filter(x => x.k !== 'head').map(x => { let h = ''; if (x.t !== lastT && x.k !== 'end') { lastT = x.t; h = `<div class="lgturn">${x.t ? `Turno ${x.t}` : 'Inicio'}</div>`; } return h + `<div class="lgrow ${x.k}" style="${x.col ? `color:${x.col}` : ''}">${x.s}</div>`; }).join('');
    return `<details class="lgc" ${i === 0 ? 'open' : ''}><summary><b>${head ? head.s : 'Combate'}</b>${res ? ` <span style="color:${res.col}">· ${res.s}</span>` : i === 0 && CB ? ' <span class="dim">· en curso</span>' : ''}</summary>${rows}</details>`; }).join('')
    : '<p class="dim">Aún no ha pasado nada.</p>';
  modal(`<div class="frame" style="max-width:640px;margin:auto"><h2>Registro de combate</h2><div class="lgwrap">${body}</div><button class="btn go" data-m="close" style="margin-top:12px">Cerrar</button></div>`, {close: popModal});
}
function hitLog(src, dmg) { if (!G) return; clog(`${src}: <b>−${bigN(dmg)}</b> vida`, '#ff8a8a', 'hurt'); if (CB && dmg > 0) CB.taken = (CB.taken || 0) + dmg; G.hits = G.hits || []; G.hits.push({s: src, d: dmg, hp: Math.max(0, G.P.hp), t: CB ? CB.turn : 0}); if (G.hits.length > 12) G.hits.shift(); }
// Una pieza aplica ciertos efectos una sola vez por tiro, rebote lo que rebote (curación, robo de vida, control).
const onceShot = (cell, k) => { const sh = CB && CB.shot; if (!sh) return true; sh.once = sh.once || new Map(); let st = sh.once.get(cell); if (!st) sh.once.set(cell, st = new Set()); if (st.has(k)) return false; st.add(k); return true; };
const pctHp = p => Math.max(1, Math.round(G.P.max * p / 100));
const stt = (k, v) => { if (!G || !G.stats || !(v > 0)) return; G.stats[k] = Math.min(1e300, (G.stats[k] || 0) + v); };
function healP(h) {
  if (h <= 0) return 0;
  if (has('berserker')) h = Math.max(1, Math.round(h * .75));
  if (G.P.wound > 0) h = Math.max(1, Math.round(h * .5));
  const g = Math.min(h, G.P.max - G.P.hp), over = h - g; G.P.hp += g; stt('heal', g);
  if (over > 0 && has('espesa')) { const a = Math.max(1, Math.round(over * RV('espesa', .5))); G.P.armor += a; rs('espesa', a); }
  if (CB && CB.shot && CB.mode === 'shot') { CB.shot.healed = (CB.shot.healed || 0) + g; if (has('colmillos')) { CB.shot.dmg += RVi('colmillos', 2); rs('colmillos', RVi('colmillos', 2)); } }
  return h;
}
// Control por aguante: cada pieza aporta su aturdimiento o escarcha UNA vez por tiro; al llenar la barra el enemigo
// pierde su próximo turno, el aguante sube un 50% (25% la escarcha con Helado) y queda resistente 1 turno (guardianes 2).
function ctlThr(e, k) { const base = e.d.boss ? 25 : CB && CB.kind === 'elite' && !e.minion ? 16 : 10, gr = k === 'frost' && has('helado') ? 1.25 : 1.5; return Math.round(base * Math.pow(gr, (e.ctlN && e.ctlN[k]) || 0)); }
function ctlAdd(e, k, v, cell) {
  if (!e || !e.alive || !(v > 0)) return 0;
  if (cell && !onceShot(cell, k + CB.enemies.indexOf(e))) return 0;
  if (e.ctlRes || e.stunned || e.frozen) return 0;
  const key = k === 'stun' ? 'stunM' : 'frost'; e[key] = (e[key] || 0) + v;
  if (e[key] >= ctlThr(e, k)) { e[key] = 0; e.ctlN = e.ctlN || {}; e.ctlN[k] = (e.ctlN[k] || 0) + 1;
    if (k === 'stun') { e.stunned = true; stt('stuns', 1); float(e.x, e.y - 90, '¡aturdido!', '#ffd257', 26); } else { e.frozen = true; stt('frozen', 1); float(e.x, e.y - 90, '¡congelado!', '#bfe8ff', 26); } }
  return v;
}
function addFrost(e, v) {
  if (!e) return 0; e.frost = (e.frost || 0) + v;
  const need = has('helado') ? Math.max(3, Math.round(10 - RV('helado', 3))) : 10;
  if (e.frost >= need && !e.frozen && !e.stunCD) { e.frozen = true; e.frost = 0; stt('frozen', 1); float(e.x, e.y - 90, '¡congelado!', '#bfe8ff', 26); }
  return v;
}
const vulnF = () => .5 + (has('verdugo') ? RV('verdugo', .25) : 0); // vulnerable: +50% de daño mientras dure
function addPoison(e, v, spread = true) { if (!e) return 0; if (has('jeringa')) rs('jeringa', RVi('jeringa', 1)); v += (has('jeringa') ? RVi('jeringa', 1) : 0) + (isChar('alquimista') ? 1 : 0); e.poison += v; if (spread && has('nido') && CB && e === tgt()) { const h = Math.floor(v * RV('nido', .5)); if (h) for (const o of CB.enemies) if (o.alive && o !== e) { o.poison += h; rs('nido', h); } } return v; }
// Cola de activaciones diferidas: montículo ordenado por tiempo (antes se recorría entera cada fotograma).
const QCAP = 50000;
// Activaciones agrupadas: activaciones idénticas (misma pieza, mismo instante, misma cadena) viajan juntas como una sola con n copias.
// El coste del tiro depende de cuántas activaciones distintas hay, no de cuántas hay en total.
const QBUCKET = 30; // instantes a menos de 1/30 s se juntan
let setSeq = 0;
const setId = st => st.__id || (st.__id = ++setSeq);
function qpush(q) {
  const Q = CB.queue; q.n = q.n || 1;
  const key = Math.floor(q.t * QBUCKET) + '|' + q.uid + '|' + (q.sig || setId(q.set));
  const M = CB.qmap || (CB.qmap = new Map()), ex = M.get(key);
  if (ex && ex.live && ex.qa === Q) { ex.n += q.n; return; } // misma activación ya pendiente: se suma al grupo
  q.key = key; q.live = true; q.qa = Q; M.set(key, q);
  // Si la cola está llena, la activación no se simula pero cuenta: suma al momento lo que aporta de media una activación de este tiro.
  if (Q.length >= QCAP) { M.delete(key); const sh = CB.shot; if (sh) { const n = Math.max(1, sh.hits); sh.dmg += sh.dmg / n * q.n; sh.aoe += sh.aoe / n * q.n; sh.mult += Math.max(0, sh.mult - (sh.m0 || 1)) / n * q.n; sh.hits += q.n; } return; }
  Q.push(q); let i = Q.length - 1;
  while (i > 0) { const p = (i - 1) >> 1; if (Q[p].t <= Q[i].t) break; [Q[p], Q[i]] = [Q[i], Q[p]]; i = p; }
}
function qpop() {
  const Q = CB.queue, top = Q[0], last = Q.pop();
  if (Q.length) { Q[0] = last; let i = 0; for (;;) { const l = i * 2 + 1, r = l + 1; let m = i; if (l < Q.length && Q[l].t < Q[m].t) m = l; if (r < Q.length && Q[r].t < Q[m].t) m = r; if (m === i) break; [Q[m], Q[i]] = [Q[i], Q[m]]; i = m; } }
  if (top) { top.live = false; if (CB.qmap && CB.qmap.get(top.key) === top) CB.qmap.delete(top.key); }
  return top;
}
// Tope de saltos de una cadena (C.chainDepth, 14 como siempre). Con C.chainInf, el tope sube a 120 y un bucle
// que sigue vivo a esa profundidad se alimenta solo: el tiro es infinito.
const DINF = 120;
const dcap = () => C.chainInf ? DINF : (C.chainDepth || 14);
// Ritmo de las cadenas: cuantos más saltos, más rápido va cada uno (como Balatro al puntuar).
let PACE = true;
// Pasados 40 saltos ya es un bucle desatado: el resto se resuelve en el acto (con presupuesto por fotograma) hasta el ∞ o hasta que se apague.
const pace = depth => !PACE ? 1 : depth > 40 ? 0 : Math.max(.1, 1 / (1 + depth * .08));
// Cuántas de n activaciones son críticas (exacto para pocas; aproximación normal para muchas).
function binom(n, p) {
  if (n <= 0) return 0;
  if (n <= 40) { let k = 0; for (let i = 0; i < n; i++) if (Math.random() < p) k++; return k; }
  if (p <= 0) return 0; if (p >= 1) return n;
  if (n > 1e12) return Math.round(n * p);
  const g = Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
  return Math.max(0, Math.min(n, Math.round(n * p + Math.sqrt(n * p * (1 - p)) * g)));
}
const crossings = (a, b, step) => Math.floor(b / step) - Math.floor(a / step); // cuántos múltiplos de step se cruzan al pasar de a a b
// Con la cola muy llena se omiten los efectos pequeños (textos, chispas) para que el juego no se congele.
const busyShot = () => CB && CB.queue.length > 1500;
function trigger(cell, c, r, set, depth, n = 1) {
  const d = IT[cell.id], [x, y] = center(c, r), sh = CB.shot, e = tgt(), kw = d.kw || [];
  CB.lastHit = btime;
  set.add(cell.uid); cell.flash = 1; if (!(cell.sq > .55)) cell.sq = 1; // el bote no se reinicia a medias: a ×16 se sigue viendo
  if (d.perCombat) { if (cell.spent) return; n = Math.min(n, pcUsesOf(cell) - (cell.pcUsed || 0)); cell.pcUsed = (cell.pcUsed || 0) + n; if (cell.pcUsed >= pcUsesOf(cell)) { cell.spent = true; cell.disabled = true; } }
  if (d.once) n = Math.max(1, Math.min(n, usesOf(cell) - cell.used)); // las de usos limitados solo cuentan los usos que les quedan
  if (d.endDmgPct) { // se carga ahora y actúa al final del tiro
    sh.endPct = (sh.endPct || 0) + stat(cell, 'endDmgPct') * n; sh.endBurn = (sh.endBurn || 0) + stat(cell, 'endBurnPct') * n; sh.endPoison = (sh.endPoison || 0) + stat(cell, 'endPoisonPct') * n;
    float(x, y - 26, '¡Cargado!', d.endBurnPct ? '#ff9a3c' : '#8de05a', 26); burst(x, y, d.color, 24);
  }
  const imb = cell.imb; cell.imb = null;
  const isRune = (d.kw || []).includes('runa'); if (isRune) { const r0 = CB.shot.runes || 0; CB.shot.runes = r0 + n; stt('runes', n); const k5 = crossings(r0, r0 + n, 5); if (has('circulo') && k5) { CB.shot.mult += RV('circulo', .5) * k5; rs('circulo', RV('circulo', .5) * k5); relicPing('circulo'); } }
  if (d.rarity === 'curse') { float(x, y - 22, 'atrapada', '#9a9aa0', 20); return; }
  let dmg = stat(cell, 'dmg');
  if (cell.id === 'piedra') { dmg = CB.curse === 'piedras' ? 0 : dmg + (has('canteria') ? RVi('canteria', 2) : 0); if (has('canteria') && CB.curse !== 'piedras') rs('canteria', RVi('canteria', 2)); }
  if (d.perStone) dmg += countStones() * stat(cell, 'perStone');
  if (d.grow) dmg += cell.hits * stat(cell, 'grow');
  const growX = d.grow && n > 1 ? stat(cell, 'grow') * n * (n - 1) / 2 : 0; // crece con cada golpe: la suma de todo el grupo
  if (d.perItem) dmg += Math.floor(countItems() * stat(cell, 'perItem'));
  if (d.dmgPerGold) dmg += Math.floor(G.P.gold * stat(cell, 'dmgPerGold'));
  if (d.dmgFromPoison && e) dmg += Math.round(e.poison * stat(cell, 'dmgFromPoison'));
  if (d.armorPerHits) { const a = Math.round(Math.sqrt(sh.hits) * stat(cell, 'armorPerHits') * 8) * n; if (a) { G.P.armor += a; float(x, y - 56, `+${bigN(a)} armadura`, '#7fb2ff', 20); } }
  if (d.armorPctHp) { const a = Math.max(1, Math.round(G.P.max * stat(cell, 'armorPctHp') / 100)) * n; G.P.armor += a; float(x, y - 56, `+${bigN(a)} armadura`, '#7fb2ff', 20); }
  if (d.armorPerNb) { let na = 0; for (let k = 0; k < (C.offsetGrid ? 6 : 8); k++) { const [nc, nr] = step(c, r, k); const nb = G.board[nr] && G.board[nr][nc]; if (nb && (IT[nb.id].kw || []).includes('armadura')) na++; } const a = na * stat(cell, 'armorPerNb') * n; if (a) { G.P.armor += a; float(x, y - 56, `+${a} armadura`, '#7fb2ff', 20); } }
  if (d.armor) { const a = stat(cell, 'armor') * n; G.P.armor += a; float(x, y - 40, `+${a} armadura`, '#7fb2ff', 20); }
  if (d.dmgFromArmor) dmg += Math.round(G.P.armor * stat(cell, 'dmgFromArmor'));
  if (dmg && kw.includes('arma') && isChar('herrera')) dmg += 1;
  if (depth === 0 && !d.echo && has('plomo')) { dmg += RVi('plomo', 3); rs('plomo', RVi('plomo', 3) * n); }
  if (depth > 0 && !d.echo && has('conductor')) { dmg += RVi('conductor', 2); rs('conductor', RVi('conductor', 2) * n); }
  if (d.dmgFromBurn && e) dmg += Math.round(e.burn * stat(cell, 'dmgFromBurn'));
  if (d.dmgPerHp) dmg += Math.floor(G.P.hp * stat(cell, 'dmgPerHp'));
  if (d.dmgPerCrit) dmg += (sh.crits || 0) * stat(cell, 'dmgPerCrit');
  if (d.dmgPerRune) dmg += (sh.runes || 0) * stat(cell, 'dmgPerRune');
  if (d.dmgFromFrost && e) dmg += (e.frost || 0) * stat(cell, 'dmgFromFrost');
  if (d.dmgVsCtrl && e && (e.stunned || e.frozen)) dmg += stat(cell, 'dmgVsCtrl');
  if (isRune && has('angular')) { dmg += RVi('angular', 3); rs('angular', RVi('angular', 3) * n); }
  const boost = cell.boost && dmg ? cell.boost : 0; cell.boost = 0; // la carga de la cadena se gasta una vez
  if (d.selfDmg) { const sd = stat(cell, 'selfDmg') * n; G.P.hp = Math.max(1, G.P.hp - sd); plHurt = .6; float(PX, PY - 90, `-${sd} vida`, '#ff6b6b', 20); }
  let oy = y - 42;
  const fl = (t, col) => { float(x, oy, t, col, 20); oy -= 16; };
  const pc = Math.min(1, (stat(cell, 'crit') + (has('lupa') ? RVi('lupa', 10) : 0) + (isChar('duelista') ? 10 : 0) + (sh.critB || 0) + ((imb && imb.crit) || 0)) / 100);
  const ncr = dmg + boost > 0 ? binom(n, pc) : 0, crit = ncr > 0; // ncr: cuántas de las n activaciones son críticas
  let dmgT = dmg * n + growX + boost; // la carga de cadena (boost) va en la primera activación, como antes
  if (crit) {
    if (has('halcon')) rs('halcon', dmg * ncr); if (has('lupa')) rs('lupa', ncr);
    let cm = (d.critX ? stat(cell, 'critX') : 2) + (has('halcon') ? RV('halcon', 1) : 0);
    let extra = 0;
    if (has('cuchillas') && !sh.crits) { const c1 = Math.max(cm, RV('cuchillas', 5)); extra = Math.round((dmg + boost) * c1) - Math.round((dmg + boost) * cm); relicPing('cuchillas'); rs('cuchillas', 1); }
    dmgT += (Math.round(dmg * cm) - dmg) * ncr + extra + (boost ? Math.round((dmg + boost) * cm) - Math.round(dmg * cm) - boost : 0); whiteFlash = .25; sh.crits = (sh.crits || 0) + ncr; stt('crits', ncr);
    if (d.poisonOnCrit && e) { const pv = addPoison(e, stat(cell, 'poisonOnCrit') * ncr); fl(`crítico: +${bigN(pv || stat(cell, 'poisonOnCrit') * ncr)} veneno`, '#8de05a'); }
    if (d.burnOnCrit && e) { const bv = stat(cell, 'burnOnCrit') * ncr; e.burn += bv; fl(`crítico: +${bigN(bv)} quemadura`, '#ff9a3c'); }
    if (has('filo')) { sh.mult += RV('filo', .2) * ncr; rs('filo', RV('filo', .2) * ncr); relicPing('filo'); }
    if (has('mira')) { sh.critB = (sh.critB || 0) + RVi('mira', 5) * ncr; rs('mira', RVi('mira', 5) * ncr); }
    if (d.critMultAdd) { sh.mult += stat(cell, 'critMultAdd') * ncr; }
  }
  const h0 = sh.hits; cell.hits += n; sh.hits += n;
  if (has('metronomo')) { const k = Math.floor(sh.hits / 10) - sh.metro; if (k > 0) { sh.metro += k; sh.mult += RV('metronomo', .5) * k; rs('metronomo', RV('metronomo', .5) * k); float(LX, 400, '+' + fmt(RV('metronomo', .5) * k) + ' mult', '#ff5a6a', 24); relicPing('metronomo'); } }
  if (has('chispa')) { const k = crossings(h0, sh.hits, 8); if (k) { relicPing('chispa'); for (const o of CB.enemies) if (o.alive) rs('chispa', RVi('chispa', 3) * k - Math.max(0, dealTo(o, RVi('chispa', 3) * k, false, '#9ab4ff'))); } }
  if (dmgT) { if (d.aoe) sh.aoe += dmgT; else sh.dmg += dmgT; float(x, y - 22, (crit ? '¡CRÍTICO! ' : '+') + bigN(dmgT) + (n > 1 ? ` (×${bigN(n)})` : ''), crit ? '#ff7a7a' : d.aoe ? '#ff9a3c' : '#fff', crit ? 30 : 24); }
  if (d.mult) { const m = stat(cell, 'mult') * n; sh.mult += m; fl('+' + (m >= 1e6 ? bigN(m) : fmt(m)) + ' mult', '#ff5a6a'); }
  if (d.heal && onceShot(cell, 'heal')) { const h = healP(pctHp(stat(cell, 'heal') * 1.5)); fl(`+${h} vida`, '#8de05a'); }
  if (d.gold && !cell.gShot) { cell.gShot = 1; const g = stat(cell, 'gold'); G.P.gold += g; fl(`+${g} oro`, '#f2c14e'); sfx.coinSmall(); }
  if (d.burn && e) { const b = (stat(cell, 'burn') + (has('pedernal') ? RVi('pedernal', 1) : 0)) * n; if (has('pedernal')) rs('pedernal', RVi('pedernal', 1) * n); e.burn += b; fl(`+${bigN(b)} quemadura`, '#ff9a3c'); }
  if (d.critShot) { const v = stat(cell, 'critShot') * n; sh.critB = (sh.critB || 0) + v; fl(`+${bigN(v)}% crítico`, '#ff7a7a'); }
  if (d.critMultAdd && crit) fl(`+${fmt(stat(cell, 'critMultAdd'))} mult`, '#ff5a6a');
  if (d.burnAll) { const v = (stat(cell, 'burnAll') + (has('pedernal') ? RVi('pedernal', 1) : 0)) * n; for (const o of CB.enemies) if (o.alive) o.burn += v; fl(`+${bigN(v)} quemadura a todos`, '#ff9a3c'); }
  if (d.multFromBurn && e && e.burn) { const m = Math.round(Math.sqrt(e.burn) * stat(cell, 'multFromBurn') * 100) / 100 * n; if (m) { sh.mult += m; fl(`+${fmt(m)} mult`, '#ff5a6a'); } }
  if (d.poisonMul && e && e.poison && !cell.mulShot) { cell.mulShot = 1; e.poison = Math.round(e.poison * stat(cell, 'poisonMul')); fl(`veneno ${e.poison}`, '#8de05a'); }
  if (d.poisonSpread && e && e.poison) { const v = Math.floor(e.poison * stat(cell, 'poisonSpread')) * n; if (v) { for (const o of CB.enemies) if (o.alive && o !== e) o.poison += v; fl(`contagio +${bigN(v)}`, '#8de05a'); } }
  if (d.multFromPoison && e && e.poison) { const m = Math.round(Math.sqrt(e.poison) * stat(cell, 'multFromPoison') * 100) / 100 * n; if (m) { sh.mult += m; fl(`+${fmt(m)} mult`, '#ff5a6a'); } }
  if (d.leech && onceShot(cell, 'leech')) { sh.leech = (sh.leech || 0) + stat(cell, 'leech'); }
  if (d.stun && e) { const v = ctlAdd(e, 'stun', Math.round(stat(cell, 'stun') / 3.4) + (has('conmocion') ? RVi('conmocion', 3) : 0), cell); if (v) fl(`+${v} aturdimiento`, '#ffd257'); }
  if (d.frost && e) { const v = ctlAdd(e, 'frost', stat(cell, 'frost'), cell); if (v) fl(`+${v} escarcha`, '#7fc8ff'); }
  if (d.frostAll) { const v = stat(cell, 'frostAll'); let n = 0; for (const o of CB.enemies) if (o.alive) n += ctlAdd(o, 'frost', v, cell); if (n) fl(`+${v} escarcha a todos`, '#7fc8ff'); }
  if (d.vuln && e) { const v = stat(cell, 'vuln') * n; e.vuln = (e.vuln || 0) + v; stt('vuln', v); fl(`vulnerable +${v}`, '#ff7a7a'); }
  if (d.eweak && e) { const v = stat(cell, 'eweak'); e.eweak = Math.max(e.eweak || 0, v); fl('debilitado', '#c27bff'); }
  if (d.maxhp) { const v = stat(cell, 'maxhp') * n; G.P.max += v; G.P.hp += v; fl(`+${v} vida máx.`, '#ff8fa8'); }
  if (d.slotUp) { CB.slotB = CB.slotB || G.slots.map(() => 0); const v = stat(cell, 'slotUp'), L = G.slots.length;
    if (n <= 24) for (let i = 0; i < n; i++) { const k = ri(0, L - 1); CB.slotB[k] = Math.round((CB.slotB[k] + v) * 100) / 100; slotFlash[k] = 1; }
    else for (let k = 0; k < L; k++) { CB.slotB[k] = Math.round((CB.slotB[k] + v * n / L) * 100) / 100; slotFlash[k] = 1; }
    fl(`tronera +${fmt(v)}${n > 1 ? ' ×' + bigN(n) : ''}`, '#45d6cf'); }
  if (imb) {
    if (imb.burn && e) { e.burn += imb.burn; fl(`+${imb.burn} quemadura`, '#ff9a3c'); }
    if (imb.poison && e) fl(`+${addPoison(e, imb.poison)} veneno`, '#8de05a');
    if (imb.heal && onceShot(cell, 'iheal')) fl(`+${healP(pctHp(imb.heal * 1.5))} vida`, '#8de05a');
    if (imb.gold && !cell.gShot) { cell.gShot = 1; G.P.gold += imb.gold; fl(`+${imb.gold} oro`, '#f2c14e'); }
  }
  if (d.multPerHeal && sh.healed) { const m = Math.round(sh.healed * stat(cell, 'multPerHeal') * 100) / 100 * n; if (m) { sh.mult += m; fl(`+${fmt(m)} mult`, '#ff5a6a'); } }
  if (d.burnMul && e && e.burn && !cell.mulShot) { cell.mulShot = 1; e.burn = Math.round(e.burn * stat(cell, 'burnMul')); fl(`quemadura ${e.burn}`, '#ff9a3c'); }
  if (d.poison && e) fl(`+${bigN(addPoison(e, stat(cell, 'poison') * n))} veneno`, '#8de05a');
  if (d.poisonAll) { let v = 0; for (const o of CB.enemies) if (o.alive) v = addPoison(o, stat(cell, 'poisonAll') * n); fl(`+${bigN(v)} veneno a todos`, '#8de05a'); }
  if (d.pierce) { if (!sh.pierce) fl('perforante', '#dfe6ff'); sh.pierce = true; }
  if (d.arc) { const a = stat(cell, 'arc') * n; sh.aoe += a; fl(`+${bigN(a)} a todos`, '#9ab4ff'); }
  if (d.split) { const n = Math.min(cell.lvl, 10 - CB.balls.length); for (let k = 0; k < n; k++) CB.balls.push({x, y: y - IR - BR - 2, vx: (k % 2 ? -1 : 1) * (150 + Math.random() * 110), vy: -200 - k * 40, slow: 0, trail: []}); if (n > 0) fl(n > 1 ? `+${n} bolas` : '¡bola extra!', '#c27bff'); }
  if (d.recharge) { const re = nb => { if (nb && nb !== cell && IT[nb.id].once && !IT[nb.id].recharge && nb.used) { nb.used = 0; nb.disabled = false; nb.flash = 1; } if (nb && IT[nb.id].echo && nb.echoUsed) { nb.echoUsed = 0; nb.flash = 1; } }; if (cell.lvl >= 3) eachCell(re); else for (const k of C.offsetGrid ? (cell.lvl >= 2 ? [0, 1, 2, 3, 4, 5] : [0, 2, 3, 5]) : (cell.lvl >= 2 ? [0, 1, 2, 3, 4, 5, 6, 7] : [0, 1, 2, 3])) { const [nc, nr] = step(c, r, k); re(G.board[nr] && G.board[nr][nc]); } }
  if (d.once) { cell.used += n; if (has('mechacorta') && cell.used > cell.lvl) rs('mechacorta', 1); if (cell.used >= usesOf(cell)) cell.disabled = true; }
  burst(x, y, d.color, 6 + Math.min(sh.hits, 18));
  sfx.hit(sh.hits);
  // El eco tiene usos por tiro (según nivel); la pieza no se apaga: agotado el eco, sigue activándose y pasando la cadena.
  const echoLeft = d.echo ? echoUsesOf(cell) - (cell.echoUsed || 0) : 0, ne = Math.min(n, echoLeft);
  if (d.echo && ne > 0) {
    cell.echoUsed = (cell.echoUsed || 0) + ne; if (has('mechacorta') && cell.echoUsed > cell.lvl) rs('mechacorta', 1);
    const recent = (sh.recent || []).slice(-cell.lvl);
    let k = 0;
    for (const L of recent) if (G.board[L.r][L.c] === L.cell && !L.cell.disabled) {
      if (depth >= dcap()) { if (C.chainInf) sh.loopInf = true; break; }
      const [x2, y2] = center(L.c, L.r); if (beams.length < 300) beams.push({x1: x, y1: y, x2, y2, life: .4, col: '200,220,255'});
      qpush({t: btime + (.12 + k++ * .08) * pace(depth), c: L.c, r: L.r, uid: L.cell.uid, set: new Set([cell.uid]), sig: 'e' + cell.uid, depth: depth + 1, n: ne});
    }
    if (k) fl(k > 1 ? `eco ×${k}` : 'eco', '#c8dcff');
  } else if (!d.echo) { sh.recent = (sh.recent || []).filter(L => L.cell !== cell); sh.recent.push({cell, c, r}); if (sh.recent.length > 3) sh.recent.shift(); }
  if (depth >= dcap()) { if (C.chainInf) sh.loopInf = true; return; }
  for (const dir of links(cell)) {
    const [nc, nr] = step(c, r, dir);
    if (nc < 0 || nc >= COLS || nr < 0 || nr >= ROWS) continue;
    const nb = G.board[nr][nc];
    if (!nb || nb.disabled || set.has(nb.uid)) continue;
    set.add(nb.uid);
    const [x2, y2] = center(nc, nr);
    if (beams.length < 300) beams.push({x1: x, y1: y, x2, y2, life: .35});
    if (d.chainDmg) nb.boost = (nb.boost || 0) + stat(cell, 'chainDmg') * n;
    if (d.imbueBurn || d.imbuePoison || d.imbueHeal || d.imbueCrit || d.imbueGold) { const f = has('tinta') ? 1 + RV('tinta', 1) : 1, m = nb.imb = nb.imb || {};
      for (const [k, key] of [['burn', 'imbueBurn'], ['poison', 'imbuePoison'], ['heal', 'imbueHeal'], ['crit', 'imbueCrit'], ['gold', 'imbueGold']]) if (d[key]) m[k] = (m[k] || 0) + Math.round(stat(cell, key) * f) * n; }
    qpush({t: btime + .1 * pace(depth), c: nc, r: nr, uid: nb.uid, set, depth: depth + 1, n});
  }
}
function collide(b, cx, cy, rad, e, kick) {
  const dx = b.x - cx, dy = b.y - cy, min = rad + BR, d2 = dx * dx + dy * dy;
  if (d2 >= min * min) return false;
  const d = Math.sqrt(d2) || .001, nx = dx / d, ny = dy / d;
  b.x = cx + nx * min; b.y = cy + ny * min;
  const vn = b.vx * nx + b.vy * ny;
  if (vn < 0) { b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny; }
  b.vx += nx * kick; b.vy += ny * kick;
  return true;
}
function stepBall(b, h) {
  b.vy += grav() * h; b.x += b.vx * h; b.y += b.vy * h;
  if (b.x < WL + BR) { b.x = WL + BR; b.vx = Math.abs(b.vx) * .85; }
  if (b.x > WR - BR) { b.x = WR - BR; b.vx = -Math.abs(b.vx) * .85; }
  if (b.y < CEIL + BR) { b.y = CEIL + BR; b.vy = Math.abs(b.vy) * .8; }
  // Solo se comprueban las filas cercanas a la bola (los pivotes y piezas de una fila comparten altura).
  const rr = C.offsetGrid ? Math.round((b.y - HY) / HS) : -1, r0 = C.offsetGrid ? Math.max(0, rr - 1) : 0, r1 = C.offsetGrid ? Math.min(ROWS - 1, rr + 1) : ROWS - 1;
  if (C.offsetGrid) { for (let r = r0; r <= r1; r++) for (const [px, py] of PIN_ROWS[r]) if (collide(b, px, py, PINR, .62, 0) && Math.random() < .25) sfx.peg(); }
  else for (const [px, py] of pins) if (collide(b, px, py, PINR, .62, 0) && Math.random() < .25) sfx.peg();
  for (let r = r0; r <= r1; r++) for (let c = 0; c < COLS; c++) {
    const cl = G.board[r][c];
    if (!cl || cl.disabled) continue;
    const [cx, cy] = center(c, r), d = IT[cl.id];
    if (collide(b, cx, cy, IR, d.sticky ? .1 : .62, d.sticky ? 0 : (d.kick || 30))) {
      if (d.slow) { b.vx *= .55; b.vy *= .55; }
      if (cl.cd <= 0) { cl.cd = .12; trigger(cl, c, r, new Set(), 0); }
    }
  }
  const sp = Math.hypot(b.vx, b.vy);
  if (sp > 950) { b.vx *= 950 / sp; b.vy *= 950 / sp; }
  if (sp < 30) b.slow += h; else b.slow = 0;
  if (b.slow > .6) { b.vx += (Math.random() - .5) * 260; b.vy = -140; b.slow = 0; }
  b.age = (b.age || 0) + h;
  if (!b.anchor || b.age - b.anchor.t > .9) {
    if (b.anchor && Math.hypot(b.x - b.anchor.x, b.y - b.anchor.y) < 22) { b.vx = (Math.random() < .5 ? -1 : 1) * (90 + Math.random() * 80); b.vy = 160; b.y += 3; }
    b.anchor = {x: b.x, y: b.y, t: b.age};
  }
}


// ---------- Guardar y reanudar un combate a medias ----------
// Se guarda una foto del combate al empezar y al inicio de cada turno (y al salir en la preparación),
// con la vida/estado del jugador de ese momento: si sales a mitad de tiro, vuelves al inicio de ese turno.
function snapCombat() {
  if (!G || !CB || CB.mode === 'won' || G.creative) return;
  try {
    const {balls, queue, shot, enemies, _door, ...rest} = CB;
    G.cb = JSON.parse(JSON.stringify({rest, door: _door, mode: CB.mode === 'prep' ? 'prep' : 'aim', enemies: enemies.map(e => ({...e, d: e.d.id, hurt: 0, lunge: 0, kx: 0})), P: G.P}));
  } catch (e) { delete G.cb; }
}
function resumeCombat() {
  const S = G.cb; if (!S || !S.enemies || !S.enemies.every(e => EN[e.d])) { delete G.cb; return false; }
  G.P = S.P || G.P;
  CB = Object.assign({balls: [], queue: [], shot: null, shotT: 0}, S.rest, {mode: S.mode, _door: S.door, enemies: S.enemies.map(e => ({...e, d: EN[e.d]}))});
  layoutEnemies(); hand = null; drag = null;
  eachCell(cl => { cl.disabled = !!cl.spent || (S.mode === 'aim' && !!cl.webNow); cl.used = 0; cl.echoUsed = 0; cl.hits = 0; cl.flash = 0; cl.cd = 0; });
  show('sCombat'); hud(); renderSide();
  setSong((S.door.type === 'boss' ? 'boss' : 'fight') + AI());
  toast('Combate reanudado');
  return true;
}
