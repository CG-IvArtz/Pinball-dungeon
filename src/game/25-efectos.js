// ---------- Efectos ----------
// Presupuesto de textos: en tiros enormes, los textos pequeños se descartan para que no se amontonen ni frenen el juego.
let floatBudget = 4;
function float(x, y, txt, col = '#fff', size = 20) {
  if (size <= 30 && CB && CB.mode === 'shot') { if (floatBudget <= 0 || floats.length >= 45 || busyShot()) return; floatBudget--; }
  txt = String(txt).replace(/\d+(?:\.\d+)?(?:e[+-]?\d+)?/gi, m => { const v = +m; return v >= 1e6 ? bigN(v) : m; }); floats.push({x, y, txt, col, size, life: 1, s: 1.5}); if (floats.length > C.maxFloats) floats.splice(0, floats.length - C.maxFloats); }
function burst(x, y, col, n) { if (CB && CB.mode === 'shot' && busyShot()) n = Math.min(n, 3); n = Math.min(n, C.maxParticles - parts.length); for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, s = 60 + Math.random() * 180; parts.push({x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: .5 + Math.random() * .4, col, sz: 2 + Math.random() * 3}); } }

