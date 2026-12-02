// ---------- Dibujo de iconos ----------
function drawIcon(g, k, s, base = '#fff6e6') {
  const p = (x, y) => [x * s, y * s];
  g.fillStyle = g.strokeStyle = base; g.lineWidth = Math.max(1.6, s * .2); g.lineCap = g.lineJoin = 'round';
  const poly = (pts, fill = true) => { g.beginPath(); g.moveTo(...p(...pts[0])); for (const q of pts.slice(1)) g.lineTo(...p(...q)); g.closePath(); fill ? g.fill() : g.stroke(); };
  const circ = (x, y, r, fill = true) => { g.beginPath(); g.arc(x * s, y * s, r * s, 0, 7); fill ? g.fill() : g.stroke(); };
  const line = (...pts) => { g.beginPath(); g.moveTo(...p(...pts[0])); for (const q of pts.slice(1)) g.lineTo(...p(...q)); g.stroke(); };
  const rect = (x, y, w, h) => g.fillRect(x * s, y * s, w * s, h * s);
  g.beginPath();
  switch (k) {
    case 'stone': g.fillStyle = '#d8cfc4'; poly([[-.8,.3],[-.5,-.6],[.2,-.8],[.8,-.2],[.6,.6],[-.2,.8]]); g.strokeStyle = '#8a8078'; g.lineWidth = s * .1; line([-.3,-.2],[.1,.1]); break;
    case 'sword': line([-.7,.7],[.75,-.75]); line([-.6,.1],[-.1,.6]); break;
    case 'dagger': line([-.55,.55],[.45,-.45]); line([-.5,.1],[-.1,.5]); break;
    case 'spear': line([-.75,.75],[.5,-.5]); poly([[.82,-.82],[.32,-.62],[.62,-.32]]); break;
    case 'axe': line([-.6,.75],[.35,-.6]); g.beginPath(); g.moveTo(...p(.1,-.75)); g.quadraticCurveTo(...p(.95,-.6), ...p(.6,.1)); g.lineTo(...p(.15,-.3)); g.closePath(); g.fill(); break;
    case 'hammer': line([-.6,.75],[.2,-.2]); poly([[-.1,-.7],[.7,.1],[.4,.4],[-.4,-.4]]); break;
    case 'shield': g.moveTo(...p(0,-.8)); g.lineTo(...p(.7,-.5)); g.lineTo(...p(.6,.2)); g.quadraticCurveTo(...p(.4,.7), ...p(0,.85)); g.quadraticCurveTo(...p(-.4,.7), ...p(-.6,.2)); g.lineTo(...p(-.7,-.5)); g.closePath(); g.fill(); break;
    case 'spikes': g.moveTo(...p(0,-.6)); g.lineTo(...p(.55,-.35)); g.lineTo(...p(.45,.2)); g.quadraticCurveTo(...p(.3,.55), ...p(0,.65)); g.quadraticCurveTo(...p(-.3,.55), ...p(-.45,.2)); g.lineTo(...p(-.55,-.35)); g.closePath(); g.fill(); for (const [a, b, c, d] of [[0,-.6,0,-.95],[.55,-.35,.85,-.6],[-.55,-.35,-.85,-.6],[.45,.2,.85,.3],[-.45,.2,-.85,.3]]) line([a,b],[c,d]); break;
    case 'potion': circ(0, .25, .55); rect(-.18, -.85, .36, .6); break;
    case 'flask': poly([[-.18,-.85],[.18,-.85],[.18,-.3],[.65,.6],[-.65,.6],[-.18,-.3]]); break;
    case 'syringe': line([-.7,.7],[-.4,.4]); g.lineWidth = s * .35; line([-.35,.35],[.45,-.45]); g.lineWidth = s * .15; line([.5,-.5],[.85,-.85]); break;
    case 'coin': circ(0, 0, .72); g.strokeStyle = '#8a6a1f'; circ(0, 0, .42, false); break;
    case 'coal': poly([[-.7,.3],[-.4,-.4],[.3,-.6],[.7,0],[.4,.6],[-.3,.6]]); g.fillStyle = '#ff9a3c'; circ(.1, .05, .18); break;
    case 'flame': case 'drop': case 'feather': g.moveTo(...p(0,-.85)); g.bezierCurveTo(...p(.75,-.1), ...p(.6,.82), ...p(0,.82)); g.bezierCurveTo(...p(-.6,.82), ...p(-.75,-.1), ...p(0,-.85)); g.fill(); break;
    case 'bellows': poly([[-.75,-.45],[.3,-.55],[.3,.55],[-.75,.45]]); rect(.3, -.12, .5, .24); break;
    case 'stinger': poly([[0,-.85],[.4,.5],[0,.3],[-.4,.5]]); break;
    case 'scale': line([0,-.7],[0,.7]); line([-.7,-.4],[.7,-.4]); line([-.4,.75],[.4,.75]); g.beginPath(); g.arc(-.6 * s, -.1 * s, .22 * s, 0, Math.PI); g.fill(); g.beginPath(); g.arc(.6 * s, -.1 * s, .22 * s, 0, Math.PI); g.fill(); break;
    case 'gem': poly([[0,-.82],[.7,-.2],[0,.85],[-.7,-.2]]); break;
    case 'rune': circ(0, 0, .72, false); poly([[0,-.42],[.38,.28],[-.38,.28]], false); break;
    case 'mirror': g.beginPath(); g.ellipse(0, -.15 * s, .5 * s, .62 * s, 0, 0, 7); g.stroke(); line([0,.47],[0,.85]); line([-.2,-.4],[.15,-.05]); break;
    case 'anchor': line([0,-.6],[0,.75]); circ(0, -.7, .16, false); g.beginPath(); g.arc(0, .2 * s, .6 * s, .2, Math.PI - .2); g.stroke(); line([-.35,-.3],[.35,-.3]); break;
    case 'fang': g.moveTo(...p(-.45,-.7)); g.quadraticCurveTo(...p(.6,-.6), ...p(.1,.85)); g.quadraticCurveTo(...p(-.2,0), ...p(-.45,-.7)); g.fill(); break;
    case 'fuse': circ(-.3, .3, .45); line([.05,-.05],[.5,-.5]); g.fillStyle = '#ff9a3c'; circ(.6, -.6, .18); break;
    case 'web': g.lineWidth = Math.max(1, s * .1); for (let a = 0; a < 6; a++) line([0,0],[Math.cos(a) * .9, Math.sin(a) * .9]); circ(0, 0, .35, false); circ(0, 0, .7, false); break;
    case 'drum': g.strokeRect(-.6 * s, -.45 * s, 1.2 * s, .9 * s); line([-.6,-.45],[.6,.45]); line([.6,-.45],[-.6,.45]); break;
    case 'bomb': circ(-.1, .18, .6); g.beginPath(); g.moveTo(...p(.25,-.3)); g.quadraticCurveTo(...p(.5,-.85), ...p(.82,-.62)); g.stroke(); break;
    case 'barrel': rect(-.55, -.75, 1.1, 1.5); g.strokeStyle = '#3a1a0a'; line([-.55,-.3],[.55,-.3]); line([-.55,.3],[.55,.3]); break;
    case 'prism': poly([[0,-.8],[.75,.6],[-.75,.6]], false); line([-.9,0],[.1,0]); break;
    case 'lock': rect(-.55, -.05, 1.1, .85); g.lineWidth = s * .22; g.beginPath(); g.arc(0, -.12 * s, .36 * s, Math.PI, 0); g.stroke(); g.fillStyle = '#2a1a23'; rect(-.08, .2, .16, .32); break;
    case 'scroll': rect(-.55, -.7, 1.1, 1.4); g.fillStyle = '#2a1a23'; rect(-.35, -.4, .7, .1); rect(-.35, -.15, .7, .1); rect(-.35, .1, .5, .1); g.fillStyle = '#c9a26a'; rect(-.7, -.85, 1.4, .25); rect(-.7, .6, 1.4, .25); break;
    case 'check': g.lineWidth = s * .3; line([-.65, .05], [-.2, .55], [.7, -.55]); break;
    case 'gear': circ(0, 0, .52); for (let a = 0; a < 8; a++) { g.save(); g.rotate(a * Math.PI / 4); rect(-.14, -.85, .28, .35); g.restore(); } g.fillStyle = '#2a1a23'; circ(0, 0, .22); break;
    case 'note': circ(-.3, .5, .3); circ(.45, .3, .3); g.lineWidth = s * .16; line([-.05, .5], [-.05, -.75], [.7, -.95], [.7, .3]); break;
    case 'keys': for (const [x, y] of [[-.55, -.3], [.05, -.3], [-.25, .35], [.35, .35]]) rect(x - .02, y - .25, .5, .5); break;
    case 'book': rect(-.75, -.7, 1.5, 1.4); g.fillStyle = '#2a1a23'; rect(-.05, -.7, .1, 1.4); rect(-.55, -.4, .38, .08); rect(.17, -.4, .38, .08); rect(-.55, -.15, .38, .08); rect(.17, -.15, .38, .08); break;
    case 'speed': poly([[-.8, -.6], [0, 0], [-.8, .6]]); poly([[0, -.6], [.8, 0], [0, .6]]); break;
    case 'skull': circ(0, -.12, .62); rect(-.35, .3, .7, .45); g.fillStyle = '#2a2420'; circ(-.24, -.1, .16); circ(.24, -.1, .16); break;
    case 'spring': line([-.5,.75],[.5,.45],[-.5,.15],[.5,-.15],[-.5,-.45],[.5,-.75]); break;
    case 'crown': poly([[-.75,.5],[-.75,-.4],[-.35,0],[0,-.7],[.35,0],[.75,-.4],[.75,.5]]); break;
    case 'chest': rect(-.75, -.35, 1.5, 1); g.beginPath(); g.moveTo(...p(-.75,-.35)); g.quadraticCurveTo(...p(0,-1), ...p(.75,-.35)); g.fill(); g.fillStyle = '#3a2410'; rect(-.12, -.2, .24, .3); break;
    case 'heart': g.moveTo(0, .75 * s); g.bezierCurveTo(...p(-.95,0), ...p(-.6,-.95), ...p(0,-.35)); g.bezierCurveTo(...p(.6,-.95), ...p(.95,0), 0, .75 * s); g.fill(); break;
    case 'chalice': g.beginPath(); g.arc(0, -.35 * s, .55 * s, 0, Math.PI); g.fill(); line([0,.2],[0,.65]); line([-.4,.7],[.4,.7]); break;
    case 'balls': circ(-.35, .1, .42); circ(.38, -.2, .38); break;
    case 'magnet': g.lineWidth = s * .35; g.lineCap = 'butt'; g.beginPath(); g.arc(0, -.05 * s, .5 * s, Math.PI, 0, true); g.stroke(); break;
    case 'lens': circ(-.15, -.15, .45, false); line([.18,.18],[.7,.7]); break;
    case 'eye': g.beginPath(); g.ellipse(0, 0, .85 * s, .45 * s, 0, 0, 7); g.fill(); g.fillStyle = '#2a1a23'; circ(0, 0, .25); break;
    case 'metronome': poly([[-.5,.75],[.5,.75],[.2,-.75],[-.2,-.75]], false); line([0,.5],[.35,-.45]); break;
    case 'chain': g.beginPath(); g.ellipse(-.3 * s, .2 * s, .38 * s, .24 * s, -.7, 0, 7); g.stroke(); g.beginPath(); g.ellipse(.3 * s, -.2 * s, .38 * s, .24 * s, -.7, 0, 7); g.stroke(); break;
    case 'wall': for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) rect(-.8 + x * .55 + (y % 2) * .25 - .1, -.75 + y * .52, .46, .42); break;
    case 'pig': g.beginPath(); g.ellipse(0, .1 * s, .75 * s, .55 * s, 0, 0, 7); g.fill(); g.fillStyle = '#c06080'; circ(.55, 0, .2); break;
    case 'scissors': circ(-.45, .5, .22, false); circ(.45, .5, .22, false); line([-.3,.35],[.4,-.75]); line([.3,.35],[-.4,-.75]); break;
    case 'crossbow': line([-.8,0],[.8,0]); g.beginPath(); g.arc(0, .55 * s, .85 * s, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); line([0,-.75],[0,.7]); poly([[0,-.95],[.18,-.6],[-.18,-.6]]); break;
    case 'bolt': poly([[.15,-.9],[-.45,.1],[0,.1],[-.2,.9],[.5,-.15],[.05,-.15]]); break;
    case 'altar': rect(-.7, .35, 1.4, .35); rect(-.45, -.1, .9, .45); g.beginPath(); g.moveTo(...p(0,-.95)); g.bezierCurveTo(...p(.35,-.5), ...p(.3,-.15), ...p(0,-.15)); g.bezierCurveTo(...p(-.3,-.15), ...p(-.35,-.5), ...p(0,-.95)); g.fill(); break;
    case 'gemslot': poly([[0,-.75],[.65,-.15],[.4,.7],[-.4,.7],[-.65,-.15]]); break;
    case 'hourglass': poly([[-.6,-.85],[.6,-.85],[0,0]]); poly([[-.6,.85],[.6,.85],[0,0]]); break;
    case 'cloak': g.moveTo(...p(0,-.85)); g.quadraticCurveTo(...p(.85,-.2), ...p(.7,.85)); g.lineTo(...p(-.7,.85)); g.quadraticCurveTo(...p(-.85,-.2), ...p(0,-.85)); g.fill(); g.fillStyle = '#1a0f15'; circ(0, -.3, .25); break;
    case 'q': g.font = `${s * 2.2}px ${FD}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 0, s * .1); break;
    case 'up': poly([[0,-.8],[.6,0],[.22,0],[.22,.75],[-.22,.75],[-.22,0],[-.6,0]]); break;
    case 'down': poly([[0,.8],[.6,0],[.22,0],[.22,-.75],[-.22,-.75],[-.22,0],[-.6,0]]); break;
  }
}
function drawItem(g, cl, x, y, s = 1) {
  const d = IT[cl.id], r = IR * s * (1 + Math.min(cl.flash, 1) * .18);
  g.save(); g.translate(x, y);
  // Bote elástico: crece, se encoge un poco y vuelve a su tamaño. Solo visual: la zona de choque no cambia.
  const sq = cl.sq || 0; if (sq > 0) { const p = 1 - sq, k = 1 + .3 * Math.exp(-4.5 * p) * Math.sin(p * Math.PI * 2.6 + .35) ; g.scale(k, k); }
  if (cl.disabled) g.globalAlpha *= .28;
  if (cl.webNow && cl.disabled) { g.save(); g.globalAlpha = .9; g.strokeStyle = '#d8d8e0'; g.lineWidth = 1.2; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4; g.beginPath(); g.moveTo(Math.cos(a) * IR * 1.2, Math.sin(a) * IR * 1.2); g.lineTo(-Math.cos(a) * IR * 1.2, -Math.sin(a) * IR * 1.2); g.stroke(); } g.beginPath(); g.arc(0, 0, IR * .6, 0, 7); g.stroke(); g.restore(); }
  // Piezas de un uso por combate: cuerpo hexagonal en vez de circular.
  const hexB = !!d.perCombat, body = (rr, ox = 0, oy = 0) => { g.beginPath(); if (!hexB) return g.arc(ox, oy, rr, 0, 7); const R = rr * 1.1; for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; g.lineTo(ox + Math.cos(a) * R, oy + Math.sin(a) * R); } g.closePath(); };
  g.fillStyle = '#0009'; if (hexB) { body(r, 2, 4); g.fill(); } else { g.beginPath(); g.ellipse(2, 4, r, r * .92, 0, 0, 7); g.fill(); }
  if (cl.flash > 0) { const a0 = g.globalAlpha; g.globalAlpha = a0 * Math.min(1, cl.flash); const R = r * (1.5 + cl.flash * .6); g.drawImage(glowSprite(d.color), -R, -R, R * 2, R * 2); g.globalAlpha = a0; }
  else if (d.rarity === 'evo') { const a0 = g.globalAlpha; g.globalAlpha = a0 * (.55 + Math.sin(time * 4) * .2); const R = r * 1.55; g.drawImage(glowSprite('#ffb347'), -R, -R, R * 2, R * 2); g.globalAlpha = a0; }
  const gr = g.createRadialGradient(-r * .35, -r * .4, r * .1, 0, 0, r);
  gr.addColorStop(0, '#ffffff55'); gr.addColorStop(.38, d.color); gr.addColorStop(1, '#0e070c');
  g.fillStyle = gr; body(r); g.fill(); g.shadowBlur = 0; body(r + 1.8); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); body(r);
  if (cl.flash > 0) { g.fillStyle = `rgba(255,255,255,${Math.min(.4, cl.flash * .45)})`; g.fill(); }
  g.lineWidth = d.rarity === 'evo' ? 3.5 : 2.5; g.strokeStyle = RCOL[d.rarity]; g.stroke();
  g.strokeStyle = '#ffffff35'; g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, r - 3.5, Math.PI * 1.1, Math.PI * 1.6); g.stroke();
  if (d.icon2) { g.save(); g.translate(-r * .3, -r * .12); drawIcon(g, d.icon, r * .38); g.restore(); g.save(); g.translate(r * .3, r * .14); drawIcon(g, d.icon2, r * .38); g.restore(); }
  else drawIcon(g, d.icon, r * .56);
  if (d.once || d.perCombat) { // rombos de usos: por tiro (agotables) o por combate (hexagonales)
    const n = d.once ? usesOf(cl) : pcUsesOf(cl), left = n - (d.once ? (cl.used || 0) : (cl.pcUsed || 0));
    for (let k = 0; k < n; k++) { const sx = (k - (n - 1) / 2) * 8; g.save(); g.translate(sx, -r + 2); g.rotate(Math.PI / 4); g.fillStyle = k < left ? '#ff9a3c' : '#3a2018'; g.strokeStyle = '#1a0a05'; g.lineWidth = 1.2; g.fillRect(-3, -3, 6, 6); g.strokeRect(-3, -3, 6, 6); g.restore(); }
  }
  g.fillStyle = '#45d6cf';
  for (const dir of links(cl)) { g.save(); g.rotate(dirAng(dir)); g.beginPath(); g.moveTo(0, -r - 8); g.lineTo(-5.5, -r - 1.5); g.lineTo(5.5, -r - 1.5); g.closePath(); g.fill(); g.restore(); }
  if (cl.lvl > 1) { g.fillStyle = '#ffd257'; g.strokeStyle = '#2a1a05'; g.lineWidth = 1.5; for (let i = 0; i < cl.lvl; i++) { const sx = (i - (cl.lvl - 1) / 2) * 9; g.beginPath(); g.arc(sx, r - 1, 3.8, 0, 7); g.fill(); g.stroke(); } }
  g.restore();
}
// Imágenes nítidas: se generan a la resolución real de pantalla
const imgCache = {};
// Halos precalculados: shadowBlur es carísimo cuando muchas piezas brillan a la vez.
const GLOW = {};
function glowSprite(col) {
  if (GLOW[col]) return GLOW[col];
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, hexA(col, .9)); gr.addColorStop(.45, hexA(col, .45)); gr.addColorStop(1, hexA(col, 0));
  x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return GLOW[col] = c;
}
function canvasURL(key, px, fn) {
  const k = key + '@' + px + 'x' + DPR; if (imgCache[k]) return imgCache[k];
  const c = document.createElement('canvas'); c.width = c.height = Math.round(px * DPR);
  const g = c.getContext('2d'); g.scale(DPR, DPR); fn(g, px);
  try { return imgCache[k] = c.toDataURL(); } catch (e) { return ''; }
}
const itemImg = (id, lvl = 1, px = 56) => `<img src="${canvasURL('it' + id + lvl, px, (g, p) => { const s = p / 2 / (IR + 9); g.translate(p / 2, p / 2); g.scale(s, s); drawItem(g, {id, lvl, rot: 0, flash: 0, disabled: false}, 0, 0); })}" width="${px}" height="${px}" alt="">`;
const ico = (k, px = 16, col = '#efe4d0') => iconImg(k, px, null, null, col).replace('<img ', '<img class="ico" ');
const iconImg = (k, px = 40, bg = '#36222c', ring = '#8a6a3a', col) => `<img src="${canvasURL('ic' + k + bg + ring + col, px, (g, p) => {
  g.translate(p / 2, p / 2);
  if (bg) { g.fillStyle = bg; g.beginPath(); g.arc(0, 0, p / 2 - 2, 0, 7); g.fill(); g.lineWidth = 2.5; g.strokeStyle = ring; g.stroke(); }
  drawIcon(g, k, bg ? p * .26 : p * .4, col || undefined);
})}" width="${px}" height="${px}" alt="">`;
