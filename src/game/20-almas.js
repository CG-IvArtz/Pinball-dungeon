// ---------- Almas ----------
const SOUL_LBL = {kills: 'Enemigos derrotados', elites: 'Élites', bosses: 'Guardianes', acts: 'Actos superados', endless: 'Modo infinito', victory: 'Victoria', record: 'Mayor golpe'};
function addSouls(k, v, x, y) {
  if (!G || !v) return; if (G.act >= C.acts && k !== 'victory' && k !== 'record') v = Math.max(1, Math.round(v * C.endlessSoulMul)); G.sl = G.sl || {}; G.sl[k] = (G.sl[k] || 0) + v;
  if (x != null) float(x, y, `+${v} ${v === 1 ? 'alma' : 'almas'}`, '#c27bff', 20);
  const el = $('#hSouls'); if (el) el.textContent = soulsRun();
}
const soulsRun = () => Object.values((G && G.sl) || {}).reduce((a, b) => a + b, 0);
const soulMul = () => (1 + .25 * (G ? G.threat : 0)) * (1 + .15 * (META.upg.almas || 0));
