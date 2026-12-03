// ---------- Novedades (changelog) ----------
// La primera entrada es siempre la versión actual (GAME_VERSION). Añade una nueva arriba en cada versión.
const CHANGELOG = [
  {v: '0.98', date: '3 dic 2026', sec: [
    ['Interno', ['Mejoras en las herramientas de pruebas']],
  ]},
  {v: '0.97', date: '3 dic 2026', sec: [
    ['Interno', ['Mejoras en las herramientas de pruebas']],
  ]},
  {v: '0.96', date: '3 dic 2026', sec: [
    ['Interno', ['Mejoras en las herramientas de pruebas']],
  ]},
  {v: '0.95', date: '3 dic 2026', sec: [
    ['Piezas', ['Los usos por tiro de los ecos son del eco, no de la pieza: al gastarlos, la pieza sigue activándose y enlazando', 'La Mecha también recarga los ecos']],
  ]},
  {v: '0.94', date: '3 dic 2026', sec: [
    ['Piezas', ['Espejo, Runa del eco, Runa espejo y Coro rúnico ahora tienen usos por tiro según su nivel']],
    ['Interfaz', ['Shift + clic en una pieza de la mochila la coloca en el primer hueco libre de la mesa']],
  ]},
  {v: '0.93', date: '3 dic 2026', sec: [
    ['Interno', ['Mejoras en las herramientas de pruebas']],
  ]},
  {v: '0.92', date: '3 dic 2026', sec: [
    ['Interno', ['Herramientas de pruebas para equilibrar piezas y combos']],
  ]},
  {v: '0.91', date: '3 dic 2026', sec: [
    ['Rendimiento', ['Corregidos los tirones en pantallas grandes o de alta resolución', 'La calidad gráfica del combate se ajusta sola si el equipo va justo']],
  ]},
  {v: '0.90', date: '3 dic 2026', sec: [
    ['Rendimiento', ['Los combos enormes ya no ralentizan el juego, por grande que sea el tiro', 'Los tiros muy largos aceleran poco a poco y nunca se eternizan']],
    ['Combate', ['El daño de los combos gigantes ahora es exacto']],
  ]},
  {v: '0.89', date: '2 dic 2026', sec: [
    ['Interfaz', ['Toda la interfaz escala con la pantalla en PC: menú, campamento, grimorio, mapa, tienda y ventanas', 'Iconos más grandes en la mochila']],
  ]},
  {v: '0.88', date: '2 dic 2026', sec: [
    ['Interfaz', ['Combate rediseñado para pantalla completa: el escenario ocupa todo el lado izquierdo con el suelo más abajo, la mesa va a la derecha a toda altura con la mochila y los controles debajo', 'La ventana de recompensas escala con la pantalla y ya no tapa a tu personaje']],
  ]},
  {v: '0.87', date: '2 dic 2026', sec: [
    ['Interfaz', ['La ventana de recompensas aparece en el escenario y oscurece todo salvo la mesa, la mochila, los controles y la barra superior']],
  ]},
  {v: '0.86', date: '2 dic 2026', sec: [
    ['Interfaz', ['Ventana de recompensas rediseñada al estilo Megabonk: filas con franja de rareza, etiqueta «Nueva» para piezas que nunca has visto y acciones redondas con contador', 'La descripción de cada pieza aparece al pasar el ratón']],
  ]},
  {v: '0.85', date: '2 dic 2026', sec: [
    ['Interfaz', ['Las ventanas tras ganar un combate oscurecen toda la pantalla y quedan centradas']],
  ]},
  {v: '0.84', date: '2 dic 2026', sec: [
    ['Interfaz', ['Nueva ventana de recompensas: el combate se ve oscurecido detrás, las cartas muestran rareza y efectos, y Cambiar y Bloquear siempre están (bloqueados si no te quedan)', 'Fuera los avisos de «nivel 2» al fusionar', 'Fuera el retrato de la barra superior', 'Nuevos iconos de Registro y Menú']],
    ['Piezas', ['Miasma ahora es agotable: tantos usos por tiro como su nivel']],
  ]},
  {v: '0.83', date: '2 dic 2026', sec: [
    ['Interfaz', ['La armadura se muestra como un escudo con su número al principio de la barra de vida, y la barra se bordea de azul mientras dure (enemigos, jefes y tu héroe)']],
  ]},
  {v: '0.82', date: '2 dic 2026', sec: [
    ['Estados', ['Vulnerable: el enemigo recibe un 50% más de daño mientras dure; cada carga es un turno más (antes cada carga sumaba un 10%)', 'Fuerza → Fortalecido: sus ataques hacen un 50% más mientras dure; cada carga es un turno más', 'Ojo del verdugo: el vulnerable hace un 75% en vez de un 50%', 'Élite Furiosa: siempre fortalecida']],
    ['Infinito', ['El daño enemigo crece más rápido en el infinito (×1,5 por nivel) y cada golpe suma un 3% de tu vida máxima por nivel', 'La armadura de las piezas crece más despacio en el infinito']],
  ]},
  {v: '0.81', date: '2 dic 2026', sec: [
    ['Mesa', ['En las cadenas gigantes el daño crece de forma continua durante el tiro, sin saltos al final']],
  ]},
  {v: '0.80', date: '2 dic 2026', sec: [
    ['Mesa', ['Las reacciones en cadena gigantes ya no pierden daño']],
  ]},
  {v: '0.79', date: '2 dic 2026', sec: [
    ['Mesa', ['Las piezas hacen un bote elástico al recibir un golpe (crecen, se encogen y vuelven), y se ve bien incluso a ×16', 'La aceleración del tiro solo afecta a la mesa: enemigos, héroe y efectos van a su ritmo']],
  ]},
  {v: '0.78', date: '2 dic 2026', sec: [
    ['Recompensas', ['Botón Cambiar: saca tres piezas nuevas (1 por partida de base)', 'Botón Bloquear: esa pieza no vuelve a salir en la partida y se cambia por otra']],
    ['Campamento', ['Dados trucados: +3 cambios por nivel (hasta 10)', 'Sello de veto: +1 bloqueo por nivel (hasta 5)']],
    ['Interfaz', ['La barra de vida de los enemigos muestra vida/máximo, y la armadura va a continuación de la vida en vez de taparla']],
  ]},
  {v: '0.77', date: '2 dic 2026', sec: [
    ['Interfaz', ['Descripciones de piezas unificadas: siempre en el mismo orden (daño, crítico, multiplicador, armadura, vida, estados, oro, efectos de mesa y usos)', 'Los límites «una vez por tiro» van juntos en la última línea, y no aparecen en piezas de combate ni agotables', 'Usos siempre como «N usos por tiro» o «N usos por combate»']],
  ]},
  {v: '0.76', date: '2 dic 2026', sec: [
    ['Piezas', ['Barril de pólvora y Ánfora de peste: al final del tiro suben un 10% la quemadura o el veneno que ya tienen los enemigos (más con el nivel)']],
    ['Interfaz', ['Las maldiciones de los jefes aparecen como pasiva en su ficha', 'Quitado el tinte rojo que se veía como un recuadro en los combates contra jefes', 'Aviso para recargar cuando hay una versión nueva publicada']],
  ]},
  {v: '0.75', date: '2 dic 2026', sec: [
    ['Piezas', ['Las piezas de un uso por combate ahora son hexagonales y muestran sus usos con rombos', 'Tienen tantos usos por combate como su nivel (1, 2 o 3)', 'Barril de pólvora: al final del tiro suma un 5% de daño y quema a todos un 10% del daño del tiro', 'Ánfora de peste: igual, pero con veneno']],
  ]},
  {v: '0.74', date: '2 dic 2026', sec: [
    ['Piezas', ['Barril de pólvora rehecho: ya no se agota, daña a todos, quema, crece con cada golpe en el tiro y despide la bola con fuerza', 'El Barril infernal también crece con cada golpe']],
    ['Interfaz', ['La ficha de un enemigo muestra solo su nombre, su vida y su pasiva; los movimientos están en el Grimorio', 'Las pistas se cierran solas al salir de la sala', 'Fuera la pista del pozo']],
    ['Rendimiento', ['Recibir daño ya no provoca un tirón']],
  ]},
  {v: '0.73', date: '2 dic 2026', sec: [
    ['Partida', ['Si sales al menú en mitad de un combate, Continuar te devuelve a ese combate con la mesa como la dejaste']],
    ['Interfaz', ['Las reliquias se venden desde cada una: púlsala en la barra superior', 'Los botones ya no muestran teclas: los atajos están en Ajustes → Controles', 'La barra superior se ve bien también en el primer acto']],
    ['Rendimiento', ['Vuelven los textos de daño en las cadenas gigantes, sin frenar el juego']],
  ]},
  {v: '0.72', date: '2 dic 2026', sec: [
    ['Rendimiento', ['Las reacciones en cadena gigantes ya no congelan el juego']],
  ]},
  {v: '0.71', date: '2 dic 2026', sec: [
    ['Rendimiento', ['Los tiros enormes ya no ralentizan el juego: brillos de piezas y enemigos mucho más ligeros', 'Menos textos flotantes a la vez durante el tiro, para que se lean mejor', 'Física de la bola más eficiente']],
  ]},
  {v: '0.70', date: '2 dic 2026', sec: [
    ['Equilibrio', ['Regenerador ya no se cura cada turno: ahora es un movimiento más de su ciclo, que verás en sus intenciones', 'Ese turno se cura un 15% de su vida máxima, o la mitad si arde o está envenenado']],
  ]},
  {v: '0.69', date: '2 dic 2026', sec: [
    ['Interfaz', ['Novedades en el menú principal, con los cambios de cada versión', 'Pulsa la versión del menú para abrirlas']],
    ['Tutorial', ['Las tarjetas ya no se quedan fuera de lugar si te adelantas: al ganar de un tiro o al entrar en una sala, pasa a la siguiente']],
  ]},
  {v: '0.68', date: '2 dic 2026', sec: [
    ['Enemigos', ['18 enemigos nuevos pintados a mano: actos 4 y 5, jefes incluidos', 'Ya no queda ningún enemigo dibujado por código']],
    ['Mesa', ['La bola se comporta igual a cualquier velocidad', 'Las runas tienen formas distintas (línea, V, Y y X) y ganan una flecha a nivel 3', 'La Alabarda activa en X', 'Corregidas las flechas de las piezas fusionadas en el altar']],
    ['Equilibrio', ['Regenerador: 3% por turno y se anula con quemadura o veneno', 'Espinas: como mucho un 35% de tu vida máxima por tiro', 'Coraza de púas: quita un 4% de la vida máxima del atacante', 'Pozo: beber también cura la vida máxima ganada']],
    ['Interfaz', ['Vista previa de daño ajustada a la barra de vida']],
  ]},
  {v: '0.67', date: '2 dic 2026', sec: [
    ['Sistemas', ['Eliminadas las gemas y el joyero', 'Eliminado el relicario: si no tienes hueco, vendes una reliquia para coger otra']],
    ['Tutorial', ['Tutorial nuevo por lecciones, con progreso y opción de saltarlo', 'Pistas la primera vez que entras en cada sala (desactivables en Ajustes)']],
    ['Contenido', ['El evento Veta cristalina ahora da oro']],
    ['Interfaz', ['Versión visible en el menú principal']],
  ]},
  {v: '0.66', date: 'nov 2026', sec: [
    ['Enemigos', ['18 enemigos pintados a mano (tandas 1 a 3)', 'Los enemigos pisan el suelo y tienen tamaños ajustados']],
    ['Plataformas', ['Modo móvil: combate, menús y ventanas adaptados', 'El juego se publica en la web y se actualiza solo']],
  ]},
];

function newsUnseen() { return META.newsSeen !== GAME_VERSION; }
function refreshNewsBadge() { const b = document.getElementById('bNews'); if (b) b.classList.toggle('fresh', newsUnseen()); }
function openNews(back) {
  META.newsSeen = GAME_VERSION; saveMeta(); refreshNewsBadge();
  let open = 0;
  const render = () => modal(`<div class="frame newsbox"><h2>Novedades</h2>
    <div class="nw-tabs">${CHANGELOG.map((c, i) => `<button class="${i === open ? 'on' : ''}" data-m="v${i}">v${c.v}${i === 0 ? ' <i>actual</i>' : ''}</button>`).join('')}</div>
    <div class="nw-body"><p class="nw-date">${esc(CHANGELOG[open].date)}</p>${CHANGELOG[open].sec.map(([h, L]) => `<h3>${esc(h)}</h3><ul>${L.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`).join('')}</div>
    <button class="btn go" data-m="close" style="margin-top:14px">Cerrar</button></div>`,
    Object.assign({close() { back ? back() : closeModal(); }}, ...CHANGELOG.map((_, i) => ({[`v${i}`]() { open = i; render(); }}))));
  render();
}
refreshNewsBadge();
document.getElementById('tVer').addEventListener('click', () => openNews());
// Aviso de versión nueva: la web publicada puede quedarse en caché; si hay otra versión, se ofrece recargar.
function checkUpdate() {
  if (!/^https?:/.test(location.protocol)) return;
  fetch('version.json?t=' + Date.now(), {cache: 'no-store'}).then(r => r.ok ? r.json() : null).then(j => {
    if (!j || !j.v || j.v === GAME_VERSION || document.getElementById('updBar')) return;
    const b = document.createElement('button'); b.id = 'updBar'; b.className = 'upd';
    b.innerHTML = `Hay una versión nueva (v${esc(j.v)}). <b>Pulsa para actualizar</b>`;
    b.onclick = () => { saveRun(); location.reload(); }; document.body.appendChild(b);
  }).catch(() => {});
}
checkUpdate(); setInterval(checkUpdate, 3 * 60 * 1000);
