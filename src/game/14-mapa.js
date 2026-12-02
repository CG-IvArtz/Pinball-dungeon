// ---------- Mapa ----------
const NT = {
  combat: {n: 'Combate', icon: 'sword', col: '#c9c1b6'}, elite: {n: 'Élite', icon: 'skull', col: '#ff9a3c'},
  shop: {n: 'Tienda', icon: 'coin', col: '#f2c14e'}, forge: {n: 'Forja', icon: 'hammer', col: '#7fb2ff'}, well: {n: 'Pozo de vida', icon: 'heart', col: '#e0484f'},
  altar: {n: 'Altar de fusión', icon: 'altar', col: '#e070ff'}, event: {n: 'Desconocido', icon: 'q', col: '#c27bff'}, boss: {n: 'Guardián', icon: 'crown', col: '#ff6b6b'},
  rest: {n: 'Pozo de vida', icon: 'heart', col: '#e0484f'}, treasure: {n: 'Tesoro', icon: 'chest', col: '#f2c14e'},
};
const AI = (a = G.act) => a % C.acts;
const loopN = () => G ? Math.max(0, G.act - (C.acts - 1)) : 0;
const actDmgF = () => C.actDmg[AI()] * (G.act >= C.acts ? C.actDmg[C.acts - 1] / C.actDmg[AI()] * Math.pow(C.endlessDmg, G.act - C.acts + 1) : 1);
const actLabel = () => G.act >= C.acts ? `Infinito ${G.act - C.acts + 1}` : `Acto ${G.act + 1}`;
function genMap(act) {
  const R = C.mapRows, NC = 5, nodes = {}, edges = new Set();
  const key = (r, c) => r + '-' + c;
  const add = (r, c) => { if (!nodes[key(r, c)]) nodes[key(r, c)] = {id: key(r, c), r, c, next: []}; return nodes[key(r, c)]; };
  const starts = shuffle([0, 1, 2, 3, 4]).slice(0, 3).concat([ri(0, 4), ri(0, 4)]);
  const paths = [];
  for (const s of starts) {
    let c = s; const path = [];
    for (let r = 0; r < R; r++) {
      const n = add(r, c); path.push(n.id);
      if (r === R - 1) break;
      let opts = [c - 1, c, c + 1].filter(x => x >= 0 && x < NC);
      opts = opts.filter(x => x === c || !edges.has(key(r, x) + '>' + key(r + 1, c)));
      const nc = rnd(opts);
      edges.add(key(r, c) + '>' + key(r + 1, nc));
      if (!n.next.includes(key(r + 1, nc))) n.next.push(key(r + 1, nc));
      c = nc;
    }
    paths.push(path);
  }
  const boss = {id: 'boss', r: R, c: 2, next: [], type: 'boss', curse: DATA.acts[AI(act)].curse};
  for (const n of Object.values(nodes)) {
    if (n.r === R - 1) n.next = ['boss'];
    if (n.r === 0 || n.r === 1) n.type = 'combat';
    else if (n.r === R - 1) n.type = 'well';
    else {
      const t = Math.random(), r = n.r;
      const aw = act === 0 ? .025 : .09; // en el acto 1 casi no hay altares: aún no hay piezas que fusionar; ese hueco pasa a forjas
      n.type = t < .46 ? 'combat' : t < .58 ? 'event' : t < .58 + aw ? 'altar' : t < .67 ? 'forge' : t < .79 && r >= (act === 0 ? 4 : 3) ? 'elite' : t < .87 ? 'shop' : t < .95 ? 'forge' : r >= 3 ? 'well' : 'combat';
    }
  }
  // al menos una tienda, una forja y un altar por acto
  for (const need of act === 0 ? ['forge', 'shop'] : ['altar', 'forge', 'shop']) if (!Object.values(nodes).some(n => n.type === need)) { const c = shuffle(Object.values(nodes).filter(n => n.r >= 2 && n.r <= R - 2 && n.type === 'combat')); if (c[0]) c[0].type = need; }
  // cada ruta generada cruza al menos un élite (se pueden esquivar cambiando de camino, como en Slay the Spire)
  for (const path of paths) if (!path.some(id => nodes[id].type === 'elite')) { const c = shuffle(path.filter(id => nodes[id].type === 'combat' && nodes[id].r >= (act === 0 ? 4 : 3) && nodes[id].r <= R - 2)); if (c[0]) nodes[c[0]].type = 'elite'; }
  // cada ruta debe tener suficientes combates hasta el guardián
  for (const path of paths) {
    const fights = () => path.filter(id => ['combat', 'elite'].includes(nodes[id].type)).length;
    const swap = shuffle(path.filter(id => ['event', 'well'].includes(nodes[id].type) && nodes[id].r < R - 1));
    while (fights() < C.minFights && swap.length) nodes[swap.pop()].type = 'combat';
  }
  for (const n of Object.values(nodes)) {
    if (n.type === 'elite') n.affix = rnd(Object.keys(DATA.affixes));
    n.x = 70 + n.c * 115 + ri(-16, 16); n.y = 0;
  }
  nodes.boss = boss; boss.x = 300;
  const list = Object.values(nodes), top = 120, gap = 90, h = top + (R - 1) * gap + 90;
  for (const n of list) n.y = n.id === 'boss' ? 62 : top + (R - 1 - n.r) * gap + 20 + ri(-8, 8);
  return {nodes, h, visited: []};
}
function reachable() {
  const m = G.map;
  if (!G.pos) return Object.values(m.nodes).filter(n => n.r === 0).map(n => n.id);
  return m.nodes[G.pos].next;
}
function goMap() {
  closeModal(); CB = null; delete G.cb; G.row = G.pos ? G.map.nodes[G.pos].r + 1 : 0;
  saveRun(); show('sMap'); hud(); lastRelKey = ''; hud();
  setSong('map' + AI());
  const A = DATA.acts[AI()];
  $('#mapAct').textContent = `${actLabel()}: ${A.name}`;
  $('#mapActSub').textContent = `Guardián: ${EN[A.boss.find(id => EN[id].boss)].name}`;
  $('#legend').innerHTML = Object.entries(NT).map(([k, v]) => `<div>${iconImg(v.icon, 30, '#28181f', v.col)}<span>${v.n}</span></div>`).join('');
  renderMap();
  coachEvent('map');
}
function renderMap() {
  const m = G.map, R = reachable(), vis = m.visited, nodes = Object.values(m.nodes);
  let s = `<svg viewBox="0 0 600 ${m.h}" role="img" aria-label="Mapa del acto">`;
  s += `<defs><pattern id="pg" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="${DATA.acts[AI()].theme.mortar || '#3a2450'}"/><circle cx="20" cy="20" r="2" fill="#ffffff14"/></pattern></defs><rect width="600" height="${m.h}" fill="url(#pg)"/>`;
  for (const n of nodes) for (const id of n.next) {
    const t = m.nodes[id], done = vis.includes(n.id) && vis.includes(id), live = n.id === G.pos && R.includes(id);
    s += `<line x1="${n.x}" y1="${n.y}" x2="${t.x}" y2="${t.y}" stroke="${done ? '#4fe0d4' : live ? '#fff4e2' : '#ffffff40'}" stroke-width="${done || live ? 6 : 5}" stroke-dasharray="${done ? '0' : '1 13'}" stroke-linecap="round"/>`;
  }
  for (const n of nodes) {
    const t = NT[n.type] || NT.event, reach = R.includes(n.id), done = vis.includes(n.id), cur = n.id === G.pos, big = n.type === 'boss';
    const rad = big ? 46 : 22;
    let tt = t.n;
    if (n.curse) tt += `|${DATA.curses[n.curse].name}: ${DATA.curses[n.curse].text}`;
    const icon = big ? canvasURL('boss' + AI(), 84, (g, p) => { const id = DATA.acts[AI()].boss.find(x => EN[x].boss); g.translate(0, 0); drawMonster(g, {d: EN[id], hurt: 0, lunge: 0, x: p / 2, y: p / 2 + 4, s: .52, alive: true, dead: 0, kx: 0}, true, 0); }) : null;
    s += `<g class="mn ${reach ? 'reach' : ''}" data-node="${n.id}" ${reach ? 'tabindex="0" role="button"' : ''} data-tt="${esc(tt)}" opacity="${!reach && !done && !cur && G.pos ? .75 : 1}">
      ${reach || cur ? `<circle cx="${n.x}" cy="${n.y}" r="${rad + 7}" fill="none" stroke="${cur ? '#ffc94a' : '#4fe0d4'}" stroke-width="5" class="pulse"/>` : ''}
      <circle cx="${n.x}" cy="${n.y + 4}" r="${rad}" fill="#1f1026"/>
      <circle class="bgc" cx="${n.x}" cy="${n.y}" r="${rad}" fill="${done ? '#3a5a60' : mixC(t.col, '#2a1838', .55)}"/>
      <circle class="ring" cx="${n.x}" cy="${n.y}" r="${rad}" fill="none" stroke="#1f1026" stroke-width="4"/>
      <circle cx="${n.x}" cy="${n.y}" r="${rad - 5}" fill="none" stroke="${t.col}" stroke-width="2.5" opacity=".8"/>
      ${big ? `<image href="${icon}" x="${n.x - 42}" y="${n.y - 42}" width="84" height="84"/>` : `<image href="${canvasURL('ni' + n.type + (done ? 'd' : ''), 30, (g, p) => { g.translate(p / 2, p / 2); g.globalAlpha = done ? .6 : 1; drawIcon(g, t.icon, p * .38); g.globalCompositeOperation = 'source-atop'; g.fillStyle = t.col; g.fillRect(-p, -p, p * 2, p * 2); })}" x="${n.x - 15}" y="${n.y - 15}" width="30" height="30"/>`}
      ${cur ? `<circle cx="${n.x + rad * .75}" cy="${n.y - rad * .75}" r="7" fill="#f2c14e"/>` : ''}
    </g>`;
  }
  s += '</svg>';
  $('#mapSvg').innerHTML = s; sizeMapSvg();
  const cy = G.pos ? m.nodes[G.pos].y : m.h;
  const sc = $('#mapScroll'); requestAnimationFrame(() => { const ratio = sc.scrollHeight / m.h; sc.scrollTop = Math.max(0, cy * ratio - sc.clientHeight * .6); });
}
// Alto explícito del mapa (algunas vistas web móviles no calculan bien height:auto en un SVG en línea)
function sizeMapSvg() { const sv = $('#mapSvg svg'); if (!sv || !G || !G.map) return; const w = $('#mapScroll').clientWidth || $('#sMap').clientWidth || 600; sv.setAttribute('width', w); sv.setAttribute('height', Math.round(w * G.map.h / 600)); if (document.documentElement.classList.contains('mob')) sv.style.height = Math.round(w * G.map.h / 600) + 'px'; }
addEventListener('resize', () => { if (scene === 'sMap') sizeMapSvg(); });
$('#mapSvg').addEventListener('click', e => { const g = e.target.closest('.mn.reach'); if (g) enterNode(g.dataset.node); });
$('#mapSvg').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.mn.reach')) { e.preventDefault(); enterNode(e.target.closest('.mn').dataset.node); } });
function enterNode(id) {
  const n = G.map.nodes[id]; if (!n || !reachable().includes(id)) return;
  coachEvent('node');
  audio(); sfx.ui();
  G.node = id; G.row = n.r; (G.trail = G.trail || []).push({a: G.act, t: n.type});
  const A = DATA.acts[AI()];
  if (n.type === 'combat') return startCombat({type: 'combat', enc: G.tut === 0 ? ['rata'] : rnd(n.r <= 2 ? A.easy : A.hard)});
  if (n.type === 'elite') return startCombat({type: 'elite', enc: rnd(A.elite), affix: n.affix});
  if (n.type === 'boss') return startCombat({type: 'boss', enc: A.boss, curse: A.curse});
  ({shop: openShop, rest: openWell, well: openWell, forge: openForge, treasure: openTreasure, event: openEvent, altar: openAltar})[n.type]();
}
function finishNode() {
  G.pos = G.node; G.map.visited.push(G.node); G.node = null;
  META.best = Math.max(META.best, G.act * 10 + G.map.nodes[G.pos].r + 1); saveMeta();
  goMap();
}

