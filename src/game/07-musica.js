// ---------- Música: un tema por entorno ----------
// Cada tema: tonalidad (key MIDI + escala), acordes por compás (grado), melodía en grados (8 corcheas por compás:
// número = grado, '-' = mantener, '.' = silencio, sufijo b/# = alteración), bajo (R raíz, 5 quinta, O octava),
// batería (k bombo, s caja, h charles, c yunque) e instrumentos. Las melodías se repiten en bucle.
const SC = {maj: [0, 2, 4, 5, 7, 9, 11], min: [0, 2, 3, 5, 7, 8, 10], dor: [0, 2, 3, 5, 7, 9, 10], phr: [0, 1, 3, 5, 7, 8, 10], mix: [0, 2, 4, 5, 7, 9, 10],
  lyd: [0, 2, 4, 6, 7, 9, 11], hmin: [0, 2, 3, 5, 7, 8, 11], phd: [0, 1, 4, 5, 7, 8, 10], loc: [0, 1, 3, 5, 6, 8, 10], wt: [0, 2, 4, 6, 8, 10]};
const LEIT = ['0 . 2 4 5 - 4 -', '3 - 2 0 1 - - .', '0 . 2 4 7 - 6 5', '4 - - - . . . .'];
const SONGS = {
  title: {bpm: 84, key: 57, sc: 'min', ch: [0, 5, 3, 4, 0, 5, 3, 4], mel: [...LEIT, '7 . 6 4 5 - 4 -', '3 - 4 5 4 - 2 -', '0 . 2 4 5 - 7 9', '7 - - - . . . .'], lead: 'square', bass: 'R . . . 5 . . .', dr: ['k . . . s . . .'], pad: 1, dly: .35},
  camp: {gain: 1.5, bpm: 70, key: 50, sc: 'maj', ch: [0, 4, 5, 3], mel: ['4 - 2 - 1 - 0 -', '. . 2 4 5 - 4 -', '2 - 0 - -1 - . .', '1 - 2 - 0 - - -'], lead: 'tri', arp: [0, 1, 2, 3, 2, 1, 2, 1], arpI: 'pluck', bass: 'R - - - 5 - - -', fire: 1, dly: .25},
  chars: {bpm: 100, key: 55, sc: 'maj', ch: [0, 3, 4, 0, 5, 3, 4, 4], mel: [...LEIT, '5 - 4 3 2 - 3 4', '5 - 2 - 3 - 4 -', '4 - 3 2 1 - 2 3', '4 - - - . . . .'], lead: 'square', bass: 'R . 5 . R . 5 .', dr: ['k . s . k k s .'], pad: 1, dly: .2},
  map0: {bpm: 76, key: 57, sc: 'min', ch: [0, 0, 5, 4, 0, 3, 5, 4], mel: ['4 - - - . . 2 -', '3 - - - 2 - - -', '0 - - - . . 4 -', '1 - - - . . . .', '4 - 5 - 4 - 2 -', '3 - - - 5 - - -', '4 - 3 - 2 - 0 -', '-1 - - - . . . .'], lead: 'bell', bass: 'R - - - - - - -', dr: ['k . . . . . . .'], pad: 1, padI: 'organ', dly: .4},
  fight0: {bpm: 132, key: 57, sc: 'min', ch: [0, 0, 5, 6, 0, 0, 3, 4], mel: ['4 . 4 5 4 2 0 .', '2 . 2 3 2 0 -1 .', '0 . 0 2 3 4 5 .', '6 - 5 4 6 - - .', '7 . 7 6 4 . 2 .', '3 . 4 5 4 . 2 .', '3 - 2 0 1 - 2 -', '4 - - . 4 . 4 .'], lead: 'square', bass: 'R R 5 R O R 5 R', dr: ['kh h sh h kh kh sh h'], dly: .12},
  boss0: {bpm: 140, key: 52, sc: 'phr', ch: [0, 1, 0, 1, 3, 1, 6, 0], mel: ['0 - 1 - 0 - 4 -', '3 - 1 - 0 - - .', '7 - 8 - 7 - 4 -', '5 - 4 - 1 - - .', '7 . 7 . 8 . 7 .', '10 - 8 - 7 - 5 -', '4 - 5 - 4 - 1 -', '0 - - - 0 . . .'], lead: 'organ', bass: 'R R . R R . O R', dr: ['kh h sh h kh sh sh h'], pad: 1, dly: .15},
  map1: {gain: 1.5, bpm: 72, key: 52, sc: 'dor', ch: [0, 3, 0, 6], mel: ['4 . . 7 . . 6 .', '4 . . . . . 2 .', '3 . . 5 . . 4 .', '2 . . . . . . .', '4 . . 7 . . 9 .', '8 . . 7 . . 6 .', '4 . 3 . 2 . 1 .', '0 . . . . . . .'], lead: 'pluck', bass: 'R - - - . . 5 -', drip: 1, pad: 1, dly: .5},
  fight1: {bpm: 120, key: 52, sc: 'dor', ch: [0, 3, 6, 4], mel: ['0 2 4 . 5 . 4 2', '3 . 2 . 0 . . .', '0 2 4 . 7 . 6 5', '4 . . . . . 2 4', '5 4 5 . 7 . 5 4', '3 2 3 . 5 . 3 2', '1 . 2 . 3 . 4 .', '5 . . . 4 . . .'], lead: 'tri', bass: 'R . R . 5 R . R', bassI: 'square', dr: ['kh . sh h . kh sh h'], drip: 1, dly: .25},
  boss1: {bpm: 96, key: 45, sc: 'loc', ch: [0, 0, 4, 1], mel: ['0 - - - 1 - - -', '0 - - - 4 - 3 -', '0 - - - 1 - - -', '6 - 5 - 4 - 1 -'], lead: 'saw', bass: 'R - - R - - R -', bassI: 'saw', dr: ['k . . . s . . k'], pad: 1, dly: .3},
  map2: {bpm: 84, key: 49, sc: 'phd', ch: [0, 1, 0, 6], mel: ['0 - - - 1 - - -', '4 - - - 1 - - -', '0 - - - -1 - - -', '1 - - - . . . .', '4 - 5 - 7 - 8 -', '7 - - - 5 - 4 -', '5 - 4 - 1 - 0 -', '1 - - - . . . .'], lead: 'saw', bass: 'R - - - - - - -', dr: ['k . . . . . k .'], pad: 1, drone: 1, dly: .35},
  fight2: {bpm: 146, key: 49, sc: 'phd', ch: [0, 0, 1, 0], mel: ['0 1 4 5 7 5 4 1', '0 1 4 5 8 - 7 .', '7 8 7 5 4 5 4 1', '0 - . 0 1 - 0 .'], lead: 'saw', bass: 'R R O R R R 5 R', bassI: 'saw', dr: ['kh kh sh kh kh kh sh kh'], dly: .1},
  boss2: {bpm: 150, key: 50, sc: 'hmin', ch: [0, 5, 3, 4, 0, 5, 6, 4], mel: ['0 . 2 . 4 . 7 .', '8 - 7 - 6 - 4 -', '5 . 4 . 3 . 2 .', '4 - - - 6 - - -', '7 . 7 9 10 - 9 7', '8 - 7 - 5 - 4 -', '3 . 4 . 6 . 7 .', '7 - - - 6 - - -'], lead: 'square', bass: 'R R 5 R O R 5 R', dr: ['kh h sh h kh kh sh h'], pad: 1, dly: .15},
  map3: {bpm: 100, key: 50, sc: 'min', ch: [0, 6, 5, 4], mel: ['0 . . 2 3 . 2 .', '0 . . . -1 . . .', '0 . . 2 3 . 5 .', '4 . . . . . . .', '7 . . 6 5 . 4 .', '3 . . . 2 . . .', '3 . 2 . 0 . -1 .', '0 . . . . . . .'], lead: 'tri', bass: 'R . R . R . 5 .', dr: ['k . c . k c c .'], dly: .2},
  fight3: {bpm: 134, key: 50, sc: 'min', ch: [0, 0, 6, 4], mel: ['0 0 2 0 3 . 2 0', '4 . 3 . 2 . 0 .', '0 0 2 0 5 . 4 3', '4 - - . 4 . 7 .'], lead: 'square', bass: 'R R . R 5 . R .', dr: ['kc h sc h kc kc sc h'], dly: .12},
  boss3: {bpm: 124, key: 47, sc: 'min', ch: [0, 0, 5, 4, 0, 3, 5, 4], mel: ['0 - 0 - 3 - 0 -', '5 - 4 - 3 - 1 -', '0 - 0 - 3 - 5 -', '6 - 5 - 4 - - -', '7 - 7 - 10 - 7 -', '9 - 8 - 7 - 5 -', '4 - 5 - 6 - 7 -', '7 - - - 7 . . .'], lead: 'saw', bass: 'R . R . R . R O', bassI: 'square', dr: ['kc . sc c kc c sc c'], pad: 1, dly: .15},
  map4: {gain: 1.6, bpm: 64, key: 50, sc: 'wt', ch: [0, 0, 1, 1], mel: ['0 - - - 2 - - -', '3 - - - 1 - - -', '5 - - - 4 - - -', '3 - - - . . . .', '0 - 2 - 3 - 5 -', '6 - - - 5 - - -', '4 - 2 - 1 - 0 -', '-1 - - - . . . .'], lead: 'sine', bass: 'R - - - - - - -', pad: 1, dly: .55},
  fight4: {bpm: 148, key: 50, sc: 'loc', ch: [0, 0, 4, 1], mel: ['0 1 3 1 4 - 3 1', '0 1 3 1 6 - 5 4', '3 4 6 4 7 - 6 4', '8 - 7 - 6 - 4 -'], lead: 'saw', bass: 'R . R O R . 5 R', dr: ['kh h sh h kh kh sh h'], pad: 1, dly: .2},
  boss4: {bpm: 156, key: 45, sc: 'min', ch: [0, 5, 3, 4, 0, 3, 1, 4], mel: [...LEIT.slice(0, 3), '4 - - - . . 4b 4', '7 . 7 8 7 . 4 .', '5 - 4 - 3 - 1 -', '0 . 1b . 3 . 4b .', '4 - - - 0 . . .'], lead: 'square', bass: 'R R 5 R O R 5 R', bassI: 'saw', dr: ['kh h sh h kh kh sh kh'], pad: 1, dly: .15},
  shop: {bpm: 116, key: 48, sc: 'mix', ch: [0, 3, 6, 4], mel: ['4 . 2 . 4 5 4 2', '0 . . . 2 . . .', '4 . 2 . 4 5 7 .', '6 . . . 5 . . .', '7 . 6 . 4 . 2 .', '3 . 4 . 5 . 6 .', '7 . 4 . 6 . 2 .', '0 . . . . . . .'], lead: 'pluck', bass: 'R . 5 . R . 5 .', dr: ['k h s h k h s h'], dly: .1},
  forge: {gain: 1.4, bpm: 104, key: 50, sc: 'min', ch: [0, 6, 5, 4], mel: ['0 . 2 . 3 . . .', '2 . 0 . -1 . . .', '0 . 2 . 3 . 5 .', '4 . . . . . . .'], lead: 'tri', bass: 'R . . . R . . .', dr: ['c . . c . . c .'], fire: 1, dly: .2},
  altar: {gain: 2.2, bpm: 66, key: 53, sc: 'lyd', ch: [0, 1, 0, 4], mel: ['0 - 2 - 3 - 4 -', '6 - - - 4 - - -', '7 - 6 - 4 - 3 -', '2 - - - . . . .'], lead: 'bell', arp: [0, 1, 2, 3, 2, 1, 0, 1], arpI: 'bell', pad: 1, dly: .5},
  well: {gain: 2.4, bpm: 60, key: 53, sc: 'maj', ch: [0, 5, 3, 4], mel: ['4 - - - 2 - - -', '3 - - - 1 - - -', '2 - - - 0 - - -', '1 - - - . . . .'], lead: 'sine', arp: [0, 1, 2, 3, 2, 1, 2, 3], arpI: 'pluck', pad: 1, dly: .45},
  event: {gain: 1.5, bpm: 88, key: 54, sc: 'min', ch: [0, 0, 3, 4], mel: ['0 . 2 . 3 . 2# .', '4 . . . 3 . . .', '0 . 2 . 3 . 5b .', '4 . . . . . . .'], lead: 'pluck', bass: 'R . . . 5 . . .', dr: ['. . h . . . h .'], dly: .3},
  victory: {bpm: 120, key: 55, sc: 'maj', ch: [0, 3, 4, 0], mel: ['0 . 0 . 0 2 4 -', '4 - 5 - 7 - - -', '4 . 4 . 5 4 2 -', '0 - - - - - - .'], lead: 'square', bass: 'R . 5 . R . 5 .', dr: ['k . s . k k s .'], pad: 1, dly: .2},
  defeat: {gain: 3, bpm: 60, key: 45, sc: 'min', ch: [0, 5, 3, 4], mel: ['4 - - - 3 - - -', '2 - - - 1 - 0 -', '-1 - - - -2 - - -', '0 - - - - - - -'], lead: 'sine', pad: 1, dly: .5},
};
SONGS.rest = SONGS.well;
// Precompila cada melodía a notas con duración.
for (const S of Object.values(SONGS)) {
  S.notes = S.mel.map(bar => { const tk = bar.trim().split(/\s+/), ev = []; tk.forEach((t, i) => { if (t === '-') { if (ev.length) ev[ev.length - 1].len++; } else if (t !== '.') { const m = t.match(/^(-?\d+)([b#]?)$/); if (m) ev.push({st: i, d: +m[1], acc: m[2] === 'b' ? -1 : m[2] === '#' ? 1 : 0, len: 1}); } }); return ev; });
  S.drum = (S.dr || []).map(p => p.trim().split(/\s+/));
  S.bassT = S.bass ? S.bass.trim().split(/\s+/) : null;
}
const setSong = s => { if (typeof s === 'string') s = SONGS[s]; if (music.song !== s) { music.song = s; music.step = 0; if (AC && music.dl && s) music.dl.delayTime.setTargetAtTime(60 / s.bpm * .75, AC.currentTime, .05); } };
const degN = (S, d, acc = 0) => { const sc = SC[S.sc], n = sc.length, o = Math.floor(d / n); return S.key + sc[((d % n) + n) % n] + 12 * o + acc; };
const mfreq = m => 440 * Math.pow(2, (m - 69) / 12);
function mBus() {
  if (music.bus) return music.bus;
  const dl = AC.createDelay(1.5), fb = AC.createGain(), lp = AC.createBiquadFilter();
  dl.delayTime.value = .4; fb.gain.value = .32; lp.type = 'lowpass'; lp.frequency.value = 2400;
  dl.connect(lp).connect(fb).connect(dl); lp.connect(musG);
  music.dl = dl; return music.bus = dl;
}
function mNote(m, t, dur, ins, vol, send = 0) {
  vol *= (music.song && music.song.gain) || 1;
  const out = AC.createGain(); out.connect(musG); if (send) { const s = AC.createGain(); s.gain.value = send; out.connect(s).connect(mBus()); }
  const f = mfreq(m), env = (g, a, d, v) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + d); };
  const osc = (type, fr, v, a, d, det = 0) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = fr; o.detune.value = det; env(g, a, d, v); o.connect(g).connect(out); o.start(t); o.stop(t + d + .05); return o; };
  if (ins === 'bell') { osc('sine', f, vol, .005, dur + 1.2); osc('sine', f * 2.76, vol * .35, .005, .5); osc('sine', f * 5.4, vol * .12, .003, .2); }
  else if (ins === 'pluck') { osc('triangle', f, vol * 1.3, .004, Math.min(dur, .35) + .15); osc('square', f * 2, vol * .15, .002, .08); }
  else if (ins === 'organ') { osc('sine', f, vol, .02, dur); osc('sine', f * 2, vol * .5, .02, dur); osc('sine', f * 3, vol * .3, .02, dur); osc('sine', f * .5, vol * .4, .02, dur); }
  else if (ins === 'padsaw') { const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.connect(out); for (const dt of [-8, 8]) { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = dt; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * .35); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g).connect(lp); o.start(t); o.stop(t + dur + .05); } }
  else if (ins === 'saw') { const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(2600, t); lp.frequency.exponentialRampToValueAtTime(700, t + dur); lp.connect(out); const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sawtooth'; o.frequency.value = f; env(g, .01, dur, vol); o.connect(g).connect(lp); o.start(t); o.stop(t + dur + .05); }
  else { const v = osc(ins === 'tri' ? 'triangle' : ins === 'sine' ? 'sine' : 'square', f, vol, .008, dur); if (dur > .3) { const lfo = AC.createOscillator(), lg = AC.createGain(); lfo.frequency.value = 5.5; lg.gain.value = f * .006; lfo.connect(lg).connect(v.frequency); lfo.start(t + .15); lfo.stop(t + dur); } }
}
function mDrum(k, t, S) {
  const nz = (d, v, type, fr, q = 1) => { const b = AC.createBuffer(1, Math.max(1, AC.sampleRate * d | 0), AC.sampleRate), ch = b.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length); const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = b; f.type = type; f.frequency.value = fr; f.Q.value = q; g.gain.value = v; s.connect(f).connect(g).connect(musG); s.start(t); };
  if (k === 'k') { const o = AC.createOscillator(), g = AC.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + .13); g.gain.setValueAtTime(.32, t); g.gain.exponentialRampToValueAtTime(.0001, t + .16); o.connect(g).connect(musG); o.start(t); o.stop(t + .18); }
  if (k === 's') { nz(.14, .1, 'bandpass', 1800, .8); const o = AC.createOscillator(), g = AC.createGain(); o.type = 'triangle'; o.frequency.value = 190; g.gain.setValueAtTime(.08, t); g.gain.exponentialRampToValueAtTime(.0001, t + .08); o.connect(g).connect(musG); o.start(t); o.stop(t + .1); }
  if (k === 'h') nz(.035, .035, 'highpass', 7000);
  if (k === 'c') { for (const fr of [1240, 1873, 2690]) { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'square'; o.frequency.value = fr; g.gain.setValueAtTime(.012, t); g.gain.exponentialRampToValueAtTime(.0001, t + .35); o.connect(g).connect(musG); o.start(t); o.stop(t + .4); } nz(.05, .05, 'bandpass', 3000, 2); }
}
function tickMusic() {
  if (!AC || !music.song || OPT.music <= 0) return;
  const S = music.song, sd = 60 / S.bpm / 2;
  if (music.next < AC.currentTime) music.next = AC.currentTime + .05;
  while (music.next < AC.currentTime + .25) {
    const st = music.step, t = music.next, bar = Math.floor(st / 8), b8 = st % 8;
    const cd = S.ch[bar % S.ch.length], tri = [cd, cd + 2, cd + 4, cd + 7];
    for (const n of S.notes[bar % S.notes.length]) if (n.st === b8) mNote(degN(S, n.d, n.acc) + 12, t, sd * n.len * 1.05, S.lead, S.lead === 'saw' ? .035 : S.lead === 'square' ? .03 : S.lead === 'organ' ? .03 : .06, S.dly || 0);
    if (S.bassT) { const b = S.bassT[b8]; if (b && b !== '.' && b !== '-') { let len = 1; for (let j = b8 + 1; j < 8 && S.bassT[j] === '-'; j++) len++; mNote(degN(S, cd) - 12 + (b === '5' ? 7 : b === 'O' ? 12 : 0), t, sd * len * .95, S.bassI || 'tri', S.bassI ? .045 : .16); } }
    if (S.arp) { const a = S.arp[b8]; if (a != null) mNote(degN(S, tri[a]) + 12, t, sd * 1.6, S.arpI || 'pluck', .03, S.dly ? S.dly * .7 : 0); }
    if (S.pad && b8 === 0) for (const d of tri.slice(0, 3)) mNote(degN(S, d), t, sd * 8.2, S.padI === 'organ' ? 'organ' : 'padsaw', S.padI === 'organ' ? .012 : .022);
    if (S.drone && b8 === 0 && bar % 2 === 0) mNote(S.key - 24, t, sd * 16.4, 'padsaw', .05);
    if (S.drum.length) { const p = S.drum[bar % S.drum.length][b8]; if (p && p !== '.') for (const k of p) mDrum(k, t, S); }
    if (S.drip && Math.random() < .12) mNote(degN(S, 7 + Math.floor(Math.random() * 7)) + 12, t + Math.random() * sd, .2, 'sine', .025, .6);
    if (S.fire && Math.random() < .45) mDrum('h', t + Math.random() * sd, S);
    music.next += sd; music.step++;
  }
}

