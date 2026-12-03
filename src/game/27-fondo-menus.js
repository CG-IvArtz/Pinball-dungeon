// ---------- Fondo de menús ----------
const bg = $('#bg'), bgx = bg.getContext('2d');
let bgBalls = [];
function bgFrame(dt) {
  if (bg.hidden) return;
  const w = innerWidth, h = innerHeight;
  const R = Math.min(DPR, Math.sqrt(PXMAX / (w * h))); // mismo límite de píxeles que el combate
  if (bg.width !== Math.round(w * R) || bg.height !== Math.round(h * R)) { bg.width = Math.round(w * R); bg.height = Math.round(h * R); }
  bgx.setTransform(R, 0, 0, R, 0, 0);
  const th = DATA.acts[G ? AI() : 0].theme;
  const gr = bgx.createRadialGradient(w / 2, -h * .1, 50, w / 2, h * .3, Math.max(w, h)); gr.addColorStop(0, th.sky[0]); gr.addColorStop(1, '#0a0408');
  bgx.fillStyle = gr; bgx.fillRect(0, 0, w, h);
  // Rejilla de clavijas al tresbolillo: la misma fórmula para dibujar y para chocar.
  const sp = 46, Y0 = 40, PR = 2.5, BR = 5, rowOff = r => (((r % 2) + 2) % 2) * sp / 2;
  bgx.fillStyle = '#ffffff0e';
  for (let r = 0; Y0 + r * sp < h; r++) for (let x = rowOff(r); x < w; x += sp) { bgx.beginPath(); bgx.arc(x, Y0 + r * sp, PR, 0, 7); bgx.fill(); }
  if (scene === 'sTitle' && Math.random() < dt * 3 && bgBalls.length < 26) bgBalls.push({x: Math.random() * w, y: -10, vx: (Math.random() - .5) * 40, vy: 0, tr: []});
  for (const b of bgBalls) {
    const N = 4, h2 = dt / N;
    for (let k = 0; k < N; k++) {
      b.vy += 520 * h2; b.x += b.vx * h2; b.y += b.vy * h2;
      const r0 = Math.round((b.y - Y0) / sp);
      for (let r = r0 - 1; r <= r0 + 1; r++) {
        if (r < 0) continue; const gy = Y0 + r * sp, off = rowOff(r), c0 = Math.round((b.x - off) / sp);
        for (let c = c0 - 1; c <= c0 + 1; c++) {
          const px = off + c * sp, dx = b.x - px, dy = b.y - gy, d = Math.hypot(dx, dy), md = PR + BR;
          if (d > 0 && d < md) {
            const nx = dx / d, ny = dy / d, vn = b.vx * nx + b.vy * ny;
            b.x = px + nx * md; b.y = gy + ny * md;
            if (vn < 0) { b.vx -= 1.55 * vn * nx; b.vy -= 1.55 * vn * ny; b.vx *= .98; if (Math.abs(nx) < .06) b.vx += (Math.random() - .5) * 40; }
          }
        }
      }
      if (b.x < BR) { b.x = BR; b.vx = Math.abs(b.vx) * .6; } if (b.x > w - BR) { b.x = w - BR; b.vx = -Math.abs(b.vx) * .6; }
    }
    b.tr.push([b.x, b.y]); if (b.tr.length > 8) b.tr.shift();
    b.tr.forEach(([x, y], i) => { bgx.fillStyle = `rgba(69,214,207,${i / 40})`; bgx.beginPath(); bgx.arc(x, y, 5 * i / 8, 0, 7); bgx.fill(); });
    bgx.fillStyle = '#fffbea'; bgx.beginPath(); bgx.arc(b.x, b.y, 5, 0, 7); bgx.fill();
  }
  bgBalls = bgBalls.filter(b => b.y < h + 20);
  const vg = bgx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .2, w / 2, h / 2, Math.max(w, h) * .7); vg.addColorStop(0, '#0000'); vg.addColorStop(1, '#000c');
  bgx.fillStyle = vg; bgx.fillRect(0, 0, w, h);
}
let last = performance.now(), hudT = 0;
function frame(t) {
  const raw = (t - last) / 1000, dt = Math.min(.033, raw); last = t;
  update(dt);
  if (scene === 'sCombat' && CB) { if (raw < .5 && !document.hidden) perfWatch(raw); draw(); if ((hudT += dt) > .15) { hudT = 0; hud(); } }
  else bgFrame(dt);
  syncCombatBg();
  coachPlace();
  requestAnimationFrame(frame);
}
const startUp = () => { for (const k in imgCache) delete imgCache[k]; lastRelKey = ''; if (scene === 'sTitle') goTitle(); else if (scene === 'sMap') renderMap(); else if (scene === 'sCombat') renderSide(); hud(); };
goTitle();
Promise.all([document.fonts.load('20px "Lilita One"'), document.fonts.load('700 16px "Nunito"')]).then(startUp, () => {});
document.addEventListener('pointerdown', audio, {once: true});
requestAnimationFrame(frame);
window.genMapT = (a) => genMap(a);
window.__g = {get G() { return G; }, openForge: (...a) => openForge(...a), openWell: (...a) => openWell(...a), get CB() { return CB; }, launch, beginFight, center, mk, get hand() { return hand; }, setAim: a => { aimAng = a; }, META, enterNode, reachable, pickUpgrade, openAltar, placeAt, rotate, set hand(v) { hand = v; }, openGrim, startCombat, openShop};
// Si se cierra la ventana a mitad de combate (preparando o apuntando), se guarda tal cual para reanudarlo.
addEventListener('pagehide', () => { if (G && CB && (CB.mode === 'prep' || CB.mode === 'aim')) { if (hand) { addBag(hand); hand = null; } snapCombat(); saveRun(); } });
