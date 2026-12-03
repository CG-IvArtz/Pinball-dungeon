// ---------- Objetos ----------
const DECK = ['armorPerHits', 'slotUp', 'mult', 'perItem', 'dmgPerGold', 'dmgFromArmor', 'dmgFromPoison', 'burnMul', 'critMultAdd', 'poisonSpread', 'poisonMul', 'multFromPoison', 'dmgFromBurn', 'multFromBurn', 'dmgPerHp', 'multPerHeal'];
function stat(cl, k) {
  const b = IT[cl.id][k]; if (b == null || b === false) return 0;
  if (k === 'crit') return b + 10 * (cl.lvl - 1);
  if (k === 'critX') return b + .5 * (cl.lvl - 1);
  if (k === 'stun') return b + 5 * (cl.lvl - 1);
  if (k === 'poisonMul' || k === 'burnMul') return Math.round((b + .25 * (cl.lvl - 1)) * 100) / 100;
  if (k === 'slotUp') return Math.round(b * cl.lvl * 100) / 100;
  const v = b * LVF[cl.lvl - 1];
  return DECK.includes(k) ? Math.round(v * 100) / 100 : Math.round(v);
}
const links = cl => { const d = IT[cl.id]; if (C.offsetGrid && (d.hex || d.hexByLvl)) { const B = d.hexByLvl ? d.hexByLvl[Math.min(cl.lvl, d.hexByLvl.length) - 1] : d.hex; return [...new Set(B.map(x => (x + (cl.rot || 0)) % 6))]; } const L = d.linksByLvl ? d.linksByLvl[cl.lvl - 1] : (d.links || []); if (C.offsetGrid) { const H = [...new Set(L.map(x => (HEX[x] + (cl.rot || 0)) % 6))]; return H.length === 4 && cl.lvl >= 3 && !d.linksByLvl ? [0, 1, 2, 3, 4, 5] : H; } return L.map(x => x < 4 ? (x + cl.rot) % 4 : 4 + (x - 4 + cl.rot) % 4); };
const dirAng = d => C.offsetGrid ? (d * 60 + 30) * Math.PI / 180 : d < 4 ? d * Math.PI / 2 : (d - 4) * Math.PI / 2 + Math.PI / 4;
function describe(cl) {
  // Orden fijo: texto propio, daño, crítico, multiplicador, armadura, vida, estados, oro, efectos de mesa y usos.
  const d = IT[cl.id], R = [], once1 = [], P = (g, t) => R.push([g, t]);
  if (d.text) P(0, d.text);
  if (d.dmg) P(1, `+${stat(cl, 'dmg')} daño${d.aoe ? ' a todos' : ''}`);
  if (d.perStone) P(1, `+${stat(cl, 'perStone')} daño por piedra en la mesa`);
  if (d.dmgFromArmor) P(1, `Daño igual a ${fmt(stat(cl, 'dmgFromArmor'))}× tu armadura`);
  if (d.dmgFromPoison) P(1, `Daño igual a ${fmt(stat(cl, 'dmgFromPoison'))}× el veneno del objetivo`);
  if (d.dmgPerGold) P(1, `+1 daño por cada ${Math.round(1 / stat(cl, 'dmgPerGold'))} oro`);
  if (d.crit) P(2, `${stat(cl, 'crit')}% de crítico`);
  if (d.critX) P(2, `Sus críticos hacen ×${fmt(stat(cl, 'critX'))}`);
  if (d.critMultAdd) P(2, `Al hacer crítico: +${fmt(stat(cl, 'critMultAdd'))} multiplicador`);
  if (d.critShot) P(2, `+${stat(cl, 'critShot')}% de crítico a todas las piezas el resto del tiro`);
  if (d.dmgPerCrit) P(1, `+${stat(cl, 'dmgPerCrit')} daño por cada crítico previo del tiro`);
  if (d.dmgFromBurn) P(1, `Daño igual a ${fmt(stat(cl, 'dmgFromBurn'))}× la quemadura del objetivo`);
  if (d.dmgPerHp) P(1, `+1 daño por cada ${Math.round(1 / stat(cl, 'dmgPerHp'))} de tu vida actual`);
  if (d.selfDmg) P(5, `Te cuesta ${stat(cl, 'selfDmg')} de vida`);
  if (d.grow) P(1, `+${stat(cl, 'grow')} daño por cada golpe previo suyo en el tiro`);
  if (d.perItem) P(1, `+${fmt(stat(cl, 'perItem'))} daño por pieza en la mesa`);
  if (d.mult) P(3, `+${fmt(stat(cl, 'mult'))} multiplicador`);
  if (d.armor) P(4, `+${stat(cl, 'armor')} armadura`);
  if (d.armorPerHits) P(4, `Armadura según los golpes del tiro: ${Math.round(Math.sqrt(25) * stat(cl, 'armorPerHits') * 8)} con 25 golpes, ${Math.round(10 * stat(cl, 'armorPerHits') * 8)} con 100`);
  if (d.armorPctHp) P(4, `Armadura igual al ${stat(cl, 'armorPctHp')}% de tu vida máxima`);
  if (d.armorPerNb) P(4, `+${stat(cl, 'armorPerNb')} armadura por cada pieza de armadura vecina`);
  if (d.heal) once1.push('curación');
  if (d.heal) P(5, `Te cura un ${fmt(stat(cl, 'heal') * 1.5)}% de tu vida máxima`);
  if (d.gold) once1.push('oro');
  if (d.gold) P(7, `+${stat(cl, 'gold')} oro`);
  if (d.burn) P(6, `+${stat(cl, 'burn')} quemadura`);
  if (d.burnMul) once1.push('multiplicar la quemadura');
  if (d.burnMul) P(6, `Multiplica ×${fmt(stat(cl, 'burnMul'))} la quemadura del objetivo`);
  if (d.poison) P(6, `+${stat(cl, 'poison')} veneno`);
  if (d.endDmgPct) P(6, `Al final del tiro: +${fmt(stat(cl, 'endDmgPct'))}% de daño${d.endBurnPct ? ` y +${fmt(stat(cl, 'endBurnPct'))}% a la quemadura de todos` : ''}${d.endPoisonPct ? ` y +${fmt(stat(cl, 'endPoisonPct'))}% al veneno de todos` : ''}`);
  if (d.poisonAll) P(6, `+${stat(cl, 'poisonAll')} veneno a todos`);
  if (d.poisonMul) once1.push('multiplicar el veneno');
  if (d.poisonMul) P(6, `Multiplica ×${fmt(stat(cl, 'poisonMul'))} el veneno del objetivo`);
  if (d.poisonSpread) P(6, `Contagia el ${Math.round(stat(cl, 'poisonSpread') * 100)}% del veneno del objetivo a los demás`);
  if (d.multFromPoison) P(3, `+${fmt(stat(cl, 'multFromPoison'))} multiplicador × raíz cuadrada del veneno del objetivo`);
  if (d.burnAll) P(6, `+${stat(cl, 'burnAll')} quemadura a todos`);
  if (d.multFromBurn) P(3, `+${fmt(stat(cl, 'multFromBurn'))} multiplicador × raíz cuadrada de la quemadura del objetivo`);
  if (d.leech) once1.push('robo de vida');
  if (d.leech) P(5, `Robo de vida: ${2 * stat(cl, 'leech')}% de tu vida máxima por cada 100% de vida enemiga que quitas`);
  if (d.multPerHeal) P(3, `+${fmt(stat(cl, 'multPerHeal'))} multiplicador por cada vida curada en el tiro`);
  if (d.poisonOnCrit) P(6, `Sus críticos aplican +${stat(cl, 'poisonOnCrit')} de veneno`);
  if (d.burnOnCrit) P(6, `Sus críticos aplican +${stat(cl, 'burnOnCrit')} de quemadura`);
  if (d.chainDmg) P(1, `Las piezas que activa hacen +${stat(cl, 'chainDmg')} daño`);
  if (d.maxhp) P(5, `+${stat(cl, 'maxhp')} vida máxima`);
  if (d.slotUp) P(8, `Una tronera al azar gana +${fmt(stat(cl, 'slotUp'))} durante este combate`);
  if (d.dmgPerRune) P(1, `+${stat(cl, 'dmgPerRune')} daño por cada runa activada en el tiro`);
  if (d.imbueBurn) P(8, `Imbuye: las piezas que activa aplican +${stat(cl, 'imbueBurn')} quemadura`);
  if (d.imbuePoison) P(8, `Imbuye: las piezas que activa aplican +${stat(cl, 'imbuePoison')} veneno`);
  if (d.imbueHeal) P(8, `Imbuye: las piezas que activa te curan ${stat(cl, 'imbueHeal')}`);
  if (d.imbueCrit) P(8, `Imbuye: las piezas que activa tienen +${stat(cl, 'imbueCrit')}% de crítico`);
  if (d.imbueGold) once1.push('oro de las piezas imbuidas');
  if (d.imbueGold) P(7, `Imbuye: las piezas que activa dan +${stat(cl, 'imbueGold')} oro`);
  if (d.perCombat) P(9, pcUsesOf(cl) > 1 ? `${pcUsesOf(cl)} usos por combate` : '1 uso por combate');
  if (d.stun) once1.push('aturdimiento');
  if (d.stun) P(6, `+${Math.round(stat(cl, 'stun') / 3.4)} aturdimiento al objetivo`);
  if (d.frost) once1.push('escarcha');
  if (d.frost) P(6, `+${stat(cl, 'frost')} escarcha`);
  if (d.frostAll) once1.push('escarcha');
  if (d.frostAll) P(6, `+${stat(cl, 'frostAll')} escarcha a todos`);
  if (d.dmgFromFrost) P(1, `Daño igual a ${stat(cl, 'dmgFromFrost')}× la escarcha del objetivo`);
  if (d.vuln) P(6, `Vulnerable ${stat(cl, 'vuln')} turno${stat(cl, 'vuln') > 1 ? 's' : ''}`);
  if (d.eweak) P(6, `Debilita al objetivo ${stat(cl, 'eweak')} turno${stat(cl, 'eweak') > 1 ? 's' : ''}`);
  if (d.dmgVsCtrl) P(1, `+${stat(cl, 'dmgVsCtrl')} daño contra enemigos aturdidos o congelados`);
  if (d.arc) P(1, `+${stat(cl, 'arc')} daño a todos`);
  if (d.pierce) P(8, 'El tiro se vuelve perforante');
  if (d.echo) { P(8, cl.lvl > 1 ? `Repite las últimas ${cl.lvl} piezas activadas` : 'Repite la última pieza activada'); P(8, `Eco: ${echoUsesOf(cl) > 1 ? echoUsesOf(cl) + ' veces' : '1 vez'} por tiro (luego la pieza sigue enlazando)`); }
  if (d.recharge) P(8, cl.lvl >= 3 ? 'Recarga todas las piezas agotables de la mesa' : cl.lvl === 2 ? (C.offsetGrid ? 'Recarga los 6 agotables vecinos' : 'Recarga los agotables vecinos, diagonales incluidas') : (C.offsetGrid ? 'Recarga los agotables vecinos en diagonal' : 'Recarga los agotables vecinos'));
  if (d.recharge) P(8, 'No recarga otras mechas');
  if (d.kick) P(8, 'Rebote muy potente');
  if (d.slow) P(8, 'Frena la bola');
  if (d.split) P(8, cl.lvl > 1 ? `Crea ${cl.lvl} bolas extra` : 'Crea una bola extra');
  const ln = links(cl);
  if (ln.length >= 6) P(8, 'Activa a todos sus vecinos');
  else if (ln.length) P(8, (ln.length === 1 ? 'Activa la pieza vecina que marca su flecha' : `Activa las ${ln.length} piezas vecinas que marcan sus flechas`));
  if (d.once) P(9, usesOf(cl) > 1 ? `${usesOf(cl)} usos por tiro` : '1 uso por tiro');
  const o = [...new Set(once1)];
  if (o.length && !d.perCombat && !d.once) P(9, `Una vez por tiro: ${o.length > 1 ? o.slice(0, -1).join(', ') + ' y ' + o[o.length - 1] : o[0]}`);
  const L = R.map((x, i) => [x[0], i, x[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]);
  return L;
}
const kwHtml = () => '';
const pcUsesOf = cl => cl.lvl; // piezas de combate: tantos usos por combate como su nivel
const usesOf = cl => cl.lvl + (has('mechacorta') ? RLV('mechacorta') : 0);
const echoUsesOf = usesOf; // usos del eco por tiro: igual que las agotables (nivel + Mecha corta)
const stars = l => '★'.repeat(l) + '☆'.repeat(3 - l);
const shopMul = () => (1 - .06 * (META.upg.regateo || 0)) * (T() >= 3 ? 1.25 : 1) * (has('mercader') ? 1 - RV('mercader', .2) : 1) * (isChar('tahur') ? .85 : 1);
const basePrice = cl => IT[cl.id].price || PRICE[IT[cl.id].rarity];
const price = cl => Math.round(basePrice(cl) * (1 + .8 * (cl.lvl - 1)) * shopMul());
const sellPrice = cl => Math.max(1, Math.floor(basePrice(cl) * (1 + .6 * (cl.lvl - 1)) / 2));
const recipeOf = (a, b) => { for (const [x, y, out] of DATA.recipes) if ((a.id === x && b.id === y) || (a.id === y && b.id === x)) return out; return null; };
const NUMK = ['endDmgPct', 'endBurnPct', 'endPoisonPct', 'dmg', 'crit', 'grow', 'perItem', 'perStone', 'mult', 'armor', 'heal', 'gold', 'burn', 'burnMul', 'poison', 'poisonAll', 'dmgFromArmor', 'dmgFromPoison', 'dmgPerGold', 'arc', 'kick', 'critX', 'critMultAdd', 'critShot', 'dmgPerCrit', 'poisonSpread', 'poisonMul', 'multFromPoison', 'burnAll', 'dmgFromBurn', 'multFromBurn', 'leech', 'dmgPerHp', 'selfDmg', 'multPerHeal', 'chainDmg', 'maxhp', 'slotUp', 'dmgPerRune', 'imbueBurn', 'imbuePoison', 'imbueHeal', 'imbueCrit', 'imbueGold', 'stun', 'frost', 'frostAll', 'dmgFromFrost', 'vuln', 'eweak', 'dmgVsCtrl', 'armorPerHits', 'armorPctHp', 'armorPerNb'];
const mixCol = (a, b) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round((v + y[i]) / 2).toString(16).padStart(2, '0')).join(''); };
// Resultado de fusionar dos piezas en un altar: evolución si es receta, si no una amalgama
const sameMerge = (a, b) => !!a && !!b && a !== b && a.id === b.id && a.lvl === b.lvl && a.lvl < 3 && IT[a.id].rarity !== 'curse';
function fusionResult(a, b) {
  if (sameMerge(a, b)) return {same: true, id: a.id, lvl: a.lvl + 1};
  if (IT[a.id].rarity === 'fusion' || IT[b.id].rarity === 'fusion') return {blocked: true};
  const out = recipeOf(a, b);
  if (out) return {evo: true, id: out, lvl: Math.max(a.lvl, b.lvl)};
  const A = IT[a.id], B = IT[b.id], d = {rarity: 'fusion', name: `${A.name.split(' ')[0]}-${B.name.split(' ')[0].toLowerCase()}`, full: `${A.name} + ${B.name}`, color: mixCol(A.color, B.color), icon: A.icon, icon2: B.icon, price: Math.round(((A.price || PRICE[A.rarity]) + (B.price || PRICE[B.rarity])) * .8)};
  for (const k of NUMK) {
    const va = A[k] != null ? stat(a, k) : 0, vb = B[k] != null ? stat(b, k) : 0; if (!va && !vb) continue;
    d[k] = k === 'crit' ? Math.max(va, vb) + 5 : ['kick', 'burnMul', 'poisonMul', 'critX'].includes(k) ? Math.max(va, vb) : DECK.includes(k) ? Math.round((va + vb) * .8 * 100) / 100 : Math.max(1, Math.round((va + vb) * .8));
  }
  for (const k of ['aoe', 'echo', 'split', 'pierce', 'slow', 'recharge', 'once']) if (A[k] || B[k]) d[k] = true;
  const la = links(a), lb = links(b), L = [...new Set([...la, ...lb])].sort((x, y) => x - y); if (L.length) { d.links = L; if (C.offsetGrid) d.hex = L; }
  return {evo: false, def: d, lvl: 1};
}
function registerCustom(id, def) { IT[id] = def; }
function makeFused(a, b) {
  const f = fusionResult(a, b);
  if (f.same) return mk(f.id, f.lvl, a.rot);
  if (f.evo) { if (!META.found.includes(f.id)) META.found.push(f.id); META.fusions = (META.fusions || 0) + 1; saveMeta(); return mk(f.id, f.lvl); }
  const id = 'fx' + Date.now().toString(36) + uidN; G.customs = G.customs || {}; G.customs[id] = f.def; registerCustom(id, f.def);
  META.fusions = (META.fusions || 0) + 1; saveMeta();
  return mk(id, 1);
}
function owned() { const o = []; for (const row of G.board) for (const c of row) if (c && IT[c.id].rarity !== 'curse') o.push(c); return o.concat(G.bag); }
// Desbloqueos tipo TBOI: cada pieza/reliquia/héroe bloqueado sale de un desafío.
const CHAL_OF = {}; for (const c of DATA.challenges) { for (const u of c.unlocks || []) CHAL_OF[u] = c.id; if (c.char) CHAL_OF['char:' + c.char] = c.id; }
const unlocked = i => !CHAL_OF[i.id] || (META.claimed || []).includes(CHAL_OF[i.id]) || (i.pack && META.packs.includes(i.pack));
const chalOf = id => DATA.challenges.find(c => c.id === CHAL_OF[id]);
const pool = rar => DATA.items.filter(i => i.rarity === rar && unlocked(i) && !(G && G.ban && G.ban.includes(i.id)));
function rollItems(n, boost = 0) {
  const f = (G ? G.act * 8 + (G.row || 0) : 0) + boost;
  // Las rarezas altas crecen con el progreso: al principio una épica es una sorpresa rara (~1%), no algo habitual.
  const w = {common: Math.max(18, 62 - f * 2.5), rare: 30 + f * 1.5, epic: f < 4 ? 2.4 + f * .4 : 4 + f * 1.1, legendary: f < 10 ? .4 + f * .05 : .9 + f * .35};
  const out = []; let g = 0;
  while (out.length < n && g++ < 300) {
    let t = Math.random() * (w.common + w.rare + w.epic + w.legendary), rar = 'common';
    for (const k of ['common', 'rare', 'epic', 'legendary']) if ((t -= w[k]) < 0) { rar = k; break; }
    const p = pool(rar); if (!p.length) continue;
    const id = rnd(p).id; if (!out.includes(id)) out.push(id);
  }
  return out;
}
const RRC = {c: '#c9c1b6', r: '#4fa3ff', b: '#ff6b6b'}, RRN = {c: 'Común', r: 'Rara', b: 'De jefe'};
function relicChoices(n, kinds = ['c', 'r']) {
  const free = DATA.relics.filter(r => !ownedRel(r.id) && kinds.includes(r.rar) && unlocked(r)), out = [];
  while (out.length < n && free.length) {
    const pool = free.filter(r => !out.includes(r.id)); if (!pool.length) break;
    const w = pool.map(r => r.rar === 'r' ? 35 : r.rar === 'b' ? 50 : 65), tot = w.reduce((a, b) => a + b);
    let t = Math.random() * tot, k = 0; while ((t -= w[k]) > 0) k++;
    out.push(pool[Math.min(k, pool.length - 1)].id);
  }
  return out;
}
function randomRelic(kinds) { return relicChoices(1, kinds)[0] || null; }
function bossBlessing(then) {
  const v = Math.max(4, Math.round(G.P.max * .12)), g = 50 + 15 * Math.min(G.act, 4);
  modal(`<div class="frame" style="max-width:560px;margin:auto"><h2>Bendición del guardián</h2><p class="dim">El guardián cae y deja algo de su poder.</p><div class="cards">
    <button class="card frame" data-m="hp">${kk(0)}${iconImg('heart', 72, '#301414', '#e0484f')}<b>Vigor</b><ul><li>+${v} vida máxima</li><li>Te curas por completo</li></ul></button>
    <button class="card frame" data-m="gold">${kk(1)}${iconImg('coin', 72, '#2a2010', '#f2c14e')}<b>Botín</b><ul><li>+${g} oro</li></ul></button></div></div>`, {
    hp() { G.P.max += v; G.P.hp = G.P.max; sfx.heal(); hud(); then(); }, gold() { G.P.gold += g; sfx.coin(); hud(); then(); }, close() { G.P.gold += g; then(); },
  });
}
function pickRelic(title, ids, then) {
  if (!ids.length) { G.P.gold += 25; toast('+25 oro'); return then(); }
  const full = G.P.relics.length >= relicCap();
  const show = () => modal(`<div class="frame"><h2>${title}</h2><p class="dim">Elige una reliquia.${full ? ' Tus huecos están llenos: tendrás que vender una para quedártela.' : ''}</p><div class="cards" style="max-width:${ids.length * 240}px;margin:14px auto 0">${ids.map((id, i) => relicCard(id, `data-m="pick" data-i="${i}"`, '', i)).join('')}</div>
    <button class="btn" data-m="skip" style="margin-top:14px">Dejarla · +15 oro</button></div>`, {
    pick(i) { placeRelic(ids[i], () => then(), show); }, skip() { G.P.gold += 15; then(); },
  });
  show();
}
// Estadísticas de reliquias: [etiqueta, ¿por tiro?, ¿decimal?]
const RSTAT = {metronomo: ['multiplicador', 1, 1], pluma: ['multiplicador', 1, 1], pacto: ['multiplicador', 1, 1], ojodragon: ['multiplicador', 1, 1],
  chispa: ['daño a todos', 1], canteria: ['daño base', 1], plomo: ['daño base', 1], conductor: ['daño base', 1], halcon: ['daño base extra en críticos', 1], lupa: ['críticos', 1],
  reloj: ['daño extra', 1], doblefilo: ['daño extra', 1], polvora: ['daño en área extra', 1], caliz: ['vida curada', 1], amuleto: ['rebotes', 1],
  jeringa: ['veneno extra'], pedernal: ['quemadura extra'], yesca: ['daño de quemadura extra'], egida: ['armadura'], muralla: ['armadura conservada'], coraza: ['daño devuelto'],
  cazador: ['oro'], templado: ['armadura extra', 1], baluarte: ['armadura'], grilletes: ['daño extra'], circulo: ['multiplicador', 1, 1], angular: ['daño base', 1], reliquiario: ['vida curada'], corazon: ['vida máxima ganada'], filo: ['multiplicador', 1, 1], cuchillas: ['críticos ×5', 1], mira: ['% de crítico', 1], esporas: ['veneno aplicado'], nido: ['veneno contagiado'], mortaja: ['veneno heredado'], carbon: ['daño extendido'], fenix: ['quemadura heredada'], combustion: ['multiplicador', 1, 1], sed: ['vida robada', 1], espesa: ['armadura'], colmillos: ['daño base', 1], berserker: ['multiplicador', 1, 1], avaro: ['oro'], brasas: ['quemadura aplicada'], iniciativa: ['turnos sin respuesta'], matraz: ['veneno conservado'], mechacorta: ['usos extra']};
function rs(id, v) {
  if (!G || !v) return; G.rs = G.rs || {}; const r = G.rs[id] = G.rs[id] || {tot: 0}; r.tot += v;
  if (CB && CB.shot && CB.mode !== 'won') { CB.shot.rs = CB.shot.rs || {}; CB.shot.rs[id] = (CB.shot.rs[id] || 0) + v; }
}
function relicStatHtml(id) {
  const m = RSTAT[id], r = G && G.rs && G.rs[id]; if (!m) return '';
  const f = v => m[2] ? '+' + fmt(+v.toFixed(2)) : bigN(v);
  let h = '';
  if (m[1]) h += `<br><span style="color:var(--gold)">Último tiro: ${f((G.rsLast && G.rsLast[id]) || 0)} ${m[0]}</span>`;
  h += `<br><span class="dim">En la partida: ${f(r ? r.tot : 0)} ${m[0]}</span>`;
  return h;
}
// El destello de la reliquia fuerza a recalcular la página: como mucho uno cada 0,2 s por reliquia (en combos enormes se llamaba miles de veces).
const pingT = {};
function relicPing(id) { const now = performance.now(); if (now - (pingT[id] || 0) < 200) return; pingT[id] = now; const el = document.querySelector(`#hRel [data-rid="${id}"]`); if (el) { el.classList.remove('ping'); void el.offsetWidth; el.classList.add('ping'); } }
