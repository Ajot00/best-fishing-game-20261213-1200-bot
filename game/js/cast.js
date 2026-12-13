// cast.js — the cast and the bite.
//
// Hold to charge, release in the gold band. The band is where the deep
// species live; short casts land in the shallows, overcasts splash far
// and spook the pan. Once the bobber settles it idles, nibbles (a dip
// and a ring), then goes under on the BITE with a draining strike
// window. Strike inside the window or the fish is gone.

export const GOLD_BANDS = [null, [62, 74], [58, 80], [54, 86]]; // by rod level
export const CHARGE_SECONDS = 1.5;   // hold time from 0 to full power
export const STRIKE_WINDOW = 0.95;   // seconds to strike on the bite

export class Cast {
  constructor(rodLevel = 1) {
    this.rodLevel = rodLevel;
    this.state = 'idle'; // idle | charging | flying | waiting | nibble | bite | done
    this.power = 0;
    this.aimX = 0.62;    // 0..1 across the water, set by the mouse
    this.bobber = { x: 0, y: 0 };
    this.flyT = 0;
    this.from = { x: 0, y: 0 };
    this.to = { x: 0, y: 0 };
    this.waitT = 0;
    this.biteAt = 0;
    this.nibbles = [];
    this.strikeLeft = 0;
    this.quality = null; // 'short' | 'gold' | 'over'
    this.ripples = [];
  }

  get goldBand() {
    return GOLD_BANDS[this.rodLevel];
  }

  startCharge() {
    if (this.state !== 'idle') return false;
    this.state = 'charging';
    this.power = 0;
    return true;
  }

  // Returns 'overcharged' if the player held past full and the cast
  // throws itself, so holding forever is never the safe play.
  chargeTick(dt) {
    if (this.state !== 'charging') return null;
    this.power = Math.min(112, this.power + (100 / CHARGE_SECONDS) * dt);
    if (this.power >= 112) return 'overcharged';
    return null;
  }

  // Release the cast toward the aim point on the water. `water` is the
  // castable rectangle; power maps to distance across it, aim to lane.
  release(rodTip, water, rand) {
    const [lo, hi] = this.goldBand;
    this.quality = this.power < lo ? 'short' : this.power <= hi ? 'gold' : 'over';
    const dist = Math.min(1, this.power / 100);
    this.from = { ...rodTip };
    this.to = {
      x: water.x + (0.18 + 0.74 * this.aimX) * water.w * (0.45 + 0.55 * dist),
      y: water.y + water.h * (0.22 + 0.50 * dist),
    };
    this.state = 'flying';
    this.flyT = 0;
    // Bite timing: gold casts get found faster; overcasts spook the pan.
    const base = this.quality === 'gold' ? 2.2 : this.quality === 'over' ? 5.5 : 3.6;
    this.biteAt = base + rand() * 2.6;
    const nibbleCount = 1 + Math.floor(rand() * 3);
    this.nibbles = Array.from({ length: nibbleCount }, (_, i) =>
      this.biteAt * (0.35 + 0.18 * i) + rand() * 0.4).filter((t) => t < this.biteAt - 0.5);
    return this.quality;
  }

  // Advance flight/waiting. Events: 'splash', 'nibble', 'bite', 'gone'.
  tick(dt) {
    const events = [];
    if (this.state === 'flying') {
      this.flyT += dt / 0.85;
      const t = Math.min(1, this.flyT);
      const arc = Math.sin(t * Math.PI) * 190;
      this.bobber.x = this.from.x + (this.to.x - this.from.x) * t;
      this.bobber.y = this.from.y + (this.to.y - this.from.y) * t - arc;
      if (t >= 1) {
        this.state = 'waiting';
        this.waitT = 0;
        this.addRipple(this.to.x, this.to.y, 46);
        events.push('splash');
      }
    } else if (this.state === 'waiting' || this.state === 'nibble') {
      this.waitT += dt;
      if (this.nibbles.length && this.waitT >= this.nibbles[0]) {
        this.nibbles.shift();
        this.state = 'nibble';
        this.nibbleT = 0;
        this.addRipple(this.to.x, this.to.y, 26);
        events.push('nibble');
      }
      if (this.state === 'nibble') {
        this.nibbleT += dt;
        if (this.nibbleT > 0.45) this.state = 'waiting';
      }
      if (this.waitT >= this.biteAt) {
        this.state = 'bite';
        this.strikeLeft = STRIKE_WINDOW;
        this.addRipple(this.to.x, this.to.y, 64);
        events.push('bite');
      }
    } else if (this.state === 'bite') {
      this.strikeLeft -= dt;
      if (this.strikeLeft <= 0) {
        this.state = 'done';
        events.push('gone');
      }
    }
    for (const r of this.ripples) { r.r += dt * 55; r.alpha -= dt * 0.55; }
    this.ripples = this.ripples.filter((r) => r.alpha > 0);
    return events;
  }

  // Strike during the bite window. True means hooked.
  strike() {
    if (this.state !== 'bite') return false;
    this.state = 'done';
    return true;
  }

  addRipple(x, y, maxR) {
    this.ripples.push({ x, y, r: 6, maxR, alpha: 0.85 });
  }

  reset() {
    this.state = 'idle';
    this.power = 0;
    this.quality = null;
    this.ripples = [];
  }

  // Distance readout for the charge meter, in metres of line out.
  metres() {
    return Math.round(4 + (this.power / 100) * 22);
  }
}
