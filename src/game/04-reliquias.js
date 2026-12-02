// ---------- Reliquias: equipadas (G.P.relics) y niveles (G.rlv). Sin relicario. ----------
const RLV = id => (G && G.rlv && G.rlv[id]) || 1;
const RV = (id, v) => v * (1 + .5 * (RLV(id) - 1));
const RVi = (id, v) => Math.round(RV(id, v));
const ownedRel = id => G.P.relics.includes(id);
function equipFx(id, on) { if (id === 'iman') G.slots[2] += on ? 1 : -1; }
function relicGot(id) { if (id === 'corazon' && !G.corGot) { G.corGot = true; const v = pctHp(RV('corazon', 8)); G.P.max += v; G.P.hp += v; rs('corazon', v); } }
// Sin relicario: solo cuentan las reliquias equipadas. Si no hay hueco, vendes una (15 oro) o renuncias a la nueva.
function gainRelic(id, silent) {
  if (!id) return;
  if (G.P.relics.length < relicCap()) { G.P.relics.push(id); equipFx(id, true); relicGot(id); if (!silent) toast(RL[id].name); }
  else { G.P.gold += 15; if (!silent) toast(`Sin hueco: ${RL[id].name} vendida por 15 oro`); }
  hud();
}
// Coger una reliquia pudiendo elegir cuál sustituir. then(true) si se la queda.
function placeRelic(id, then, back) {
  if (G.P.relics.length < relicCap()) { gainRelic(id); jingle(); return then(true); }
  setTimeout(() => tip('relicFull'), 300);
  modal(`<div class="frame" style="max-width:820px;margin:auto"><h2>Sin hueco para ${esc(RL[id].name)}</h2><p class="dim">Vende una de tus reliquias (+15 oro) para quedarte con la nueva.</p>
    <div class="cards" style="max-width:260px;margin:10px auto 0">${relicCard(id, 'data-m="none" disabled', '')}</div>
    <h3 style="margin:14px 0 4px">¿Cuál vendes?</h3><div class="cards">${G.P.relics.map((r, k) => relicCard(r, `data-m="sell" data-i="${k}"`, '', k)).join('')}</div>
    <button class="btn" data-m="no" style="margin-top:14px">${back ? 'Volver' : 'No la cojo · +15 oro'}</button></div>`, {
    sell(k) { loseRelic(k); G.P.gold += 15; G.P.relics.splice(k, 0, id); equipFx(id, true); relicGot(id); hud(); jingle(); then(true); },
    no() { if (back) return back(); G.P.gold += 15; hud(); then(false); }, close() { if (back) return back(); G.P.gold += 15; hud(); then(false); },
  });
}
function loseRelic(i) { const id = G.P.relics[i]; G.P.relics.splice(i, 1); equipFx(id, false); }
const canSwapRelics = () => !CB || CB.mode === 'won';
function openRelicario(back) {
  const cap = relicCap(), lock = !canSwapRelics();
  const row = (id, i) => `<div class="li"><div style="display:flex;gap:10px;align-items:center">${iconImg(RL[id].icon, 44, '#1a1018', RRC[RL[id].rar])}<div><b>${RL[id].name}</b> ${RL[id].up ? `<span class="dim">nivel ${RLV(id)}/3</span>` : ''}<br><small class="dim">${rich(RL[id].text)}${RLV(id) > 1 ? ` Efecto ×${fmt(1 + .5 * (RLV(id) - 1))}.` : ''}</small></div></div>
    <div class="row"><button class="btn sm red" data-m="sell" data-i="${i}" ${lock ? 'disabled' : ''}>Vender · 15</button></div></div>`;
  modal(`<div class="frame" style="max-width:640px;margin:auto"><h2>Reliquias</h2><p class="dim">${lock ? 'No puedes vender reliquias durante un combate.' : `${G.P.relics.length}/${cap} huecos. Para hacer sitio a una nueva, vende alguna.`}</p>
    <div class="list">${G.P.relics.map((id, i) => row(id, i)).join('') || '<span class="dim">Ninguna</span>'}</div>
    <button class="btn go" data-m="close" style="margin-top:14px">Cerrar</button></div>`, {
    close: back || closeModal,
    sell(i) { loseRelic(i); G.P.gold += 15; hud(); openRelicario(back); },
  });
}
function upgradeRelic(title, then, cancel) {
  const all = [...G.P.relics].filter(id => RL[id].up && RLV(id) < 3);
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

