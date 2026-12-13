// audio.js — WebAudio synth, no assets.
//
// Every sound is a few oscillators and a noise buffer shaped by hand:
// the cast whoosh, bobber splash, nibble tick, bite alarm, reel clicks
// under load, the landing splash and the market coin ding. The context
// only starts after the first user gesture, per browser rules.

let ctx = null;
let master = null;
let muted = false;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return ctx;
}

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.5;
}

export function isMuted() {
  return muted;
}

function tone(freq, dur, type = 'sine', gain = 0.2, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur, filterFreq, gain = 0.25, delay = 0, type = 'lowpass') {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = filterFreq;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
}

export const sfx = {
  cast() { noise(0.35, 1800, 0.12, 0, 'bandpass'); },
  splash(big = false) {
    noise(big ? 0.5 : 0.28, big ? 900 : 1400, big ? 0.4 : 0.22);
    tone(big ? 180 : 260, 0.18, 'sine', 0.10, 90);
  },
  nibble() { tone(880, 0.07, 'sine', 0.08, 660); },
  bite() {
    tone(1320, 0.12, 'square', 0.10);
    tone(1320, 0.12, 'square', 0.10, null, 0.14);
    noise(0.3, 1100, 0.25);
  },
  strike() { noise(0.2, 2400, 0.16, 0, 'bandpass'); tone(520, 0.1, 'triangle', 0.12, 780); },
  reelClick(tension) {
    // Click pitch climbs with tension: you can hear the red coming.
    tone(700 + tension * 9, 0.03, 'square', 0.045);
  },
  surge() { noise(0.4, 700, 0.2); tone(140, 0.35, 'sawtooth', 0.06, 90); },
  snap() { noise(0.12, 4000, 0.3, 0, 'highpass'); tone(900, 0.25, 'sawtooth', 0.10, 160); },
  slip() { tone(660, 0.3, 'sine', 0.12, 330); },
  land() {
    noise(0.55, 800, 0.42);
    tone(392, 0.16, 'triangle', 0.14);
    tone(523, 0.16, 'triangle', 0.14, null, 0.12);
    tone(659, 0.28, 'triangle', 0.16, null, 0.24);
  },
  coin() { tone(1568, 0.09, 'square', 0.07); tone(2093, 0.16, 'square', 0.07, null, 0.08); },
  order() {
    tone(523, 0.14, 'triangle', 0.14);
    tone(659, 0.14, 'triangle', 0.14, null, 0.11);
    tone(784, 0.14, 'triangle', 0.14, null, 0.22);
    tone(1047, 0.32, 'triangle', 0.16, null, 0.33);
  },
  ui() { tone(740, 0.05, 'sine', 0.06); },
  phase() { tone(440, 0.4, 'sine', 0.10, 660); tone(880, 0.5, 'sine', 0.06, null, 0.15); },
};
