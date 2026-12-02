// ---------- Selección de personaje (amenaza por héroe, como la Ascensión de StS o las apuestas de Balatro) ----------
const THREATS = [
  {n: 'Senda', c: '#d8cfc0'}, {n: 'Acecho', c: '#e0484f'}, {n: 'Hostilidad', c: '#ff9a3c'},
  {n: 'Codicia', c: '#ffd257'}, {n: 'Agotamiento', c: '#4fa3ff'}, {n: 'Pesadilla', c: '#c27bff'}];
const tmaxOf = id => { const st = cstat(id); if (st.tmax == null) st.tmax = st.threats.length ? Math.min(5, Math.max(...st.threats) + 1) : 0; return st.tmax; };
const tselOf = id => { const st = cstat(id), m = tmaxOf(id); if (st.tsel == null || st.tsel > m) st.tsel = m; return st.tsel; };
const tBest = id => { const t = cstat(id).threats; return t.length ? Math.max(...t) : -1; };
const sticker = (t, px = 22) => `<i class="stk" style="--sc:${THREATS[t].c};width:${px}px;height:${px}px" data-tt="Amenaza ${t} superada|${THREATS[t].n}">${iconImg('skull', px, '#120a10', THREATS[t].c)}</i>`;
const bigPortrait = (id, px) => `<img class="bigp" src="${canvasURL('hero' + id, px, (g, p) => { g.translate(p / 2, p * .97); drawHero(g, CH[id], p / 25.5); })}" width="${px}" height="${px}" alt="">`;
function goChars() {
  show('sChars'); setSong('chars');
  if (!CH[selChar]) selChar = 'exploradora';
  const c = CH[selChar], open = META.chars.includes(c.id), st = cstat(c.id), tm = tmaxOf(c.id), ts = tselOf(c.id), ord = DATA.chars.map(x => x.id), ix = ord.indexOf(c.id);
  const ch = chalOf('char:' + c.id);
  const roster = DATA.chars.map(x => {
    const op = META.chars.includes(x.id), tb = tBest(x.id);
    return `<button class="rtile ${x.id === c.id ? 'sel' : ''} ${op ? '' : 'lock'}" data-sel="${x.id}" style="--cc:${x.color}" data-tt="${esc(op ? x.name : '???')}|${esc(op ? x.passive : 'Bloqueado')}"><img src="${canvasURL('rp' + x.id, 64, (g, p) => { g.translate(p / 2, p / 2); drawPortrait(g, CH[x.id], p / 2, false); })}" width="64" height="64" alt="">${tb >= 0 ? sticker(tb, 22) : ''}${op ? '' : `<span class="rlock">${ico('lock', 16, '#8a7a80')}</span>`}</button>`;
  }).join('');
  const ladder = THREATS.map((T, t) => {
    const lock = t > tm, won = st.threats.includes(t), on = t === ts;
    const txt = t === 0 ? 'Sin modificadores.' : DATA.threats[t];
    return `<button class="tstep ${on ? 'on' : ''} ${lock ? 'lock' : ''}" data-ts="${t}" ${lock || !open ? 'disabled' : ''} style="--sc:${T.c}">
      <span class="tnum">${lock ? ico('lock', 14, '#8a7a80') : t}</span><span class="tbody"><b>${T.n}</b><small>${lock ? `Gana en amenaza ${t - 1} para desbloquearla` : txt + (t > 1 ? ' <em>+ anteriores</em>' : '')}</small></span>${won ? sticker(t, 26) : ''}</button>`;
  }).join('');
  const stats = [['Partidas', st.runs], ['Victorias', st.wins], ['Más lejos', st.bestAct ? `Acto ${Math.min(st.bestAct, C.acts)}${st.bestLoop ? ` · ∞${st.bestLoop}` : ''}` : '—'], ['Mayor golpe', st.maxHit ? bigN(st.maxHit) : '—']];
  $('#charList').innerHTML = `<div class="csel" style="--cc:${c.color};--tc:${THREATS[ts].c}">
    <div class="cstage ${open ? '' : 'locked'}">
      <div class="arch"></div><div class="glow"></div>${Array.from({length: 14}, (_, i) => `<i class="ember" style="--x:${(i * 37) % 100}%;--d:${4 + (i * 13) % 6}s;--dl:${-(i * 7) % 9}s"></i>`).join('')}
      <button class="cnav l" data-nav="-1" aria-label="Anterior">‹</button><button class="cnav r" data-nav="1" aria-label="Siguiente">›</button>
      <div class="hero">${bigPortrait(c.id, 300)}<div class="floor"></div></div>
      <div class="cname"><h2>${open ? c.name : '???'}</h2>${open ? `<span class="hp">♥ ${c.hp}</span>` : ''}</div>
      ${tBest(c.id) >= 0 ? `<div class="stkrow">${st.threats.slice().sort((a, b) => a - b).map(t => sticker(t, 30)).join('')}</div>` : ''}
    </div>
    <div class="cinfo frame">
      ${open ? `<div class="cf-sec"><span class="cf-lab">Habilidad</span><p class="cf-pas">${rich(c.passive)}</p></div>
      <div class="cf-sec"><span class="cf-lab">Equipo inicial</span><div class="cf-slots">${c.start.map(id => `<span class="cf-slot" data-tt="${esc(IT[id].name)}|${esc(describe({id, lvl: 1, rot: 0}).join('. '))}">${itemImg(id, 1, 50)}</span>`).join('')}</div></div>
      <div class="cf-sec"><span class="cf-lab">Amenaza</span>
        <div class="cf-stakes">${THREATS.map((T, t) => { const lock = t > tm, won = st.threats.includes(t); return `<button class="stake ${t === ts ? 'on' : ''} ${lock ? 'lock' : ''}" data-ts="${t}" ${lock ? 'disabled' : ''} style="--sc:${T.c}" data-tt="Amenaza ${t} · ${T.n}|${lock ? `Gana con ${c.name} en amenaza ${t - 1} para desbloquearla.` : t ? esc(DATA.threats[t]) : 'Sin modificadores.'}">${lock ? ico('lock', 18, '#6f5f66') : iconImg('skull', 34, null, null, T.c)}${won ? `<i class="won">${ico('check', 12, '#1a0f15')}</i>` : ''}</button>`; }).join('')}</div>
        <div class="cf-tinfo" style="--sc:${THREATS[ts].c}"><b>${ts} · ${THREATS[ts].n}</b><span>${ts ? DATA.threats[ts] : 'Sin modificadores. La mazmorra tal cual.'}</span>${ts > 1 ? `<small>Incluye además: ${THREATS.slice(1, ts).map((T, i) => `<em style="color:${T.c}">${T.n}</em>`).join(' · ')}</small>` : ''}</div>
      </div>
      <div class="cf-stats">${[['scroll', 'Partidas', st.runs], ['crown', 'Victorias', st.wins], ['up', 'Más lejos', st.bestAct ? `Acto ${Math.min(st.bestAct, C.acts)}${st.bestLoop ? ` · ∞${st.bestLoop}` : ''}` : '—'], ['sword', 'Mayor golpe', st.maxHit ? bigN(st.maxHit) : '—']].map(([i, k, v]) => `<div>${ico(i, 18, '#a8968a')}<span><small>${k}</small><b>${v}</b></span></div>`).join('')}</div>
      <button class="btn go embark" data-char="${c.id}">Embarcar${ts ? ` <span class="ethreat" style="--sc:${THREATS[ts].c}">${iconImg('skull', 20, null, null, THREATS[ts].c)} ${ts}</span>` : ''}</button>`
      : `<div class="lockbox"><b>${ico('lock', 22, '#c9a8ff')} Héroe bloqueado</b>${ch ? `<p>Se desbloquea con el desafío <b>${ch.name}</b>:</p><p class="dim">${ch.text}</p>` : ''}<div class="cf-sec"><span class="cf-lab">Habilidad</span><p class="cf-pas" style="opacity:.75">${rich(c.passive)}</p></div></div>`}
    </div>
    <div class="roster">${roster}</div>
  </div>`;
}
function charKey(k) {
  const ord = DATA.chars.map(x => x.id), ix = ord.indexOf(selChar);
  if (k === 'ArrowLeft' || k === 'ArrowRight') { selChar = ord[(ix + (k === 'ArrowLeft' ? -1 : 1) + ord.length) % ord.length]; sfx.ui(); goChars(); return true; }
  if ((k === 'ArrowUp' || k === 'ArrowDown') && META.chars.includes(selChar)) { const st = cstat(selChar); st.tsel = Math.max(0, Math.min(tmaxOf(selChar), tselOf(selChar) + (k === 'ArrowUp' ? 1 : -1))); saveMeta(); sfx.target(); goChars(); return true; }
  if (k === 'Enter') { const b = $('#charList .embark'); if (b) { b.click(); return true; } }
  return false;
}
$('#charList').addEventListener('click', e => {
  audio();
  const sl = e.target.closest('[data-sel]'); if (sl) { selChar = sl.dataset.sel; sfx.ui(); return goChars(); }
  const nv = e.target.closest('[data-nav]'); if (nv) { const ord = DATA.chars.map(x => x.id); selChar = ord[(ord.indexOf(selChar) + +nv.dataset.nav + ord.length) % ord.length]; sfx.ui(); return goChars(); }
  const tb = e.target.closest('[data-ts]'); if (tb && !tb.disabled) { cstat(selChar).tsel = +tb.dataset.ts; saveMeta(); sfx.target(); return goChars(); }
  const s = e.target.closest('[data-char]');
  if (s) {
    META.threat = tselOf(s.dataset.char); saveMeta();
    if (!META.tutDone) return modal(`<div class="frame" style="max-width:460px;margin:auto"><h2>¿Primera vez?</h2><p class="dim">Una partida guiada con la Exploradora: colocar piezas, cadenas, lanzar, botín y fusiones, paso a paso. Puedes saltarla cuando quieras.</p><div class="row" style="margin-top:16px"><button class="btn" data-m="no">Ya sé jugar</button><button class="btn go" data-m="yes">Partida guiada</button></div></div>`, {
      yes() { closeModal(); newRun('exploradora', true); }, no() { closeModal(); META.tutDone = true; saveMeta(); newRun(s.dataset.char); },
    });
    return newRun(s.dataset.char);
  }
  const u = e.target.closest('[data-unlock]'); if (!u || u.disabled) return;
  const c = CH[u.dataset.unlock];
  if (META.souls >= c.cost) { META.souls -= c.cost; META.chars.push(c.id); saveMeta(); jingle(); goChars(); }
});
const campLv = c => META.upg[c.id] || 0;
