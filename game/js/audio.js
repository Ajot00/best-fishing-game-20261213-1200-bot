// WebAudio synth: harpoon thwip, winch creak, splash, coin chime. No assets.
let ctx = null, muted = false;
function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', vol = 0.12, slide = 0) {
  if (muted) return;
  try {
    const a = ac(), o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.value = freq;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), a.currentTime + dur);
    g.gain.setValueAtTime(vol, a.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + dur);
    o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + dur);
  } catch (e) { /* audio is decoration */ }
}
function noise(dur, vol = 0.1, freq = 900) {
  if (muted) return;
  try {
    const a = ac(), buf = a.createBuffer(1, a.sampleRate * dur, a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const src = a.createBufferSource(); src.buffer = buf;
    const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
    const g = a.createGain(); g.gain.value = vol;
    src.connect(f).connect(g).connect(a.destination); src.start();
  } catch (e) { /* ignore */ }
}
export const sfx = {
  fire() { noise(0.18, 0.14, 2400); tone(720, 0.16, 'triangle', 0.08, -420); },
  hit() { tone(180, 0.22, 'square', 0.1, -90); noise(0.3, 0.16, 700); },
  splash() { noise(0.45, 0.15, 600); },
  creak() { tone(96 + Math.random() * 30, 0.14, 'sawtooth', 0.035, 40); },
  snap() { noise(0.12, 0.2, 3200); tone(1400, 0.2, 'square', 0.06, -1100); },
  coin() { tone(1180, 0.12, 'sine', 0.1); setTimeout(() => tone(1560, 0.18, 'sine', 0.1), 70); },
  buy() { tone(880, 0.1, 'triangle', 0.1); setTimeout(() => tone(1320, 0.16, 'triangle', 0.1), 80); },
  toggleMute() { muted = !muted; return muted; },
  get muted() { return muted; },
};
