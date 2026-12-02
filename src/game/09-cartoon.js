// ---------- Estilo cartoon: tinta, escenario y héroes ----------
const INK = '#1f1026';
const ol = (g, w = 4, c = INK) => { g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = w; g.strokeStyle = c; g.stroke(); };
const hash01 = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const mixC = (a, b, k) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
// Pared de ladrillos redondeados con mortero
function toonWall(g, x0, y0, w, h, th, seed = 0) {
  const brick = th.brick || '#6b4a80', mortar = th.mortar || '#3a2450';
  g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip();
  g.fillStyle = mortar; g.fillRect(x0, y0, w, h);
  const bw = 62, bh = 32;
  for (let r = 0; r * bh < h + bh; r++) for (let c = -1; c * bw < w + bw; c++) {
    const x = x0 + c * bw + (r % 2 ? bw / 2 : 0) + 3, y = y0 + r * bh + 3, k = hash01(r * 31 + c * 7 + seed);
    const col = mixC(brick, k > .5 ? '#ffffff' : '#000000', Math.abs(k - .5) * .22);
    g.fillStyle = col; g.beginPath(); g.roundRect(x, y, bw - 6, bh - 6, 7); g.fill();
    g.fillStyle = '#ffffff1a'; g.beginPath(); g.roundRect(x + 3, y + 2, bw - 12, 5, 3); g.fill();
    g.fillStyle = '#0000002a'; g.beginPath(); g.roundRect(x + 2, y + bh - 12, bw - 10, 4, 2); g.fill();
    if (k > .86) { g.strokeStyle = '#00000030'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + 12, y + 6); g.lineTo(x + 20, y + 14); g.lineTo(x + 16, y + 20); g.stroke(); }
  }
  g.restore();
}
function toonTorch(g, tx, ty, col, t) {
  const fl = 1 + Math.sin(t * 13 + tx) * .08 + Math.sin(t * 7.3 + tx) * .06;
  const lg = g.createRadialGradient(tx, ty - 8, 4, tx, ty - 8, 120 * fl); lg.addColorStop(0, col + '66'); lg.addColorStop(1, col + '00');
  g.fillStyle = lg; g.fillRect(tx - 130, ty - 140, 260, 260);
  // soporte
  g.beginPath(); g.moveTo(tx - 3, ty + 10); g.lineTo(tx + 3, ty + 10); g.lineTo(tx + 4, ty + 46); g.lineTo(tx - 4, ty + 46); g.closePath(); g.fillStyle = '#4a3040'; g.fill(); ol(g, 3);
  g.beginPath(); g.moveTo(tx - 15, ty - 2); g.lineTo(tx + 15, ty - 2); g.lineTo(tx + 10, ty + 14); g.lineTo(tx - 10, ty + 14); g.closePath(); g.fillStyle = '#6a4a5a'; g.fill(); ol(g, 3);
  g.fillStyle = '#ffffff22'; g.fillRect(tx - 12, ty, 22, 3);
  // llama
  const fx = Math.sin(t * 9 + tx) * 2;
  const flame = (s, c) => { g.beginPath(); g.moveTo(tx, ty + 2); g.bezierCurveTo(tx - 15 * s, ty - 2, tx - 10 * s, ty - 24 * s, tx + fx, ty - 40 * s * fl); g.bezierCurveTo(tx + 10 * s, ty - 24 * s, tx + 15 * s, ty - 2, tx, ty + 2); g.closePath(); g.fillStyle = c; g.fill(); };
  flame(1, col); ol(g, 3); flame(.62, '#ffd257'); flame(.3, '#fff6d0');
}
function toonBanner(g, x, y, w, h, col, emblem) {
  g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x + w / 2, y); g.lineTo(x + w / 2, y + h); g.lineTo(x, y + h - 26); g.lineTo(x - w / 2, y + h); g.closePath();
  const gr = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0); gr.addColorStop(0, mixC(col, '#000000', .25)); gr.addColorStop(.5, col); gr.addColorStop(1, mixC(col, '#000000', .3));
  g.fillStyle = gr; g.fill(); ol(g, 4);
  g.fillStyle = '#00000022'; g.fillRect(x - w / 2 + 6, y, 6, h - 20);
  g.fillStyle = mixC(col, '#000000', .4); g.save(); g.translate(x, y + h * .45);
  if (emblem === 'skull') { g.beginPath(); g.arc(0, -4, 16, 0, 7); g.fill(); g.fillRect(-9, 6, 18, 10); }
  else { g.beginPath(); g.moveTo(0, -8); g.quadraticCurveTo(-10, -18, -14, -8); g.lineTo(-34, -16); g.quadraticCurveTo(-30, 2, -22, 8); g.quadraticCurveTo(-14, 2, -8, 12); g.lineTo(0, 6); g.lineTo(8, 12); g.quadraticCurveTo(14, 2, 22, 8); g.quadraticCurveTo(30, 2, 34, -16); g.lineTo(14, -8); g.quadraticCurveTo(10, -18, 0, -8); g.fill(); }
  g.restore();
  g.fillStyle = '#8a5a30'; g.beginPath(); g.roundRect(x - w / 2 - 8, y - 6, w + 16, 10, 5); g.fill(); ol(g, 3);
}
function toonBarrel(g, x, y, s = 1) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.beginPath(); g.moveTo(-26, -70); g.quadraticCurveTo(-36, -35, -26, 0); g.lineTo(26, 0); g.quadraticCurveTo(36, -35, 26, -70); g.closePath();
  g.fillStyle = '#9a5e30'; g.fill(); ol(g, 4);
  g.strokeStyle = '#6a3c1c'; g.lineWidth = 2; for (const k of [-14, 0, 14]) { g.beginPath(); g.moveTo(k, -68); g.quadraticCurveTo(k * 1.25, -35, k, -2); g.stroke(); }
  g.fillStyle = '#5a4a5a'; for (const yy of [-58, -14]) { g.beginPath(); g.roundRect(-31, yy, 62, 8, 3); g.fill(); ol(g, 2.5); }
  g.fillStyle = '#ffffff22'; g.fillRect(-20, -64, 6, 58);
  g.restore();
}
function toonSkull(g, x, y, s = 1) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.beginPath(); g.arc(0, -14, 14, Math.PI * .9, Math.PI * 2.1); g.lineTo(9, 0); g.lineTo(-9, 0); g.closePath(); g.fillStyle = '#efe2cc'; g.fill(); ol(g, 3);
  g.fillStyle = INK; for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(sx * 5.5, -13, 4, 5, 0, 0, 7); g.fill(); }
  g.beginPath(); g.moveTo(0, -7); g.lineTo(-2, -4); g.lineTo(2, -4); g.fill();
  g.restore();
}
function toonTuft(g, x, y, s = 1, col = '#5a8a4a') {
  g.save(); g.translate(x, y); g.scale(s, s); g.beginPath();
  g.moveTo(-12, 0); g.quadraticCurveTo(-12, -10, -18, -18); g.quadraticCurveTo(-6, -12, -4, -2); g.quadraticCurveTo(-2, -16, 2, -24); g.quadraticCurveTo(6, -12, 4, -2); g.quadraticCurveTo(8, -12, 18, -16); g.quadraticCurveTo(12, -8, 12, 0); g.closePath();
  g.fillStyle = col; g.fill(); ol(g, 2.5); g.restore();
}
function toonFloor(g, x0, y0, w, h, th) {
  const fl = th.floor || '#4a3258';
  g.fillStyle = mixC(fl, '#000000', .25); g.fillRect(x0, y0, w, h);
  for (let r = 0; r < 4; r++) { const rh = 18 + r * 8, yy = y0 + 8 + [0, 18, 44, 78][r]; for (let c = -1; c < 10; c++) { const sw = 70 + r * 10, xx = x0 + c * sw + (r % 2 ? sw / 2 : 0) + hash01(r * 9 + c) * 8; g.beginPath(); g.roundRect(xx, yy, sw - 8, rh - 4, 8); g.fillStyle = mixC(fl, hash01(r * 5 + c * 3) > .5 ? '#ffffff' : '#000000', .08 + hash01(c + r) * .08); g.fill(); g.fillStyle = '#ffffff12'; g.fillRect(xx + 6, yy + 2, sw - 22, 3); } }
  g.fillStyle = INK; g.fillRect(x0, y0 - 2, w, 5);
  g.fillStyle = '#ffffff18'; g.fillRect(x0, y0 + 3, w, 3);
}
// Fondos pintados por acto (se cargan aparte; mientras no estén, se dibuja el escenario por código)
// full: imagen a pantalla completa; hy = línea del suelo y ax = centro del estandarte, en píxeles de la imagen.
const BG_ART = {0: {full: 'assets/bg_cripta_full.webp', w: 1672, h: 941, hy: 630, ax: 530, floor: '#5e3076', torches: [[228, 252], [815, 252]]}};
for (const k in BG_ART) { const im = new Image(); im.src = BG_ART[k].full; BG_ART[k].img = im; }
const artNow = () => { const a = CB && scene === 'sCombat' ? BG_ART[AI()] : null; return a && a.img.complete && a.img.naturalWidth ? a : null; };
// Fondo a pantalla completa alineado con el canvas: el suelo pintado coincide con el suelo del combate.
let cbgKey = '', cbgT = [];
function syncCombatBg() {
  const el = $('#cbg'), a = artNow();
  if (!a) { if (!el.hidden) { el.hidden = true; document.body.classList.remove('artbg'); cbgKey = ''; } return; }
  const r = $('#cv').getBoundingClientRect(), k = LAY.ks, vw = innerWidth, vh = innerHeight;
  const ax = r.left + LAY.sx + (SW / 2 + 30) * k, ay = r.top + LAY.sy + (GROUND - 34) * k; // el arranque del suelo queda por encima de los pies: sombras enteras sobre las losas
  // cubre arriba y a los lados; por debajo, el suelo se prolonga con su color
  const sc = Math.max(.35 * k, ax / a.ax, (vw - ax) / (a.w - a.ax), ay / a.hy);
  const ox = ax - a.ax * sc, oy = ay - a.hy * sc, key = [a.full, sc.toFixed(3), ox | 0, oy | 0].join();
  cbgT = a.torches.map(([x, y]) => [(ox + x * sc - r.left - LAY.sx) / k, (oy + y * sc - r.top - LAY.sy) / k, sc / k]);
  if (key === cbgKey) return; cbgKey = key;
  el.hidden = false; document.body.classList.add('artbg');
  el.style.backgroundImage = `linear-gradient(180deg, transparent ${oy + a.h * sc - 80}px, ${a.floor} ${oy + a.h * sc}px), url(${a.full})`; el.style.backgroundColor = a.floor; el.style.backgroundSize = `100% 100%, ${a.w * sc}px ${a.h * sc}px`; el.style.backgroundPosition = `0 0, ${ox}px ${oy}px`;
}
function toonScene(g, th, boss, t) {
  if (artNow()) {
    // el fondo es la capa #cbg; aquí solo la luz viva de las antorchas pintadas
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const [x, y, z] of cbgT) { if (x < -120 || x > SW + 120) continue; const fl = .75 + Math.sin(t * 11 + x) * .12 + Math.sin(t * 6.3 + y) * .1, R = 170 * z * fl; const lg = g.createRadialGradient(x, y, 2, x, y, R); lg.addColorStop(0, `rgba(255,170,70,${.2 * fl})`); lg.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = lg; g.fillRect(x - R, y - R, R * 2, R * 2); }
    g.restore();
    return;
  }
  const X0 = Math.min(-20, LAY.vx0 - 4), X1 = Math.max(SW + 20, LAY.vx1 + 4), Y0 = Math.min(-20, LAY.vy0 - 4), Y1 = Math.max(H + 20, LAY.vy1 + 4);
  toonWall(g, X0, Y0, X1 - X0, GROUND + 22 - Y0, th);
  const vg = g.createRadialGradient(SW / 2, GROUND * .55, 60, SW / 2, GROUND * .55, SW * .8); vg.addColorStop(0, '#0000'); vg.addColorStop(1, '#0007'); g.fillStyle = vg; g.fillRect(X0, Y0, X1 - X0, GROUND + 22 - Y0);
  toonBanner(g, SW / 2 + 30, -4, 92, 150, boss ? '#a02838' : (th.banner || '#7a3a5a'), boss ? 'skull' : 'bat');
  toonTorch(g, 44, 150, th.torch, t); toonTorch(g, SW - 40, 150, th.torch, t);
  toonFloor(g, X0, GROUND, X1 - X0, Y1 - GROUND, th);
  toonBarrel(g, 6, GROUND + 6, 1); toonSkull(g, 40, GROUND + 4, .9);
  toonTuft(g, 64, GROUND + 4, .9, th.grass || '#5a8a4a'); toonTuft(g, SW - 18, GROUND + 6, 1.1, th.grass || '#5a8a4a'); toonTuft(g, SW / 2 - 40, GROUND + 3, .7, th.grass || '#5a8a4a');
}
// Marco de madera de la mesa
function toonBoardFrame(g, x0, y0, x1, y1) {
  g.save();
  g.beginPath(); g.roundRect(x0 - 16, y0 - 16, x1 - x0 + 32, y1 - y0 + 32, 18);
  const gr = g.createLinearGradient(0, y0 - 16, 0, y1 + 16); gr.addColorStop(0, '#d8995a'); gr.addColorStop(1, '#a8682f'); g.fillStyle = gr; g.fill(); ol(g, 5);
  g.beginPath(); g.roundRect(x0 - 5, y0 - 5, x1 - x0 + 10, y1 - y0 + 10, 10); g.fillStyle = '#6a3c1c'; g.fill(); ol(g, 3);
  g.strokeStyle = '#ffffff30'; g.lineWidth = 2; g.beginPath(); g.roundRect(x0 - 12, y0 - 12, x1 - x0 + 24, y1 - y0 + 24, 14); g.stroke();
  for (const [x, y] of [[x0 - 8, y0 - 8], [x1 + 8, y0 - 8], [x0 - 8, y1 + 8], [x1 + 8, y1 + 8]]) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fillStyle = '#e8c070'; g.fill(); ol(g, 2.5); }
  g.restore();
}
// Barra de vida redondeada
// Armadura (estilo Slay the Spire): escudo con el número en el extremo izquierdo y contorno azul en la barra.
function shieldBadge(g, x, y, s, val) {
  g.save(); g.translate(x, y); g.beginPath(); g.moveTo(0, -s); g.lineTo(s * .95, -s * .68); g.lineTo(s * .95, s * .08); g.quadraticCurveTo(s * .9, s * .78, 0, s * 1.12); g.quadraticCurveTo(-s * .9, s * .78, -s * .95, s * .08); g.lineTo(-s * .95, -s * .68); g.closePath();
  g.fillStyle = '#7fb2ff'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#ffffff55'; g.fillRect(-s * .6, -s * .62, s * .5, s * .22);
  const t = bigN(val), fs = Math.round(s * (t.length <= 2 ? 1.05 : t.length <= 3 ? .85 : t.length <= 5 ? .74 : .62));
  g.font = `${fs}px ${FD}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#0c2a52'; g.fillText(t, 0, s * .12); g.restore();
}
function toonBar(g, cx, y, w, frac, col, armor = 0, preview = 0) {
  g.beginPath(); g.roundRect(cx - w / 2 - 3, y - 3, w + 6, 20, 9); g.fillStyle = INK; g.fill();
  g.beginPath(); g.roundRect(cx - w / 2, y, w, 14, 7); g.fillStyle = '#3a1a28'; g.fill();
  if (frac > 0) { g.beginPath(); g.roundRect(cx - w / 2, y, Math.max(10, w * frac), 14, 7); const gr = g.createLinearGradient(0, y, 0, y + 14); gr.addColorStop(0, mixC(col, '#ffffff', .25)); gr.addColorStop(1, col); g.fillStyle = gr; g.fill(); g.fillStyle = '#ffffff40'; g.fillRect(cx - w / 2 + 5, y + 2, Math.max(0, w * frac - 10), 3); }
  if (armor > 0) { g.beginPath(); g.roundRect(cx - w / 2 - 1.5, y - 1.5, w + 3, 17, 8.5); g.strokeStyle = '#7fb2ff'; g.lineWidth = 2.5; g.stroke(); shieldBadge(g, cx - w / 2 - 4, y + 7, bigN(armor).length > 3 ? 14.5 : 12, armor); }
  if (preview > 0 && frac > 0) { const a = .6 + Math.sin(time * 10) * .3; g.save(); g.beginPath(); g.roundRect(cx - w / 2, y, Math.max(10, w * frac), 14, 7); g.clip(); g.fillStyle = `rgba(255,240,210,${a})`; g.fillRect(cx - w / 2 + w * frac - w * preview, y, w * preview, 14); g.restore(); }
}
// Héroe cartoon (cabeza grande, capucha/sombrero según el héroe). Origen en el centro, s ≈ media altura.
function toonHero(g, ch, s, t = 0, body = true) {
  const c = ch.color, lt = mixC(c, '#ffffff', .3), dk = mixC(c, '#000000', .35), skin = '#ffe2c4', id = ch.id;
  const u = s / 54; g.save(); g.scale(u, u);
  if (body) { // cuerpo / capa
    g.beginPath(); g.moveTo(-34, 58); g.quadraticCurveTo(-40, 14, -22, 0); g.lineTo(22, 0); g.quadraticCurveTo(40, 14, 34, 58); g.closePath(); g.fillStyle = id === 'vampiresa' ? '#3a0c18' : dk; g.fill(); ol(g, 4);
    g.beginPath(); g.moveTo(-20, 58); g.quadraticCurveTo(-24, 22, -12, 6); g.lineTo(12, 6); g.quadraticCurveTo(24, 22, 20, 58); g.closePath(); g.fillStyle = c; g.fill(); ol(g, 3);
    if (id === 'herrera') { g.beginPath(); g.roundRect(-12, 16, 24, 36, 5); g.fillStyle = '#6a4a30'; g.fill(); ol(g, 3); }
    if (id === 'tahur' || id === 'duelista') { g.beginPath(); g.moveTo(-6, 6); g.lineTo(6, 6); g.lineTo(0, 30); g.closePath(); g.fillStyle = '#f0e6d8'; g.fill(); ol(g, 2.5); g.beginPath(); g.moveTo(-5, 10); g.lineTo(5, 10); g.lineTo(0, 16); g.closePath(); g.fillStyle = '#a01a2a'; g.fill(); }
    g.beginPath(); g.roundRect(-24, 36, 48, 6, 3); g.fillStyle = INK; g.fill(); g.beginPath(); g.roundRect(-4, 35, 8, 8, 2); g.fillStyle = '#ffd257'; g.fill();
  }
  // capucha trasera
  if (ch.hat === 'hood') { g.beginPath(); g.moveTo(-38, 18); g.bezierCurveTo(-44, -30, -22, -58, 0, -58); g.bezierCurveTo(22, -58, 44, -30, 38, 18); g.quadraticCurveTo(0, 30, -38, 18); g.closePath(); const gr = g.createLinearGradient(0, -58, 0, 20); gr.addColorStop(0, lt); gr.addColorStop(1, c); g.fillStyle = gr; g.fill(); ol(g, 4); }
  // cara
  g.beginPath(); g.ellipse(0, -10, 24, 24, 0, 0, 7); g.fillStyle = skin; g.fill(); ol(g, ch.hat === 'hood' ? 3 : 4);
  if (ch.hat === 'hood') { g.beginPath(); g.ellipse(0, -10, 26, 27, 0, Math.PI * 1.02, Math.PI * 1.98); g.lineWidth = 7; g.strokeStyle = dk; g.stroke(); }
  const bl = Math.sin(t * 1.1 + c.length) > .985 ? .15 : 1;
  for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(sx * 9, -10, 4, 6 * bl, 0, 0, 7); g.fillStyle = INK; g.fill(); if (bl > .5) { g.beginPath(); g.arc(sx * 9 + 1.2, -12.5, 1.6, 0, 7); g.fillStyle = '#fff'; g.fill(); } g.beginPath(); g.ellipse(sx * 15, -2, 4, 2.5, 0, 0, 7); g.fillStyle = '#ff9a9a77'; g.fill(); }
  g.beginPath(); g.arc(0, -1, 4, .15 * Math.PI, .85 * Math.PI); g.lineWidth = 2.5; g.strokeStyle = INK; g.stroke();
  if (id === 'vampiresa') { g.fillStyle = '#fff'; for (const sx of [-2, 2]) { g.beginPath(); g.moveTo(sx - 1.4, 1); g.lineTo(sx + 1.4, 1); g.lineTo(sx, 5); g.closePath(); g.fill(); } }
  // tocados
  if (ch.hat === 'helm') { g.beginPath(); g.moveTo(-28, -8); g.bezierCurveTo(-30, -46, 30, -46, 28, -8); g.lineTo(18, -14); g.quadraticCurveTo(0, -20, -18, -14); g.closePath(); const gr = g.createLinearGradient(0, -44, 0, -8); gr.addColorStop(0, '#d8dde6'); gr.addColorStop(1, '#7a808c'); g.fillStyle = gr; g.fill(); ol(g, 4); g.beginPath(); g.roundRect(-3.5, -40, 7, 34, 3); g.fillStyle = '#9aa0ac'; g.fill(); ol(g, 2.5); g.beginPath(); g.moveTo(-6, -44); g.quadraticCurveTo(-2, -62, 10, -60); g.quadraticCurveTo(2, -52, 4, -44); g.closePath(); g.fillStyle = '#c03a3a'; g.fill(); ol(g, 2.5); }
  if (ch.hat === 'wizard') { g.beginPath(); g.moveTo(-34, -22); g.quadraticCurveTo(0, -32, 34, -22); g.quadraticCurveTo(0, -12, -34, -22); g.closePath(); g.fillStyle = dk; g.fill(); ol(g, 3.5); g.beginPath(); g.moveTo(-20, -24); g.quadraticCurveTo(-8, -50, 6, -72); g.quadraticCurveTo(24, -76, 26, -64); g.quadraticCurveTo(14, -62, 20, -24); g.closePath(); g.fillStyle = c; g.fill(); ol(g, 3.5); g.beginPath(); g.arc(0, -40, 3.5, 0, 7); g.fillStyle = '#ffd257'; g.fill(); }
  if (ch.hat === 'spiky') { g.beginPath(); g.moveTo(-26, -14); for (let k = 0; k <= 7; k++) { const a = Math.PI * (1.05 + k * .9 / 7), r1 = 30, r2 = 46 + (k % 2) * 4; g.lineTo(Math.cos(a) * r1, -12 + Math.sin(a) * r1); g.lineTo(Math.cos(a + .06) * r2, -12 + Math.sin(a + .06) * r2); } g.lineTo(26, -14); g.quadraticCurveTo(0, -24, -26, -14); g.closePath(); const gr = g.createLinearGradient(0, -58, 0, -14); gr.addColorStop(0, '#ffd257'); gr.addColorStop(.5, '#ff7a2a'); gr.addColorStop(1, c); g.fillStyle = gr; g.fill(); ol(g, 3.5); }
  if (ch.hat === 'top') { g.beginPath(); g.roundRect(-30, -30, 60, 9, 4); g.fillStyle = INK; g.fill(); g.beginPath(); g.roundRect(-18, -66, 36, 40, 5); g.fillStyle = mixC(c, '#000000', .55); g.fill(); ol(g, 3.5); g.beginPath(); g.roundRect(-18, -38, 36, 7, 2); g.fillStyle = id === 'duelista' ? '#c27bff' : '#c03a3a'; g.fill(); if (id === 'duelista') { g.beginPath(); g.moveTo(12, -40); g.quadraticCurveTo(34, -66, 26, -78); g.quadraticCurveTo(18, -60, 8, -42); g.closePath(); g.fillStyle = '#f0e6d8'; g.fill(); ol(g, 2.5); } }
  g.restore();
}
function drawPortrait(g, ch, s, bg = true) {
  if (bg) { g.beginPath(); g.roundRect(-s, -s, s * 2, s * 2, s * .3); const gr = g.createLinearGradient(0, -s, 0, s); gr.addColorStop(0, '#5c3d74'); gr.addColorStop(1, '#3a2450'); g.fillStyle = gr; g.fill(); }
  g.save(); g.translate(0, s * .32); toonHero(g, ch, s * .92, typeof time === 'number' ? time : 0, true); g.restore();
}
// Figura de cuerpo entero para la pantalla de selección. Origen en los pies; alto ≈ 21u.
const shadeC = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
function drawHero(g, ch, u) {
  const k = 21 * u * 54 / 140; g.save(); g.translate(0, -58 * k / 54); toonHero(g, ch, k, typeof time === 'number' ? time : 0, true);
  for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(sx * 12 * k / 54, 58 * k / 54, 9 * k / 54, 5 * k / 54, 0, 0, 7); g.fillStyle = INK; g.fill(); }
  g.restore();
}
const portraitImg = (id, px = 44) => `<img src="${canvasURL('pt' + id, px, (g, p) => { g.translate(p / 2, p / 2); drawPortrait(g, CH[id], p / 2); })}" width="${px}" height="${px}" alt="">`;

