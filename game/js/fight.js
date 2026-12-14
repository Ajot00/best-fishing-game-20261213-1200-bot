// Fight engine: reading the run, tension bands, root-wrap risk.
// Hold loads the line and drains stamina in SAFE; release unloads.
// A run toward the roots raises wrap count unless the angler steers away.
'use strict';
class Fight {
  constructor(species, gear) {
    this.species = species;
    this.pattern = species.pattern;
    this.tension = 42;
    this.stamina = 100;
    this.wraps = 0;
    this.wrapMax = gear && gear.line ? gear.line : 3;
    this.phase = 0;
    this.state = 'fighting'; // fighting | landed | snapped | slipped | wrapped
    this.slackTime = 0;
    this.redTime = 0;
    this.steer = 0; // -1 left, 0 centre, 1 right
    this.fishX = 0.68;
    this.fishY = 0.62;
    this.runDir = PATTERNS[this.pattern].dir || -1;
  }
  band() {
    if (this.tension < 25) return 'SLACK';
    if (this.tension <= 78) return 'SAFE';
    if (this.tension <= 92) return 'HOT';
    return 'SNAP';
  }
  cue() { return PATTERNS[this.pattern].cue; }
  // holding: bool, dt seconds, rng for pattern rotation in live play.
  step(holding, dt, rng) {
    if (this.state !== 'fighting') return this.state;
    this.phase += dt;
    const load = PATTERNS[this.pattern].load;
    if (holding) this.tension += (26 + load * 0.55) * dt;
    else this.tension -= 22 * dt; // easing off unloads, it does not instantly slack
    this.tension = Math.max(0, Math.min(112, this.tension));
    const band = this.band();
    if (band === 'SAFE' && holding) this.stamina -= 16 * dt;
    if (band === 'HOT' && holding) this.stamina -= 6 * dt;
    if (band === 'SLACK') this.slackTime += dt; else this.slackTime = 0;
    if (band === 'SNAP') this.redTime += dt; else this.redTime = 0;
    // Fish runs: toward roots (right) on SURGE/DIVE, away when eased.
    const runSpeed = this.pattern === 'SURGE' ? 0.11 : this.pattern === 'DIVE' ? 0.08 : 0.045;
    this.fishX += this.runDir * runSpeed * dt * (holding ? 0.45 : 1);
    this.fishX = Math.max(0.42, Math.min(0.88, this.fishX));
    // Wrap: fish deep in roots while line is hot and angler steers into it.
    if (this.fishX > 0.8 && this.tension > 70 && this.steer >= 0) {
      this.wrapMeter = (this.wrapMeter || 0) + dt;
      if (this.wrapMeter > 1.4) { this.wraps += 1; this.wrapMeter = 0; this.fishX = 0.72; }
    } else this.wrapMeter = Math.max(0, (this.wrapMeter || 0) - dt);
    if (this.phase > 2.2 && rng) {
      this.phase = 0;
      const keys = Object.keys(PATTERNS);
      this.pattern = keys[Math.floor(rng() * keys.length)];
      this.runDir = PATTERNS[this.pattern].dir || (rng() < 0.5 ? -1 : 1);
    }
    if (this.stamina <= 0) this.state = 'landed';
    else if (this.redTime > 0.9) this.state = 'snapped';
    else if (this.slackTime > 3.6) this.state = 'slipped'; // longer than one surge cue
    else if (this.wraps >= this.wrapMax) this.state = 'wrapped';
    return this.state;
  }
  payout(order) {
    if (this.state !== 'landed') return 0;
    return this.species.coins + (order && !order.done ? order.pay : 0);
  }
}
function seededRng(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
if (typeof module !== 'undefined') module.exports = { Fight, seededRng };
