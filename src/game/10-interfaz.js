// ---------- Interfaz común ----------
const SCENES = ['sTitle', 'sChars', 'sCamp', 'sMap', 'sCombat', 'sEnd'];
let scene = 'sTitle';
function show(id) {
  if (typeof coachTip !== 'undefined' && coachTip) coachHide();
  scene = id; document.body.dataset.scene = id;
  for (const s of SCENES) $('#' + s).hidden = s !== id;
  $('#hud').hidden = !G || !['sMap', 'sCombat'].includes(id);
  $('#bg').hidden = id === 'sCombat';
  hideTT(); window.scrollTo(0, 0);
  if (id === 'sCombat') requestAnimationFrame(fitCanvas);
}
let lastRelKey = '';
function hud() {
  if (!G) return;
  const P = G.P;
  if (G.stats && P.gold > (G.stats.maxGold || 0)) G.stats.maxGold = P.gold;
  { const now = performance.now(); if (now - chalTick > 700) { chalTick = now; checkChallenges(); } }
  $('#hHp').textContent = `${Math.max(0, P.hp)}/${P.max}`;
  $('#hHpBar').style.width = `calc(${Math.max(0, P.hp / P.max * 100)}% - 4px)`;
  $('#hGold').textContent = P.gold; $('#hSouls').textContent = soulsRun(); if (CB) renderTurns();
  $('#hWhere').textContent = `${actLabel()}${G.threat ? ` · Amenaza ${G.threat}` : ''}`;
  const badge = id => id === 'reloj' && CB && CB.started ? String(3 - (CB.turn - 1) % 3) : '';
  const rk = G.char + P.relics.join() + JSON.stringify(G.rlv || {}) + relicCap() + P.relics.map(badge).join(); if (rk === lastRelKey) return; lastRelKey = rk;
  $('#hCoin').innerHTML = iconImg('coin', 26, null, null);
  let h = '';
  for (let i = 0; i < relicCap(); i++) {
    const id = P.relics[i];
    h += id ? `<button class="rslot full" style="box-shadow:inset 0 0 0 2px ${RRC[RL[id].rar]}" data-rel="${i}" data-rid="${id}" data-tt="${esc(RL[id].name)}|${esc(RL[id].text)}">${iconImg(RL[id].icon, 34, null, null)}${badge(id) ? `<i class="rbadge">${badge(id)}</i>` : ''}</button>` : '<span class="rslot"></span>';
  }
  $('#hRel').innerHTML = h;
}
$('#hRel').addEventListener('click', e => {
  const b = e.target.closest('[data-rel]'); if (!b || !G || !$('#modal').hidden) return;
  openRelicOne(+b.dataset.rel);
});
// Ficha de una reliquia, con su botón de vender.
function openRelicOne(i) {
  const id = G.P.relics[i]; if (!id || !RL[id]) return;
  const r = RL[id], lock = !canSwapRelics();
  modal(`<div class="frame" style="max-width:420px;margin:auto;text-align:center"><div style="display:flex;justify-content:center">${iconImg(r.icon, 72, '#1a1018', RRC[r.rar])}</div><h2 style="margin-top:8px">${esc(r.name)}</h2>
    ${r.up ? `<p class="dim" style="margin:0">Nivel ${RLV(id)}/3</p>` : ''}<p>${rich(r.text)}</p>${lock ? '<p class="dim">No puedes vender reliquias durante un combate.</p>' : ''}
    <div class="row" style="margin-top:16px;justify-content:center"><button class="btn red" data-m="sell" ${lock ? 'disabled' : ''}>Vender · 15 oro</button><button class="btn go" data-m="close">Cerrar</button></div></div>`, {
    close: closeModal,
    sell() { loseRelic(i); G.P.gold += 15; sfx.coin && sfx.coin(); hud(); closeModal(); toast(`${r.name} vendida por 15 oro`); },
  });
}

let MH = {};
// Tras ganar un combate, las ventanas se muestran dentro del escenario para seguir viendo la mesa y la mochila.
function stageMode(on) {
  const m = $('#modal'), host = on ? (LAY.desk ? $('#sceneSlot') : $('#cvwrap')) : document.body;
  if (m.parentElement !== host) host.appendChild(m);
  m.classList.toggle('stage', on);
  document.body.classList.toggle('stagedim', on);
}
function modal(html, handlers) {
  // Tras ganar, la ventana va en el escenario y se oscurece todo salvo mesa, mochila, controles y barra superior.
  stageMode(scene === 'sCombat' && !!CB && CB.mode === 'won' && !(handlers && handlers.__pause) && !/class="frame gbook"/.test(html));
  $('#mbox').innerHTML = html; MH = handlers; $('#modal').hidden = false; hideTT();
}
function closeModal() { if (coachTip && coachTip !== 'elite' && coachTip !== 'boss') coachHide(); { const cp = document.getElementById('cardpop'); if (cp) cp.hidden = true; } $('#modal').hidden = true; $('#mbox').innerHTML = ''; MH = {}; stageMode(false); }
$('#mbox').addEventListener('click', e => {
  const b = e.target.closest('[data-m]'); if (!b || b.disabled) return;
  audio(); sfx.ui();
  const fn = MH[b.dataset.m]; if (fn) fn(b.dataset.i != null ? +b.dataset.i : undefined, b);
});
$('#mbox').addEventListener('input', e => { if (MH.input) MH.input(e.target); });
function toast(msg) { const d = document.createElement('div'); d.textContent = msg; $('#toast').appendChild(d); setTimeout(() => d.remove(), 2200); }
const TT = $('#tt');
// Escala de interfaz en PC (zoom CSS): left/top quedan multiplicados por el zoom y offsetWidth no lo incluye.
const ZZ = el => parseFloat(getComputedStyle(el).zoom) || 1;
const zsz = el => { const z = ZZ(el); return [el.offsetWidth * z, el.offsetHeight * z, z]; };
// Palabras clave coloreadas con icono en las descripciones; Shift muestra su explicación al lado.
const KWT = [
  [/quemaduras?|en llamas/gi, 'quemadura', 'flame'], [/envenen\w*|venenos?/gi, 'veneno', 'drop'], [/escarcha|congel\w*/gi, 'escarcha', 'gem'],
  [/vulnerables?/gi, 'vulnerable', 'eye'], [/aturd\w*/gi, 'aturdir', 'bolt'], [/debilit\w*|debilidad/gi, 'debilitar', 'down'],
  [/cr[ií]tico?s?|cr[ií]ticas?/gi, 'critico', 'dagger'], [/armadura/gi, 'armadura', 'shield'], [/perforante/gi, 'perforante', 'spear'],
  [/agotables?/gi, 'agotable', 'hourglass'], [/una vez por combate/gi, 'unico', 'crown'], [/imbuye/gi, 'runa', 'rune'], [/robo de vida|te curas un \d+% del daño/gi, 'robo', 'fang'], [/heridas?/gi, 'herida', 'fang'],
];
const KWEXTRA = {robo: {n: 'Robo de vida', c: '#e0484f', t: 'Te curas un porcentaje del daño total del tiro.'}};
const kwDef = k => (DATA.keywords || {})[k] || KWEXTRA[k];
const KWRE = new RegExp(KWT.map(([r]) => '(' + r.source + ')').join('|'), 'gi');
function rich(str) {
  return esc(String(str)).replace(KWRE, (m, ...g) => {
    const i = g.findIndex((x, j) => j < KWT.length && x !== undefined); const [, k, ic] = KWT[i]; const d = kwDef(k);
    return `<span class="kwt" data-k="${k}" style="color:${d ? d.c : '#fff'}">${iconImg(ic, 14, null, null, d ? d.c : null)}${m}</span>`;
  });
}
const TT2 = document.createElement('div'); TT2.id = 'tt2'; TT2.hidden = true; document.body.appendChild(TT2);
let shiftOn = false;
function showTT2() {
  if (TT.hidden || !shiftOn) { TT2.hidden = true; return; }
  const ks = [...new Set([...TT.querySelectorAll('[data-k]')].map(x => x.dataset.k))].filter(kwDef);
  if (!ks.length) { TT2.hidden = true; return; }
  TT2.innerHTML = ks.map(k => { const d = kwDef(k); return `<div><b style="color:${d.c}">${d.n}</b><span class="dim">${d.t}</span></div>`; }).join('');
  TT2.hidden = false;
  const r = TT.getBoundingClientRect(), [w, h, z] = zsz(TT2);
  TT2.style.left = (r.right + 8 + w < innerWidth ? r.right + 8 : Math.max(6, r.left - w - 8)) / z + 'px';
  TT2.style.top = Math.max(6, Math.min(r.top, innerHeight - h - 6)) / z + 'px';
}
addEventListener('keydown', e => { if (e.key === 'Shift' && !shiftOn) { shiftOn = true; showTT2(); } });
addEventListener('keyup', e => { if (e.key === 'Shift') { shiftOn = false; TT2.hidden = true; } });
addEventListener('blur', () => { shiftOn = false; TT2.hidden = true; });
function showTT(html, x, y) { TT.innerHTML = html + (/data-k=/.test(html) ? '<small class="tthint">Mantén Shift para ver los efectos</small>' : ''); TT.hidden = false; const [w, h, z] = zsz(TT); TT.style.left = Math.max(6, Math.min(x + 16, innerWidth - w - 6)) / z + 'px'; TT.style.top = Math.max(6, Math.min(y + 16, innerHeight - h - 6)) / z + 'px'; showTT2(); }
const hideTT = () => { TT.hidden = true; TT2.hidden = true; };
document.addEventListener('pointerover', e => {
  const el = e.target.closest && e.target.closest('[data-tt]'); if (!el) return;
  const [t, b] = el.dataset.tt.split('|'), kws = el.dataset.kw ? el.dataset.kw.split(',').filter(Boolean) : [];
  showTT(`<b>${esc(t)}</b>${b ? `<span class="dim">${rich(b)}</span>` : ''}${kwHtml(kws)}${el.dataset.rid ? (RLV(el.dataset.rid) > 1 ? `<br><span style="color:var(--gold)">Nivel ${RLV(el.dataset.rid)} · efecto ×${fmt(1 + .5 * (RLV(el.dataset.rid) - 1))}</span>` : '') + relicStatHtml(el.dataset.rid) : ''}`, e.clientX, e.clientY);
});
document.addEventListener('pointerout', e => { if (e.target.closest && e.target.closest('[data-tt]')) hideTT(); });
function itemTT(cl, extra = '') {
  const d = IT[cl.id];
  return `<b style="color:${RCOL[d.rarity]}">${esc(d.name)}</b>${d.full ? `<span class="dim">${esc(d.full)}</span>` : ''}<ul>${describe(cl).map(x => `<li>${rich(x)}</li>`).join('')}</ul>${kwHtml(d.kw)}${extra}`;
}
const kk = () => ''; // sin teclas en los botones: los atajos se consultan en Ajustes → Controles
// Popup lateral con la descripción de las tarjetas del recuadro de combate (allí la tarjeta solo enseña icono y nombre).
const CPOP = document.createElement('div'); CPOP.id = 'cardpop'; CPOP.hidden = true; document.body.appendChild(CPOP);
function cardPopShow(card) {
  const ul = card.querySelector('ul'), sm = card.querySelector(':scope > small'), nm = card.querySelector(':scope > b');
  if (!ul || !ul.children.length) return;
  CPOP.style.setProperty('--pe', getComputedStyle(card).getPropertyValue('--edge') || '#5e3d51');
  CPOP.innerHTML = `${nm ? `<b>${nm.innerHTML}</b>` : ''}${sm ? `<small>${sm.innerHTML}</small>` : ''}<ul>${ul.innerHTML}</ul>`;
  CPOP.hidden = false;
  const r = card.getBoundingClientRect(), [w, h, z] = zsz(CPOP);
  // Debajo de la tarjeta (o encima si no cabe), centrado en ella: no tapa a las otras opciones.
  const x = Math.max(6, Math.min(innerWidth - w - 6, r.left + r.width / 2 - w / 2));
  const y = r.bottom + 10 + h <= innerHeight - 6 ? r.bottom + 10 : Math.max(6, r.top - h - 10);
  CPOP.style.left = x / z + 'px'; CPOP.style.top = y / z + 'px';
}
const cardPopHide = () => { CPOP.hidden = true; };
document.addEventListener('mouseover', e => { const c = e.target.closest && e.target.closest('.modal.stage .card'); if (c) cardPopShow(c); else if (!CPOP.hidden) cardPopHide(); });
document.addEventListener('focusin', e => { const c = e.target.closest && e.target.closest('.modal.stage .card'); if (c) cardPopShow(c); });
document.addEventListener('click', () => setTimeout(() => { if (!document.querySelector('.modal.stage .card:hover')) cardPopHide(); }, 0), true);
function itemCard(cl, attrs = '', extra = '', ki, lines) {
  const d = IT[cl.id];
  return `<button class="card frame" style="--edge:${RCOL[d.rarity]}" ${attrs}>${kk(ki)}${itemImg(cl.id, cl.lvl, 72)}<b>${d.name}</b>${d.full ? `<small class="dim">${esc(d.full)}</small>` : ''}<ul>${lines || describe(cl).map(x => `<li>${rich(x)}</li>`).join('')}</ul>${kwHtml(d.kw)}${extra}</button>`;
}
function upgradeLines(cl) {
  const a = describe(cl), b = describe({...cl, lvl: cl.lvl + 1});
  return b.map((x, i) => x !== a[i] ? `<li style="color:var(--gold)">${rich(a[i] || '')} → ${rich(x)}</li>` : `<li>${rich(x)}</li>`).join('');
}
function relicCard(id, attrs = '', extra = '', ki) {
  const r = RL[id];
  seeRel(id);
  return `<button class="card frame" style="--edge:${RRC[r.rar]}" ${attrs}>${kk(ki)}${iconImg(r.icon, 72, '#36222c', RRC[r.rar])}<b>${r.name}</b><small style="color:${RRC[r.rar]}">${r.rar === 'b' ? 'Reliquia de jefe' : ''}</small><ul><li>${rich(r.text)}</li></ul>${kwHtml(r.kw)}${extra}</button>`;
}

