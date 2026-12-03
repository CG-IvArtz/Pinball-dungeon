// ---------- Bucle ----------
// Aceleración potencial: los tiros largos se aceleran cada vez más.
const PHYS_H = 1 / 420;
// Ritmo del tiro: normal al principio; los momentos muertos (la bola rueda sin tocar nada) van más rápido;
// los tiros largos aceleran poco a poco y, como techo de seguridad, el final de un tiro eterno se resuelve en un instante.
const SHOT_FF = 8.5, SHOT_END = 10.5;
const shotAccel = () => {
  if (!CB || CB.mode !== 'shot') return 1;
  const t = CB.shotT; let a = Math.min(C.speedMax, 1 + C.speedK * Math.pow(Math.max(0, t - C.speedDelay), C.speedPow));
  if (CB.lastHit != null && btime - CB.lastHit > .8 && !CB.queue.length) a *= 2.5;
  if (t > SHOT_FF) a *= 1 + (t - SHOT_FF) * 40;
  return a;
};
const shotSpeed = () => (fastHeld ? 3 : 1) * OPT.speed * shotAccel();
function update(dt) {
  time += dt;
  if (!CB || scene !== 'sCombat') return;
  const ak = (keysDown.ArrowLeft || keysDown.a || keysDown.A) ? -1 : (keysDown.ArrowRight || keysDown.d || keysDown.D) ? 1 : 0;
  if (ak && CB.mode === 'aim') { aimAng -= ak * dt * (keysDown.Shift ? 1.6 : .45); clampAim(); }
  const fast = CB.mode === 'shot' ? shotSpeed() : 1;
  eachCell(cl => { cl.flash = Math.max(0, cl.flash - dt * 4); cl.cd -= dt * fast; cl.sq = Math.max(0, (cl.sq || 0) - dt * 2.6); });
  if (CB.mode === 'shot') {
    CB.shotT += dt; btime += dt * fast;
    // Paso de física fijo: acelerar solo hace más pasos por fotograma, la trayectoria no cambia.
    CB.acc = Math.min((CB.acc || 0) + dt * fast, PHYS_H * 960);
    let n = Math.floor(CB.acc / PHYS_H); CB.acc -= n * PHYS_H;
    const every = Math.max(8, Math.ceil(n / 3));
    for (let s = 1; s <= n; s++) for (const b of CB.balls) { if (b.y > FLOOR_Y) continue; stepBall(b, PHYS_H); if (s % every === 0 || s === n) { b.trail.push([b.x, b.y]); if (b.trail.length > 10) b.trail.shift(); } }
    CB.balls = CB.balls.filter(b => b.y > FLOOR_Y ? land(b) : true);
    if (CB.shotT > SHOT_END && !CB.flush) { CB.flush = true; if (CB.balls.length) { CB.balls = []; CB.shot.timeCut = true; } } // lo pendiente se resuelve ya
    if (CB.shotT > 40 && CB.queue.length) { CB.queue = []; CB.shot.timeCut = true; }
    if (CB.queue.length) {
      // Presupuesto de ~8 ms por fotograma: si hay más activaciones pendientes, siguen en el siguiente.
      const t0 = performance.now(); let n = 0;
      while (CB.queue.length && (CB.flush || CB.queue[0].t <= btime)) {
        const q = qpop(), it = G.board[q.r][q.c]; if (it && it.uid === q.uid && !it.disabled) trigger(it, q.c, q.r, q.set, q.depth, q.n);
        if ((++n & 31) === 0 && performance.now() - t0 > 8) break;
      }
    }
    if (!CB.shot.inf && isInf()) { CB.shot.inf = true; CB.balls = []; CB.queue = []; big = {txt: '∞', life: 2.2}; whiteFlash = .8; addShake(24); sfx.infinite(); }
    if (!CB.balls.length && !CB.queue.length) endShot();
  }
  for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 320 * dt; p.vx *= .98; p.life -= dt; }
  parts = parts.filter(p => p.life > 0);
  floatBudget = 6;
  for (const f of floats) { f.y -= 34 * dt; f.life -= dt * .8; f.s = Math.max(1, f.s - dt * 5); }
  floats = floats.filter(f => f.life > 0);
  for (const b of beams) b.life -= dt; beams = beams.filter(b => b.life > 0);
  for (const s of slashes) s.life -= dt; slashes = slashes.filter(s => s.life > 0);
  for (const s of strikes) { s.t += dt; if (s.t >= s.dur && !s.hit) { s.hit = true; burst(s.x1, s.y1, s.col, 30); } }
  strikes = strikes.filter(s => s.t < s.dur + .05);
  for (const m of motes) { m.y -= m.v * dt; m.x += Math.sin(time + m.a * 9) * 4 * dt; if (m.y < 0) { m.y = H; m.x = Math.random() * W; } }
  slotFlash = slotFlash.map(v => Math.max(0, v - dt * 2));
  if (big) { big.life -= dt; if (big.life <= 0) big = null; }
  shake = Math.max(0, shake - dt * 30); redFlash = Math.max(0, redFlash - dt * 1.5); plHurt = Math.max(0, plHurt - dt * 3); whiteFlash = Math.max(0, whiteFlash - dt * 2);
  for (const e of CB.enemies) { e.hurt = Math.max(0, e.hurt - dt * 4); e.lunge = Math.max(0, e.lunge - dt * 2.6); e.kx *= Math.pow(.001, dt); if (!e.alive) e.dead = Math.min(1, e.dead + dt * 2); }
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function txt(s, x, y, col = '#efe4d0', size = 20, align = 'center', g = ctx) {
  g.font = `${Math.round(size * .8)}px ${FD}`; g.textAlign = align; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.lineWidth = Math.max(4, size / 4); g.strokeStyle = INK; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y);
}
const shade = (hex, amt) => { const n = parseInt(hex.slice(1), 16), c = k => Math.max(0, Math.min(255, ((n >> k) & 255) + amt)); return `rgb(${c(16)},${c(8)},${c(0)})`; };
// Sprites pintados de enemigos (assets/en/<id>.webp). h = altura en unidades; fly = vuela (sombra más separada)
const EN_ART = {rata: {h: 104}, murcielago: {h: 100, fly: 1}, limo: {h: 98}, esqueleto: {h: 130}, cultista: {h: 130}, golem: {h: 134},
  caballero: {h: 130}, liche: {h: 192}, arana: {h: 96}, diablillo: {h: 118}, mimico: {h: 114}, sombra: {h: 112, fly: 1},
  hongo: {h: 110}, quimera: {h: 128}, gusano: {h: 186}, ojo: {h: 74, fly: 1}, demonio: {h: 134}, dragon: {h: 186},
  automata: {h: 140}, salamandra: {h: 96}, herrero: {h: 132}, golem_fuego: {h: 142}, gargola: {h: 112}, coloso: {h: 200},
  espectro: {h: 126, fly: 1}, vigia: {h: 88, fly: 1}, heraldo: {h: 140}, abominacion: {h: 122}, caballero_negro: {h: 142}, rey_vacio: {h: 204},
  erizo: {h: 86}, tortuga: {h: 92}, reina_arana: {h: 122}, sanguijuela_e: {h: 112}, tortuga_lava: {h: 98}, espinoso: {h: 162}};
for (const id in EN_ART) { const im = new Image(); im.onload = () => { for (const k in imgCache) if (k.includes(id) || k.startsWith('boss')) delete imgCache[k]; }; im.src = `assets/en/${id}.webp`; EN_ART[id].img = im; }
// Variantes horneadas de cada sprite: destello al recibir golpe y halo naranja de élite con afijo.
function artVariant(a, kind) {
  const key = '_' + kind; if (a[key]) return a[key];
  const im = a.img, pad = kind === 'glow' ? 24 : 0, c = document.createElement('canvas');
  c.width = im.naturalWidth + pad * 2; c.height = im.naturalHeight + pad * 2; const x = c.getContext('2d');
  if (kind === 'glow') { x.shadowColor = '#ff9a3c'; x.shadowBlur = 22; x.drawImage(im, pad, pad); x.shadowBlur = 0; }
  else { x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(255,248,235,.72)'; x.fillRect(0, 0, c.width, c.height); }
  a[key] = {c, pad}; return a[key];
}
function drawArt(g, a, e, x, y, w, h) {
  const v = e.hurt > .5 ? artVariant(a, 'hurt') : e.affix ? artVariant(a, 'glow') : null;
  if (!v) return g.drawImage(a.img, x, y, w, h);
  const k = w / a.img.naturalWidth, p = v.pad * k; g.drawImage(v.c, x - p, y - p, w + p * 2, h + p * 2);
}
const enArt = id => { const a = EN_ART[id]; return a && a.img.complete && a.img.naturalWidth ? a : null; };
// Escala de un sprite pintado en combate: cabe en su hueco y no depende del número de enemigos salvo para no solaparse
function artScale(e) {
  const a = enArt(e.d.id); if (!a) return e.s;
  const w = a.h * a.img.naturalWidth / a.img.naturalHeight;
  return Math.min(1.05, (e.slotW || 285 / CB.enemies.length) * 1.2 / w);
}
function drawMonster(g, e, show, t) {
  const d = e.d, ex = d.extras || [];
  { const a = enArt(d.id);
    if (a && CB && CB.enemies.includes(e)) { // en combate: los pies anclados al suelo
      const sA = e.artS = artScale(e), w = a.h * a.img.naturalWidth / a.img.naturalHeight, br = 1 + Math.sin(t * 2.4 + e.x) * .02, k = 1 - e.dead * .4;
      const fy = a.fly ? -18 + Math.sin(t * 4 + e.x) * 5 : 0, x = e.x + (e.kx || 0) - Math.sin(Math.min(1, e.lunge) * Math.PI) * 40, gy = GROUND - 1;
      g.save(); if (!e.alive) g.globalAlpha = 1 - e.dead; else if (!show) g.globalAlpha = .55;
      g.fillStyle = a.fly ? '#0005' : '#0008'; g.beginPath(); g.ellipse(x, gy, w * sA * (a.fly ? .3 : .38) * k, 7 * sA * k, 0, 0, 7); g.fill();
      g.translate(x, gy + fy * sA); g.scale(sA * k * br, sA * k / br);
      drawArt(g, a, e, -w / 2, -a.h, w, a.h);
      g.restore(); return;
    } }
  g.save();
  g.translate(e.x + (e.kx || 0) - Math.sin(Math.min(1, e.lunge) * Math.PI) * 40, e.y + Math.sin(t * 2 + e.x) * 3);
  const br = 1 + Math.sin(t * 2.4 + e.x) * .025;
  g.scale(e.s * (1 - e.dead * .4) * br, e.s * (1 - e.dead * .4) / br);
  if (!e.alive) g.globalAlpha = 1 - e.dead; else if (!show) g.globalAlpha = .55;
  const body = e.hurt > .5 ? '#ffffff' : d.color;
  g.fillStyle = '#0008'; g.beginPath(); g.ellipse(0, 56, 50, 10, 0, 0, 7); g.fill();
  if (e.affix) { g.shadowColor = '#ff9a3c'; g.shadowBlur = 20; }
  const art = enArt(d.id);
  if (art) {
    const h = art.h, w = h * art.img.naturalWidth / art.img.naturalHeight, fy = art.fly ? -14 + Math.sin(t * 5 + e.x) * 5 : 0;
    g.shadowBlur = 0; drawArt(g, art, e, -w / 2, 54 - h + fy, w, h);
    g.restore(); return;
  }
  if (ex.includes('dragonwings')) { for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(sx * 28, -10); g.lineTo(sx * 92, -48 + Math.sin(t * 3) * 6); g.quadraticCurveTo(sx * 90, -10, sx * 78, 10); g.quadraticCurveTo(sx * 68, 0, sx * 58, 0); g.closePath(); g.fillStyle = '#7a2a34'; g.fill(); ol(g, 4); } }
  if (ex.includes('batwings')) { for (const sx of [-1, 1]) { const fw = Math.sin(t * 9) * 12; g.beginPath(); g.moveTo(sx * 30, -12); g.quadraticCurveTo(sx * 60, -36 + fw, sx * 92, -30 + fw); g.quadraticCurveTo(sx * 86, -8, sx * 88, 10); g.quadraticCurveTo(sx * 76, 0, sx * 70, 12); g.quadraticCurveTo(sx * 58, 0, sx * 50, 12); g.quadraticCurveTo(sx * 40, 4, sx * 30, 10); g.closePath(); g.fillStyle = '#4a2e6a'; g.fill(); ol(g, 4); g.strokeStyle = '#2a1640'; g.lineWidth = 2; g.beginPath(); g.moveTo(sx * 32, -8); g.lineTo(sx * 70, 10); g.moveTo(sx * 34, -10); g.lineTo(sx * 88, -26 + fw); g.stroke(); } }
  if (ex.includes('legs')) { g.strokeStyle = '#1a1010'; g.lineWidth = 5; for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) { const w = Math.sin(t * 6 + k) * 4; g.beginPath(); g.moveTo(sx * 30, k * 12); g.lineTo(sx * 62, -14 + k * 16 + w); g.lineTo(sx * 72, 30 + k * 10); g.stroke(); } }
  if (ex.includes('ears')) for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(sx * 14, -36); g.quadraticCurveTo(sx * 30, -66, sx * 44, -48); g.quadraticCurveTo(sx * 42, -30, sx * 34, -24); g.closePath(); g.fillStyle = body; g.fill(); ol(g, 4); g.beginPath(); g.moveTo(sx * 20, -38); g.quadraticCurveTo(sx * 30, -56, sx * 38, -46); g.quadraticCurveTo(sx * 36, -34, sx * 30, -30); g.closePath(); g.fillStyle = '#ff9ab0aa'; g.fill(); }
  const gr = g.createRadialGradient(-14, -18, 4, 0, 6, 56); gr.addColorStop(0, e.hurt > .5 ? '#fff' : shade(d.color, 40)); gr.addColorStop(1, body);
  g.fillStyle = gr; g.beginPath();
  if (d.body === 'slime') { g.moveTo(0, -48); g.bezierCurveTo(50, -10, 55, 50, 0, 50); g.bezierCurveTo(-55, 50, -50, -10, 0, -48); }
  else if (d.body === 'box') g.roundRect(-46, -38, 92, 88, 12);
  else if (d.body === 'hood') { g.moveTo(0, -58); g.lineTo(48, 50); g.lineTo(-48, 50); g.closePath(); }
  else g.ellipse(0, 6, 44, 44, 0, 0, 7);
  g.fill(); g.shadowBlur = 0; ol(g, 5);
  g.save(); g.clip(); g.fillStyle = '#00000038'; g.beginPath(); g.ellipse(6, 44, 52, 22, 0, 0, 7); g.fill(); g.fillStyle = '#ffffff40'; g.beginPath(); g.ellipse(-16, -22, 12, 7, -.6, 0, 7); g.fill(); g.restore();
  g.fillStyle = body;
  if (ex.includes('cap')) { g.fillStyle = '#c03a5a'; g.beginPath(); g.ellipse(0, -36, 52, 26, 0, Math.PI, 0); g.closePath(); g.fill(); ol(g, 4); g.fillStyle = '#fff'; for (const [a, b] of [[-26, -44], [6, -52], [28, -40]]) { g.beginPath(); g.arc(a, b, 5, 0, 7); g.fill(); } }
  if (ex.includes('tail')) { g.strokeStyle = d.color; g.lineWidth = 5; g.beginPath(); g.moveTo(38, 30); g.quadraticCurveTo(78, 40 + Math.sin(t * 3) * 6, 68, 0); g.stroke(); }
  if (ex.includes('horns')) { g.fillStyle = '#f1e6d2'; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(sx * 18, -34); g.quadraticCurveTo(sx * 26, -56, sx * 36, -66); g.quadraticCurveTo(sx * 40, -44, sx * 34, -26); g.closePath(); g.fill(); ol(g, 3.5); } }
  if (ex.includes('crown')) { g.fillStyle = '#f2c14e'; g.beginPath(); g.moveTo(-24, -44); g.lineTo(-24, -64); g.lineTo(-12, -52); g.lineTo(0, -70); g.lineTo(12, -52); g.lineTo(24, -64); g.lineTo(24, -44); g.closePath(); g.fill(); ol(g, 3.5); }
  if (ex.includes('helm')) { g.fillStyle = '#1a1a20'; g.fillRect(-30, -14, 60, 10); }
  if (ex.includes('cracks')) { g.strokeStyle = '#3d454d'; g.lineWidth = 2; g.beginPath(); g.moveTo(-20, -38); g.lineTo(-8, -10); g.lineTo(-22, 20); g.moveTo(30, 0); g.lineTo(18, 30); g.stroke(); }
  if (ex.includes('teeth')) { g.fillStyle = '#f1e6d2'; for (let i = -24; i <= 16; i += 10) { g.beginPath(); g.moveTo(i, 16); g.lineTo(i + 5, 27); g.lineTo(i + 10, 16); g.closePath(); g.fill(); ol(g, 2); } }
  const eyes = d.eyes || 'normal', ey = d.body === 'box' ? -10 : -8;
  const ax = CB ? LX + Math.cos(aimAng) * 200 : e.x, ay = CB ? LY + 200 : 400;
  const lx = Math.max(-3, Math.min(3, (ax - e.x) / 60)), ly = Math.max(-2, Math.min(3, (ay - e.y) / 120));
  const blink = Math.sin(t * 1.3 + e.x) > .985 ? .15 : 1;
  if (eyes === 'one') { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, ey, 20, 20 * blink, 0, 0, 7); g.fill(); g.fillStyle = '#c0203a'; g.beginPath(); g.arc(lx * 2, ey + ly * 2, 9 * blink, 0, 7); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.arc(lx * 2, ey + ly * 2, 4 * blink, 0, 7); g.fill(); }
  else if (eyes === 'many') { g.fillStyle = '#e0484f'; for (const [a, b] of [[-14,-14],[14,-14],[-24,-2],[24,-2],[-8,0],[8,0]]) { g.beginPath(); g.arc(a, b, 4, 0, 7); g.fill(); } }
  else for (const sx of [-1, 1]) {
    if (eyes === 'glow') { g.shadowColor = '#45d6cf'; g.shadowBlur = 12; g.fillStyle = '#45d6cf'; g.beginPath(); g.arc(sx * 12, ey, 5, 0, 7); g.fill(); g.shadowBlur = 0; continue; }
    if (eyes === 'socket') { g.fillStyle = '#2a1a23'; g.beginPath(); g.arc(sx * 15, ey, 10, 0, 7); g.fill(); g.fillStyle = '#e0484f'; g.beginPath(); g.arc(sx * 15 + lx, ey + ly, 3, 0, 7); g.fill(); continue; }
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(sx * 15, ey, 11, 12 * blink, 0, 0, 7); g.fill(); ol(g, 3);
    g.fillStyle = INK; g.beginPath(); g.ellipse(sx * 15 + lx, ey + ly, 6 * blink, 7 * blink, 0, 0, 7); g.fill();
    if (blink > .5) { g.fillStyle = '#fff'; g.beginPath(); g.arc(sx * 15 + lx + 2, ey + ly - 3, 2.2, 0, 7); g.fill(); }
  }
  if (ex.includes('batwings') && eyes === 'normal') { g.fillStyle = '#fff'; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(sx * 4 - 3, 12); g.lineTo(sx * 4 + 3, 12); g.lineTo(sx * 4, 19); g.closePath(); g.fill(); ol(g, 1.5); } g.beginPath(); g.moveTo(-9, 11); g.quadraticCurveTo(0, 15, 9, 11); g.lineWidth = 2.5; g.strokeStyle = INK; g.stroke(); }
  g.restore();
}
function draw() {
  const g = ctx, th = DATA.acts[AI()].theme;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, cv.width, cv.height);
  g.save();
  const shx = shake ? (Math.random() - .5) * shake * LAY.ks : 0, shy = shake ? (Math.random() - .5) * shake * LAY.ks : 0;
  const R = RSC; // px del canvas por px de pantalla
  const toS = () => g.setTransform(R * LAY.ks, 0, 0, R * LAY.ks, R * (LAY.sx + shx), R * (LAY.sy + shy));
  const toB = () => g.setTransform(R * LAY.kb, 0, 0, R * LAY.kb, R * (LAY.bx + shx), R * (LAY.by + shy));
  toS();
  // Escenario (izquierda)
  let gr; toonScene(g, th, CB.kind === 'boss', time);
  for (const m of motes) { const x = m.x * SW / W; g.fillStyle = `rgba(255,240,220,${.04 + m.a * .06})`; g.fillRect(x, m.y * H / 740, 2, 2); }
  drawPlayer(g);
  const fighting = CB.started, proj = projected(), t0 = CB.enemies.length ? tgt() : null;
  [...CB.enemies].sort((a, b) => (b.d.boss ? 1 : 0) - (a.d.boss ? 1 : 0)).forEach(e => { if (e.alive || e.dead < 1) drawMonster(g, e, true, time); });
  CB.enemies.forEach(e => {
    if (!e.alive) return;
    const hit = CB.shot && (CB.mode === 'shot' || CB.mode === 'resolve') ? (e === t0 ? proj.main : 0) + proj.aoe : 0;
    if (e.d.boss) drawBossBar(g, e, hit);
    else {
      const bw = 92, by = GROUND + 16;
      toonBar(g, e.x, by, bw, e.hp / e.max, '#e0404f', e.armor, hit > 0 ? Math.min(e.hp, Math.max(0, hit - e.armor)) / e.max : 0);
      { const t = e.d.id === 'dummy' && e.max === Number.MAX_VALUE ? '∞' : `${bigN(e.hp)}/${bigN(e.max)}`; txt(t, e.x, by + 7, '#fff', t.length > 9 ? 14 : t.length > 7 ? 16 : 18); }
    }
    const mv = curMove(e);
    const ic = {atk: ['sword', '#ff6b6b'], multi: ['sword', '#ff6b6b'], def: ['shield', '#7fb2ff'], defall: ['shield', '#7fb2ff'], buf: ['up', '#c27bff'], heal: ['heart', '#8de05a'], regen: ['heart', '#8de05a'], weak: ['down', '#c27bff'], ppoison: ['drop', '#8de05a'], web: ['web', '#c8c8d0'], charge: ['hourglass', '#ffd257'], release: ['sword', '#ff3a3a'], wound: ['fang', '#e0484f'], shell: ['shield', '#ffd257'], thorns: ['spikes', '#ff9a3c'], drain: ['down', '#c27bff'], summon: ['skull', '#c27bff'], idle: ['shield', '#9a8aa8']}[mv.t] || ['shield', '#9a8aa8'];
    const val = mv.t === 'multi' ? `${bigN(atkVal(mv, e))}×${mv.n}` : mv.t === 'atk' || mv.t === 'release' ? bigN(atkVal(mv, e)) : mv.t === 'charge' ? '…' : mv.t === 'wound' ? bigN(mv.v) : mv.v == null ? '' : bigN(mv.v);
    const iy = intentY(e);
    if (e.stunned || e.frozen) { g.beginPath(); g.roundRect(e.x - 52, iy - 15, 104, 30, 9); g.fillStyle = '#2a1530'; g.fill(); ol(g, 3); txt(e.frozen ? 'Congelado' : 'Aturdido', e.x, iy, e.frozen ? '#bfe8ff' : '#ffd257', 22); } else {
    g.beginPath(); g.roundRect(e.x - 34, iy - 15, 70, 30, 9); g.fillStyle = '#2a1530'; g.fill(); ol(g, 3); g.beginPath(); g.roundRect(e.x - 31, iy - 12, 64, 24, 7); g.strokeStyle = ic[1]; g.lineWidth = 2; g.stroke();
    g.save(); g.translate(e.x - 16, iy); drawIcon(g, ic[0], 8.5); g.restore();
    txt(val, e.x + 12, iy, ic[1], 24);
    }
    const st = statusList(e);
    st.forEach(([sv, c, k], j) => { const sx = e.x - (st.length - 1) * 19 + j * 38; g.save(); g.translate(sx - 9, GROUND + 44); g.fillStyle = c; drawIcon(g, k, 6.5); g.restore(); txt(sv, sx + 7, GROUND + 44, c, 20); });
    if (fighting && e === t0 && CB.enemies.filter(x => x.alive).length > 1) {
      g.strokeStyle = '#45d6cf'; g.lineWidth = 2.5; g.setLineDash([6, 5]); g.lineDashOffset = -time * 20;
      g.beginPath(); g.ellipse(e.x, GROUND - 2, 50 * e.s, 10, 0, 0, 7); g.stroke(); g.setLineDash([]);
    }
  });
  // Lectura del tiro (sin barra)
  const sh = CB.shot;
  if (sh && (CB.mode === 'shot' || CB.mode === 'resolve')) {
    // Al resolver, la lectura queda congelada con los valores del tiro (si no, la debilidad o la vida nueva del enemigo la cambian).
    const F = CB.mode === 'resolve' && sh.final, tot = F ? F.main + F.aoe : proj.main + proj.aoe, lethal = F ? F.lethal : t0 && proj.main + proj.aoe >= t0.hp + t0.armor;
    const bx = F ? F.x : sh.dmg + sh.aoe, bm = F ? F.m : sh.mult;
    txt(`${bigN(bx)} × ${bm >= 1000 ? bigN(bm) : fmt(bm)}`, SW / 2, 452, '#a8968a', 26);
    txt(lethal ? `${bigN(tot)}  ¡LETAL!` : bigN(tot), SW / 2, 484, lethal ? '#ffd257' : '#fff', 38);
  } else if (CB.mode !== 'won') txt(CB.mode === 'prep' ? (CB.started ? 'Reorganiza y vuelve a tirar' : 'Prepara tu mesa') : 'Apunta y lanza', SW / 2, 470, '#a8968a', 26);
  // Mesa (derecha)
  if (document.body.classList.contains('stagedim')) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(6,2,8,.72)'; g.fillRect(0, 0, cv.width, cv.height); g.restore(); }
  toB();
  if (!artNow() && !LAY.desk) { toonWall(g, SW, -20, W - SW + 20, H + 40, th, 99); g.fillStyle = '#0005'; g.fillRect(SW, -20, W - SW + 20, H + 40); }
  if (bart('frame') && bart('bg')) {
    g.drawImage(bart('bg'), WL - 4, CEIL - 4, WR - WL + 8, SLOT_Y + TRON_H - CEIL + 8);
    g.fillStyle = '#0000002a'; g.fillRect(WL, SLOT_Y - 4, WR - WL, TRON_H + 4);
    nine(g, bart('frame'), WL - 16, CEIL - 16, WR - WL + 32, SLOT_Y + TRON_H - CEIL + 32, 72, 21);
  } else {
    toonBoardFrame(g, WL, CEIL, WR, SLOT_Y + TRON_H);
    gr = g.createLinearGradient(0, CEIL, 0, SLOT_Y + TRON_H); gr.addColorStop(0, th.board[0]); gr.addColorStop(1, th.board[1]);
    g.fillStyle = gr; g.fillRect(WL, CEIL, WR - WL, SLOT_Y + TRON_H - CEIL);
  }
  if (!artNow() && !LAY.desk) { g.fillStyle = INK; g.fillRect(SW, -20, 5, H + 40); }
  if (CB.mode === 'prep') {
    g.strokeStyle = '#ffffff12'; g.lineWidth = 1;
    if (C.offsetGrid) { for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const [x, y] = center(c, r); hexPath(g, x, y, HR); g.stroke(); } }
    else {
      for (let i = 0; i <= COLS; i++) { g.beginPath(); g.moveTo(GX + i * CELL, GY); g.lineTo(GX + i * CELL, GY + ROWS * CELL); g.stroke(); }
      for (let j = 0; j <= ROWS; j++) { g.beginPath(); g.moveTo(GX, GY + j * CELL); g.lineTo(GX + COLS * CELL, GY + j * CELL); g.stroke(); }
    }
    if (hover) {
      const mg = sameMerge(hand, G.board[hover[1]][hover[0]]);
      g.strokeStyle = mg ? '#ffd257' : '#45d6cf'; g.lineWidth = mg ? 3 : 2; if (C.offsetGrid) { const [hx, hy] = center(hover[0], hover[1]); hexPath(g, hx, hy, HR - 2); g.stroke(); } else g.strokeRect(GX + hover[0] * CELL + 2, GY + hover[1] * CELL + 2, CELL - 4, CELL - 4);
    }
  }
  { const P = bart('pin'), pr = PINR * 1.9; if (P) for (const [px, py] of pins) g.drawImage(P, px - pr, py - pr, pr * 2, pr * 2); else { g.fillStyle = th.pin; for (const [px, py] of pins) { g.beginPath(); g.arc(px, py, PINR, 0, 7); g.fill(); } } }
  g.lineWidth = 2; g.strokeStyle = '#45d6cf40';
  eachCell((cl, c, r) => { for (const dir of links(cl)) { const [nc, nr] = step(c, r, dir); if (nc >= 0 && nc < COLS && nr >= 0 && nr < ROWS && G.board[nr][nc]) { const [x1, y1] = center(c, r), [x2, y2] = center(nc, nr); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); } } });
  for (const b of beams) {
    g.strokeStyle = `rgba(${b.col || '69,214,207'},${b.life * 2.6})`; g.lineWidth = 4; g.beginPath(); g.moveTo(b.x1, b.y1);
    for (let k = 1; k < 5; k++) { const t = k / 5; g.lineTo(b.x1 + (b.x2 - b.x1) * t + (Math.random() - .5) * 8, b.y1 + (b.y2 - b.y1) * t + (Math.random() - .5) * 8); }
    g.lineTo(b.x2, b.y2); g.stroke();
  }
  eachCell((cl, c, r) => drawItem(g, cl, ...center(c, r)));
  if (CB.mode === 'prep' && hand) { g.globalAlpha = .85; if (hover && !drag) drawItem(g, hand, ...center(...hover)); else drawItem(g, hand, aimPt.x, aimPt.y, 1.1); g.globalAlpha = 1; }
  if (CB.mode === 'prep' && hover && hand && sameMerge(hand, G.board[hover[1]][hover[0]])) {
    const [hx, hy] = center(hover[0], hover[1]), ly = Math.max(18, hy - (C.offsetGrid ? HR : CELL / 2) - 22);
    g.font = `20px ${FD}`; const tw = g.measureText('Mejorar').width + 18;
    g.fillStyle = '#1a0f15ee'; g.fillRect(hx - tw / 2, ly - 13, tw, 26); g.strokeStyle = '#ffd257'; g.lineWidth = 2; g.strokeRect(hx - tw / 2, ly - 13, tw, 26);
    txt('Mejorar', hx, ly, '#ffd257', 20);
  }
  drawTroneras(g);
  g.fillStyle = '#0c060a'; g.beginPath(); g.arc(LX, LY - 8, 16, 0, Math.PI); g.fill();
  if (CB.mode === 'aim') {
    let x = LX, y = LY, vx = Math.cos(aimAng) * C.ballSpeed, vy = Math.sin(aimAng) * C.ballSpeed;
    g.fillStyle = '#45d6cf';
    for (let i = 0; i < 26; i++) {
      for (let s = 0; s < 3; s++) { vy += grav() * .006; x += vx * .006; y += vy * .006; if (x < WL + BR || x > WR - BR) vx = -vx; }
      if (y > GY + 90) break;
      g.globalAlpha = 1 - i / 26; g.beginPath(); g.arc(x, y, 2.8, 0, 7); g.fill();
    }
    g.globalAlpha = 1; g.shadowColor = '#45d6cf'; g.shadowBlur = 10; g.fillStyle = '#fffbea'; g.beginPath(); g.arc(LX, LY, BR, 0, 7); g.fill(); g.shadowBlur = 0;
  }
  for (const b of CB.balls) {
    b.trail.forEach(([x, y], i) => { g.fillStyle = `rgba(69,214,207,${i / 22})`; g.beginPath(); g.arc(x, y, BR * i / 10, 0, 7); g.fill(); });
    g.drawImage(glowSprite('#45d6cf'), b.x - BR * 3, b.y - BR * 3, BR * 6, BR * 6); g.fillStyle = '#fffbea'; g.beginPath(); g.arc(b.x, b.y, BR, 0, 7); g.fill();
  }
  // efectos: cada uno con la escala de su zona (mesa a la derecha de SW, escenario a la izquierda)
  for (const zb of [true, false]) {
    if (!zb) toS();
    for (const p of parts) { if ((p.x >= SW) !== zb) continue; g.globalAlpha = Math.min(1, p.life * 2); g.fillStyle = p.col; g.fillRect(p.x - p.sz / 2, p.y - p.sz / 2, p.sz, p.sz); }
    g.globalAlpha = 1;
    for (const f of floats) { if ((f.x >= SW) !== zb) continue; g.globalAlpha = Math.min(1, f.life * 2); txt(f.txt, f.x, f.y, f.col, Math.round(f.size * f.s)); }
    g.globalAlpha = 1;
  }
  for (const s of strikes) {
    const p = Math.min(1, s.t / s.dur), e = p * p, x = s.x0 + (s.x1 - s.x0) * e, y = s.y0 + (s.y1 - s.y0) * e - Math.sin(p * Math.PI) * 70;
    g.shadowColor = s.col; g.shadowBlur = 24; g.fillStyle = s.col; g.beginPath(); g.arc(x, y, s.sz * (1 - p * .3), 0, 7); g.fill(); g.shadowBlur = 0;
    for (let k = 1; k < 5; k++) { const q = Math.max(0, p - k * .05), qe = q * q; g.globalAlpha = .5 - k * .1; g.beginPath(); g.arc(s.x0 + (s.x1 - s.x0) * qe, s.y0 + (s.y1 - s.y0) * qe - Math.sin(q * Math.PI) * 70, s.sz * (1 - k * .15), 0, 7); g.fill(); }
    g.globalAlpha = 1;
  }
  for (const s of slashes) { g.strokeStyle = `rgba(255,90,90,${s.life * 3})`; g.lineWidth = 5; g.beginPath(); g.moveTo(s.x - 30, s.y - 20); g.lineTo(s.x + 30, s.y + 20); g.stroke(); }
  if (big) { const a = Math.min(1, big.life * 2), sc = 1 + Math.max(0, big.life - 1.2) * 2; g.globalAlpha = a; g.save(); g.translate(SW / 2, 70); g.scale(sc, sc); txt(big.txt, 0, 0, '#ffd257', 60); g.restore(); g.globalAlpha = 1; }
  g.restore();
  g.setTransform(1, 0, 0, 1, 0, 0); const cw = cv.width, chh = cv.height;
  if (!artNow()) { const vg = g.createRadialGradient(cw / 2, chh / 2, chh * .45, cw / 2, chh / 2, Math.max(cw, chh) * .62); vg.addColorStop(0, '#0000'); vg.addColorStop(1, '#0006'); g.fillStyle = vg; g.fillRect(0, 0, cw, chh); }
  if (redFlash) { g.fillStyle = `rgba(200,20,40,${redFlash * .5})`; g.fillRect(0, 0, cw, chh); }
  if (whiteFlash) { g.fillStyle = `rgba(255,255,255,${whiteFlash * .5})`; g.fillRect(0, 0, cw, chh); }
}
function drawBossBar(g, e, hit) {
  const x0 = 40, x1 = SW - 40, w = x1 - x0, y = 40, h = 22;
  g.beginPath(); g.roundRect(x0 - 14, y - 30, w + 28, h + 42, 16); const bg = g.createLinearGradient(0, y - 30, 0, y + h + 12); bg.addColorStop(0, '#6a3a5a'); bg.addColorStop(1, '#3a1a30'); g.fillStyle = bg; g.fill(); ol(g, 4);
  g.fillStyle = '#ffffff22'; g.beginPath(); g.roundRect(x0 - 6, y - 26, w + 12, 4, 2); g.fill();
  for (const sx of [x0 - 14, x1 + 14]) { g.beginPath(); g.arc(sx, y + h / 2 - 4, 10, 0, 7); g.fillStyle = '#ffc94a'; g.fill(); ol(g, 3); g.beginPath(); g.arc(sx, y + h / 2 - 4, 4, 0, 7); g.fillStyle = '#a02838'; g.fill(); }
  txt(e.d.name.toUpperCase(), SW / 2, y - 12, '#ffc94a', 26);
  g.beginPath(); g.roundRect(x0, y, w, h, 10); g.fillStyle = '#2a0c18'; g.fill(); ol(g, 3);
  if (e.hp > 0) { g.save(); g.beginPath(); g.roundRect(x0, y, w, h, 10); g.clip(); const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#ff7a84'); gr.addColorStop(1, '#c02838'); g.fillStyle = gr; g.fillRect(x0, y, w * e.hp / e.max, h); g.fillStyle = '#ffffff44'; g.fillRect(x0 + 6, y + 3, Math.max(0, w * e.hp / e.max - 12), 4);
    if (hit > 0) { const eff = Math.max(0, hit - e.armor), ww = w * Math.min(e.hp, eff) / e.max, a = .6 + Math.sin(time * 10) * .3; g.fillStyle = `rgba(255,240,210,${a})`; g.fillRect(x0 + w * e.hp / e.max - ww, y, ww, h); }
    for (let k = 1; k < 10; k++) { g.fillStyle = '#1f102640'; g.fillRect(x0 + w * k / 10, y, 2, h); }
    g.restore(); }
  txt(`${bigN(e.hp)} / ${bigN(e.max)}`, SW / 2, y + h / 2, '#fff', 22);
  if (e.armor > 0) { g.beginPath(); g.roundRect(x0 - 2, y - 2, w + 4, h + 4, 12); g.strokeStyle = '#7fb2ff'; g.lineWidth = 3; g.stroke(); shieldBadge(g, x0 - 14, y + h / 2 - 2, 16, e.armor); }
}
const spriteTop = d => enArt(d.id) ? EN_ART[d.id].h - 54 + (EN_ART[d.id].fly ? 14 : 0) : (d.extras || []).some(x => ['horns', 'crown', 'cap'].includes(x)) || d.body === 'hood' ? 72 : (d.extras || []).includes('dragonwings') ? 58 : 52;
const intentY = e => enArt(e.d.id) && e.artS ? Math.max(e.d.boss ? 84 : 20, GROUND - (EN_ART[e.d.id].h + (EN_ART[e.d.id].fly ? 18 : 0)) * e.artS - 26) + Math.sin(time * 3 + e.x) * 2 : Math.max(e.d.boss ? 84 : 20, e.y - spriteTop(e.d) * e.s - 26) + Math.sin(time * 3 + e.x) * 2;
function statusList(e) {
  const st = [];
  if (e.burn) st.push([bigN(e.burn), '#ff9a3c', 'flame']);
  if (e.poison) st.push([bigN(e.poison), '#8de05a', 'drop']);
  if (e.str > 0) st.push([`${e.str}`, '#c27bff', 'up']);
  if (e.stunM) st.push([`${e.stunM}/${ctlThr(e, 'stun')}`, '#ffd257', 'hammer']);
  if (e.frost) st.push([`${e.frost}/${ctlThr(e, 'frost')}`, '#7fc8ff', 'gem']);
  if (e.ctlRes) st.push(['', '#a8968a', 'shield']);
  if (CB && furyF() > 1) st.push([`+${Math.round((furyF() - 1) * 100)}%`, '#ff6b6b', 'up']);
  if (e.shell) st.push(['∞', '#ffd257', 'shield']);
  if (e.thorns) st.push([bigN(e.thorns), '#ff9a3c', 'spikes']);
  if (e.vuln) st.push([bigN(e.vuln), '#ff7a7a', 'eye']);
  if (e.eweak) st.push([bigN(e.eweak), '#c27bff', 'down']);
  return st;
}
let plHurt = 0;
const HURT_CV = Object.assign(document.createElement('canvas'), {width: 240, height: 260});
function drawPlayer(g) {
  const ch = CH[G.char], bob = Math.sin(time * 2) * 2;
  g.fillStyle = '#0008'; g.beginPath(); g.ellipse(PX, GROUND - 2, 46, 9, 0, 0, 7); g.fill();
  g.save(); g.translate(PX + (plHurt > 0 ? (Math.random() - .5) * 8 : 0), PY + 6 + bob);
  if (plHurt > .5) { // destello rojo sin filtros CSS (son muy lentos sin aceleración gráfica)
    const oc = HURT_CV, x = oc.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, 240, 260);
    x.translate(120, 140); toonHero(x, ch, 60, time, true); x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(255,70,50,.55)'; x.fillRect(0, 0, 240, 260);
    g.drawImage(oc, -120, -140);
  } else toonHero(g, ch, 60, time, true);
  g.restore();
  const bw = 100, by = GROUND + 16, P = G.P;
  toonBar(g, PX, by, bw, Math.max(0, P.hp) / P.max, '#e0404f', P.armor);
  txt(`${Math.max(0, P.hp)}/${P.max}`, PX, by + 7, '#fff', 20);
  const st = [];
  if (P.weak) st.push([`${P.weak}`, '#c27bff', 'down']);
  if (P.wound) st.push([`${P.wound}`, '#e0484f', 'fang']);
  if (P.poison) st.push([bigN(P.poison), '#8de05a', 'drop']);
  st.forEach(([sv, c, k], j) => { const sx = PX - (st.length - 1) * 19 + j * 38; g.save(); g.translate(sx - 9, GROUND + 44); g.fillStyle = c; drawIcon(g, k, 6.5); g.restore(); txt(sv, sx + 7, GROUND + 44, c, 20); });
}

