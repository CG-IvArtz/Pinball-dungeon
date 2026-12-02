// ---------- Joyería: gemas, tallas, engarces y troneras ----------
// Cada gema es una piedra con carácter (forma, color, verbo). Sube de talla sin tope: bruta → tallada → brillante → perfecta (+n).
// Dos gemas concretas en troneras CONTIGUAS forman un engarce con un efecto propio: colocar las gemas es una decisión.
const TALLA = ['bruto', 'tallado', 'brillante', 'perfecto'], TALLA_F = ['bruta', 'tallada', 'brillante', 'perfecta'];
const tallaName = (id, lvl) => { const f = DATA.gems[id] && DATA.gems[id].f, T = f ? TALLA_F : TALLA, n = Math.max(1, lvl | 0); return n <= 4 ? T[n - 1] : `${T[3]} +${n - 4}`; };
const ENGARCES = [
  {a: 'fuego', b: 'tormenta', name: 'Tormenta ígnea', text: t => `Cada bola que cae aquí quema a todos los enemigos: ${fmt(.25 * t)}× los golpes del tiro.`},
  {a: 'fuego', b: 'veneno', name: 'Brasa tóxica', text: () => 'Una vez por tiro: la quemadura y el veneno del objetivo suben al mayor de los dos.'},
  {a: 'veneno', b: 'tormenta', name: 'Niebla tóxica', text: t => `Cada bola que cae aquí envenena a todos los enemigos: ${fmt(.25 * t)}× los golpes del tiro.`},
  {a: 'prisma', b: 'cristal', name: 'Lente', text: t => `Cada bola que cae aquí hace crecer las dos troneras +${fmt(.1 * t)} para el resto de la partida.`},
  {a: 'oro', b: 'prisma', name: 'Avaricia', text: t => `Una vez por tiro: +${fmt(.1 * t)} al multiplicador por cada 10 de oro que lleves.`},
  {a: 'escudo', b: 'vida', name: 'Bastión carmesí', text: t => `Cada bola que cae aquí te da armadura igual al ${4 * t}% de tu vida máxima.`},
  {a: 'rebote', b: 'eco', name: 'Bucle', text: t => `Cada bola que cae aquí repite además ${t + 1} piezas recientes.`},
  {a: 'oro', b: 'rebote', name: 'Moneda al aire', text: t => `+${2 * t} oro por bola y un ${Math.min(50, 15 + 5 * t)}% de que la bola vuelva a salir.`},
  {a: 'vida', b: 'vitalidad', name: 'Corazón de perla', text: t => `La primera bola de cada combate que cae aquí: +${3 * t} vida máxima y te cura lo mismo.`},
  {a: 'vacio', b: 'prisma', name: 'Eclipse', text: t => `Una vez por tiro, si la Obsidiana ha recargado piezas: multiplicador ×${fmt(1 + .25 * t)}.`},
  {a: 'vacio', b: 'eco', name: 'Eco del vacío', text: t => `Cada bola que cae aquí recarga tus piezas agotables y repite ${t} pieza${t > 1 ? 's' : ''}.`},
  {a: 'escudo', b: 'tormenta', name: 'Égida de rayos', text: t => `Cada bola que cae aquí: daño a todos igual a tu armadura × ${t}.`},
];
const engOf = (x, y) => ENGARCES.find(E => (E.a === x && E.b === y) || (E.a === y && E.b === x));
const engPartners = id => ENGARCES.filter(E => E.a === id || E.b === id).map(E => ({E, other: E.a === id ? E.b : E.a}));
// Engarces activos: pares contiguos (i, i+1). La talla del engarce es la menor de sus dos gemas.
function activeEng(gems) {
  const L = gems || (G.gems || []).map((g, i) => gemAt(i)), out = [];
  for (let i = 0; i < L.length - 1; i++) { const a = L[i], b = L[i + 1]; if (!a || !b || a.id2 || b.id2) continue; const E = engOf(a.id, b.id); if (E) out.push({E, i, j: i + 1, t: Math.min(gems ? a.lvl : gemLvl(i), gems ? b.lvl : gemLvl(i + 1))}); }
  return out;
}
// ----- Dibujo de gemas -----
const GEM_SHAPE = {oro: 'trillion', fuego: 'oval', veneno: 'emerald', vida: 'hex', escudo: 'shield', rebote: 'cateye', eco: 'opal', prisma: 'brilliant', cristal: 'prism', tormenta: 'bipyr', vacio: 'shard', vitalidad: 'pearl'};
const GEM_CAB = {cateye: 1, opal: 1, pearl: 1};
function gemPoly(shape) {
  const P = (n, rx = 1, ry = 1, a0 = -Math.PI / 2) => Array.from({length: n}, (_, k) => [Math.cos(a0 + k * 2 * Math.PI / n) * rx, Math.sin(a0 + k * 2 * Math.PI / n) * ry]);
  switch (shape) {
    case 'trillion': return [[0, -1], [.95, .62], [-.95, .62]];
    case 'oval': return P(10, .78, 1);
    case 'emerald': return [[-.4, -1], [.4, -1], [.72, -.68], [.72, .68], [.4, 1], [-.4, 1], [-.72, .68], [-.72, -.68]];
    case 'hex': return P(6, .95, .95, 0);
    case 'shield': return [[-.85, -.85], [.85, -.85], [.85, .1], [0, 1], [-.85, .1]];
    case 'brilliant': return P(8, 1, 1, -Math.PI / 8);
    case 'prism': return [[0, -1.05], [.52, -.55], [.52, .85], [0, 1.05], [-.52, .85], [-.52, -.55]];
    case 'bipyr': return [[0, -1.05], [.7, -.2], [.55, .3], [0, 1.05], [-.55, .3], [-.7, -.2]];
    case 'shard': return [[-.2, -1], [.55, -.6], [.85, .1], [.3, .95], [-.45, .8], [-.85, .05], [-.6, -.55]];
    default: return P(24, .9, .9);
  }
}
const hexA = (c, a) => c + Math.round(Math.max(0, Math.min(1, a)) * 255).toString(16).padStart(2, '0');
function drawGem(g, id, lvl, cx, cy, r, t = 0, pulse = 0) {
  const d = DATA.gems[id]; if (!d) return;
  const col = d.col, shape = GEM_SHAPE[id] || 'oval', cab = GEM_CAB[shape], L = Math.max(1, lvl | 0), rough = L === 1;
  const R = r * (1 + pulse * .35), pts = gemPoly(shape).map(([x, y], k) => { const j = rough ? .9 + .18 * Math.abs(Math.sin(k * 12.9898 + id.length * 7.1)) : 1; return [cx + x * R * j, cy + y * R * j]; });
  g.save();
  if (L >= 4 || pulse > 0) { g.shadowColor = col; g.shadowBlur = (L >= 4 ? 10 + Math.sin(t * 3) * 4 : 0) + pulse * 26; }
  g.beginPath(); pts.forEach(([x, y], k) => k ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath();
  const gr = g.createRadialGradient(cx - R * .35, cy - R * .4, R * .1, cx, cy, R * 1.2);
  if (id === 'vacio') { gr.addColorStop(0, '#5a4a8a'); gr.addColorStop(.5, '#1a1428'); gr.addColorStop(1, '#07050c'); }
  else if (id === 'vitalidad') { gr.addColorStop(0, '#ffffff'); gr.addColorStop(.55, '#ffe4ec'); gr.addColorStop(1, '#c98a9a'); }
  else { gr.addColorStop(0, '#ffffff'); gr.addColorStop(.28, col); gr.addColorStop(1, '#140a10'); }
  g.fillStyle = gr; g.fill(); g.shadowBlur = 0;
  g.lineWidth = Math.max(1, R * .12); g.strokeStyle = id === 'vacio' ? '#8f84ff' : '#0a050899'; g.stroke();
  g.save(); g.clip();
  if (rough) { g.fillStyle = '#5a4a4a55'; g.fillRect(cx - R * 1.3, cy - R * 1.3, R * 2.6, R * 2.6); for (let k = 0; k < 5; k++) { g.fillStyle = '#00000033'; g.fillRect(cx + Math.sin(k * 3.1) * R * .6, cy + Math.cos(k * 2.3) * R * .6, R * .3, R * .2); } }
  else if (cab) {
    if (shape === 'cateye') { const sx = Math.sin(t * 1.5) * R * .25; g.fillStyle = '#ffffffcc'; g.fillRect(cx - R * .08 + sx, cy - R, R * .16, R * 2); g.fillStyle = '#ffffff44'; g.fillRect(cx - R * .25 + sx, cy - R, R * .5, R * 2); }
    if (shape === 'opal') { ['#ff7ad9', '#45d6cf', '#ffd257', '#8de05a'].forEach((c, k) => { g.fillStyle = hexA(c, .55); g.beginPath(); g.arc(cx + Math.cos(k * 1.7 + t) * R * .45, cy + Math.sin(k * 2.3 + t) * R * .4, R * .28, 0, 7); g.fill(); }); }
    g.fillStyle = '#ffffffaa'; g.beginPath(); g.ellipse(cx - R * .3, cy - R * .4, R * .28, R * .16, -.5, 0, 7); g.fill();
  } else {
    g.strokeStyle = '#ffffff55'; g.lineWidth = Math.max(.6, R * .06);
    const tbl = pts.map(([x, y]) => [cx + (x - cx) * .5, cy + (y - cy) * .5 - R * .05]);
    g.beginPath(); tbl.forEach(([x, y], k) => k ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.stroke();
    pts.forEach(([x, y], k) => { g.beginPath(); g.moveTo(x, y); g.lineTo(...tbl[k]); g.stroke(); });
    g.fillStyle = '#ffffff40'; g.beginPath(); tbl.forEach(([x, y], k) => k ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill();
    if (L >= 3) { g.fillStyle = '#ffffffcc'; g.beginPath(); g.moveTo(...pts[0]); g.lineTo(...tbl[0]); g.lineTo(...tbl[1]); g.closePath(); g.fill(); }
  }
  g.restore();
  // Destello: brillante en adelante
  if (L >= 3) { const tw = (Math.sin(t * 2.4 + id.length) + 1) / 2, sx = cx + R * .45, sy = cy - R * .55, s = R * (.35 + tw * .35); g.fillStyle = `rgba(255,255,255,${.4 + tw * .6})`; g.beginPath(); g.moveTo(sx, sy - s); g.lineTo(sx + s * .18, sy - s * .18); g.lineTo(sx + s, sy); g.lineTo(sx + s * .18, sy + s * .18); g.lineTo(sx, sy + s); g.lineTo(sx - s * .18, sy + s * .18); g.lineTo(sx - s, sy); g.lineTo(sx - s * .18, sy - s * .18); g.closePath(); g.fill(); }
  // Perfecta: halo
  if (L >= 4) { g.strokeStyle = hexA(col, .55); g.lineWidth = 1.2; g.setLineDash([2, 3]); g.lineDashOffset = -t * 8; g.beginPath(); g.arc(cx, cy, R * 1.45, 0, 7); g.stroke(); g.setLineDash([]); }
  g.restore();
}
// Engaste (montura dorada) bajo la gema, también para huecos vacíos
function drawBezel(g, cx, cy, r, empty) {
  g.save();
  g.fillStyle = empty ? '#0a0508' : '#1c1015'; g.beginPath(); g.arc(cx, cy, r * 1.35, 0, 7); g.fill();
  g.strokeStyle = empty ? '#5a4650' : '#b8913f'; g.lineWidth = 2; if (empty) g.setLineDash([3, 3]); g.beginPath(); g.arc(cx, cy, r * 1.35, 0, 7); g.stroke(); g.setLineDash([]);
  if (!empty) { g.fillStyle = '#d9b25a'; for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + k * Math.PI / 2; g.beginPath(); g.arc(cx + Math.cos(a) * r * 1.3, cy + Math.sin(a) * r * 1.3, 2, 0, 7); g.fill(); } }
  g.restore();
}
const gemIcon = (id, lvl = 1, px = 56) => `<img src="${canvasURL('gem2' + id + lvl, px, (g, p) => drawGem(g, id, Math.min(lvl, 5), p / 2, p / 2, p * .36, 1.2))}" width="${px}" height="${px}" alt="">`;
const gemName = g => g.id2 ? `${DATA.gems[g.id].name} y ${DATA.gems[g.id2].name}` : `${DATA.gems[g.id].name} ${tallaName(g.id, g.lvl)}`;
const gemTxtFull = (id, lvl) => { const d = DATA.gems[id]; return `<span style="color:${d.col};font-weight:700">${esc(d.verb)}.</span> ${rich(gemText(id, lvl))}`; };
const engHint = id => { const P = engPartners(id); return P.length ? `<div class="jw-hint">Engarza con ${P.map(({E, other}) => `<b style="color:${DATA.gems[other].col}">${esc(DATA.gems[other].name)}</b> (${esc(E.name)})`).join(', ')}</div>` : ''; };
// Descubrimiento: la primera vez que se forma un engarce
function engDiscover() {
  META.engSeen = META.engSeen || [];
  for (const A of activeEng()) if (!META.engSeen.includes(A.E.name)) { META.engSeen.push(A.E.name); saveMeta(); toast(`Engarce descubierto: ${A.E.name}`); if (G.stats) stt('engarces', 1); }
}
// ----- El joyero: un único panel para engastar, recolocar, tallar y grabar -----
// mode: 'place' (gem nueva), 'arrange' (mover gemas), 'cut' (+1 talla), 'engrave' (+0,5 tronera)
function openJewels(o) {
  const mode = o.mode, then = o.then || (() => {}), cancel = o.cancel;
  G.gems = (G.gems || [null, null, null, null, null]).map((g, i) => gemAt(i));
  let sel = -1, placed = mode !== 'place';
  const render = () => {
    const L = G.gems, eng = activeEng(L);
    const sock = i => {
      const g = L[i], m = G.slots[i], E = eng.filter(A => A.i === i || A.j === i);
      let act = '', dis = false, tag = '';
      if (mode === 'place' && !placed) { if (g && g.id === o.gem) tag = `<span class="jw-tag up">sube a ${tallaName(g.id, g.lvl + 1)}</span>`; else if (g) tag = `<span class="jw-tag warn">sustituye</span>`; else tag = '<span class="jw-tag">engastar</span>'; }
      else if (mode === 'arrange' || (mode === 'place' && placed)) { tag = sel === i ? '<span class="jw-tag up">elegida</span>' : sel >= 0 ? '<span class="jw-tag">mover aquí</span>' : g ? '<span class="jw-tag">mover</span>' : ''; dis = sel < 0 && !g; }
      else if (mode === 'cut') { dis = !g || !!g.id2; tag = g && !g.id2 ? `<span class="jw-tag up">a ${tallaName(g.id, g.lvl + 1)}</span>` : ''; }
      else if (mode === 'engrave') tag = `<span class="jw-tag up">×${fmt(m + .5)}</span>`;
      return `<button class="jw-sock${sel === i ? ' on' : ''}${E.length ? ' linked' : ''}" data-m="s" data-i="${i}" ${dis ? 'disabled' : ''} data-tt="${g ? esc(gemName(g)) + '|' + esc((DATA.gems[g.id].verb || '') + '. ' + gemText(g.id, g.lvl)) : 'Tronera vacía|Cualquier gema puede engastarse aquí.'}">
        <div class="jw-gem">${g ? gemIcon(g.id, g.lvl, 64) : '<span class="jw-empty"></span>'}</div>
        <b class="jw-mul fd">×${fmt(m)}</b><small>${g ? esc(gemName(g)) : 'vacía'}</small>${tag}</button>`;
    };
    const links = [0, 1, 2, 3].map(i => { const A = eng.find(x => x.i === i); return `<div class="jw-link${A ? ' on' : ''}" ${A ? `data-tt="${esc(A.E.name)}|${esc(A.E.text(A.t))}"` : ''}>${A ? '<span class="jw-chain"></span>' : ''}</div>`; });
    const head = mode === 'place' ? `<div class="jw-new">${gemIcon(o.gem, 1, 88)}<div><h2 style="margin:0">${esc(DATA.gems[o.gem].name)}</h2><p style="margin:4px 0 0">${gemTxtFull(o.gem, 1)}</p>${engHint(o.gem)}</div></div>`
      : `<h2>${esc(o.title || 'Joyero')}</h2>`;
    const help = {place: placed ? 'Ya está engastada. Puedes recolocar tus gemas: elige una y después su nuevo sitio.' : 'Elige la tronera. Sobre la misma gema sube su talla; sobre otra distinta la sustituye.', arrange: 'Elige una gema y después su nuevo sitio. Las gemas contiguas pueden formar engarces.', cut: 'Elige la gema que quieres tallar. No hay talla máxima.', engrave: 'Elige la tronera que quieres grabar: +0,5 a su multiplicador.'}[mode];
    modal(`<div class="frame jw"><div class="jw-head">${head}</div><p class="dim jw-help">${help}</p>
      <div class="jw-row">${[0, 1, 2, 3, 4].map(i => sock(i) + (i < 4 ? links[i] : '')).join('')}</div>
      <div class="jw-engs">${eng.length ? eng.map(A => `<div class="jw-eng"><span class="jw-chain"></span><b class="fd">${esc(A.E.name)}</b><span>${esc(A.E.text(A.t))}</span></div>`).join('') : '<div class="jw-eng none">Sin engarces. Coloca juntas las gemas que se complementan.</div>'}</div>
      <div class="row" style="margin-top:12px">${(mode === 'place' && !placed) || mode === 'cut' || mode === 'engrave' ? (cancel ? `<button class="btn" data-m="no">${esc(o.skipLbl || 'Volver')}</button>` : '') : `<button class="btn go" data-m="ok">Listo</button>`}</div></div>`, {
      s(i) {
        if (mode === 'place' && !placed) {
          const cur = L[i]; if (cur && cur.id === o.gem && !cur.id2) cur.lvl++; else L[i] = {id: o.gem, lvl: 1};
          placed = true; sfx.gemSet(o.gem); toast(gemName(L[i])); engDiscover(); render(); return;
        }
        if (mode === 'cut') { L[i].lvl++; sfx.gemSet(L[i].id); toast(gemName(L[i])); engDiscover(); return then(); }
        if (mode === 'engrave') { G.slots[i] += .5; sfx.upgrade(); return then(); }
        if (sel < 0) { if (L[i]) { sel = i; sfx.select(); } }
        else if (sel === i) sel = -1;
        else { const t = L[i]; L[i] = L[sel]; L[sel] = t; sel = -1; sfx.gemSet((L[i] || L[sel] || {}).id); engDiscover(); }
        render();
      },
      ok() { then(); }, no() { (cancel || then)(); }, close() { (mode === 'place' && !placed) ? (cancel || then)() : then(); },
    });
  };
  render();
}
function pickGem(gm, then, cancel, skipLbl = 'Cancelar') { openJewels({mode: 'place', gem: gm, then, cancel, skipLbl}); }
function pickSlot(title, then, cancel) { openJewels({mode: 'engrave', title, then, cancel}); }
// Botín de gema: elegir entre dos piedras distintas
function chooseGem(title, then, n = 2) {
  const ids = shuffle(Object.keys(DATA.gems)).slice(0, n), have = new Set((G.gems || []).map((g, i) => gemAt(i)).filter(Boolean).map(g => g.id));
  modal(`<div class="frame" style="max-width:720px;margin:auto"><h2>${esc(title)}</h2><p class="dim">Elige una gema para engastar.</p><div class="cards">${ids.map((id, k) => { const syn = engPartners(id).filter(p => have.has(p.other)); return `<button class="card frame jw-card" style="--edge:${DATA.gems[id].col}" data-m="pick" data-i="${k}">${kk(k)}${gemIcon(id, 1, 80)}<b>${esc(DATA.gems[id].name)}</b><ul><li class="jw-li">${gemTxtFull(id, 1)}</li>${have.has(id) ? '<li style="color:var(--gold)">Ya tienes una: puede subir su talla.</li>' : ''}${syn.map(p => `<li style="color:var(--gold)">Engarza con tu ${esc(DATA.gems[p.other].name)}: ${esc(p.E.name)}</li>`).join('')}</ul></button>`; }).join('')}</div><button class="btn" data-m="skip" style="margin-top:14px">Saltar</button></div>`, {
    pick(k) { pickGem(ids[k], then, () => chooseGem(title, then, n)); }, skip: then, close: then,
  });
}
function pickUpgrade(title, then, cancel) {
  const list = owned().filter(c => c.lvl < 3);
  if (!list.length) { toast('Nada que mejorar'); return then(); }
  modal(`<div class="frame"><h2>${title}</h2>
    <div class="cards">${list.map((c, i) => itemCard(c, `data-m="pick" data-i="${i}"`, '', i, upgradeLines(c))).join('')}</div>
    <button class="btn" data-m="skip" style="margin-top:14px">Cancelar</button></div>`, {
    pick(i) { list[i].lvl++; jingle(); then(); }, skip: cancel || then, close: cancel || then,
  });
}

