// ---------- Reliquias: equipadas (G.P.relics), guardadas (G.P.rbag) y niveles (G.rlv) ----------
const RLV = id => (G && G.rlv && G.rlv[id]) || 1;
const RV = (id, v) => v * (1 + .5 * (RLV(id) - 1));
const RVi = (id, v) => Math.round(RV(id, v));
const ownedRel = id => G.P.relics.includes(id) || (G.P.rbag || []).includes(id);
function equipFx(id, on) { if (id === 'iman') G.slots[2] += on ? 1 : -1; }
function gainRelic(id, silent) {
  if (!id) return;
  G.P.rbag = G.P.rbag || [];
  if (id === 'corazon' && !G.corGot) { G.corGot = true; const v = pctHp(RV('corazon', 8)); G.P.max += v; G.P.hp += v; rs('corazon', v); }
  if (G.P.relics.length < relicCap()) { G.P.relics.push(id); equipFx(id, true); if (!silent) toast(RL[id].name); }
  else if (G.P.rbag.length < C.stashCap) { G.P.rbag.push(id); if (!silent) toast(`${RL[id].name}: guardada en el relicario`); }
  else { G.P.gold += 15; toast(`Relicario lleno: ${RL[id].name} vendida por 15 oro`); }
  hud();
}
function loseRelic(i) { const id = G.P.relics[i]; G.P.relics.splice(i, 1); equipFx(id, false); }
const canSwapRelics = () => !CB || CB.mode === 'won';
function openRelicario(back) {
  G.P.rbag = G.P.rbag || []; const cap = relicCap(), free = cap - G.P.relics.length, lock = !canSwapRelics();
  const row = (id, where, i) => `<div class="li"><div style="display:flex;gap:10px;align-items:center">${iconImg(RL[id].icon, 44, '#1a1018', RRC[RL[id].rar])}<div><b>${RL[id].name}</b> ${RL[id].up ? `<span class="dim">nivel ${RLV(id)}/3</span>` : ''}<br><small class="dim">${rich(RL[id].text)}${RLV(id) > 1 ? ` Efecto ×${fmt(1 + .5 * (RLV(id) - 1))}.` : ''}</small></div></div>
    <div class="row">${where === 'eq' ? `<button class="btn sm" data-m="unq" data-i="${i}" ${lock ? 'disabled' : ''}>Guardar</button>` : `<button class="btn sm go" data-m="eq" data-i="${i}" ${lock ? 'disabled' : ''}>${free > 0 ? 'Equipar' : 'Cambiar'}</button>`}<button class="btn sm red" data-m="${where === 'eq' ? 'selle' : 'sellb'}" data-i="${i}" ${lock ? 'disabled' : ''}>Vender · 15</button></div></div>`;
  modal(`<div class="frame" style="max-width:640px;margin:auto"><h2>Relicario</h2><p class="dim">${lock ? 'No puedes cambiar reliquias durante un combate.' : `Equipadas ${G.P.relics.length}/${cap} · Guardadas ${G.P.rbag.length}/${C.stashCap}. Las guardadas no tienen efecto.`}</p>
    <h3 style="text-align:left;margin:12px 0 6px">Equipadas</h3><div class="list">${G.P.relics.map((id, i) => row(id, 'eq', i)).join('') || '<span class="dim">Ninguna</span>'}</div>
    <h3 style="text-align:left;margin:14px 0 6px">Guardadas</h3><div class="list">${G.P.rbag.map((id, i) => row(id, 'bag', i)).join('') || '<span class="dim">Ninguna</span>'}</div>
    <button class="btn go" data-m="close" style="margin-top:14px">Cerrar</button></div>`, {
    close: back || closeModal,
    unq(i) { const id = G.P.relics[i]; loseRelic(i); G.P.rbag.push(id); hud(); openRelicario(back); },
    eq(i) {
      const id = G.P.rbag[i];
      if (G.P.relics.length < cap) { G.P.rbag.splice(i, 1); G.P.relics.push(id); equipFx(id, true); hud(); return openRelicario(back); }
      modal(`<div class="frame" style="max-width:560px;margin:auto"><h2>¿Por cuál la cambias?</h2><p class="dim">${RL[id].name} ocupará su hueco; la otra pasa al relicario.</p>
        <div class="cards">${G.P.relics.map((r, k) => relicCard(r, `data-m="sw" data-i="${k}"`, '', k)).join('')}</div><button class="btn" data-m="no" style="margin-top:12px">Cancelar</button></div>`, {
        sw(k) { const old = G.P.relics[k]; loseRelic(k); G.P.rbag.splice(G.P.rbag.indexOf(id), 1, old); G.P.relics.splice(k, 0, id); equipFx(id, true); hud(); openRelicario(back); },
        no() { openRelicario(back); }, close() { openRelicario(back); },
      });
    },
    selle(i) { loseRelic(i); G.P.gold += 15; hud(); openRelicario(back); },
    sellb(i) { G.P.rbag.splice(i, 1); G.P.gold += 15; hud(); openRelicario(back); },
  });
}
function upgradeRelic(title, then, cancel) {
  const all = [...G.P.relics, ...(G.P.rbag || [])].filter(id => RL[id].up && RLV(id) < 3);
  if (!all.length) { toast('Ninguna reliquia se puede pulir'); return (cancel || then)(); }
  modal(`<div class="frame"><h2>${title}</h2><p class="dim">Cada nivel aumenta su efecto un 50%.</p><div class="cards">${all.map((id, i) => relicCard(id, `data-m="pick" data-i="${i}"`, '', i)).join('')}</div>
    <button class="btn" data-m="skip" style="margin-top:14px">Cancelar</button></div>`, {
    pick(i) { G.rlv = G.rlv || {}; G.rlv[all[i]] = RLV(all[i]) + 1; toast(`${RL[all[i]].name}: nivel ${G.rlv[all[i]]}`); jingle(); hud(); then(); },
    skip: cancel || then, close: cancel || then,
  });
}
function addBag(cl) {
  if (G.bag.length >= bagCap()) { G.P.gold += sellPrice(cl); toast(`Mochila llena: +${sellPrice(cl)} oro`); return; }
  G.bag.push(cl);
}
const countStones = () => { let n = 0; for (const row of G.board) for (const c of row) if (c && c.id === 'piedra') n++; return n; };
const countItems = () => { let n = 0; for (const row of G.board) for (const c of row) if (c && IT[c.id].rarity !== 'curse') n++; return n; };

