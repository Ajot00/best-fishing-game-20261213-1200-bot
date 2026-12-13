// species.js — the salt-pan bestiary: 18 species, 6 pans, 3 sluice phases,
// 8 numbered orders and 4 upgrade tracks. Pure data, no behaviour.
//
// Every species carries what the game needs to read it at a glance:
// silhouette (depth, tail, snout), palette, pattern, where it lives,
// when it bites, how it fights and what the market pays for it.

export const PHASES = [
  {
    id: 'first-light',
    name: 'FIRST LIGHT',
    minutes: 60,
    blurb: 'Gates crack open. Shallow pans wake first.',
    sky: ['#8fa8d8', '#e8b7b0', '#ffd9a0'],
    water: ['#2e8f8a', '#1c6b70', '#124e57'],
    flat: '#e5a3ac',
    sun: 0.16,
  },
  {
    id: 'flood',
    name: 'FLOOD',
    minutes: 60,
    blurb: 'Every gate open. Brine runs hard through the cuts.',
    sky: ['#a8c4e8', '#f4c9a8', '#ffe3ae'],
    water: ['#35a39b', '#1f7a7d', '#14555e'],
    flat: '#eda9ae',
    sun: 0.34,
  },
  {
    id: 'glare',
    name: 'GLARE',
    minutes: 60,
    blurb: 'Noon white on salt. Only the deep pans still bite.',
    sky: ['#cfe4f4', '#fdeed3', '#fff6dd'],
    water: ['#4fb3a9', '#2a8a8c', '#1b636b'],
    flat: '#f2bcc0',
    sun: 0.62,
  },
];

// depth: body depth as a fraction of length (silhouette)
// tail: 'fork' | 'round' | 'fan' | 'ribbon'
// pattern: 'plain' | 'stripes' | 'bands' | 'spots' | 'scales' | 'glass' | 'saddle'
// fight: surge personality — 'steady' | 'darting' | 'thrashing' | 'diving'
// spots: pan indexes where it lives; phases: phase ids when it bites
// depthBand: cast power band it prefers [min, max] on the 0..100 charge
export const SPECIES = [
  { id: 'brine-minnow', name: 'Brine Minnow', rarity: 1, kg: [0.2, 0.7], cm: [12, 20],
    priceKg: 25, fight: 'steady', depth: 0.30, tail: 'fork', pattern: 'plain',
    colors: ['#b9d6d2', '#eef6f0', '#7fb5ad'], spots: [0, 1, 3], phases: ['first-light', 'flood', 'glare'],
    depthBand: [0, 55], note: 'First fish of every shift. Pays for bait.' },
  { id: 'saltglass-guppy', name: 'Saltglass Guppy', rarity: 2, kg: [0.15, 0.5], cm: [10, 16],
    priceKg: 60, fight: 'darting', depth: 0.34, tail: 'fan', pattern: 'glass',
    colors: ['#cfeee8', '#ffffff', '#f2a7b8'], spots: [0, 1, 3], phases: ['first-light', 'flood'],
    depthBand: [20, 70], note: 'You can see the salt crystals in its belly.' },
  { id: 'rose-dace', name: 'Rose Dace', rarity: 2, kg: [0.7, 2.4], cm: [26, 44],
    priceKg: 28, fight: 'darting', depth: 0.36, tail: 'fork', pattern: 'stripes',
    colors: ['#e86a7e', '#fbd9d2', '#1f7a7d'], spots: [1, 3, 4], phases: ['first-light', 'flood'],
    depthBand: [45, 90], note: 'Rose flank, teal fins. The pan signature fish.' },
  { id: 'pan-skimmer', name: 'Pan Skimmer', rarity: 1, kg: [0.4, 1.1], cm: [20, 32],
    priceKg: 22, fight: 'steady', depth: 0.26, tail: 'fork', pattern: 'plain',
    colors: ['#9fc6c9', '#e8f2ec', '#5d949b'], spots: [0, 1, 2, 3, 4, 5], phases: ['first-light', 'flood', 'glare'],
    depthBand: [0, 60], note: 'Skims the surface film for salt flies.' },
  { id: 'whitefin-sprat', name: 'Whitefin Sprat', rarity: 1, kg: [0.3, 0.9], cm: [16, 26],
    priceKg: 24, fight: 'darting', depth: 0.30, tail: 'fork', pattern: 'bands',
    colors: ['#dfe9e4', '#ffffff', '#e8a33d'], spots: [0, 2, 4], phases: ['flood', 'glare'],
    depthBand: [30, 80], note: 'White fins flash before the bite. Watch for them.' },
  { id: 'sluice-perch', name: 'Sluice Perch', rarity: 2, kg: [1.0, 3.0], cm: [30, 50],
    priceKg: 29, fight: 'thrashing', depth: 0.44, tail: 'round', pattern: 'bands',
    colors: ['#3d8f7a', '#e9e4c8', '#e86a4e'], spots: [0, 2, 4, 5], phases: ['first-light', 'flood', 'glare'],
    depthBand: [40, 95], note: 'Holds station in the gate current, facing upstream.' },
  { id: 'mangrove-jack', name: 'Mangrove Jack', rarity: 3, kg: [1.6, 4.2], cm: [38, 62],
    priceKg: 34, fight: 'diving', depth: 0.40, tail: 'fork', pattern: 'saddle',
    colors: ['#e8a33d', '#fbe8c8', '#8a5a2b'], spots: [3, 5], phases: ['flood', 'glare'],
    depthBand: [55, 100], note: 'Named for the white heaps it circles at noon.' },
  { id: 'bagan-eel', name: 'Bagan Eel', rarity: 3, kg: [1.2, 3.6], cm: [55, 95],
    priceKg: 36, fight: 'thrashing', depth: 0.16, tail: 'ribbon', pattern: 'spots',
    colors: ['#5d7a52', '#d8e2c0', '#3d5538'], spots: [4, 5], phases: ['first-light', 'flood'],
    depthBand: [50, 100], note: 'Long as a gate plank. Fights in spirals.' },
  { id: 'brine-bream', name: 'Brine Bream', rarity: 2, kg: [0.9, 2.8], cm: [28, 46],
    priceKg: 27, fight: 'steady', depth: 0.52, tail: 'round', pattern: 'scales',
    colors: ['#c9a86a', '#f4e8cc', '#8a6f3d'], spots: [1, 2, 3], phases: ['flood', 'glare'],
    depthBand: [35, 85], note: 'Deep-bodied and stubborn. A slow, honest pull.' },
  { id: 'rosewater-char', name: 'Rosewater Char', rarity: 3, kg: [1.4, 3.8], cm: [36, 58],
    priceKg: 40, fight: 'darting', depth: 0.38, tail: 'fork', pattern: 'spots',
    colors: ['#d94f6a', '#fbd9d2', '#7a2b3d'], spots: [1, 3], phases: ['first-light', 'flood'],
    depthBand: [60, 100], note: 'Only in the pinkest pans, only while they run.' },
  { id: 'crustback-cat', name: 'Crustback Cat', rarity: 3, kg: [2.0, 5.5], cm: [45, 75],
    priceKg: 32, fight: 'diving', depth: 0.34, tail: 'round', pattern: 'saddle',
    colors: ['#6b5a4e', '#d8c8b0', '#3d322a'], spots: [2, 5], phases: ['flood', 'glare'],
    depthBand: [65, 100], note: 'Salt crust on its back. Sits on the bottom and sulks.' },
  { id: 'mirror-mullet', name: 'Mirror Mullet', rarity: 3, kg: [1.8, 4.6], cm: [40, 64],
    priceKg: 26, fight: 'thrashing', depth: 0.36, tail: 'fork', pattern: 'scales',
    colors: ['#a8c8d8', '#ffffff', '#5d8aa8'], spots: [2, 4, 5], phases: ['flood'],
    depthBand: [55, 100], note: 'Scales throw the sky back at you. Blinding at glare.' },
  { id: 'firstlight-herring', name: 'Firstlight Herring', rarity: 2, kg: [0.6, 1.6], cm: [24, 38],
    priceKg: 30, fight: 'darting', depth: 0.32, tail: 'fork', pattern: 'stripes',
    colors: ['#e8b7a0', '#fdeed3', '#c97b5d'], spots: [0, 1, 4], phases: ['first-light'],
    depthBand: [25, 75], note: 'Gone by flood. The early shift keeps it.' },
  { id: 'greenchannel-tench', name: 'Greenchannel Tench', rarity: 2, kg: [1.1, 3.2], cm: [32, 52],
    priceKg: 28, fight: 'steady', depth: 0.46, tail: 'round', pattern: 'plain',
    colors: ['#4e7a4e', '#d8e2b8', '#2b4e2b'], spots: [2, 4], phases: ['first-light', 'glare'],
    depthBand: [40, 90], note: 'Algae-green, unhurried, heavier than it looks.' },
  { id: 'pearlscale-roach', name: 'Pearlscale Roach', rarity: 4, kg: [0.8, 2.2], cm: [26, 42],
    priceKg: 65, fight: 'darting', depth: 0.40, tail: 'fan', pattern: 'scales',
    colors: ['#f2d8e0', '#ffffff', '#d88aa8'], spots: [1, 3, 4], phases: ['flood'],
    depthBand: [70, 100], note: 'Each scale a seed pearl. The market fights for these.' },
  { id: 'old-gate-brute', name: 'Old Gate Brute', rarity: 4, kg: [3.2, 7.5], cm: [58, 92],
    priceKg: 30, fight: 'diving', depth: 0.48, tail: 'round', pattern: 'bands',
    colors: ['#7a4e3d', '#e8d0b8', '#4e2f22'], spots: [5, 2], phases: ['first-light', 'flood', 'glare'],
    depthBand: [70, 100], note: 'Lives under the oldest gate. It has snapped better lines.' },
  { id: 'sluice-king', name: 'Sluice King', rarity: 5, kg: [4.5, 9.0], cm: [70, 110],
    priceKg: 55, fight: 'thrashing', depth: 0.42, tail: 'fork', pattern: 'saddle',
    colors: ['#1f6b70', '#f4d98a', '#e8a33d'], spots: [5, 4], phases: ['flood'],
    depthBand: [80, 100], note: 'Gold saddle, teal flank. One per flood, if that.' },
  { id: 'firstlight-leviathan', name: 'Firstlight Leviathan', rarity: 5, kg: [6.0, 12.0], cm: [90, 140],
    priceKg: 70, fight: 'diving', depth: 0.38, tail: 'fan', pattern: 'spots',
    colors: ['#e86a8a', '#fdeed3', '#8a2b4e'], spots: [5], phases: ['first-light'],
    depthBand: [85, 100], note: 'Surfaces once at first light in the deep pan. Maybe.' },
];

export const SPOTS = [
  { id: 'gate-one', name: 'Gate One Shallows', depthM: 0.8, current: 1, moveMin: 4,
    blurb: 'Warm skin of water over pink crust.' },
  { id: 'rose-pan', name: 'Rose Pan', depthM: 1.4, current: 2, moveMin: 5,
    blurb: 'The pinkest pan. Dace country.' },
  { id: 'brine-channel', name: 'Brine Channel', depthM: 2.6, current: 3, moveMin: 6,
    blurb: 'The main cut. Everything passes through.' },
  { id: 'mangrove-pool', name: 'Mangrove Pool', depthM: 1.9, current: 1, moveMin: 8,
    blurb: 'Still water in the shadow of the salt heaps.' },
  { id: 'bagan-cut', name: 'Bagan Cut', depthM: 2.2, current: 2, moveMin: 11,
    blurb: 'The pump keeps this cut moving all shift.' },
  { id: 'old-sluice', name: 'Old Sluice Deep', depthM: 3.8, current: 3, moveMin: 14,
    blurb: 'Deep, dark, and home to the Brute.' },
];

// Sequential market orders. `check` describes the counting rule in data so
// the market board and the catch logic read the same source of truth.
export const ORDERS = [
  { n: 1, text: 'A Brine Minnow before the flood', bonus: 30, short: 'BRINE MINNOW',
    check: { species: 'brine-minnow', count: 1 } },
  { n: 2, text: 'A Sluice Perch over 2.0 kg', bonus: 44, short: 'SLUICE PERCH 2.0kg+',
    check: { species: 'sluice-perch', count: 1, minKg: 2.0 } },
  { n: 3, text: 'Two Rose Dace over 1.2 kg', bonus: 60, short: 'ROSE DACE 1.2kg+',
    check: { species: 'rose-dace', count: 2, minKg: 1.2 } },
  { n: 4, text: 'Catch in three different pans', bonus: 70, short: 'THREE PANS',
    check: { pans: 3 } },
  { n: 5, text: 'A Bagan Eel over 2.5 kg', bonus: 90, short: 'BAGAN EEL 2.5kg+',
    check: { species: 'bagan-eel', count: 1, minKg: 2.5 } },
  { n: 6, text: 'Land a fish in GLARE phase', bonus: 110, short: 'GLARE CATCH',
    check: { phase: 'glare', count: 1 } },
  { n: 7, text: 'The Sluice King, any weight', bonus: 160, short: 'SLUICE KING',
    check: { species: 'sluice-king', count: 1 } },
  { n: 8, text: 'The Firstlight Leviathan', bonus: 300, short: 'LEVIATHAN',
    check: { species: 'firstlight-leviathan', count: 1 } },
];

// Upgrade tracks. Level 1 is the starting gear; each step names the
// visible change it makes, so the market never sells a mystery number.
export const UPGRADES = [
  { id: 'rod', name: 'Rod', icon: 'rod', levels: [
    { name: 'Gate-Pole Rod', cost: 0, effect: 'Gold band 62–74 on the cast charge' },
    { name: 'Rosewood Rod', cost: 120, effect: 'Gold band widens to 58–80' },
    { name: 'Sluice-King Rod', cost: 260, effect: 'Gold band widens to 54–86' },
  ] },
  { id: 'reel', name: 'Reel', icon: 'reel', levels: [
    { name: 'Hand Reel', cost: 0, effect: 'Tension green band 38–72' },
    { name: 'Brass Reel', cost: 180, effect: 'Green band widens to 32–78' },
    { name: 'Pump-House Reel', cost: 340, effect: 'Green band widens to 26–84' },
  ] },
  { id: 'line', name: 'Line', icon: 'line', levels: [
    { name: 'Hemp Line', cost: 0, effect: 'Snaps after 1.1 s in the red' },
    { name: 'Salt-Silk Line', cost: 150, effect: 'Holds 1.8 s in the red' },
    { name: 'King Line', cost: 300, effect: 'Holds 2.6 s in the red' },
  ] },
  { id: 'bait', name: 'Bait', icon: 'bait', levels: [
    { name: 'Salt Fly', cost: 0, effect: 'Standard bite table' },
    { name: 'Brine Shrimp', cost: 120, effect: 'Rare fish bite 2x as often' },
    { name: 'Pearl Grub', cost: 280, effect: 'Rare species bite three times as often' },
  ] },
];

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id);
}

export function stars(rarity) {
  return '★'.repeat(rarity) + '☆'.repeat(5 - rarity);
}

// Weighted bite table for a pan + phase + cast power. Cast power inside a
// species' depth band counts double; bait multiplies rare weights.
export function biteTable(spotIdx, phaseId, power, baitLevel) {
  const rows = [];
  for (const sp of SPECIES) {
    if (!sp.spots.includes(spotIdx)) continue;
    if (!sp.phases.includes(phaseId)) continue;
    let w = [0, 100, 55, 26, 10, 4][sp.rarity];
    if (power >= sp.depthBand[0] && power <= sp.depthBand[1]) w *= 2;
    if (sp.rarity >= 4) w *= baitLevel; // bait level 1, 2 or 3
    rows.push({ sp, w });
  }
  return rows;
}

export function rollSpecies(spotIdx, phaseId, power, baitLevel, rand) {
  const rows = biteTable(spotIdx, phaseId, power, baitLevel);
  if (!rows.length) return SPECIES[0];
  const total = rows.reduce((a, r) => a + r.w, 0);
  let roll = rand() * total;
  for (const row of rows) {
    roll -= row.w;
    if (roll <= 0) return row.sp;
  }
  return rows[rows.length - 1].sp;
}

// Roll a concrete fish: weight skews small, length and price follow.
export function rollFish(sp, rand) {
  const t = Math.pow(rand(), 1.35);
  const kg = sp.kg[0] + t * (sp.kg[1] - sp.kg[0]);
  const cm = sp.cm[0] + t * (sp.cm[1] - sp.cm[0]);
  const price = Math.max(4, Math.round(kg * sp.priceKg));
  return { speciesId: sp.id, kg: round1(kg), cm: Math.round(cm), price };
}

export function round1(v) {
  return Math.round(v * 10) / 10;
}
