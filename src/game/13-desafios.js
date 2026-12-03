// ---------- Desafíos ----------
// Valor de un desafío: lo guardado de partidas anteriores + lo que llevas en la partida en curso.
function chalVal(st) {
  const ms = META.stats || {}, cs = Object.values(META.cst || {}), L = G && G.stats && !G.agg ? G.stats : null;
  const sum = k => (ms[k] || 0) + (L ? L[k] || 0 : 0), mx = k => Math.max(ms[k] || 0, L ? L[k] || 0 : 0);
  const curAct = id => L && (!id || G.char === id) ? Math.min(G.act + 1, C.acts) : 0;
  if (st.includes(':')) {
    const [k, a, b] = st.split(':');
    if (k === 'run') return Math.max((ms.rb || {})[a] || 0, L ? L[a] || 0 : 0);
    if (k === 'k' || k === 'e') return ((ms.bk || {})[k + ':' + a] || 0) + (L && L.bk ? L.bk[k + ':' + a] || 0 : 0) > 0 ? 1 : 0;
    if (k === 'cact') return Math.max(cstat(a).bestAct || 0, curAct(a));
    if (k === 'cwin') return cstat(a).wins > 0 ? 1 : 0;
    if (k === 'cwt') return cstat(a).threats.some(t => t >= +b) ? 1 : 0;
  }
  if (st === 'act') return Math.max(0, curAct(), ...cs.map(c => c.bestAct || 0));
  if (st === 'bestLoop') return Math.max(META.bestLoop || 0, L && G.endless ? G.act - C.acts + 1 : 0);
  if (['kills', 'bosses', 'elites', 'crits', 'poison', 'burn', 'heal', 'runes', 'stuns', 'frozen', 'vuln', 'blocked', 'flawless', 'eliteOne', 'oneTurn'].includes(st)) return sum(st);
  if (['maxHit', 'maxCombo', 'maxGold'].includes(st)) return mx(st);
  return ({fusions: META.fusions || 0, wins: META.wins || 0, seen: (META.seen || []).length, found: (META.found || []).length,
    threatWon: Math.max(-1, ...cs.flatMap(c => c.threats || [])), charWins: cs.filter(c => c.wins > 0).length})[st] || 0;
}
const chalDone = c => chalVal(c.stat) >= c.goal;
const chalClaimable = () => [];
// Se completan solos: desbloquean lo suyo y avisan con un cartel arriba.
function checkChallenges(quiet) {
  if (G && G.creative) return; // el modo creativo no cuenta para desafíos
  META.claimed = META.claimed || []; const got = [];
  for (const c of DATA.challenges) if (!META.claimed.includes(c.id) && chalDone(c)) {
    META.claimed.push(c.id); if (window.pdm && window.pdm.steam) window.pdm.steam.achievement(c.id.toUpperCase()); if (c.char && !META.chars.includes(c.char)) META.chars.push(c.char); got.push(c);
    if (G && !G.agg2) (G.chalRun = G.chalRun || []).push(c.id); else if (G) (G.chalRun = G.chalRun || []).push(c.id);
  }
  if (!got.length) return;
  saveMeta();
  if (!quiet) got.forEach((c, i) => setTimeout(() => chalToast(c), i * 900));
}
let chalTick = -1e9;
function chalToast(c) {
  let box = document.getElementById('chaltoasts'); if (!box) { box = document.createElement('div'); box.id = 'chaltoasts'; document.body.appendChild(box); }
  const u = chalUnl(c)[0], el = document.createElement('div'); el.className = 'ctoast';
  el.innerHTML = `<div class="cti">${u ? unlIcon(u, 52) : iconImg('crown', 52, '#1a1018', '#ffd257')}</div><div><small>Desafío completado</small><b>${esc(c.name)}</b>${u ? `<span>${u.k === 'char' ? 'Nuevo héroe' : u.k === 'item' ? 'Nueva pieza' : 'Nueva reliquia'}: ${esc(u.x.name)}</span>` : ''}</div>`;
  box.appendChild(el); try { jingle(); } catch (e) {}
  setTimeout(() => el.classList.add('out'), 3800); setTimeout(() => el.remove(), 4400);
}
const chalUnl = c => [...(c.char ? [{k: 'char', x: CH[c.char]}] : []), ...(c.unlocks || []).map(id => IT[id] ? {k: 'item', x: IT[id]} : {k: 'rel', x: RL[id]})].filter(u => u.x);
const unlIcon = (u, px) => u.k === 'char' ? portraitImg(u.x.id, px) : u.k === 'item' ? itemImg(u.x.id, 1, px) : iconImg(u.x.icon, px, '#1a1018', RRC[u.x.rar]);
const unlTT = u => u.k === 'char' ? `${esc(u.x.name)} (héroe)|${esc(u.x.passive)}` : u.k === 'item' ? `${esc(u.x.name)}|${esc(describe({id: u.x.id, lvl: 1, rot: 0}).join('. '))}` : `${esc(u.x.name)} (reliquia)|${esc(u.x.text)}`;
const chalReward = c => { const u = chalUnl(c); return `◆ ${c.souls}${u.length ? ` + ${u.map(v => v.x.name).join(', ')}` : ''}`; };
let campTab = 'tienda', campHide = false, campSel = null, chalSel = null, chalFilter = 'todos';
const KEEP_LINES = {
  idle: ['Las almas no se gastan solas, viajero.', 'Todo lo que pierdes ahí abajo acaba aquí.', 'Una mejora hoy es un guardián menos mañana.', 'Mis precios son justos. Los muertos no regatean.'],
  poor: ['Vuelve cuando la cripta te haya dado más almas.', 'Te faltan almas. Baja otra vez.'],
  bought: ['Hecho. Que te dure más que al anterior.', 'Buena compra. Sabia, incluso.', 'Ya es tuyo. No lo pierdas en la tercera fila.'],
  max: ['Eso ya no puede mejorar más.'],
  vida: 'Un corazón más duro aguanta más golpes.', oro: 'Empezar con oro abre puertas… y tiendas.', tronera: 'La tronera central, bruñida, multiplica mejor.',
  mochila: 'Más sitio para guardar lo que encuentres.', eleccion: 'Elige con qué empiezas. Una herencia no se rechaza.', reliquia: 'Un amuleto de la familia. Algo te protegerá.',
  hueco: 'Un engarce más para llevar otra reliquia.', forja: 'Mi yunque trabaja dos veces por visita.', almas: 'Saca más almas de cada descenso.',
  regateo: 'Te enseño a regatear. A mí no, a los demás.', rebusca: 'El primer vistazo a la trastienda, gratis.', manantial: 'El agua del pozo, más pura. Cura más.', dados: '¿No te gusta lo que sale? Vuelve a tirar.', veto: 'Lo que no quieras ver, que no vuelva.'};
const CAMP_EFF = {vida: l => `+${3 * l} vida máxima`, oro: l => `+${10 * l} oro al empezar`, tronera: l => `Tronera central +${fmt(.5 * l)}`, mochila: l => `+${5 * l} huecos de mochila`,
  almas: l => `+${15 * l}% almas al acabar`, regateo: l => `Tienda −${6 * l}%`, manantial: l => `El pozo cura +${10 * l}%`,
  dados: l => `${1 + 3 * l} cambios de recompensa por partida`, veto: l => `${l} bloqueo${l > 1 ? 's' : ''} de recompensa por partida`};
const campEff = (c, l) => l <= 0 ? 'Sin comprar' : CAMP_EFF[c.id] ? CAMP_EFF[c.id](l) : c.text;
let keeperLine = '';
function drawSoulKeeper(g, w, h) {
  const u = w / 20, cx = w / 2, P = (pts, f) => { g.fillStyle = f; g.beginPath(); g.moveTo(cx + pts[0][0] * u, pts[0][1] * u); for (const q of pts.slice(1)) g.lineTo(cx + q[0] * u, q[1] * u); g.closePath(); g.fill(); };
  const O = (x, y, r, f) => { g.fillStyle = f; g.beginPath(); g.arc(cx + x * u, y * u, r * u, 0, 7); g.fill(); };
  const gl = g.createRadialGradient(cx + 5 * u, 15 * u, 0, cx + 5 * u, 15 * u, 9 * u); gl.addColorStop(0, '#c27bff55'); gl.addColorStop(1, '#c27bff00'); g.fillStyle = gl; g.fillRect(0, 0, w, h);
  P([[-6, 30], [-5, 13], [-3, 9], [3, 9], [5, 13], [6, 30]], '#2a1838');
  P([[-6, 30], [-5, 13], [-3, 9], [-1, 9], [-2, 30]], '#352048');
  P([[-4.2, 11], [-4.6, 4], [-2, 0.6], [2, 0.6], [4.6, 4], [4.2, 11], [2.6, 12], [-2.6, 12]], '#3a2450');
  P([[-2.8, 10.4], [-3, 5], [-1.6, 3], [1.6, 3], [3, 5], [2.8, 10.4]], '#0c0610');
  O(0, 6.6, 2.1, '#e8dcc4'); g.fillStyle = '#e8dcc4'; g.fillRect(cx - 1.3 * u, 7.6 * u, 2.6 * u, 1.6 * u);
  O(-.8, 6.4, .55, '#0c0610'); O(.8, 6.4, .55, '#0c0610'); O(-.8, 6.4, .25, '#d9a8ff'); O(.8, 6.4, .25, '#d9a8ff');
  g.fillStyle = '#0c0610'; for (let i = -1; i <= 1; i++) g.fillRect(cx + (i * .7 - .15) * u, 8.4 * u, .3 * u, .8 * u);
  P([[3.6, 14], [6, 13], [6.4, 14.2], [4, 15.4]], '#2a1838'); O(6.4, 14, .7, '#e8dcc4');
  g.fillStyle = '#6a5a4a'; g.fillRect(cx + 6.2 * u, 14.4 * u, .3 * u, 1.6 * u);
  P([[5.2, 16], [7.6, 16], [7.2, 20], [5.6, 20]], '#4a3a2a'); P([[5.6, 16.6], [7.2, 16.6], [6.9, 19.4], [5.9, 19.4]], '#d9a8ff');
  O(6.4, 18, .7, '#ffffff'); P([[5, 15.4], [7.8, 15.4], [7.6, 16], [5.2, 16]], '#6a5a4a');
}
let skUrl = null;
const SKURL = () => { if (skUrl) return skUrl; const c = document.createElement('canvas'), W = 200, H = 300; c.width = W * DPR; c.height = H * DPR; const g = c.getContext('2d'); g.scale(DPR, DPR); drawSoulKeeper(g, W, H); return skUrl = c.toDataURL(); };
const soulKeeperImg = () => `<img class="sk-keeper" src="${SKURL()}" alt="El Custodio de almas">`;
const soulJar = n => `<div class="soulpurse" data-tt="Almas|Se ganan al terminar cada partida, ganes o pierdas.">${ico('skull', 22, '#d9a8ff')}<b>${n}</b><small>almas</small></div>`;
const pips = (lv, max) => `<span class="gpips">${Array.from({length: max}, (_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</span>`;
function chalPct(c) { const v = chalVal(c.stat); return Math.max(0, Math.min(1, c.goal > 1e5 ? Math.log10(Math.max(1, v)) / Math.log10(c.goal) : v / c.goal)); }
const isDone = c => (META.claimed || []).includes(c.id);
function goCamp(keep) {
  checkChallenges();
  const sy = window.scrollY, el = $('#sCamp'), st = el.scrollTop;
  show('sCamp'); setSong('camp');
  $('#cSouls').innerHTML = '';
  if (!['tienda', 'desafios'].includes(campTab)) campTab = 'tienda';
  const got = DATA.challenges.filter(isDone).length;
  const signs = `<div class="signs"><button class="sign ${campTab === 'tienda' ? 'on' : ''}" data-ctab="tienda">${ico('skull', 18, campTab === 'tienda' ? '#1a0f15' : '#d9a8ff')} Tienda de almas</button><button class="sign ${campTab === 'desafios' ? 'on' : ''}" data-ctab="desafios">${ico('crown', 18, campTab === 'desafios' ? '#1a0f15' : '#ffd257')} Desafíos <em>${got}/${DATA.challenges.length}</em></button></div>`;
  let body = '';
  if (campTab === 'tienda') {
    const br = [...new Set(DATA.camp.map(c => c.branch))];
    if (!campSel || !DATA.camp.some(c => c.id === campSel)) campSel = DATA.camp[0].id;
    const shelves = br.map(b => `<div class="sk-shelf"><div class="sk-wares">${DATA.camp.filter(c => c.branch === b).map(c => {
      const lv = campLv(c), max = c.costs.length, cost = c.costs[lv], full = lv >= max, can = !full && META.souls >= cost;
      return `<button class="relicware ${c.id === campSel ? 'sel' : ''} ${full ? 'full' : can ? 'can' : 'poor'}" data-csel="${c.id}">
        <span class="dome">${iconImg(c.icon || 'q', 46, null, null, full ? '#ffd98a' : undefined)}</span>${pips(lv, max)}
        <span class="sk-tag">${full ? 'Máx.' : `◆ ${cost}`}</span><span class="wname">${c.name}</span></button>`;
    }).join('')}</div><div class="sk-plank"><span class="sk-plaque">${b}</span></div></div>`).join('');
    const c = DATA.camp.find(x => x.id === campSel), lv = campLv(c), max = c.costs.length, cost = c.costs[lv], full = lv >= max, can = !full && META.souls >= cost;
    const line = keeperLine || KEEP_LINES[c.id] || rnd(KEEP_LINES.idle);
    body = `<div class="shrine">
      <div class="sk-keeperbox"><div class="sk-bubble">${esc(line)}</div>${soulKeeperImg()}${soulJar(META.souls)}</div>
      <div class="sk-shelves">${shelves}</div>
      <div class="ledger">
        <div class="lg-ico">${iconImg(c.icon || 'q', 64, '#1a1018', full ? '#ffd257' : '#c27bff')}</div>
        <div class="lg-txt"><b>${c.name}</b><span class="dim">${c.branch} · nivel ${lv}/${max}</span>
          <div class="lg-eff"><span>Ahora: <em>${campEff(c, lv)}</em></span>${full ? '' : `<span>Siguiente: <em class="nx">${campEff(c, lv + 1)}</em></span>`}</div></div>
        ${full ? `<div class="lg-max">${ico('check', 18, '#ffd257')} Al máximo</div>` : `<button class="btn ${can ? 'go' : ''} buybtn" data-camp="${c.id}" ${can ? '' : 'disabled'}>Comprar · ◆ ${cost}</button>`}
      </div></div>`;
  } else {
    const TN = ['Fácil', 'Medio', 'Difícil', 'Legendario'], TC = ['#8de05a', '#4fa3ff', '#c27bff', '#ffd257'];
    const all = DATA.challenges, cats = [...new Set(all.map(c => c.cat))];
    const filt = c => chalFilter === 'todos' || (chalFilter === 'hechos' ? isDone(c) : !isDone(c));
    if (!chalSel || !all.some(c => c.id === chalSel)) chalSel = (all.find(c => !isDone(c)) || all[0]).id;
    const medal = c => { const d = isDone(c), u = chalUnl(c)[0], p = chalPct(c);
      return `<button class="medal ${d ? 'done' : ''} ${c.id === chalSel ? 'sel' : ''}" data-chsel="${c.id}" style="--tc:${TC[c.tier]};--p:${Math.round(p * 360)}deg" data-tt="${esc(c.name)}|${esc(c.text)}">
        <span class="sk-coin">${u ? unlIcon(u, 40) : iconImg('crown', 40, null, null, d ? '#5a3a08' : '#8a7a80')}</span><i class="tgem"></i></button>`; };
    const shelves = cats.map(cat => { const L = all.filter(c => c.cat === cat).sort((a, b) => a.tier - b.tier), V = L.filter(filt); if (!V.length) return '';
      return `<div class="sk-shelf trophy"><div class="sk-wares medals">${V.map(medal).join('')}</div><div class="sk-plank"><span class="sk-plaque">${cat} <em>${L.filter(isDone).length}/${L.length}</em></span></div></div>`; }).join('') || '<p class="dim" style="padding:20px">Nada que mostrar con este filtro.</p>';
    const c = all.find(x => x.id === chalSel), d = isDone(c), un = chalUnl(c), v = chalVal(c.stat), p = chalPct(c);
    const prog = c.goal > 1 && c.stat !== 'threatWon' ? `<div class="cbar" style="--pc:${TC[c.tier]}"><i style="width:${p * 100}%"></i><span>${bigN(Math.max(0, Math.min(v, c.goal)))} / ${bigN(c.goal)}</span></div>` : '';
    body = `<div class="shrine trophies">
      <div class="hallhead"><div><b>Sala de hazañas</b><span class="dim">Cada desafío desbloquea una pieza, una reliquia o un héroe.</span></div>
        <div class="hallprog"><div class="cbar" style="--pc:#ffd257"><i style="width:${got / all.length * 100}%"></i><span>${got} / ${all.length}</span></div></div>
        <div class="sk-chips">${[['todos', 'Todos'], ['pend', 'Pendientes'], ['hechos', 'Completados']].map(([k, n]) => `<button class="sk-chip ${chalFilter === k ? 'on' : ''}" data-cfil="${k}">${n}</button>`).join('')}</div></div>
      <div class="sk-shelves">${shelves}</div>
      <div class="ledger">
        <div class="lg-ico medal big ${d ? 'done' : ''}" style="--tc:${TC[c.tier]};--p:${Math.round(p * 360)}deg"><span class="sk-coin">${un[0] ? unlIcon(un[0], 56) : iconImg('crown', 56, null, null, '#8a7a80')}</span></div>
        <div class="lg-txt"><b>${c.name}</b><span style="color:${TC[c.tier]}">${TN[c.tier]} · ${c.cat}</span><span>${c.text}</span>${prog}</div>
        <div class="lg-reward">${un.length ? `<small class="dim">Desbloquea</small>${un.map(u => `<div class="rw" data-tt="${unlTT(u)}">${unlIcon(u, 36)}<span><b>${u.x.name}</b><small class="dim">${u.k === 'char' ? 'Héroe' : u.k === 'item' ? 'Pieza' : 'Reliquia'}</small></span></div>`).join('')}` : '<small class="dim">Sin desbloqueo: solo la gloria.</small>'}
          ${d ? `<div class="stamp">${ico('check', 16, '#8de05a')} Completado</div>` : ''}</div>
      </div></div>`;
  }
  $('#campList').innerHTML = signs + body;
  if (keep) { el.scrollTop = st; window.scrollTo(0, sy); requestAnimationFrame(() => { el.scrollTop = st; window.scrollTo(0, sy); }); }
}
$('#campList').addEventListener('click', e => {
  const t = e.target.closest('[data-ctab]'); if (t) { campTab = t.dataset.ctab; keeperLine = ''; sfx.ui(); return goCamp(); }
  const cs = e.target.closest('[data-csel]'); if (cs) { campSel = cs.dataset.csel; keeperLine = ''; sfx.select(); return goCamp(true); }
  const ch = e.target.closest('[data-chsel]'); if (ch) { chalSel = ch.dataset.chsel; sfx.select(); return goCamp(true); }
  const cf = e.target.closest('[data-cfil]'); if (cf) { chalFilter = cf.dataset.cfil; sfx.ui(); return goCamp(true); }
  const b = e.target.closest('[data-camp]'); if (!b) return;
  audio();
  const c = DATA.camp.find(x => x.id === b.dataset.camp), lv = campLv(c), cost = c.costs[lv];
  if (cost == null) { keeperLine = rnd(KEEP_LINES.max); return goCamp(true); }
  if (META.souls < cost) { keeperLine = rnd(KEEP_LINES.poor); sfx.deny(); return goCamp(true); }
  META.souls -= cost; META.upg[c.id] = lv + 1; keeperLine = rnd(KEEP_LINES.bought);
  saveMeta(); jingle(); goCamp(true);
});
const seeRel = id => { META.seenRel = META.seenRel || []; if (!META.seenRel.includes(id)) { META.seenRel.push(id); saveMeta(); } };
const seeEn = id => { META.seenEn = META.seenEn || []; if (!META.seenEn.includes(id)) { META.seenEn.push(id); saveMeta(); } };
const enemyImg = (id, px) => `<img src="${canvasURL('en' + id, px, (g, p) => drawMonster(g, {d: EN[id], hurt: 0, lunge: 0, x: p / 2, y: p / 2 + p * .06, s: p / 150, alive: true, dead: 0, kx: 0}, true, 0))}" width="${px}" height="${px}" alt="">`;
const moveDesc = mv => ({atk: `Ataca por ${mv.v}`, multi: `Ataca ${mv.n} veces por ${mv.v}`, def: `Gana ${mv.v} de armadura`, defall: `Da ${mv.v} de armadura a todos`, buf: `Se fortalece ${mv.v} turno${mv.v > 1 ? 's' : ''}`, heal: `Cura ${mv.v} a todos`, weak: `Te debilita ${mv.v}`, ppoison: `Te envenena ${mv.v}`, web: `Envuelve ${mv.v} piezas`, charge: 'Carga un golpe', release: 'Golpe cargado (perfora la mitad de tu armadura)', wound: `Herida ${mv.v} turnos`, shell: `Caparazón (fortalecido ${mv.v} turnos)`, thorns: `Espinas ${mv.v}`, drain: 'Drena tu multiplicador', summon: 'Invoca aliados'}[mv.t]);
const ROrd = {starter: 0, common: 1, rare: 2, epic: 3, legendary: 4};
function openGrim(tab = 'items', sel = 0) {
  const seenI = META.seen, found = META.found, seenR = META.seenRel || [], seenE = META.seenEn || [];
  const lists = {
    items: DATA.items.filter(i => !['evo', 'curse', 'fusion'].includes(i.rarity)).sort((a, b) => (ROrd[a.rarity] - ROrd[b.rarity]) || a.name.localeCompare(b.name, 'es')),
    evo: DATA.recipes.map(r => IT[r[2]]).filter(Boolean).sort((a, b) => a.name.localeCompare(b.name, 'es')),
    rel: [...DATA.relics].sort((a, b) => ('crb'.indexOf(a.rar) - 'crb'.indexOf(b.rar)) || a.name.localeCompare(b.name, 'es')),
    en: [...DATA.enemies].sort((a, b) => (a.act - b.act) || ((a.boss ? 2 : a.elite ? 1 : 0) - (b.boss ? 2 : b.elite ? 1 : 0)) || a.hp - b.hp),
  };
  const known = {items: i => seenI.includes(i.id), evo: i => found.includes(i.id), rel: r => seenR.includes(r.id), en: e => seenE.includes(e.id)};
  const icon = (t, x, px) => t === 'rel' ? iconImg(x.icon, px) : t === 'en' ? enemyImg(x.id, px) : itemImg(x.id, 1, px);
  let left = '', right = '';
  if (tab === 'stats') {
    const st = META.stats || {};
    const rows = [['Partidas', META.runs], ['Victorias', META.wins], ['Mejor infinito', META.bestLoop ? `Infinito ${META.bestLoop}` : '—'], ['Enemigos derrotados', st.kills || 0], ['Mayor golpe', bigN(st.maxHit || 0)], ['Mayor combo', st.maxCombo || 0], ['Fusiones en altares', META.fusions || 0], ['Piezas descubiertas', `${lists.items.filter(known.items).length}/${lists.items.length}`], ['Evoluciones', `${found.length}/${DATA.recipes.length}`], ['Reliquias vistas', `${seenR.length}/${DATA.relics.length}`], ['Bestiario', `${seenE.length}/${DATA.enemies.length}`], ['Amenaza máxima', META.threatMax]];
    left = `<div class="pg-head"><b>Crónica</b></div><div class="ledgerlines">${rows.map(([a, b]) => `<div><span>${a}</span><i></i><b>${b}</b></div>`).join('')}</div>`;
    right = `<div class="pg-head"><b>Héroes</b></div><div class="herorec">${DATA.chars.map(c => { const cs = cstat(c.id), op = META.chars.includes(c.id), tb = cs.threats.length ? Math.max(...cs.threats) : -1; return `<div class="${op ? '' : 'unk'}"><img src="${canvasURL('rp' + c.id, 40, (g, p) => { g.translate(p / 2, p / 2); drawPortrait(g, CH[c.id], p / 2, false); })}" width="40" height="40" alt=""><span><b>${op ? c.name : '???'}</b><small>${cs.runs} partidas · ${cs.wins} victorias</small></span>${tb >= 0 ? `<em style="color:${THREATS[tb].c}">${iconImg('skull', 26, '#1a0f15', THREATS[tb].c, THREATS[tb].c)} ${tb}</em>` : '<em>—</em>'}</div>`; }).join('')}</div>`;
  } else {
    const L = lists[tab], k = known[tab], cur = L[sel];
    const TABN = {items: 'Piezas', evo: 'Evoluciones', rel: 'Reliquias', en: 'Bestiario'}, nk = L.filter(k).length;
    left = `<div><div class="pg-head"><b>${TABN[tab]}</b><span>${nk} / ${L.length}</span></div><div class="pg-bar"><i style="width:${nk / L.length * 100}%"></i></div><div class="ggrid">${L.map((x, i) => `<button class="gcell ${i === sel ? 'on' : ''} ${k(x) ? '' : 'unk'}" data-m="det" data-i="${i}" style="--edge:${tab === 'items' || tab === 'evo' ? RCOL[x.rarity] : tab === 'rel' ? '#a07a3a' : '#5e3d51'}">${icon(tab, x, 52)}</button>`).join('')}</div></div>`;
    const kn = k(cur);
    if (tab === 'items') {
      const uses = DATA.recipes.filter(r => r[0] === cur.id || r[1] === cur.id);
      right = kn ? `${icon(tab, cur, 96)}<h3 style="color:${RCOL[cur.rarity]}">${cur.name}</h3><ul>${describe({id: cur.id, lvl: 1, rot: 0}).map(x => `<li>${rich(x)}</li>`).join('')}</ul>
        <p class="dim" style="margin:10px 0 4px">A nivel 3:</p><ul>${describe({id: cur.id, lvl: 3, rot: 0}).map(x => `<li>${rich(x)}</li>`).join('')}</ul>
        ${uses.length ? `<p class="dim" style="margin:10px 0 4px">En el altar:</p><ul>${uses.map(r => { const other = r[0] === cur.id ? r[1] : r[0], f = found.includes(r[2]); return `<li>+ ${seenI.includes(other) ? IT[other].name : '???'} → ${f ? `<b style="font:inherit;color:#ffb347">${IT[r[2]].name}</b>` : '???'}</li>`; }).join('')}</ul>` : ''}`
        : `<div class="unk">${icon(tab, cur, 96)}</div><h3>???</h3><p class="dim">Aún no la has encontrado.</p>`;
    } else if (tab === 'evo') {
      const r = DATA.recipes.find(x => x[2] === cur.id), [a, b] = r, sa = seenI.includes(a), sb = seenI.includes(b);
      const ing = `<p class="dim" style="margin:10px 0 4px">Receta en el altar:</p><div style="display:flex;align-items:center;gap:8px"><span class="${sa ? '' : 'unk'}">${itemImg(a, 1, 48)}</span>+<span class="${sb ? '' : 'unk'}">${itemImg(b, 1, 48)}</span></div><p class="dim" style="margin:4px 0">${sa ? IT[a].name : '???'} + ${sb ? IT[b].name : '???'}</p>`;
      right = kn ? `${icon(tab, cur, 96)}<h3 style="color:#ffb347">${cur.name}</h3><ul>${describe({id: cur.id, lvl: 1, rot: 0}).map(x => `<li>${rich(x)}</li>`).join('')}</ul>${ing}`
        : `<div class="unk">${icon(tab, cur, 96)}</div><h3>Evolución desconocida</h3>${sa || sb ? ing : '<p class="dim">Descubre más piezas para tener pistas.</p>'}`;
    } else if (tab === 'rel') {
      right = kn ? `${icon(tab, cur, 96)}<h3 style="color:#ffb347">${cur.name}</h3><p>${cur.text}</p>` : `<div class="unk">${icon(tab, cur, 96)}</div><h3>???</h3><p class="dim">Aún no la has visto.</p>`;
    } else {
      right = kn ? `${icon(tab, cur, 120)}<h3>${cur.name}${cur.boss ? ' <span style="color:#ff6b6b;font-size:20px">Guardián</span>' : ''}</h3><p class="dim">Acto ${cur.act + 1} · ${cur.hp} vida base</p><p class="dim" style="margin:10px 0 4px">Ciclo de acciones:</p><ol>${cur.moves.map(m => `<li>${moveDesc(m)}</li>`).join('')}</ol>`
        : `<div class="unk">${icon(tab, cur, 120)}</div><h3>???</h3><p class="dim">Aún no te has enfrentado a este enemigo.</p>`;
    }
    if ((tab === 'items' || tab === 'rel') && !unlocked(cur) && chalOf(cur.id)) right += `<p class="lockhint">${ico('lock', 16, '#c9a8ff')} Se desbloquea con el desafío <b>${chalOf(cur.id).name}</b>: ${chalOf(cur.id).text}</p>`;
    right = `<div class="gdet">${right}</div>`;
  }
  const tabs = [['items', 'Piezas', 'sword', '#45d6cf'], ['evo', 'Evoluciones', 'altar', '#ffb347'], ['rel', 'Reliquias', 'chalice', '#f2c14e'], ['en', 'Bestiario', 'skull', '#e0484f'], ['stats', 'Crónica', 'scroll', '#c27bff']];
  const pct = t => t === 'stats' ? '' : `${Math.round(lists[t].filter(known[t]).length / lists[t].length * 100)}%`;
  modal(`<div class="tome"><div class="tome-title">${ico('book', 28, '#e8c070')}<h2>Grimorio</h2><button class="tome-x" data-m="close" aria-label="Cerrar">✕</button></div>
    <div class="tome-body"><div class="page pl">${left}</div><div class="page pr">${right}</div>
    <nav class="marks">${tabs.map(([k, n, ic, col]) => `<button class="mark ${tab === k ? 'on' : ''}" data-m="t_${k}" style="--mc:${col}">${ico(ic, 20, '#1a0f15')}<span>${n}</span><em>${pct(k)}</em></button>`).join('')}</nav></div></div>`, {
    close: popModal, det: i => openGrim(tab, i),
    exp: () => { const txt = JSON.stringify(META.runlog || []); modal(`<div class="frame" style="max-width:720px;margin:auto"><h2>Datos de partidas</h2><p class="dim">Copia este texto y pásaselo a quien balancea el juego.</p><textarea readonly style="width:100%;height:300px;background:#0c060a;color:var(--bone);font:12px monospace">${esc(txt)}</textarea><div class="row" style="margin-top:10px"><button class="btn" data-m="cp">Copiar</button><button class="btn go" data-m="close">Cerrar</button></div></div>`, {cp: () => { const ta = $('#mbox textarea'); ta.select(); try { navigator.clipboard.writeText(txt).then(() => toast('Copiado'), () => document.execCommand('copy')); } catch (e) { document.execCommand('copy'); } }, close: () => openGrim('stats')}); },
    t_items: () => openGrim('items'), t_evo: () => openGrim('evo'), t_rel: () => openGrim('rel'), t_en: () => openGrim('en'), t_stats: () => openGrim('stats'),
  });
}
const KEYS = [['Ratón', 'Apuntar · clic para lanzar'], ['Arrastrar', 'Mover piezas'], ['<kbd>R</kbd> / rueda', 'Girar pieza'], ['<kbd>←</kbd> <kbd>→</kbd>', 'Apuntar fino (<kbd>Shift</kbd> rápido)'], ['<kbd>Espacio</kbd>', 'Combatir / lanzar'], ['<kbd>Tab</kbd> / <kbd>1</kbd>-<kbd>3</kbd>', 'Cambiar de objetivo'], ['<kbd>F</kbd>', 'Acelerar (mantener)'], ['<kbd>L</kbd>', 'Registro de combate'], ['<kbd>Shift</kbd>', 'Ver efectos de una descripción'], ['<kbd>Esc</kbd>', 'Menú']];
let optCat = 'audio';
function openOpts(back, cat) {
  if (cat) optCat = cat;
  const tog = (m, on) => `<button class="tgl ${on ? 'on' : ''}" data-m="${m}" aria-pressed="${on}"><i></i><span>${on ? 'Sí' : 'No'}</span></button>`;
  const row = (t, d, ctl) => `<div class="orow"><div><b>${t}</b>${d ? `<small>${d}</small>` : ''}</div>${ctl}</div>`;
  const sld = (k, label) => `<div class="osld"><input type="range" min="0" max="1" step=".05" value="${OPT[k]}" data-o="${k}" aria-label="${label}"><em>${Math.round(OPT[k] * 100)}</em></div>`;
  const cats = [['audio', 'Sonido', 'note'], ['juego', 'Juego', 'gear'], ['controles', 'Controles', 'keys'], ['datos', 'Datos', 'scroll']];
  const pane = {
    audio: () => row('Efectos', 'Golpes, monedas, avisos.', sld('sfx', 'Volumen de efectos')) + row('Música', 'Una canción por acto.', sld('music', 'Volumen de música')),
    juego: () => row('Velocidad de la bola', 'Solo afecta a la mesa: los enemigos van a su ritmo.', `<div class="seg">${[1, 1.5, 2].map(v => `<button class="${OPT.speed === v ? 'on' : ''}" data-m="spd" data-i="${v * 10}">×${fmt(v)}</button>`).join('')}</div>`)
      + row('Temblor de pantalla', 'Sacudidas al recibir y dar golpes fuertes.', tog('shake', OPT.shake))
      + row('Pistas', 'Un aviso breve la primera vez que entras en cada sala.', tog('tips', OPT.tips !== false))
      + row('Tutorial', META.tutDone ? 'Ya completado. Puedes volver a verlo en la próxima partida.' : 'Se ofrecerá al empezar la próxima partida.', `<button class="btn sm" data-m="tut" ${META.tutDone ? '' : 'disabled'}>${META.tutDone ? 'Volver a ofrecer' : 'Pendiente'}</button>`),
    controles: () => `<div class="okeys">${KEYS.map(([k, v]) => `<span>${k}</span><span>${v}</span>`).join('')}</div>`,
    datos: () => row('Informe de partidas', 'Se envía solo y anónimo al acabar cada partida, para ajustar el equilibrio.', tog('tele', OPT.telemetry !== false))
      + row('Borrar progreso', 'Almas, mejoras, héroes, desafíos y estadísticas. No se puede deshacer.', `<button class="btn sm red" data-m="wipe">Borrar todo</button>`)
      + `<p class="over">Pinball de mazmorra · v${GAME_VERSION}</p>`,
  };
  const render = () => modal(`<div class="frame optbox"><h2>Ajustes</h2><div class="ocols">
      <nav class="ocats">${cats.map(([k, n, ic]) => `<button class="${optCat === k ? 'on' : ''}" data-m="cat_${k}">${ico(ic, 20, optCat === k ? '#1a0f15' : '#d8cfc0')}<span>${n}</span></button>`).join('')}</nav>
      <section class="opane"><h3>${cats.find(c => c[0] === optCat)[1]}</h3>${pane[optCat]()}</section></div>
    <button class="btn go" data-m="close" style="margin-top:14px">Listo</button></div>`, {
    input(el) { OPT[el.dataset.o] = +el.value; applyVol(); saveMeta(); const em = el.parentNode.querySelector('em'); if (em) em.textContent = Math.round(el.value * 100); },
    shake() { OPT.shake = !OPT.shake; saveMeta(); render(); },
    tele() { OPT.telemetry = OPT.telemetry === false; saveMeta(); render(); },
    spd(i) { OPT.speed = i / 10; saveMeta(); render(); },
    tut() { META.tutDone = false; META.tips = {}; OPT.tips = true; saveMeta(); render(); },
    tips() { OPT.tips = OPT.tips === false; saveMeta(); render(); },
    cat_audio() { optCat = 'audio'; render(); }, cat_juego() { optCat = 'juego'; render(); }, cat_controles() { optCat = 'controles'; render(); }, cat_datos() { optCat = 'datos'; render(); },
    wipe() { modal(`<div class="frame" style="max-width:460px;margin:auto"><h2>¿Borrar todo?</h2><p class="dim">Se pierden almas, mejoras del campamento, héroes, desafíos, estadísticas y la partida en curso. No se puede deshacer.</p><div class="row" style="margin-top:16px"><button class="btn" data-m="no">Cancelar</button><button class="btn red" data-m="yes">Borrar</button></div></div>`, {
      no: render, close: render, yes() { try { STORE.removeItem(META_KEY); STORE.removeItem(RUN_KEY); } catch (e) {} location.reload(); } }); },
    close() { back ? back() : closeModal(); },
  });
  render();
}
function openControls(back) { openOpts(back, 'controles'); }
function openControlsOld(back) {
  modal(`<div class="frame" style="max-width:520px;margin:auto"><h2>Controles</h2><div class="keysl" style="margin-top:14px">
    <span>Ratón</span><span>Apuntar · clic para lanzar</span>
    <span>Arrastrar</span><span>Mover piezas</span>
    <span><kbd>R</kbd> / rueda</span><span>Girar pieza</span>
    <span><kbd>←</kbd> <kbd>→</kbd></span><span>Apuntar fino (<kbd>Shift</kbd> rápido)</span>
    <span><kbd>Espacio</kbd></span><span>Combatir / lanzar</span>
    <span><kbd>Tab</kbd> / <kbd>1</kbd>-<kbd>3</kbd></span><span>Objetivo</span>
    <span><kbd>F</kbd></span><span>Acelerar (mantener)</span>
    <span><kbd>Esc</kbd></span><span>Menú</span></div>
    <button class="btn go" data-m="close" style="margin-top:16px">Volver</button></div>`, {close: back});
}
let MSTACK = [];
const popModal = () => { const p = MSTACK.pop(); if (p) { modal(p.html, p.h); } else closeModal(); };
function openPause() {
  if (!G) return;
  if (!$('#modal').hidden) { if (MH.__pause) return; MSTACK.push({html: $('#mbox').innerHTML, h: MH}); }
  const back = () => { closeModal(); openPause(); };
  modal(`<div class="frame" style="max-width:400px;margin:auto"><h2>Menú</h2><div class="list" style="margin-top:14px">
    <button class="btn go" data-m="close">Continuar</button><button class="btn" data-m="opts">Ajustes</button><button class="btn" data-m="ctrl">Controles</button><button class="btn" data-m="grim">Grimorio</button>
    <button class="btn" data-m="quit">Guardar y salir</button><button class="btn red" data-m="give">Abandonar</button></div></div>`, {
    __pause: true, close: popModal, opts: () => openOpts(back), ctrl: () => openControls(back), grim: () => openGrim(),
    quit() { MSTACK = []; closeModal(); if (CB && (CB.mode === 'prep' || CB.mode === 'aim')) { if (hand) toBag(); snapCombat(); } saveRun(); goTitle(); }, give() { MSTACK = []; closeModal(); endRun(false); },
  });
}
$('#bPause').addEventListener('click', () => { audio(); openPause(); });
$('#bLog').addEventListener('click', () => { audio(); if ($('#modal').hidden) openLog(); });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-go]'); if (!b) return;
  audio(); sfx.ui();
  ({title: goTitle, chars: goChars, camp: goCamp, grim: () => openGrim(), opts: () => openOpts(), news: () => openNews(), continue: continueRun})[b.dataset.go]();
});

