// ---------- Selectores ----------
function openBoardView(back) {
  const rows = G.board.map((row, ri) => `<div style="display:flex;gap:6px;justify-content:center;transform:translateX(${C.offsetGrid && ri % 2 === 0 ? 30 : 0}px)">${row.map(c => c ? `<span class="bi" style="width:54px;height:54px" data-tt="${esc(IT[c.id].name)}|${esc(describe(c).join('. '))}">${itemImg(c.id, c.lvl, 46)}</span>` : '<span class="bi empty" style="width:54px;height:54px;opacity:.35;box-shadow:inset 0 0 0 1px var(--edge)"></span>').join('')}</div>`).join('');
  modal(`<div class="frame" style="max-width:640px;margin:auto"><h2>Tu mesa</h2><div style="display:grid;gap:6px">${rows}</div>
    <h3 style="margin:14px 0 6px">Mochila</h3><div class="igrid" style="justify-content:center">${G.bag.map(c => `<span class="bi" style="width:54px;height:54px" data-tt="${esc(IT[c.id].name)}|${esc(describe(c).join('. '))}">${itemImg(c.id, c.lvl, 46)}</span>`).join('') || '<span class="dim">Vacía</span>'}</div>
    <p class="dim" style="margin-top:10px">Troneras: ${G.slots.map((v, i) => `×${fmt(v)}${gemAt(i) ? ' (' + gemName(gemAt(i)) + ')' : ''}`).join(' · ')}</p>
    <button class="btn go" data-m="close" style="margin-top:12px">Volver</button></div>`, {close: back});
}
const gemAt = i => { const g = (G.gems || [])[i]; return !g ? null : typeof g === 'string' ? {id: g, lvl: 1} : g; };
const gemVal = (id, lvl) => { const v = DATA.gems[id].vals, n = v.length; return lvl <= n ? v[lvl - 1] : +(v[n - 1] + (v[n - 1] - v[n - 2]) * (lvl - n)).toFixed(2); };
const gemText = (id, lvl) => DATA.gems[id].text.replace('{v}', fmt(gemVal(id, lvl)));
function gemLvl(i) { // nivel efectivo con reliquias
  const g = gemAt(i); if (!g) return 0;
  let l = g.lvl + (has('joyero') ? 1 : 0);
  if (has('resonancia') && [i - 1, i + 1].some(j => { const o = gemAt(j); return o && o.id === g.id; })) l++;
  return l;
}
const gemTag = i => { const g = gemAt(i); return g ? `<br><small style="font-size:13px;color:${DATA.gems[g.id].col};font-family:var(--fu)">${gemName(g)}</small>` : ''; };
const gemImg = (gm, px = 64, lvl = 1) => gemIcon(gm, lvl, px);
