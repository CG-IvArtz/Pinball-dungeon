// ---------- Troneras: grabado (+0,5 a una tronera) y mejora de piezas ----------
const hexA = (c, a) => c + Math.round(Math.max(0, Math.min(1, a)) * 255).toString(16).padStart(2, '0');
function pickSlot(title, then, cancel) {
  modal(`<div class="frame"><h2>${esc(title)}</h2><p class="dim">+0,5 al multiplicador de una tronera, para toda la partida.</p>
    <div class="slots5">${G.slots.map((v, i) => `<button class="btn slotb" data-m="pick" data-i="${i}">×${fmt(v)}<br><small style="font-size:20px;color:var(--gold)">×${fmt(v + .5)}</small></button>`).join('')}</div>
    ${cancel ? '<button class="btn" data-m="skip" style="margin-top:14px">Volver</button>' : ''}</div>`, {
    pick(i) { G.slots[i] += .5; sfx.upgrade(); then(); }, ...(cancel ? {skip: cancel, close: cancel} : {close: () => {}}),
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

