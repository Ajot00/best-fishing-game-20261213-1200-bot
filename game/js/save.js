// Save: localStorage progress with a safe in-memory fallback.
'use strict';
const Save = {
  key: 'rootline-save-v1',
  memory: null,
  fresh() {
    return {
      coins: LEDGER.coins, catches: LEDGER.catches, bestKg: LEDGER.bestKg,
      seen: SPECIES.filter(s => s.seen).map(s => s.id),
      ordersDone: ORDERS.filter(o => o.done).map(o => o.n),
      owned: GEAR.filter(g => g.owned).map(g => g.name),
      channel: 5, tide: 2,
    };
  },
  load() {
    try {
      const raw = window.localStorage.getItem(this.key);
      if (raw) return Object.assign(this.fresh(), JSON.parse(raw));
    } catch (e) { /* private mode: fall through */ }
    return this.memory || this.fresh();
  },
  store(state) {
    this.memory = state;
    try { window.localStorage.setItem(this.key, JSON.stringify(state)); } catch (e) { /* memory only */ }
  },
  recordCatch(state, species, payout) {
    state.catches += 1;
    state.coins += payout;
    if (species.kg > state.bestKg) state.bestKg = species.kg;
    if (!state.seen.includes(species.id)) state.seen.push(species.id);
    this.store(state);
    return state;
  },
};
if (typeof module !== 'undefined') module.exports = { Save };
