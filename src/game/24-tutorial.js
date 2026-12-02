// ---------- Tutorial ----------
// Una partida guiada, por lecciones cortas. Cada paso o espera a que hagas algo (wait) o se cierra con un botón (btn).
// Los pasos con "on" esperan a que llegue ese momento del juego antes de aparecer.
const TUT = [
  {on: 'map', ch: 'El descenso', title: 'El mapa', until: ['prep'], text: 'Bajas sala a sala hasta el guardián de cada acto. Las salas iluminadas son las que puedes alcanzar.', todo: 'Entra en el combate iluminado.', anchor: () => document.querySelector('.mn.reach'), wait: 'prep'},
  {ch: 'Tu mesa', title: 'La mesa', until: ['placed', 'fight'], text: 'Aquí cae la bola. Cada pieza que toca hace su efecto: las espadas pegan, los escudos dan armadura, las piedras rebotan y suman un poco.', anchor: () => canvasRect(GX, GY, 380, 380), btn: 'Entendido'},
  {ch: 'Tu mesa', title: 'Coloca una pieza', until: ['fight'], text: 'Tienes una espada nueva en la mochila.', todo: 'Arrástrala a una casilla vacía de la mesa.', anchor: () => $('#bag'), wait: 'placed', arg: 'espada'},
  {ch: 'Tu mesa', title: 'Cadenas', until: ['fight'], text: 'La flecha de la espada señala a una vecina: cuando la bola golpea la espada, también activa esa pieza. Un golpe, dos efectos.', todo: 'Gira la espada con R, la rueda o el botón Girar.', anchor: () => canvasRect(GX, GY, 380, 380), wait: 'rotate'},
  {ch: 'Combate', title: 'Intenciones', until: ['fight'], text: 'Sobre cada enemigo ves lo que hará en su turno. Si va a pegar fuerte, la armadura de tus escudos lo frena.', anchor: () => canvasRect(190, 40, 310, 340), btn: 'Entendido'},
  {ch: 'Combate', title: '¡A luchar!', text: 'La mesa está lista. Puedes volver a colocar piezas antes de cada combate, nunca durante.', todo: 'Pulsa Combatir.', anchor: () => $('#bFight'), wait: 'fight'},
  {ch: 'Combate', title: 'Apunta y lanza', text: 'Mueve el puntero para apuntar: la línea muestra la salida de la bola. Busca tus mejores piezas.', todo: 'Haz clic en la mesa para lanzar.', anchor: () => canvasRect(GX, GY - 40, 380, 120), wait: 'launch'},
  {on: 'resolved', ch: 'Combate', title: 'Daño × multiplicador', until: ['reward', 'map'], text: 'Las piezas suman daño; la tronera donde cae la bola suma multiplicador. Al final se multiplican: ahí salen los números grandes.', anchor: () => canvasRect(WL, SLOT_Y, WR - WL, TRON_H), btn: 'Entendido'},
  {ch: 'Combate', title: 'Su turno', until: ['reward', 'map'], text: 'Después de tus lanzamientos actúan los enemigos. La parte clara de su barra de vida es el daño que les vas a quitar.', anchor: () => canvasRect(190, 40, 310, 340), btn: 'Seguir luchando'},
  {on: 'reward', ch: 'Botín', title: 'Elige una pieza', until: ['map'], text: 'Tras cada victoria eliges botín. Busca piezas que se potencien: veneno con lo que aprovecha veneno, armadura con lo que pega según tu armadura…', todo: 'Coge una (o pasa por 5 oro).', anchor: () => document.querySelector('#mbox .cards:last-of-type'), wait: 'pick'},
  {on: 'map', ch: 'El descenso', title: 'Rutas', until: ['node'], text: 'Los caminos se cruzan: tiendas, forjas, pozos, eventos, élites y altares. Cada sala que pises por primera vez te la explicaré allí mismo.', anchor: () => $('#legend'), btn: 'Entendido'},
  {on: 'prep', ch: 'Fusión', title: 'Dos iguales, una mejor', until: ['fight'], text: 'Te he dado otra piedra. Dos piezas iguales del mismo nivel se funden en una de nivel superior.', todo: 'Suelta la piedra de la mochila sobre la piedra de la mesa.', anchor: () => $('#bag'), wait: 'fused'},
  {ch: 'Reliquias', title: 'Reliquias', until: ['fight', 'node'], text: 'Arriba llevas tus reliquias: efectos pasivos para toda la partida. Los huecos son limitados; si encuentras otra con todo lleno, vendes una (15 oro) para hacerle sitio.', anchor: () => $('#hRel'), btn: 'Entendido'},
  {ch: 'Listo', title: '¡A por todas!', until: ['fight', 'node'], text: 'Ya sabes lo esencial. El Grimorio guarda todo lo que vayas descubriendo, y te dejaré una pista la primera vez que entres en cada sala.', anchor: null, btn: 'Terminar'},
];

// Pistas de un solo uso: aparecen la primera vez que ves algo, en cualquier partida.
const TIPS = {
  shop: ['La tienda', 'Compra piezas, reliquias y servicios.'],
  forge: ['La forja', 'Un trabajo por visita: subir de nivel una pieza, pulir una reliquia o grabar una tronera para que multiplique más.'],
  altar: ['El altar', 'Une dos piezas distintas en una nueva. Algunas parejas evolucionan en algo especial; el Grimorio guarda las pistas.'],
  well: ['El pozo', 'Cura ahora o gana vida máxima para el resto de la partida.'],
  event: ['Evento', 'Cada evento es una apuesta distinta. Lee bien las opciones: algunas cuestan vida.'],
  elite: ['Élite', 'Más duro que un combate normal, pero suelta una reliquia.'],
  boss: ['Guardián', 'El jefe del acto. Mira sus intenciones: algunos cambian de fase a media vida.'],
  relicFull: ['Sin hueco', 'Tus reliquias están llenas. Vende una para quedarte la nueva, o renuncia a ella por oro.'],
};

let coachStep = null, coachTip = null;
function canvasRect(x, y, w, h) { const r = cv.getBoundingClientRect(), s = r.width / W; return {left: r.left + x * s, top: r.top + y * s, width: w * s, height: h * s}; }
const tutOn = () => G && G.tut >= 0 && G.tut < TUT.length;

function coachEvent(ev, arg) {
  if (!tutOn()) return;
  // Avanza por los pasos que este momento cumple (wait) o deja atrás (until), para que nunca quede una tarjeta fuera de lugar.
  let moved = false;
  while (tutOn()) {
    const st = TUT[G.tut], live = coachStep !== null || !st.on;
    if ((live && st.wait === ev && (!st.arg || arg === st.arg)) || (st.until && st.until.includes(ev))) { coachAdvance(); moved = true; continue; }
    break;
  }
  if (!tutOn()) { coachHide(); return; }
  const st = TUT[G.tut];
  if (coachStep === null && st.on === ev) setTimeout(() => { if (tutOn() && TUT[G.tut] === st && coachStep === null) coachShow(); }, 250);
  else if (moved && !st.on) setTimeout(() => { if (tutOn() && TUT[G.tut] === st && coachStep === null) coachShow(); }, 200);
}
// Pasa al siguiente paso sin mostrarlo (coachEvent decide si toca mostrarlo).
function coachAdvance() {
  coachHide(); G.tut++; saveRun();
  if (G.tut >= TUT.length) { G.tut = -1; META.tutDone = true; saveMeta(); }
}
function coachCard(head, title, text, todo, btns) {
  const box = $('#coach');
  box.innerHTML = `<div class="ch-head">${head}</div><b>${title}</b><p>${text}</p>${todo ? `<p class="ch-todo">${todo}</p>` : ''}<div class="row">${btns}</div>`;
  box.hidden = false;
}
function coachShow() {
  if (!tutOn()) return;
  coachTip = null; coachStep = G.tut;
  const st = TUT[G.tut], n = G.tut + 1;
  const dots = TUT.map((_, i) => `<i class="${i < G.tut ? 'd' : i === G.tut ? 'c' : ''}"></i>`).join('');
  coachCard(`<span>${esc(st.ch)}</span><span class="ch-dots" aria-label="Paso ${n} de ${TUT.length}">${dots}</span>`, st.title, st.text, st.todo,
    `<button class="btn sm ghost" id="coachSkip">Saltar tutorial</button>${st.btn ? `<button class="btn sm go" id="coachBtn">${st.btn}</button>` : ''}`);
  $('#coach').classList.remove('tip');
  const b = $('#coachBtn'); if (b) b.onclick = coachNext;
  $('#coachSkip').onclick = coachSkip;
}
function coachNext() {
  coachAdvance();
  if (tutOn() && !TUT[G.tut].on) setTimeout(() => { if (tutOn() && coachStep === null) coachShow(); }, 200);
}
function coachSkip() {
  coachHide(); if (G) { G.tut = -1; saveRun(); } META.tutDone = true; saveMeta();
  toast('Tutorial saltado. Puedes repetirlo desde Ajustes.');
}
function coachHide() { coachStep = null; coachTip = null; $('#coach').hidden = true; $('#coachRing').hidden = true; }

// Pista puntual: no bloquea, se coloca abajo y se cierra con un botón.
function tip(id) {
  if (!TIPS[id] || coachStep !== null) return;
  META.tips = META.tips || {};
  if (META.tips[id] || META.opts.tips === false) return;
  META.tips[id] = 1; saveMeta();
  const [title, text] = TIPS[id];
  coachTip = id;
  coachCard('<span>Pista</span>', title, text, '', `<button class="btn sm ghost" id="coachOff">No más pistas</button><button class="btn sm go" id="coachBtn">Vale</button>`);
  $('#coach').classList.add('tip');
  $('#coachBtn').onclick = coachHide;
  $('#coachOff').onclick = () => { META.opts.tips = false; saveMeta(); coachHide(); };
}

function coachPlace() {
  const box = $('#coach'), ring = $('#coachRing');
  if (box.hidden) return;
  if (coachTip) { ring.hidden = true; box.style.left = (innerWidth - box.offsetWidth) / 2 + 'px'; box.style.top = innerHeight - box.offsetHeight - 16 + 'px'; return; }
  if (coachStep === null) return;
  const st = TUT[coachStep], el = st.anchor && st.anchor();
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
