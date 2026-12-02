const $ = s => document.querySelector(s);
const DATA = GAME_DATA;
const C = DATA.config, KW = DATA.keywords;
const IT = Object.fromEntries(DATA.items.map(i => [i.id, i]));
const EN = Object.fromEntries(DATA.enemies.map(e => [e.id, e]));
const RL = Object.fromEntries(DATA.relics.map(r => [r.id, r]));
const CH = Object.fromEntries(DATA.chars.map(c => [c.id, c]));
const RAR = {fusion:'Amalgama', starter:'Básico', curse:'Maldición', common:'Común', rare:'Raro', epic:'Épico', legendary:'Legendario', evo:'Evolución'};
const RCOL = {fusion:'#e070ff', starter:'#8f8378', curse:'#8a2230', common:'#c9c1b6', rare:'#4fa3ff', epic:'#c27bff', legendary:'#ffd257', evo:'#ffb347'};
const PRICE = {fusion:30, common:5, rare:12, epic:26, legendary:48, evo:65, starter:3, curse:0};
const DIRS = [[0,-1],[1,0],[0,1],[-1,0],[1,-1],[1,1],[-1,1],[-1,-1]], DIRN = C.offsetGrid ? ['arriba-derecha','derecha','abajo-derecha','abajo-izquierda','izquierda','arriba-izquierda'] : ['arriba','derecha','abajo','izquierda','arriba-derecha','abajo-derecha','abajo-izquierda','arriba-izquierda'];
// Vecino en una dirección. Con la rejilla desfasada (pachinko) hay 6 vecinos, como un hexágono:
// 0 arriba-derecha, 1 derecha, 2 abajo-derecha, 3 abajo-izquierda, 4 izquierda, 5 arriba-izquierda.
const HEX = [0, 2, 3, 5, 1, 2, 4, 5]; // dirección clásica → dirección hexagonal
const NDIR = () => C.offsetGrid ? 6 : 8;
function step(c, r, dir) {
  if (!C.offsetGrid) return [c + DIRS[dir][0], r + DIRS[dir][1]];
  const ev = r % 2 === 0; // filas pares desplazadas media casilla a la derecha
  switch (dir) {
    case 0: return [ev ? c + 1 : c, r - 1]; case 1: return [c + 1, r];
    case 2: return [ev ? c + 1 : c, r + 1]; case 3: return [ev ? c : c - 1, r + 1];
    case 4: return [c - 1, r]; default: return [ev ? c : c - 1, r - 1];
  }
}
const LVF = [1, 1.5, 2.2];
const FD = '"Lilita One", system-ui, sans-serif';
const DPR = Math.min(3, Math.max(1, window.devicePixelRatio || 1));
const W = 980, H = 510, COLS = C.cols, ROWS = C.rows, SW = 510;
const GX = 556, GY = 46, CELL = 380 / COLS, IR = C.offsetGrid ? 14 : 18, BR = 6.5, PINR = C.offsetGrid ? 3 : 3.5;
// Rejilla hexagonal (hexágonos con punta arriba): HW ancho, HR radio, HS separación entre filas.
const HX = 544, HW = 404 / (COLS + .5), HR = HW / Math.sqrt(3), HS = HR * 1.5, HY = GY + HR + HS / 2;
const LX = 746, LY = 26, CEIL = 16, WL = 540, WR = 952, FLOOR_Y = 436, SLOT_Y = 438;
const PX = 96, PY = 292, GROUND = 360;

const sleep = ms => new Promise(r => setTimeout(r, ms)); // la velocidad del juego solo afecta a la mesa
const bigN = n => { if (!isFinite(n) || n >= Number.MAX_VALUE) return '∞'; n = Math.round(n); const a = Math.abs(n); if (a >= 1e9) { const e = Math.floor(Math.log10(a)); return fmt(+(n / Math.pow(10, e)).toFixed(3)) + 'e' + e; } if (a >= 1e6) return fmt(+(n / 1e6).toFixed(a >= 1e7 ? 1 : 2)) + ' M'; if (a < 1e4) return String(n); const s = String(a); let o = ''; for (let i = 0; i < s.length; i++) { if (i && (s.length - i) % 3 === 0) o += '.'; o += s[i]; } return (n < 0 ? '-' : '') + o; };
const fmt = n => String(+(+n).toFixed(2)).replace('.', ',');
const rnd = a => a[Math.floor(Math.random() * a.length)];
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

