// ---------- Selectores ----------
function openBoardView(back) {
  const rows = G.board.map((row, ri) => `<div style="display:flex;gap:6px;justify-content:center;transform:translateX(${C.offsetGrid && ri % 2 === 0 ? 30 : 0}px)">${row.map(c => c ? `<span class="bi" style="width:54px;height:54px" data-tt="${esc(IT[c.id].name)}|${esc(describe(c).join('. '))}">${itemImg(c.id, c.lvl, 46)}</span>` : '<span class="bi empty" style="width:54px;height:54px;opacity:.35;box-shadow:inset 0 0 0 1px var(--edge)"></span>').join('')}</div>`).join('');
  modal(`<div class="frame" style="max-width:640px;margin:auto"><h2>Tu mesa</h2><div style="display:grid;gap:6px">${rows}</div>
    <h3 style="margin:14px 0 6px">Mochila</h3><div class="igrid" style="justify-content:center">${G.bag.map(c => `<span class="bi" style="width:54px;height:54px" data-tt="${esc(IT[c.id].name)}|${esc(describe(c).join('. '))}">${itemImg(c.id, c.lvl, 46)}</span>`).join('') || '<span class="dim">Vacía</span>'}</div>
    <p class="dim" style="margin-top:10px">Troneras: ${G.slots.map(v => `×${fmt(v)}`).join(' · ')}</p>
    <button class="btn go" data-m="close" style="margin-top:12px">Volver</button></div>`, {close: back});
}
