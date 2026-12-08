// Synthesized sound: WebAudio only, no audio files — kick, whistle, crowd swell, post ping.
'use strict';
const FDsound = globalThis.FD = globalThis.FD || {};
let audioCtx = null;
function ensureAudio() {
  if (!audioCtx && typeof AudioContext !== 'undefined') audioCtx = new AudioContext();
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}
function tone(freq, dur, type, gain, slideTo) {
  const ac = ensureAudio(); if (!ac) return;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type || 'sine'; o.frequency.value = freq;
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  g.gain.setValueAtTime(gain || 0.12, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
  o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + dur);
}
function playKickSound(power) { tone(120 + power * 0.12, 0.14, 'sine', 0.22, 55); }
function playWhistle(blasts) {
  for (let i = 0; i < (blasts || 1); i++) setTimeout(() => tone(2350, 0.28, 'square', 0.05, 2150), i * 340);
}
function playCrowdSwell() {
  const ac = ensureAudio(); if (!ac) return;
  const len = ac.sampleRate * 1.6, buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(); src.buffer = buf;
  const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900;
  const g = ac.createGain(); g.gain.value = 0.28;
  src.connect(f).connect(g).connect(ac.destination); src.start();
  tone(523, 0.5, 'triangle', 0.08); setTimeout(() => tone(659, 0.5, 'triangle', 0.08), 160);
  setTimeout(() => tone(784, 0.8, 'triangle', 0.1), 320);
}
function playPostPing() { tone(1560, 0.4, 'sine', 0.12, 1420); }
FDsound.ensureAudio = ensureAudio;
FDsound.playKickSound = playKickSound;
FDsound.playWhistle = playWhistle;
FDsound.playCrowdSwell = playCrowdSwell;
FDsound.playPostPing = playPostPing;
