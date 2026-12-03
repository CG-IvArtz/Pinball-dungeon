// ---------- Título, personajes, campamento, grimorio, ajustes ----------
function goTitle() {
  if (G && G.creative) exitCreative();
  G = null; CB = null; coachHide(); show('sTitle'); setSong('title');
  $('#tSouls').textContent = META.souls ? `${META.souls} almas` : '';
  const s = loadRun(); $('#bCont').hidden = !s; $('#bNew').classList.toggle('go', !s);
}
let selChar = 'exploradora';
const cstat = id => { META.cst = META.cst || {}; return META.cst[id] = META.cst[id] || {runs: 0, wins: 0, threats: [], bestAct: 0, bestLoop: 0, maxHit: 0}; };
