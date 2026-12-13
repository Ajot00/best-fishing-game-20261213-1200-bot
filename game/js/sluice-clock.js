// sluice-clock.js — one dawn shift on the salt pans.
//
// The shift runs 180 game-minutes through three sluice phases:
// FIRST LIGHT (gates crack open), FLOOD (every gate open, brine runs
// hard) and GLARE (noon white, only deep pans bite). The clock is the
// reason spots and times matter: moving pans costs minutes, each phase
// changes the bite table and the light, and the shift ends at glare-out.

import { PHASES, SPOTS } from './species.js';

export const SHIFT_MINUTES = PHASES.reduce((a, p) => a + p.minutes, 0);
// One game-minute passes every 4 real seconds while you fish, so a full
// shift is about 12 minutes of play. Moving and fighting also cost time.
export const SECONDS_PER_MINUTE = 4;

export class SluiceClock {
  constructor(elapsedMin = 0) {
    this.elapsed = elapsedMin; // game-minutes since first light
    this.acc = 0;              // sub-minute accumulator, real seconds
  }

  get phaseIndex() {
    let t = this.elapsed;
    for (let i = 0; i < PHASES.length; i++) {
      if (t < PHASES[i].minutes) return i;
      t -= PHASES[i].minutes;
    }
    return PHASES.length - 1;
  }

  get phase() {
    return PHASES[this.phaseIndex];
  }

  get minutesLeftInPhase() {
    let t = this.elapsed;
    for (let i = 0; i < this.phaseIndex; i++) t -= PHASES[i].minutes;
    return Math.max(0, Math.ceil(this.phase.minutes - t));
  }

  get minutesLeftInShift() {
    return Math.max(0, Math.ceil(SHIFT_MINUTES - this.elapsed));
  }

  get over() {
    return this.elapsed >= SHIFT_MINUTES;
  }

  // 0 at first light, 1 at glare-out. Drives sun position and palette.
  get dayT() {
    return Math.min(1, this.elapsed / SHIFT_MINUTES);
  }

  // Advance by real seconds. Returns the new phase if it just changed.
  tick(dtSeconds) {
    const before = this.phaseIndex;
    this.acc += dtSeconds;
    while (this.acc >= SECONDS_PER_MINUTE) {
      this.acc -= SECONDS_PER_MINUTE;
      this.elapsed = Math.min(SHIFT_MINUTES, this.elapsed + 1);
    }
    return this.phaseIndex !== before ? this.phase : null;
  }

  // Spend whole minutes (walking to another pan, a long fight).
  spend(minutes) {
    const before = this.phaseIndex;
    this.elapsed = Math.min(SHIFT_MINUTES, this.elapsed + minutes);
    return this.phaseIndex !== before ? this.phase : null;
  }

  // Cost in minutes to walk from one pan to another. The pan list is a
  // path along the sluice line, so distance is steps along it, priced by
  // the farther pan's gate distance.
  moveCost(fromIdx, toIdx) {
    if (fromIdx === toIdx) return 0;
    const steps = Math.abs(toIdx - fromIdx);
    return Math.round(SPOTS[toIdx].moveMin * (0.5 + 0.25 * steps));
  }

  label() {
    return `${this.phase.name} · ${this.minutesLeftInPhase} MIN LEFT`;
  }
}

// Blend two hex colours; used to slide the sky/water palette across a
// phase boundary instead of snapping it.
export function mixHex(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const mixed = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `rgb(${mixed[0]},${mixed[1]},${mixed[2]})`;
}

// Palette for the current moment: the active phase's colours, eased
// toward the next phase in its last ten minutes.
export function palette(clock) {
  const i = clock.phaseIndex;
  const cur = PHASES[i];
  const next = PHASES[Math.min(PHASES.length - 1, i + 1)];
  const left = clock.minutesLeftInPhase;
  const t = i === PHASES.length - 1 || left > 10 ? 0 : (10 - left) / 10;
  return {
    sky: cur.sky.map((c, k) => mixHex(c, next.sky[k], t)),
    water: cur.water.map((c, k) => mixHex(c, next.water[k], t)),
    flat: mixHex(cur.flat, next.flat, t),
    sun: cur.sun + (next.sun - cur.sun) * (1 - left / cur.minutes),
  };
}
