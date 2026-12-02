// ---------- Efectos de sonido sintetizados (capas, envolventes y filtros) ----------
const PENTA = [0, 3, 5, 7, 10];
function tn(f, d, o = {}) {
  if (!AC) return; const t = AC.currentTime + (o.at || 0), osc = AC.createOscillator(), g = AC.createGain();
  osc.type = o.type || 'triangle'; osc.frequency.setValueAtTime(f, t); if (o.f2) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.f2), t + (o.glide || d));
  if (o.det) osc.detune.value = o.det;
  const v = (o.v || .05); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + (o.a || .004)); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  let n = osc.connect(g); if (o.lp) { const f2 = AC.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = o.lp; n = n.connect(f2); }
  n.connect(o.bus || sfxG); osc.start(t); osc.stop(t + d + .03);
}
function nz2(d, o = {}) {
  if (!AC) return; const t = AC.currentTime + (o.at || 0), b = AC.createBuffer(1, Math.max(1, AC.sampleRate * d | 0), AC.sampleRate), ch = b.getChannelData(0);
  for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
  const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = b; f.type = o.type || 'bandpass'; f.frequency.setValueAtTime(o.f || 1200, t); if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + d); f.Q.value = o.q || 1;
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(o.v || .05, t + (o.a || .004)); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  s.connect(f).connect(g).connect(sfxG); s.start(t); s.stop(t + d + .02);
}
const sfxOk = (d = .1, n = 1) => AC && voiceOk(d) && (n <= 1 || voices < 18);
const sfx = {
  ui() { if (!sfxOk(.06)) return; tn(880, .05, {type: 'sine', v: .035, f2: 1180, glide: .03}); nz2(.02, {f: 5000, v: .012, type: 'highpass'}); },
  select() { if (!sfxOk(.1)) return; tn(660, .07, {type: 'triangle', v: .04}); tn(990, .09, {type: 'sine', v: .03, at: .04}); },
  target() { if (!sfxOk(.08)) return; tn(1200, .05, {type: 'square', v: .012, lp: 3000}); tn(1600, .06, {type: 'sine', v: .02, at: .025}); },
  deny() { if (!sfxOk(.2)) return; tn(150, .12, {type: 'square', v: .03, lp: 900}); tn(110, .16, {type: 'square', v: .03, lp: 700, at: .1}); },
  coin() { if (!sfxOk(.3)) return; tn(1318, .08, {type: 'square', v: .02, lp: 5000}); tn(1975, .28, {type: 'square', v: .02, lp: 6000, at: .07}); nz2(.05, {f: 7000, v: .015, type: 'highpass'}); },
  coinSmall() { if (!sfxOk(.12)) return; tn(1760 + Math.random() * 200, .1, {type: 'sine', v: .025}); tn(2637, .08, {type: 'sine', v: .012, at: .03}); },
  heal() { if (!sfxOk(.6)) return; [523, 659, 784, 1046].forEach((f, i) => tn(f, .45, {type: 'sine', v: .03, at: i * .06, a: .02})); nz2(.4, {f: 6000, v: .008, type: 'highpass', a: .1}); },
  shuffle() { if (!sfxOk(.25)) return; for (let i = 0; i < 4; i++) nz2(.05, {f: 2500 + i * 400, v: .03, at: i * .045, q: 2}); tn(700, .1, {type: 'triangle', v: .02, at: .18}); },
  gemHit(id) { if (!sfxOk(.05)) return; const k = Object.keys(DATA.gems).indexOf(id), f = [523, 587, 659, 698, 784, 880, 988, 1047, 1175, 1319, 1397, 1568][(k + 12) % 12]; tn(f * 2, .35, {type: 'sine', v: .022}); tn(f * 3, .25, {type: 'sine', v: .008, at: .02}); },
  gemSet(id) { const k = Math.max(0, Object.keys(DATA.gems).indexOf(id)), f = [523, 587, 659, 698, 784, 880, 988, 1047, 1175, 1319, 1397, 1568][k % 12]; tn(f, .5, {type: 'triangle', v: .04}); tn(f * 1.5, .5, {type: 'sine', v: .025, at: .07}); tn(f * 2, .7, {type: 'sine', v: .02, at: .14}); nz2(.25, {type: 'highpass', f: 6000, v: .012, at: .1}); },
  pickup() { if (!sfxOk(.2)) return; tn(440, .16, {type: 'triangle', v: .04, f2: 880, glide: .1}); tn(1320, .14, {type: 'sine', v: .02, at: .08}); },
  upgrade() { if (!sfxOk(.5)) return; [392, 523, 659, 784, 1046].forEach((f, i) => tn(f, .22, {type: 'square', v: .016, lp: 3500, at: i * .045})); tn(1568, .5, {type: 'sine', v: .025, at: .22}); },
  place() { if (!sfxOk(.12)) return; tn(180, .1, {type: 'triangle', v: .07, f2: 110}); nz2(.06, {f: 900, v: .03, type: 'lowpass'}); },
  lift() { if (!sfxOk(.1)) return; tn(330, .08, {type: 'triangle', v: .04, f2: 520}); },
  rotate() { if (!sfxOk(.08)) return; nz2(.03, {f: 3200, v: .03, q: 4}); tn(620, .05, {type: 'square', v: .012, lp: 2000, at: .02}); },
  fightStart() { if (!sfxOk(.8)) return; tn(60, .5, {type: 'sine', v: .12, f2: 40}); nz2(.4, {f: 400, v: .05, type: 'lowpass'}); [220, 330, 440].forEach((f, i) => tn(f, .5, {type: 'sawtooth', v: .018, lp: 1400, at: .08 + i * .02, a: .05})); },
  launch() { if (!sfxOk(.3)) return; nz2(.22, {f: 600, f2: 4000, v: .04, q: 1.5}); tn(220, .18, {type: 'triangle', v: .05, f2: 520, glide: .12}); },
  hit(n) { if (!sfxOk(.12)) return; const k = Math.min(n, 40), p = PENTA[k % 5] + 12 * Math.floor(k / 5), f = 330 * Math.pow(2, p / 12);
    tn(Math.min(f, 5000), .12, {type: 'triangle', v: .045}); tn(Math.min(f * 2, 9000), .05, {type: 'square', v: .01, lp: 6000}); nz2(.015, {f: 4000, v: .015, type: 'highpass'}); },
  peg() { if (!sfxOk(.03)) return; tn(2200 + Math.random() * 600, .03, {type: 'sine', v: .008}); },
  boing() { if (!sfxOk(.3)) return; tn(180, .28, {type: 'triangle', v: .06, f2: 720, glide: .08}); tn(720, .2, {type: 'sine', v: .02, f2: 360, at: .08}); },
  slot(m) { if (!sfxOk(.4)) return; tn(110, .2, {type: 'sine', v: .09, f2: 60}); nz2(.08, {f: 700, v: .03, type: 'lowpass'}); const f = 523 * Math.pow(2, Math.min(12, Math.round((m || 1) * 3)) / 12); tn(f, .3, {type: 'sine', v: .03, at: .03}); tn(f * 1.5, .3, {type: 'sine', v: .02, at: .07}); },
  strike() { if (!sfxOk(.4)) return; nz2(.3, {f: 1200, f2: 300, v: .05, q: .8}); tn(500, .25, {type: 'sawtooth', v: .02, f2: 120, lp: 2000}); },
  impact(total) { if (!sfxOk(.6)) return; const s = Math.min(1, Math.log10((total || 1) + 1) / 7); tn(90 - s * 40, .3 + s * .4, {type: 'sine', v: .12 + s * .08, f2: 30}); nz2(.12 + s * .3, {f: 2500, f2: 400, v: .05 + s * .05, type: 'lowpass'}); if (s > .5) tn(45, .8, {type: 'sawtooth', v: .04, lp: 300}); },
  hurt(k) { if (!sfxOk(.3)) return; tn(160 - (k || 0) * 10, .2, {type: 'square', v: .05, f2: 60, lp: 1200}); nz2(.12, {f: 1500, f2: 300, v: .06, type: 'lowpass'}); },
  block() { if (!sfxOk(.3)) return; [1180, 1770, 2650].forEach(f => tn(f, .25, {type: 'square', v: .008, lp: 5000})); nz2(.05, {f: 3000, v: .03, q: 3}); },
  armor() { if (!sfxOk(.4)) return; [600, 900].forEach((f, i) => tn(f, .3, {type: 'triangle', v: .03, at: i * .05})); nz2(.2, {f: 4000, v: .01, type: 'highpass', a: .05}); },
  buff() { if (!sfxOk(.4)) return; tn(90, .4, {type: 'sawtooth', v: .04, f2: 180, lp: 700}); tn(180, .35, {type: 'square', v: .015, f2: 360, lp: 900, at: .05}); },
  debuff() { if (!sfxOk(.5)) return; tn(520, .45, {type: 'sine', v: .04, f2: 180}); tn(530, .45, {type: 'sine', v: .03, f2: 170, det: 30}); },
  poison() { if (!sfxOk(.4)) return; for (let i = 0; i < 4; i++) tn(300 + Math.random() * 300, .07, {type: 'sine', v: .03, f2: 700, at: i * .07}); },
  web() { if (!sfxOk(.4)) return; nz2(.3, {f: 400, f2: 1600, v: .04, q: 6}); tn(140, .3, {type: 'sine', v: .04, f2: 90}); },
  summon() { if (!sfxOk(.6)) return; tn(110, .6, {type: 'sawtooth', v: .03, f2: 330, lp: 900, a: .2}); nz2(.5, {f: 300, f2: 1200, v: .03, a: .2}); },
  charge() { if (!sfxOk(.7)) return; tn(80, .7, {type: 'sawtooth', v: .05, f2: 260, glide: .7, lp: 900, a: .25}); tn(81, .7, {type: 'sawtooth', v: .03, f2: 262, glide: .7, lp: 700, det: 25, a: .25}); },
  stunned() { if (!sfxOk(.4)) return; [1400, 1100, 1400, 1100].forEach((f, i) => tn(f, .08, {type: 'sine', v: .025, at: i * .08})); },
  thorns() { if (!sfxOk(.3)) return; nz2(.1, {f: 5000, v: .04, q: 5}); tn(300, .15, {type: 'square', v: .02, f2: 150, lp: 1500}); },
  dot() { if (!sfxOk(.2)) return; nz2(.18, {f: 900, f2: 300, v: .03, type: 'lowpass'}); tn(200, .15, {type: 'triangle', v: .03, f2: 140}); },
  kill() { if (!sfxOk(.5)) return; tn(400, .35, {type: 'square', v: .03, f2: 80, lp: 1800}); nz2(.25, {f: 1800, f2: 200, v: .05, type: 'lowpass'}); tn(1046, .2, {type: 'sine', v: .02, at: .12}); },
  clank() { if (!sfxOk(.3)) return; [900, 1350].forEach(f => tn(f, .18, {type: 'square', v: .012, lp: 4000})); },
  magic() { if (!sfxOk(.8)) return; [523, 659, 784, 1046, 1318].forEach((f, i) => { tn(f, .35, {type: 'square', v: .014, lp: 4000, at: i * .07}); tn(f * 2, .5, {type: 'sine', v: .012, at: i * .07 + .02}); }); nz2(.6, {f: 8000, v: .01, type: 'highpass', a: .2}); },
  victory() {
    // Sutil: una campanita que sube y un acorde mayor suave que florece y se apaga.
    if (!sfxOk(1.2)) return;
    tn(1046, .5, {type: 'sine', v: .035, a: .005}); tn(2093, .25, {type: 'sine', v: .01, a: .005});
    tn(1568, .9, {type: 'sine', v: .04, a: .006, at: .09}); tn(3136, .35, {type: 'sine', v: .01, at: .09});
    [523, 659, 784].forEach((f, i) => tn(f, 1.1, {type: 'triangle', v: .02, a: .12, at: .1 + i * .015, lp: 2500}));
    nz2(.6, {f: 9000, v: .006, type: 'highpass', a: .15, at: .1});
  },
  infinite() { if (!sfxOk(1.5)) return; tn(40, 1.4, {type: 'sine', v: .15, f2: 25}); nz2(1.2, {f: 200, f2: 6000, v: .06, a: .3}); [261, 392, 523, 784, 1046].forEach((f, i) => tn(f, 1.2, {type: 'sawtooth', v: .012, lp: 2500, at: .2 + i * .05, a: .2})); },
};

const jingle = () => sfx.magic();
