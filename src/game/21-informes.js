// ---------- Datos de partidas (para balancear) ----------
// Versión del juego: se sube en cada publicación y viaja con cada informe de partida.
const GAME_VERSION = '0.66';
const GAME_BUILD = '2026-12-02 · enemigos pintados: tandas 1 a 3 ; pies anclados al suelo y tamaños ajustados; modo móvil: combate, menús y ventanas adaptados';
document.getElementById('tVer').textContent = `v${GAME_VERSION}` + (document.documentElement.classList.contains('mob') ? ` · ${innerWidth}×${innerHeight} · vh ${getComputedStyle(document.documentElement).getPropertyValue('--vh')}` : '');
let lastReport = null;
function reportText() {
  if (!lastReport) return '';
  const r = lastReport;
  return `=== INFORME PINBALL DE MAZMORRA · v${r.ver} ===\n${CH[r.char] ? CH[r.char].name : r.char} · Amenaza ${r.threat} · ${r.won ? 'VICTORIA' : 'DERROTA'} · Acto ${r.act}${r.endless ? ' (infinito)' : ''} · ${new Date(r.t).toLocaleString('es-ES')}\n` + JSON.stringify(r);
}
async function copyReport(btn) {
  const txt = reportText(); let ok = false;
  try { await navigator.clipboard.writeText(txt); ok = true; } catch (e) {}
  if (!ok) { const ta = document.createElement('textarea'); ta.value = txt; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select(); try { ok = document.execCommand('copy'); } catch (e) {} ta.remove(); }
  if (ok) { btn.textContent = '¡Informe copiado!'; btn.classList.add('go'); sfx.ui(); }
  else modal(`<div class="frame" style="max-width:720px;margin:auto"><h2>Informe de la partida</h2><p class="dim">Selecciona todo el texto y cópialo.</p><textarea readonly style="width:100%;height:320px;background:#0c060a;color:#d8cfc0">${esc(txt)}</textarea><button class="btn go" data-m="close" style="margin-top:10px">Cerrar</button></div>`, {close: closeModal});
}
function runRecord(won) {
  if (G.stats.maxHit == null) G.stats.maxHit = Number.MAX_VALUE;
  const nm = c => IT[c.id] && IT[c.id].rarity === 'fusion' ? `${IT[c.id].name} (amalgama)` : c.id;
  const cells = []; for (const row of G.board) for (const c of row) if (c && IT[c.id] && IT[c.id].rarity !== 'curse') cells.push(nm(c) + ':' + c.lvl);
  const clogTxt = (G.clog || []).map(x => `${x.k === 'head' ? '## ' : ''}[c${x.c} t${x.t}] ${String(x.s).replace(/<[^>]+>/g, '')}`);
  return {v: 1, ver: GAME_VERSION, build: GAME_BUILD, t: Date.now(), char: G.char, threat: G.threat, won: !!won, endless: !!G.endless, act: G.act + 1, row: G.row || 0,
    fights: G.stats.fights, kills: G.stats.kills, elites: G.stats.elites || 0, bosses: G.stats.bosses || 0, maxHit: G.stats.maxHit, maxCombo: G.stats.maxCombo,
    hp: Math.max(0, G.P.hp), maxHp: G.P.max, gold: G.P.gold, souls: soulsRun(), relics: G.P.relics.map(id => id + ':' + RLV(id)), stash: G.P.rbag || [],
    board: cells, bag: G.bag.map(c => c.id + ':' + c.lvl), gems: (G.gems || []).map((g, i) => gemAt(i) ? gemAt(i).id + ':' + gemAt(i).lvl : null), slots: G.slots,
    death: !won && CB ? {enemies: CB.enemies.map(e => e.d.id), kind: CB.kind, turn: CB.turn} : null, log: (G.log || []).slice(-400), clog: clogTxt, stats: G.stats, souls_by: G.sl || {}, hits: G.hits || [], seed: G.seed || null, relicStats: G.rsLast || null};
}
async function sendRun(rec) {
  if (OPT.telemetry === false) return;
  META.runlog = META.runlog || []; META.runlog.push(rec); if (META.runlog.length > 80) META.runlog.splice(0, META.runlog.length - 80); saveMeta();
  try {
    if (!window.claude || !claude.use) return;
    const db = await claude.use('db'), user = await claude.use('user'); if (!db || !user) return;
    const id = await user.id(); if (!id) return;
    await db.collection('telemetry/' + id + '/runs').doc(rec.t + '-' + Math.random().toString(36).slice(2, 7)).set(rec);
    META.teleN = (META.teleN || 0) + 1; saveMeta();
    await db.doc('telemetry/' + id).set({runs: META.teleN, last: rec.t});
  } catch (e) {}
}

