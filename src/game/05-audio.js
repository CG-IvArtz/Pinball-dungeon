// ---------- Audio ----------
let AC = null, sfxG = null, musG = null;
const music = {song: null, next: 0, step: 0};
function audio() {
  try {
    if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)(); sfxG = AC.createGain(); musG = AC.createGain(); const comp = AC.createDynamicsCompressor(); comp.threshold.value = -18; comp.knee.value = 12; comp.ratio.value = 8; comp.attack.value = .003; comp.release.value = .15; sfxG.connect(comp); comp.connect(AC.destination); musG.connect(AC.destination); applyVol(); setInterval(tickMusic, 60); }
    AC.resume();
  } catch (e) {}
}
function applyVol() { if (sfxG) { sfxG.gain.value = OPT.sfx; musG.gain.value = OPT.music * .45; } }
// Limitador de voces: con cientos de activaciones por tiro, el audio se saturaba.
let voices = 0, sndWin = 0, sndN = 0;
function voiceOk(d) {
  const t = AC.currentTime;
  if (t - sndWin > .045) { sndWin = t; sndN = 0; }
  if (sndN >= 3 || voices >= 12) return false;
  sndN++; voices++; setTimeout(() => voices--, (d + .03) * 1000); return true;
}
function snd(f, d = .08, type = 'square', v = .035) {
  if (!AC || !voiceOk(d)) return;
  const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime;
  o.type = type; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(g).connect(sfxG); o.start(t); o.stop(t + d + .02);
}
function noise(d = .05, v = .03, hp = 6000) {
  if (!AC || !voiceOk(d)) return;
  const b = AC.createBuffer(1, Math.max(1, AC.sampleRate * d | 0), AC.sampleRate), ch = b.getChannelData(0);
  for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
  const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(), t = AC.currentTime;
  f.type = 'highpass'; f.frequency.value = hp; s.buffer = b; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  s.connect(f).connect(g).connect(sfxG); s.start(t);
}
