// ---------- Pantalla de fin de partida ----------
// Referencias: Isaac/Gungeon (quién te mató), Spelunky/StS/Peglin (recorrido), Backpack Hero/RoR2 (tu build), Balatro/Dead Cells (números grandes), StS (desglose de puntuación).
function endKiller(won) {
  if (!CB || !CB.enemies || !CB.enemies.length) { const bid = won && (DATA.acts[AI(Math.min(G.act, C.acts - 1))].boss || []).find(x => EN[x] && EN[x].boss); return bid ? {id: bid, others: [], kind: 'boss', turn: 0} : null; }
  const es = CB.enemies, dmg = {};
  for (const h of (G.hits || []).slice(-12)) for (const e of es) if (String(h.s).startsWith(e.d.name)) dmg[e.d.id] = (dmg[e.d.id] || 0) + (h.d || 0);
  const pick = won ? es.find(e => e.d.boss) || es[0] : [...es].sort((a, b) => (dmg[b.d.id] || 0) - (dmg[a.d.id] || 0) || (b.d.boss ? 1 : 0) - (a.d.boss ? 1 : 0))[0];
  const others = [...new Set(es.filter(e => e !== pick).map(e => e.d.id))];
  return {id: pick.d.id, others, kind: CB.kind, turn: CB.turn};
}
function endTrail(won) {
  let tr = G.trail;
  if (!tr || !tr.length) tr = (G.log || []).map(l => ({a: (l.a || 1) - 1, t: l.k}));
  let h = '', last = -1;
  tr.forEach((n, i) => {
    if (n.a !== last) { h += `<span class="et-act fd">${n.a >= C.acts ? '∞' + (n.a - C.acts + 1) : 'A' + (n.a + 1)}</span>`; last = n.a; }
    const t = NT[n.t] || NT.combat, end = i === tr.length - 1;
    h += `<span class="et-n${end ? (won ? ' win' : ' dead') : ''}" style="--d:${i * 28}ms" data-tt="${esc(t.n)}|${n.a >= C.acts ? 'Infinito' : 'Acto ' + (n.a + 1)}">${iconImg(end && !won ? 'skull' : t.icon, 30, '#1c1118', end ? (won ? '#ffd257' : '#e0484f') : t.col, end && !won ? '#e0484f' : undefined)}</span>`;
  });
  return h;
}
function endBoard() {
  let h = '';
  for (let r = 0; r < ROWS; r++) {
    h += `<div class="eb-row${C.offsetGrid && r % 2 === 0 ? ' off' : ''}">`;
    for (let c = 0; c < COLS; c++) { const cl = G.board[r][c]; h += cl && IT[cl.id] ? `<span class="eb-c full" style="--rc:${RCOL[IT[cl.id].rarity] || '#6e4a5c'}" data-tt="${esc(IT[cl.id].name)}${cl.lvl > 1 ? ' · nivel ' + cl.lvl : ''}|${esc(describe(cl).join('. '))}">${itemImg(cl.id, cl.lvl, 40)}</span>` : '<span class="eb-c"></span>'; }
    h += '</div>';
  }
  return h;
}
function endScreenHTML(won, unlock, souls, mul) {
  const k = endKiller(won), st = G.stats, ch = CH[G.char];
  const actTxt = G.endless ? actLabel() : `Acto ${Math.min(G.act, C.acts - 1) + 1} · ${DATA.acts[AI(Math.min(G.act, G.endless ? G.act : C.acts - 1))].name}`;
  const kindTxt = {boss: 'Guardián', elite: 'Élite', combat: 'Combate'};
  const fate = won
    ? `<div class="ef-lbl">Venciste a</div>${k ? `<div class="ef-foe">${enemyImg(k.id, 96)}</div><div class="ef-name fd">${esc(EN[k.id].name)}</div>` : ''}`
    : k ? `<div class="ef-lbl">Derrotado por</div><div class="ef-foe">${enemyImg(k.id, 104)}</div><div class="ef-name fd">${esc(EN[k.id].name)}</div><div class="ef-sub">${kindTxt[k.kind] || ''} · turno ${k.turn}</div>${k.others.length ? `<div class="ef-mates"><span>junto a</span>${k.others.slice(0, 3).map(id => `<span data-tt="${esc(EN[id].name)}|Estaba en el combate">${enemyImg(id, 40)}</span>`).join('')}</div>` : ''}` : '<div class="ef-lbl">Has caído</div>';
  const tiles = [
    ['Mayor golpe', bigN(st.maxHit), 'gold', true], ['Mayor combo', bigN(st.maxCombo || 0), 'magic'],
    ['Enemigos', st.kills || 0], ['Élites', st.elites || 0], ['Guardianes', st.bosses || 0], ['Críticos', bigN(st.crits || 0)],
    ...[['burn', 'Quemadura'], ['poison', 'Veneno'], ['heal', 'Curación'], ['blocked', 'Bloqueado']].filter(([x]) => st[x] > 0).sort((a, b) => st[b[0]] - st[a[0]]).slice(0, 2).map(([x, n]) => [n, bigN(st[x])]),
    ['Oro máximo', st.maxGold || G.P.gold || 0, 'gold'],
  ].filter(t => t[3] || t[1] !== 0).slice(0, 9);
  const sl = Object.entries(G.sl || {}).filter(([, v]) => v);
  const rel = G.P.relics.map(id => { const r = RL[id]; return r ? `<span class="eb-rel" data-tt="${esc(r.name)}|${esc(String(r.text).replace(/<[^>]+>/g, ''))}">${iconImg(r.icon, 36, '#36222c', RRC[r.rar])}</span>` : ''; }).join('');
  const gems = (G.gems || []).map((g0, i) => { const g = gemAt(i); return g && DATA.gems[g.id] ? `<span class="eb-rel" data-tt="${esc(DATA.gems[g.id].name)}|${esc(DATA.gems[g.id].text.replace('{v}', DATA.gems[g.id].vals[g.lvl - 1]))}">${gemImg(g.id, 30)}</span>` : ''; }).join('');
  return `<div class="end ${won ? 'won' : 'lost'}">
    <div class="end-head"><h2 class="end-title fd">${won ? 'Victoria' : G.endless ? 'Fin del infinito' : 'Derrota'}</h2>
      <div class="end-sub">${portraitImg(G.char, 30)}<b>${esc(ch.name)}</b><span>${esc(actTxt)}</span>${G.threat ? `<span class="end-thr">Amenaza ${G.threat}</span>` : ''}</div></div>
    <div class="end-trail">${endTrail(won)}</div>
    <div class="end-grid">
      <div class="end-card end-fate">${fate}<div class="ef-hero">${bigPortrait(G.char, 120)}</div></div>
      <div class="end-card end-build"><div class="ec-h">Tu mesa</div><div class="eb-board">${endBoard()}</div>${rel ? `<div class="ec-h sm">Reliquias</div><div class="eb-rels">${rel}</div>` : ''}${gems ? `<div class="ec-h sm">Gemas</div><div class="eb-rels">${gems}</div>` : ''}</div>
      <div class="end-card end-stats"><div class="ec-h">La partida</div><div class="es-tiles">${tiles.map(([n, v, c, big], i) => `<div class="es-t${big ? ' big' : ''}" style="--d:${300 + i * 70}ms${c ? `;--c:var(--${c})` : ''}"><b class="fd">${v}</b><span>${n}</span></div>`).join('')}</div></div>
    </div>
    <div class="end-souls"><div class="esl-rows">${sl.map(([kk, v], i) => `<div class="esl" style="--d:${900 + i * 120}ms"><span>${SOUL_LBL[kk] || kk}</span><b class="fd">+${v}</b></div>`).join('')}${mul > 1 ? `<div class="esl" style="--d:${900 + sl.length * 120}ms"><span>Amenaza y cuenco</span><b class="fd">×${fmt(+mul.toFixed(2))}</b></div>` : ''}</div>
      <div class="esl-tot"><span>Almas</span><b class="fd" data-count="${souls}">+0</b></div></div>
    ${unlock}
    <div class="row end-btns"><button class="btn" id="bCopyRep" data-tt="Copiar informe|Copia toda la información de la partida (versión, mesa, reliquias, registro de combate…) para enviársela al desarrollador.">${ico('scroll', 18)} Copiar informe</button><button class="btn" data-go="camp">Campamento</button><button class="btn go" data-go="chars">Otra partida</button></div></div>`;
}
function endCountUp() {
  const el = document.querySelector('#endBox [data-count]'); if (!el) return;
  const to = +el.dataset.count, t0 = performance.now() + 900, dur = 900;
  const step = now => { const p = Math.max(0, Math.min(1, (now - t0) / dur)), e = 1 - Math.pow(1 - p, 3); el.textContent = '+' + Math.round(to * e); if (p < 1 && el.isConnected) requestAnimationFrame(step); else if (p >= 1 && to > 0) { el.classList.add('pop'); if (typeof sfx !== 'undefined' && sfx.coin) sfx.coin(); } };
  requestAnimationFrame(step);
}
function endRun(won) {
  if (!won && CB && CB.mode !== 'won') clog('Has caído', '#ff6b6b', 'end');
  closeModal(); clearRun(); coachHide();
  if (G.stats.maxHit == null) G.stats.maxHit = Number.MAX_VALUE;
  if (META.stats && META.stats.maxHit == null) META.stats.maxHit = Number.MAX_VALUE;
  const reached = G.act * 10 + (G.pos ? G.map.nodes[G.pos].r + 1 : 0);
  if (G.endless) META.bestLoop = Math.max(META.bestLoop || 0, G.act - C.acts + 1);
  { const st = cstat(G.char); st.bestAct = Math.max(st.bestAct, G.act + 1); if (G.endless) st.bestLoop = Math.max(st.bestLoop, G.act - C.acts + 1); st.maxHit = Math.max(st.maxHit, G.stats.maxHit); }
  if (won) addSouls('victory', 20);
  { const rec = runRecord(won); lastReport = rec; if (G.tut < 0) sendRun(rec); }
  addSouls('record', Math.min(40, Math.floor(Math.log10(G.stats.maxHit + 1) * 2)));
  const base = soulsRun(), mul = soulMul();
  let souls = Math.round(base * mul);
  META.souls += souls; META.best = Math.max(META.best, reached);
  const ms = META.stats = META.stats || {}; ms.kills = (ms.kills || 0) + G.stats.kills; ms.bosses = (ms.bosses || 0) + (G.stats.bosses || 0); ms.elites = (ms.elites || 0) + (G.stats.elites || 0); ms.maxHit = Math.max(ms.maxHit || 0, G.stats.maxHit); ms.maxCombo = Math.max(ms.maxCombo || 0, G.stats.maxCombo);
  for (const k of ['crits', 'poison', 'burn', 'heal', 'runes', 'stuns', 'frozen', 'vuln', 'blocked']) ms[k] = Math.min(1e300, (ms[k] || 0) + (G.stats[k] || 0)); ms.maxGold = Math.max(ms.maxGold || 0, G.stats.maxGold || 0);
  ms.rb = ms.rb || {}; for (const k of ['crits', 'poison', 'burn', 'heal', 'runes', 'stuns', 'frozen', 'vuln', 'blocked']) ms.rb[k] = Math.max(ms.rb[k] || 0, Math.min(1e300, G.stats[k] || 0));
  ms.bk = ms.bk || {}; for (const [k, v] of Object.entries(G.stats.bk || {})) ms.bk[k] = (ms.bk[k] || 0) + v;
  for (const k of ['flawless', 'eliteOne', 'oneTurn']) ms[k] = (ms[k] || 0) + (G.stats[k] || 0);
  G.agg = true;
  let unlock = '';
  if (won && !G.winRec) { const firstW = cstat(G.char).wins === 0; unlock = recordWin(); if (firstW) unlock += `<p class="fd" style="color:var(--magic);font-size:24px">Modo infinito desbloqueado con ${CH[G.char].name}</p>`; }
  if (G.endless) unlock += `<p class="fd" style="color:var(--gold);font-size:26px">Modo infinito · llegaste a ${actLabel()}</p>`;
  if (G.tut >= 0) META.tutDone = true;
  saveMeta();
  checkChallenges(true);
  { const L = (G.chalRun || []).map(id => DATA.challenges.find(c => c.id === id)).filter(Boolean);
    if (L.length) unlock += `<div class="endchal"><b>Desafíos completados en esta partida</b>${L.map(c => { const u = chalUnl(c)[0]; return `<div class="ecrow">${u ? `<span data-tt="${unlTT(u)}">${unlIcon(u, 40)}</span>` : iconImg('crown', 40, '#1a1018', '#ffd257')}<div><b>${esc(c.name)}</b><small class="dim">${esc(c.text)}${u ? ` · desbloquea <span style="color:var(--gold)">${esc(u.x.name)}</span>` : ''}</small></div></div>`; }).join('')}</div>`; }
  { const n = chalClaimable().length; if (n) unlock += `<p class="fd" style="color:var(--gold);font-size:24px">${n === 1 ? 'Tienes un desafío' : `Tienes ${n} desafíos`} por reclamar en el campamento</p>`; }
  show('sEnd'); setSong(won ? 'victory' : 'defeat');
  $('#endBox').innerHTML = endScreenHTML(won, unlock, souls, mul);
  endCountUp();
  $('#bCopyRep').onclick = e => copyReport(e.currentTarget);
  G = null; CB = null;
}

