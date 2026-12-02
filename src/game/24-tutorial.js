// ---------- Tutorial ----------
const TUT = [
  {on: 'map', title: 'El mapa', text: 'Subes sala a sala hasta el guardián del acto. Elige el combate de abajo.', anchor: () => document.querySelector('.mn.reach'), wait: 'prep'},
  {title: 'Tu mesa', text: 'Estas tres piedras son tus piezas. Arrastra la espada de la mochila a una casilla vacía.', anchor: () => $('#bag'), wait: 'placed'},
  {title: 'Cadenas', text: 'La flecha cian de la espada activa a la pieza vecina a la que apunta. Gírala con R o la rueda para que apunte a una piedra.', anchor: () => canvasRect(GX, GY, 380, 380), btn: 'Vale'},
  {title: 'A luchar', text: 'Cuando tengas la mesa lista, pulsa Combatir.', anchor: () => $('#bFight'), wait: 'fight'},
  {title: 'Intenciones', text: 'Encima del enemigo ves lo que hará en su turno. Apunta con el ratón y haz clic en la mesa para lanzar.', anchor: () => canvasRect(190, 40, 310, 340), wait: 'launch'},
  {title: 'Daño', text: 'Cada pieza que toca la bola suma daño y la tronera donde cae suma multiplicador. La parte clara de la vida del enemigo es lo que le vas a quitar.', anchor: () => canvasRect(190, 360, 310, 140), btn: 'Vale'},
  {on: 'reward', title: 'Recompensa', text: 'Elige una pieza. Busca piezas y reliquias que se potencien entre sí: veneno con lo que aprovecha el veneno, armadura con lo que pega según tu armadura…', anchor: () => document.querySelector('#mbox .cards:last-of-type'), wait: 'pick'},
  {on: 'map', title: 'Rutas', text: 'Los caminos se cruzan: tiendas, forjas, pozos de vida, eventos, élites con reliquias y altares de fusión, donde unes dos piezas distintas en una nueva. Planifica tu ruta.', anchor: () => $('#legend'), btn: 'Vale'},
  {on: 'prep', title: 'Fusión', text: 'Suelta la piedra de la mochila encima de otra piedra de la mesa: suben a una piedra de nivel 2. También puedes subir piezas en la forja.', anchor: () => $('#bag'), wait: 'fused'},
  {title: 'Listo', text: 'En los altares, ciertas parejas de piezas evolucionan en algo nuevo; el Grimorio guarda las pistas. ¡Suerte!', anchor: null, btn: 'Terminar'},
];
let coachStep = null;
function canvasRect(x, y, w, h) { const r = cv.getBoundingClientRect(), s = r.width / W; return {left: r.left + x * s, top: r.top + y * s, width: w * s, height: h * s}; }
function coachEvent(ev, arg) {
  if (!G || G.tut < 0 || G.tut >= TUT.length) return;
  const st = TUT[G.tut];
  if (coachStep === null) { if (st.on === ev) setTimeout(() => coachShow(), 250); return; }
  if (st.wait === ev && (ev !== 'placed' || arg === 'espada')) coachNext();
}
function coachShow() { if (!G || G.tut < 0 || G.tut >= TUT.length) return; coachStep = G.tut; const st = TUT[G.tut]; $('#coach').innerHTML = `<b>${st.title}</b>${st.text}${st.btn ? `<div class="row"><button class="btn sm go" id="coachBtn">${st.btn}</button></div>` : ''}`; $('#coach').hidden = false; const b = $('#coachBtn'); if (b) b.onclick = coachNext; }
function coachNext() {
  coachHide(); G.tut++; saveRun();
  if (G.tut >= TUT.length) { G.tut = -1; META.tutDone = true; saveMeta(); return; }
  const st = TUT[G.tut]; if (!st.on) setTimeout(coachShow, 200);
}
function coachHide() { coachStep = null; $('#coach').hidden = true; $('#coachRing').hidden = true; }
function coachPlace() {
  if (coachStep === null || $('#coach').hidden) return;
  const st = TUT[coachStep], el = st.anchor && st.anchor(), box = $('#coach'), ring = $('#coachRing');
  let r = el ? (el.getBoundingClientRect ? el.getBoundingClientRect() : el) : null;
  if (r && !r.width) r = null;
  if (r) {
    ring.hidden = false; Object.assign(ring.style, {left: r.left - 6 + 'px', top: r.top - 6 + 'px', width: r.width + 12 + 'px', height: r.height + 12 + 'px'});
    const bw = box.offsetWidth, bh = box.offsetHeight;
    let x = r.left + r.width + 16, y = r.top;
    if (x + bw > innerWidth - 8) x = r.left - bw - 16;
    if (x < 8) { x = Math.max(8, Math.min(innerWidth - bw - 8, r.left)); y = r.top + r.height + 14; if (y + bh > innerHeight - 8) y = Math.max(8, r.top - bh - 14); }
    box.style.left = x + 'px'; box.style.top = Math.max(8, Math.min(innerHeight - bh - 8, y)) + 'px';
  } else { ring.hidden = true; box.style.left = (innerWidth - box.offsetWidth) / 2 + 'px'; box.style.top = innerHeight * .35 + 'px'; }
}

