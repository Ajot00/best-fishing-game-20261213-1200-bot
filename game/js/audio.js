// WebAudio synth: splash, nibble tick, bite sting, reel clicks,
// root creak, landing thump, coin ding. No audio assets, no network.
'use strict';
const Sound = {
  ctx: null, enabled: true,
  ensure() {
    if (!this.ctx && typeof window !== 'undefined' && window.AudioContext) {
      try { this.ctx = new window.AudioContext(); } catch (e) { this.ctx = null; }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  },
  tone(freq, dur, type, gain, slideTo) {
    const ctx = this.ensure();
    if (!ctx || !this.enabled) return;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
    amp.gain.setValueAtTime(gain || 0.08, ctx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    osc.connect(amp); amp.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + dur);
  },
  noise(dur, gain, lowpass) {
    const ctx = this.ensure();
    if (!ctx || !this.enabled) return;
    const len = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource(); src.buffer = buffer;
    const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = lowpass || 900;
    const amp = ctx.createGain(); amp.gain.value = gain || 0.12;
    src.connect(filter); filter.connect(amp); amp.connect(ctx.destination);
    src.start();
  },
  cast() { this.noise(0.18, 0.05, 2400); this.tone(620, 0.16, 'sine', 0.03, 300); },
  splash(big) { this.noise(big ? 0.5 : 0.28, big ? 0.2 : 0.1, 700); },
  nibble() { this.tone(880, 0.07, 'triangle', 0.05); },
  bite() { this.tone(1175, 0.14, 'square', 0.05); this.tone(1568, 0.2, 'square', 0.04); },
  reel() { this.tone(240, 0.05, 'square', 0.02, 180); },
  creak() { this.tone(120, 0.3, 'sawtooth', 0.035, 82); },
  snap() { this.noise(0.12, 0.16, 3200); this.tone(1400, 0.1, 'square', 0.05, 300); },
  land() { this.splash(true); this.tone(196, 0.35, 'triangle', 0.1, 98); },
  coin() { this.tone(988, 0.12, 'sine', 0.06); setTimeout(() => this.tone(1319, 0.22, 'sine', 0.06), 90); },
  buy() { this.coin(); setTimeout(() => this.coin(), 140); },
  toggle() { this.enabled = !this.enabled; return this.enabled; },
};
if (typeof module !== 'undefined') module.exports = { Sound };
