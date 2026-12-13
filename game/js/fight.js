// fight.js — the fight is reading, not mashing.
//
// The fish surges in a telegraphed pattern set by its species: steady
// pulls, darting zig-zags, thrashing bursts or deep dives. Each surge
// is announced with a direction arrow a beat before it lands. Holding
// reels line and loads tension; releasing gives line and unloads it.
// Fish stamina only drains while tension sits in the green band.
// Too long in the red snaps the line; too long slack slips the hook.

export const GREEN_BANDS = [null, [38, 72], [32, 78], [26, 84]]; // by reel level
export const RED_HOLD = [null, 1.1, 1.8, 2.6];                  // by line level
export const SLACK_HOLD = 1.6;

const PATTERNS = {
  steady:    { surgeEvery: [2.6, 3.6], surgePower: 16, label: 'STEADY PULL' },
  darting:   { surgeEvery: [1.7, 2.5], surgePower: 22, label: 'DARTING' },
  thrashing: { surgeEvery: [2.0, 3.0], surgePower: 30, label: 'THRASHING' },
  diving:    { surgeEvery: [2.8, 4.0], surgePower: 36, label: 'DIVING' },
};

export class Fight {
  // fish: { species, kg } — heavier fish surge harder and last longer.
  constructor(fish, gear, rand) {
    this.fish = fish;
    this.pattern = PATTERNS[fish.species.fight];
    this.green = GREEN_BANDS[gear.reel];
    this.redHoldMax = RED_HOLD[gear.line];
    this.rand = rand;
    this.tension = 52;                       // starts mid-green
    this.stamina = 100;
    this.staminaMax = 100;
    this.distance = 0.72;                    // 1 = far bank, 0 = at the gate
    this.surge = null;                       // { dir, t, phase: warn|hit }
    this.nextSurge = 1.6 + rand() * 1.2;
    this.redTime = 0;
    this.slackTime = 0;
    this.holding = false;
    this.time = 0;
    this.result = null; // 'landed' | 'snapped' | 'slipped'
    this.fishAngle = 0;
  }

  get inGreen() {
    return this.tension >= this.green[0] && this.tension <= this.green[1];
  }

  get inRed() {
    return this.tension > 88;
  }

  get slack() {
    return this.tension < 14;
  }

  // The readable cue for the player right now.
  cue() {
    if (this.surge && this.surge.phase === 'warn') return 'RELEASE!';
    if (this.inRed) return 'RELEASE!';
    if (this.slack) return 'REEL!';
    if (this.inGreen) return 'HOLD THE GREEN';
    return this.tension > this.green[1] ? 'EASE OFF' : 'REEL!';
  }

  tick(dt) {
    if (this.result) return this.result;
    this.time += dt;
    const weightFactor = 0.75 + Math.min(1.4, this.fish.kg / 4);

    // Surge scheduling: warn 0.7 s, then the surge shoves tension up.
    if (!this.surge) {
      this.nextSurge -= dt;
      if (this.nextSurge <= 0) {
        const dirs = ['left', 'right', 'deep'];
        this.surge = { dir: dirs[Math.floor(this.rand() * 3)], t: 0, phase: 'warn' };
      }
    } else {
      this.surge.t += dt;
      if (this.surge.phase === 'warn' && this.surge.t >= 0.7) {
        this.surge.phase = 'hit';
        this.surge.t = 0;
      } else if (this.surge.phase === 'hit') {
        const shove = this.pattern.surgePower * weightFactor;
        this.tension += shove * dt * (this.holding ? 1.5 : 0.45);
        this.distance = Math.min(1, this.distance + dt * 0.05);
        if (this.surge.t >= 0.85) {
          this.surge = null;
          const [lo, hi] = this.pattern.surgeEvery;
          this.nextSurge = lo + this.rand() * (hi - lo);
        }
      }
    }

    // Player input: hold loads the line, release unloads it.
    if (this.holding) {
      this.tension += 46 * dt;
      if (this.inGreen) this.distance = Math.max(0.08, this.distance - dt * 0.055);
    } else {
      this.tension -= 52 * dt;
    }
    // A resting fish still leans on the line a little.
    this.tension += 4.5 * weightFactor * dt;
    this.tension = Math.max(0, Math.min(100, this.tension));

    // Stamina drains only in the green: that is the whole skill.
    if (this.inGreen) {
      const drain = (this.holding ? 11 : 6.5) / weightFactor;
      this.stamina = Math.max(0, this.stamina - drain * dt);
    }

    this.redTime = this.inRed ? this.redTime + dt : Math.max(0, this.redTime - dt * 2);
    this.slackTime = this.slack ? this.slackTime + dt : Math.max(0, this.slackTime - dt * 2);

    if (this.stamina <= 0) this.result = 'landed';
    else if (this.redTime >= this.redHoldMax) this.result = 'snapped';
    else if (this.slackTime >= SLACK_HOLD) this.result = 'slipped';
    return this.result;
  }

  staminaPct() {
    return Math.round((this.stamina / this.staminaMax) * 100);
  }
}
