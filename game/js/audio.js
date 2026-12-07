// Synthesised stadium sound: whistle, kicks, post and crowd cheer. No audio files.
function createStadiumAudio() {
  let context = null;
  function ensureContext() {
    if (!context) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioCtor) context = new AudioCtor();
    }
    if (context && context.state === 'suspended') context.resume();
    return context;
  }
  function tone(frequency, seconds, type, volume, slideTo) {
    const ctx = ensureContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, ctx.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + seconds);
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + seconds);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + seconds);
  }
  function noiseBurst(seconds, volume, filterFrequency) {
    const ctx = ensureContext();
    if (!ctx) return;
    const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFrequency;
    const gain = ctx.createGain();
    gain.gain.value = volume;
    source.connect(filter).connect(gain).connect(ctx.destination);
    source.start();
  }
  return {
    unlock: ensureContext,
    whistle(longBlast) { tone(2350, longBlast ? 0.75 : 0.28, 'square', 0.045, 2250); },
    kick(power) { tone(115 + power * 55, 0.13, 'sine', 0.20, 55); noiseBurst(0.07, 0.10, 900); },
    tackle() { noiseBurst(0.16, 0.16, 420); },
    post() { tone(880, 0.35, 'triangle', 0.14, 760); },
    cheer() { noiseBurst(1.7, 0.30, 1250); tone(523, 0.5, 'triangle', 0.05); setTimeout(() => tone(659, 0.55, 'triangle', 0.05), 130); setTimeout(() => tone(784, 0.8, 'triangle', 0.06), 270); }
  };
}
