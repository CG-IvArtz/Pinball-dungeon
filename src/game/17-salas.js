// ---------- Salas especiales ----------
const KEEPER = {hi: ['¡Bienvenido, viajero! Todo de primera… casi todo.', '¿Otra vez por aquí? Eso es que sigues vivo.', 'Mira, toca, compra. Sobre todo compra.'],
  buy: ['¡Buena elección!', 'Te durará… lo que te dure.', 'Un placer hacer negocios.', 'Esa pieza tiene historia. Mala, pero historia.'],
  full: ['Tu mochila va a reventar. Haz hueco primero.', 'No te cabe nada más, viajero.'],
  poor: ['Vuelve cuando tengas más oro.', 'Eso no te llega, amigo.', 'Aquí no se fía.'],
  reroll: ['Veamos qué más tengo por aquí…', 'Rebusco en la trastienda…'],
  bye: ['¡Que la bola te sea propicia!']};
function drawKeeper(g, p) {
  const s = p / 2; g.translate(s, s);
  g.fillStyle = '#2a1a12'; g.beginPath(); g.ellipse(0, s * .95, s * .8, s * .12, 0, 0, 7); g.fill();
  g.fillStyle = '#5a3a22'; g.beginPath(); g.moveTo(-s * .75, s * .9); g.quadraticCurveTo(-s * .8, -s * .1, 0, -s * .75); g.quadraticCurveTo(s * .8, -s * .1, s * .75, s * .9); g.closePath(); g.fill();
  g.fillStyle = '#3a2416'; g.beginPath(); g.ellipse(0, -s * .2, s * .38, s * .36, 0, 0, 7); g.fill();
  g.fillStyle = '#ffd257'; g.shadowColor = '#ffd257'; g.shadowBlur = 8; g.beginPath(); g.arc(-s * .14, -s * .26, s * .05, 0, 7); g.arc(s * .14, -s * .26, s * .05, 0, 7); g.fill(); g.shadowBlur = 0;
  g.fillStyle = '#c89a7a'; g.beginPath(); g.ellipse(0, -s * .12, s * .07, s * .12, 0, 0, 7); g.fill();
  g.fillStyle = '#d8cfc4'; g.beginPath(); g.moveTo(-s * .25, -s * .02); g.quadraticCurveTo(0, s * .45, s * .25, -s * .02); g.closePath(); g.fill();
  g.fillStyle = '#7a1f2a'; g.fillRect(-s * .55, s * .3, s * 1.1, s * .08);
  g.strokeStyle = '#3a2a1a'; g.lineWidth = 3; g.beginPath(); g.moveTo(s * .55, s * .2); g.lineTo(s * .7, -s * .1); g.stroke();
  g.fillStyle = '#ffcf6a'; g.shadowColor = '#ff9a3c'; g.shadowBlur = 18; g.fillRect(s * .6, -s * .3, s * .2, s * .24); g.shadowBlur = 0;
}
function openShop(then = finishNode) {
  setSong('shop');
  let rerolls = 0;
  const S = {items: [], relic: null, bought: {}, say: rnd(KEEPER.hi)};
  const fill = () => { S.gem = rnd(Object.keys(DATA.gems)); S.gem2 = rnd(Object.keys(DATA.gems).filter(x => x !== S.gem)); S.items = rollItems(5).map(id => mk(id, Math.random() < lvl2Chance(IT[id].rarity, 'shop') * 1.4 ? 2 : 1)); S.relic = G.P.relics.length < relicCap() ? randomRelic() : null; S.bought = {f: S.bought && S.bought.f, s: S.bought && S.bought.s, p: S.bought && S.bought.p}; };
  fill();
  const forgeCost = () => k(Math.max(10, 40 + 20 * (G.forges || 0) - 10 * (META.upg.forja || 0))), rc = () => META.upg.rebusca ? (rerolls ? 3 + (rerolls - 1) * 2 : 0) : 3 + rerolls * 2, k = v => Math.round(v * shopMul());
  const keeperImg = `<img src="${canvasURL('keeper', 170, drawKeeper)}" width="170" height="170" alt="Tendero">`;
  const vigN = () => 4 + 2 * Math.min(G.act, 4);
  const ware = (m, i, img, name, cost, tt, sold, extra = '') => `<button class="ware ${sold ? 'sold' : ''}" data-m="${m}" ${i != null ? `data-i="${i}"` : ''} data-tt="${esc(tt)}" ${sold ? 'disabled' : ''}>${img}<span class="nm">${name}</span><span class="tag ${G.P.gold < cost && !sold ? 'poor' : ''}">${typeof sold === 'string' ? sold : sold ? 'vendido' : cost}</span>${extra}</button>`;
  const say = (arr) => { S.say = rnd(arr); };
  const pay = (cost, fn) => { if (G.P.gold < cost) { say(KEEPER.poor); sfx.deny(); return render(); } fn(); };
  const render = () => {
    hud(); const g = G.P.gold;
    const items = S.items.map((c, i) => ware('buy', i, itemImg(c.id, c.lvl, 64), IT[c.id].name, price(c), `${IT[c.id].name}|${describe(c).join('. ')}`, S.bought['i' + i] || (G.bag.length >= bagCap() ? 'mochila llena' : false))).join('');
    const rel = S.relic ? ware('relic', null, `<span class="case">${iconImg(RL[S.relic].icon, 58, '#1a1018', RRC[RL[S.relic].rar])}</span>`, RL[S.relic].name, k(40), `${RL[S.relic].name}|${RL[S.relic].text}`, S.bought.r) : '';
    const serv = [
      ware('gem', null, gemImg(S.gem, 58), DATA.gems[S.gem].name, k(22), `${DATA.gems[S.gem].name}|${DATA.gems[S.gem].verb}. ${gemText(S.gem, 1)} ${engPartners(S.gem).length ? 'Engarza con ' + engPartners(S.gem).map(p => DATA.gems[p.other].name + ' (' + p.E.name + ')').join(', ') + '.' : ''}`, S.bought.g),
      ware('vigor', null, iconImg('heart', 58, '#301414', '#e0484f'), 'Elixir de vigor', k(45), `Elixir de vigor|+${vigN()} vida máxima. Uno por tienda.`, S.bought.v),
      ware('gem2', null, gemImg(S.gem2, 58), DATA.gems[S.gem2].name, k(22), `${DATA.gems[S.gem2].name}|${DATA.gems[S.gem2].verb}. ${gemText(S.gem2, 1)} ${engPartners(S.gem2).length ? 'Engarza con ' + engPartners(S.gem2).map(p => DATA.gems[p.other].name + ' (' + p.E.name + ')').join(', ') + '.' : ''}`, S.bought.g2),
    ].join('');
    modal(`<div class="frame shopbox"><div class="shop">
      <div class="keeper">${keeperImg}<div class="bubble">${esc(S.say)}</div><div class="purse">${iconImg('coin', 28, null, null)}<span>${g}</span></div></div>
      <div class="shelves"><div class="shelf">${items}</div><div class="shelf" style="grid-template-columns:repeat(${(S.relic ? 1 : 0) + 3},minmax(0,1fr))">${rel}${serv}</div>
        <div class="row"><button class="btn" data-m="board">Mesa</button><button class="btn" data-m="grim">Grimorio</button><button class="btn" data-m="reroll">Rebuscar · ${rc()}</button><button class="btn go" data-m="leave">Salir</button></div></div>
    </div></div>`, {
      buy(i) { const c = S.items[i]; if (G.bag.length >= bagCap()) { say(KEEPER.full); sfx.deny(); return render(); } pay(price(c), () => { G.P.gold -= price(c); addBag(c); S.bought['i' + i] = 1; say(KEEPER.buy); sfx.coin(); noise(.08, .03, 3000); render(); }); },
      relic() { pay(k(40), () => { G.P.gold -= k(40); gainRelic(S.relic); S.bought.r = 1; say(KEEPER.buy); render(); }); },
      gem() { pay(k(22), () => pickGem(S.gem, () => { G.P.gold -= k(22); S.bought.g = 1; say(KEEPER.buy); render(); }, render)); },
      gem2() { pay(k(22), () => pickGem(S.gem2, () => { G.P.gold -= k(22); S.bought.g2 = 1; say(KEEPER.buy); render(); }, render)); },
      slot() { if (S.bought.s) return; pay(k(20), () => { G.P.gold -= k(20); S.bought.s = 1; pickSlot('Grabado', () => { say(KEEPER.buy); render(); }); }); },
      polish() { if (S.bought.p) return; pay(k(35), () => upgradeRelic('Pulido', () => { G.P.gold -= k(35); S.bought.p = 1; say(KEEPER.buy); render(); }, render)); },
      forge() { if (S.bought.f) return; const fc = forgeCost(); pay(fc, () => pickUpgrade('Forja', () => { G.P.gold -= fc; G.forges = (G.forges || 0) + 1; S.bought.f = 1; say(KEEPER.buy); render(); }, render)); },
      vigor() { if (S.bought.v) return; pay(k(45), () => { G.P.gold -= k(45); G.P.max += vigN(); G.P.hp += vigN(); S.bought.v = 1; say(KEEPER.buy); sfx.heal(); render(); }); },
      heal() { pay(k(10), () => { G.P.gold -= k(10); G.P.hp = Math.min(G.P.max, G.P.hp + 6); sfx.heal(); render(); }); },
      board() { openBoardView(render); },
      grim() { MSTACK.push({html: $('#mbox').innerHTML, h: MH}); openGrim(); },
      reroll() { pay(rc(), () => { G.P.gold -= rc(); rerolls++; fill(); say(KEEPER.reroll); sfx.shuffle(); render(); }); },
      leave: then, close: then,
    });
  };
  render();
}
function openAltar() {
  setSong('altar');
  const sel = [];
  const pool = () => owned().filter(c => IT[c.id].rarity !== 'fusion');
  const render = () => {
    const all = pool(), a = sel[0], b = sel[1];
    let preview = '<p class="dim" style="margin:0">Elige dos piezas</p>';
    let blocked = false;
    if (a && b) {
      const f = fusionResult(a, b); blocked = !!f.blocked || !!f.same || a.id === b.id;
      if (f.blocked) preview = '<p class="dim" style="margin:0;max-width:200px">Una amalgama ya no se puede fusionar. Solo puede subir de nivel con la forja.</p>';
      else if (f.same || a.id === b.id) preview = '<p class="dim" style="margin:0;max-width:200px">El altar no une piezas iguales. Para subir de nivel usa la forja o júntalas en la mesa.</p>';
      else if (f.evo) preview = META.found.includes(f.id) ? itemCard({id: f.id, lvl: f.lvl, rot: 0}, 'disabled data-static') : `<div class="card frame" style="--edge:#ffb347"><b style="color:#ffb347">Evolución desconocida</b><ul><li>Esta pareja crea algo nuevo.</li></ul></div>`;
      else { const tmp = '__prev' + a.uid + '_' + b.uid; IT[tmp] = f.def; preview = itemCard({id: tmp, lvl: 1, rot: 0}, 'disabled data-static'); }
    }
    const sock = (c, i) => `<button class="card frame altsock" data-m="clr" data-i="${i}" ${c ? '' : 'disabled'}>${c ? itemImg(c.id, c.lvl, 64) + `<b>${IT[c.id].name}</b>` : '<span class="dim" style="font-size:40px">+</span>'}</button>`;
    modal(`<div class="frame"><h2>Altar de fusión</h2><p class="dim">Une dos piezas distintas. Ciertas parejas evolucionan; el resto forma una amalgama con los efectos de ambas.</p>
      <div class="altar">${sock(a, 0)}<span class="fd" style="font-size:40px">+</span>${sock(b, 1)}<span class="fd" style="font-size:40px">=</span><div class="altres">${preview}</div></div>
      <div class="igrid" style="margin-top:16px">${all.map((c, i) => { const off = sel.includes(c) || sel.some(x => x.id === c.id) || sel.length >= 2, evo = sel.length === 1 && !off && !!recipeOf(sel[0], c); return `<button class="bi alt-pick${off ? ' alt-off' : ''}${evo ? ' alt-evo' : ''}" style="width:58px;height:58px" data-m="sel" data-i="${i}" ${off ? 'disabled' : ''} data-tt="${esc(IT[c.id].name)}|${esc(describe(c).join('. '))}">${itemImg(c.id, c.lvl, 48)}</button>`; }).join('')}</div>
      <div class="row" style="margin-top:16px"><button class="btn" data-m="leave">Marcharse</button><button class="btn" data-m="grim">Grimorio</button><button class="btn" data-m="gems">Joyero</button><button class="btn go" data-m="fuse" ${a && b && !blocked ? '' : 'disabled'}>Fusionar</button></div></div>`, {
      grim() { MSTACK.push({html: $('#mbox').innerHTML, h: MH}); openGrim('evo'); },
      gems() { openGemAltar(); },
      sel(i) { const c = pool()[i]; if (sel.length < 2 && !sel.includes(c) && !sel.some(x => x.id === c.id)) { sel.push(c); sfx.select(); } else sfx.deny(); render(); },
      clr(i) { sel.splice(i, 1); render(); },
      fuse() {
        if (sel.length < 2 || sel[0].id === sel[1].id || fusionResult(sel[0], sel[1]).blocked || fusionResult(sel[0], sel[1]).same) return;
        const [x, y] = sel, res = makeFused(x, y);
        let placed = false;
        for (let r = 0; r < ROWS && !placed; r++) for (let c = 0; c < COLS; c++) if (G.board[r][c] === x || G.board[r][c] === y) { if (!placed) { res.rot = G.board[r][c].rot; G.board[r][c] = res; placed = true; } else G.board[r][c] = null; }
        for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (G.board[r][c] === x || G.board[r][c] === y) G.board[r][c] = null;
        G.bag = G.bag.filter(c => c !== x && c !== y);
        if (!placed) addBag(res);
        jingle(); noise(.4, .05, 600);
        modal(`<div class="frame" style="max-width:360px;margin:auto"><h2>${IT[res.id].rarity === 'evo' ? '¡Evolución!' : IT[res.id].rarity === 'fusion' ? 'Amalgama' : 'Mejorada'}</h2><div class="cards">${itemCard(res, 'disabled data-static')}</div><button class="btn go" data-m="ok" style="margin-top:14px">Continuar</button></div>`, {ok: finishNode, close: finishNode});
      },
      leave: finishNode, close: finishNode,
    });
  };
  render();
}
// Fusión de gemas: dos iguales suman nivel; dos distintas forman una gema híbrida con ambos efectos.
function gemFuse(a, b) {
  if (a.id2 || b.id2) return {blocked: true};
  if (a.id === b.id) return {id: a.id, lvl: Math.min(3, a.lvl + b.lvl)};
  return {id: a.id, id2: b.id, lvl: Math.min(a.lvl, b.lvl)};
}
function openGemAltar() { openJewels({mode: 'arrange', title: 'Joyero', then: () => openAltar()}); }
function openWell() {
  setSong('well');
  const heal = Math.round(G.P.max * ((T() >= 4 ? .25 : .35) + .1 * (META.upg.manantial || 0))), mh = [4, 6, 9, 13, 18][AI()] + (G.act >= C.acts ? 6 * (G.act - C.acts + 1) : 0);
  modal(`<div class="frame" style="max-width:560px;margin:auto"><h2>Pozo de vida</h2><p class="dim">El agua brilla en la oscuridad.</p>
    <div class="cards">
      <button class="card frame" data-m="rest">${kk(0)}${iconImg('heart', 72, '#301414', '#e0484f')}<b>Descansar</b><ul><li>Te curas ${heal} de vida</li></ul></button>
      <button class="card frame" data-m="bless">${kk(1)}${iconImg('drop', 72, '#14202e', '#ff8fa8')}<b>Beber</b><ul><li>+${mh} vida máxima</li><li>No cura</li></ul></button>
    </div></div>`, {
    rest() { G.P.hp = Math.min(G.P.max, G.P.hp + heal); sfx.heal(); finishNode(); },
    bless() { G.P.max += mh; sfx.heal(); finishNode(); },
  });
}
const openRest = openWell;
function openForge(second) {
  setSong('forge');
  const back = () => openForge(second);
  const done = () => (!second && META.upg.forja) ? openForge(true) : finishNode();
  const gemsUp = (G.gems || []).some((g, i) => gemAt(i) && !gemAt(i).id2);
  modal(`<div class="frame" style="max-width:820px;margin:auto"><h2>Forja</h2><p class="dim">${second ? 'Segundo trabajo gracias al Yunque del campamento.' : META.upg.forja ? 'Puedes hacer dos trabajos en esta visita.' : 'El yunque aguanta un solo trabajo por visita.'}</p>
    <div class="cards">
      <button class="card frame" data-m="piece">${kk(0)}${iconImg('hammer', 72, '#14202e', '#7fb2ff')}<b>Forjar pieza</b><ul><li>Sube una pieza de nivel</li></ul></button>
      <button class="card frame" data-m="gem" ${gemsUp ? '' : 'disabled'}>${kk(1)}${iconImg('gemslot', 72, '#24142e', '#c27bff')}<b>Tallar gema</b><ul><li>${gemsUp ? 'Sube la talla de una gema, sin máximo' : 'No tienes gemas que tallar'}</li></ul></button>
      <button class="card frame" data-m="relic">${kk(2)}${iconImg('gem', 72, '#24142e', '#ffd257')}<b>Pulir reliquia</b><ul><li>Su efecto aumenta un 50%</li></ul></button>
      <button class="card frame" data-m="slot">${kk(3)}${iconImg('up', 72, '#123232', '#45d6cf')}<b>Grabar tronera</b><ul><li>Una tronera +0,5</li></ul></button>
    </div><button class="btn" data-m="leave" style="margin-top:14px">Marcharse</button></div>`, {
    piece() { pickUpgrade('Forjar pieza', done, back); },
    relic() { upgradeRelic('Pulir reliquia', done, back); },
    slot() { pickSlot('Grabar tronera', done, back); },
    gem() { openJewels({mode: 'cut', title: 'Tallar gema', then: done, cancel: back}); },
    leave: finishNode, close: finishNode,
  });
}
function openTreasure() { pickRelic('Tesoro', relicChoices(2), finishNode); }
function openEvent() {
  setSong('event');
  const ev = rnd(DATA.events);
  modal(`<div class="frame" style="max-width:560px;margin:auto">${iconImg('q', 64, '#24142e', '#c27bff')}<h2>${ev.title}</h2><p class="dim">${ev.text}</p>
    <div class="list" style="margin-top:16px">${ev.options.map((o, i) => `<button class="btn" data-m="opt" data-i="${i}" ${o.need && G.P.gold < o.need ? 'disabled' : ''}><kbd>${i + 1}</kbd> ${o.label}</button>`).join('')}</div></div>`, {
    opt(i) { applyFx(ev.options[i].fx); },
  });
}
function applyFx(fx) {
  const P = G.P;
  if (fx.gold) P.gold = Math.max(0, P.gold + fx.gold);
  if (fx.hp) P.hp = Math.max(1, P.hp + fx.hp);
  if (fx.heal) P.hp = Math.min(P.max, P.hp + fx.heal);
  if (fx.maxhp) { P.max = Math.max(10, P.max + fx.maxhp); P.hp = Math.max(1, Math.min(P.max, P.hp + Math.max(0, fx.maxhp))); }
  if (fx.relic) gainRelic(randomRelic());
  if (fx.gamble) { P.gold -= 15; if (Math.random() < .5) { P.gold += 40; toast('+40 oro'); sfx.coin(); } else { toast('Pierdes'); sfx.deny(); } }
  if (fx.upgradeRandom) { const l = owned().filter(c => c.lvl < 3); if (l.length) { const c = rnd(l); c.lvl++; toast(`${IT[c.id].name} nivel ${c.lvl}`); } }
  if (fx.epic) addBag(mk(rnd(pool('epic')).id));
  if (fx.item) addBag(mk(fx.item));
  hud();
  if (fx.slotUp) return pickSlot('Mecanismo', finishNode);
  if (fx.gem) return chooseGem('Veta cristalina', finishNode);
  if (fx.upgrade) return pickUpgrade('Forja', finishNode);
  finishNode();
}

