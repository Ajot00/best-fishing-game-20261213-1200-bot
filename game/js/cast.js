// Cast and bite: charge into the gold band, thread the root gap,
// then read idle / nibble / BITE bobber states before striking.
'use strict';
class Cast {
  constructor() {
    this.state = 'ready'; // ready|charging|flying|waiting|nibble|bite|hooked|missed
    this.power = 0;
    this.dir = 1;
    this.bobberX = 0.62;
    this.bobberY = 0.58;
    this.wait = 0;
    this.biteWindow = 0;
    this.quality = '—';
  }
  startCharge() { if (this.state === 'ready') { this.state = 'charging'; this.power = 0; this.dir = 1; } }
  stepCharge(dt) {
    if (this.state !== 'charging') return;
    this.power += this.dir * 95 * dt;
    if (this.power > 100) { this.power = 100; this.dir = -1; }
    if (this.power < 0) { this.power = 0; this.dir = 1; }
  }
  goldBand() { return [58, 82]; }
  release(channel) {
    if (this.state !== 'charging') return null;
    const [lo, hi] = this.goldBand();
    const inGold = this.power >= lo && this.power <= hi;
    this.quality = inGold ? 'THREADED THE GAP' : this.power < lo ? 'SHORT — mudflat' : 'LONG — into the roots';
    this.bobberX = 0.44 + (this.power / 100) * 0.42;
    this.bobberY = 0.52 + (this.power / 100) * 0.14;
    this.state = 'waiting';
    this.wait = 0;
    return { inGold, quality: this.quality, channel: channel ? channel.name : '' };
  }
  stepWait(dt, rng) {
    if (this.state === 'waiting') {
      this.wait += dt;
      if (this.wait > 1.6 && rng && rng() < dt * 0.9) { this.state = 'nibble'; this.wait = 0; }
    } else if (this.state === 'nibble') {
      this.wait += dt;
      if (this.wait > 0.9) { this.state = 'bite'; this.biteWindow = 1.1; }
    } else if (this.state === 'bite') {
      this.biteWindow -= dt;
      if (this.biteWindow <= 0) this.state = 'missed';
    }
  }
  strike() {
    if (this.state === 'bite') { this.state = 'hooked'; return 'hooked'; }
    if (this.state === 'nibble') { this.state = 'missed'; return 'early'; }
    return 'none';
  }
  reset() { this.state = 'ready'; this.power = 0; this.quality = '—'; }
}
if (typeof module !== 'undefined') module.exports = { Cast };
