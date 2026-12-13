// save.js — localStorage progress.
//
// One save slot holds the whole shift: clock, pan, coins, gear, the
// catch log, order progress and lifetime journal bests. The journal
// bests survive across shifts (that is the collection), everything else
// resets when a new shift starts. Demo mode never writes here.

const KEY = 'saltline-save-v1';

export function freshShift() {
  return {
    elapsedMin: 0,
    spotIdx: 1, // start on Rose Pan
    coins: 0,
    earned: 0,
    spent: 0,
    gear: { rod: 1, reel: 1, line: 1, bait: 1 },
    catches: [],          // { speciesId, kg, cm, price, spotIdx, phaseId }
    orderIndex: 0,        // active order, 0-based; 8 = all done
    orderProgress: 0,     // counted toward the active order
    orderPans: [],        // distinct pans for order 4
    muted: false,
  };
}

export function loadSave() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object' || !data.shift || !data.journal) return null;
    return data;
  } catch {
    return null;
  }
}

export function storeSave(shift, journal) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ shift, journal }));
  } catch {
    // Private mode or quota: the game still plays, it just forgets.
  }
}

export function clearSave() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Nothing to clear.
  }
}

// Journal shape: { [speciesId]: { bestKg, count } } across all shifts.
export function recordInJournal(journal, catchRow) {
  const prev = journal[catchRow.speciesId] || { bestKg: 0, count: 0 };
  const isNew = prev.count === 0;
  journal[catchRow.speciesId] = {
    bestKg: Math.max(prev.bestKg, catchRow.kg),
    count: prev.count + 1,
  };
  return isNew;
}

export function dayTotals(shift) {
  const kg = shift.catches.reduce((a, c) => a + c.kg, 0);
  const best = shift.catches.reduce((a, c) => Math.max(a, c.kg), 0);
  return {
    catches: shift.catches.length,
    kg: Math.round(kg * 10) / 10,
    bestKg: Math.round(best * 10) / 10,
  };
}
