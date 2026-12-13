// TETHERLINE data: 16 cloud-sea species, 4 altitudes, 8 contracts,
// 4 upgrade tracks x 3 levels. Every count in the title lives here.
export const ALTITUDES = [
  { id: 0, name: 'LOW MIST', depth: '900 m', sky: ['#f7c98b', '#f2e3c2', '#bfe0dd'], sea: ['#2e8b9a', '#155e73'], foam: '#eafaf4' },
  { id: 1, name: 'TRADE WINDS', depth: '1,400 m', sky: ['#a8d8ea', '#dff3f2', '#fdf0d0'], sea: ['#1f7fa8', '#0f4d73'], foam: '#e8f8ff' },
  { id: 2, name: 'STORM SHELF', depth: '1,900 m', sky: ['#7d8fb0', '#c3cbd9', '#e8ddc8'], sea: ['#256b8a', '#123c5c'], foam: '#dfeef5' },
  { id: 3, name: 'HIGH BLUE', depth: '2,600 m', sky: ['#5b7fc4', '#a9c6e8', '#f6e7c8'], sea: ['#1b5f9e', '#0b3566'], foam: '#e6f2ff' },
];
// surge: steady | darting | thrashing | diving. kg range, coin value base.
export const SPECIES = [
  { name: 'Mist Minnow', alt: 0, kg: [0.4, 1.2], coins: 6, surge: 'darting', body: '#9fd8d2', belly: '#eefaf2', fin: '#4fa8a0', spots: '#ffffff', shape: 'minnow' },
  { name: 'Foam Darter', alt: 0, kg: [1.0, 2.6], coins: 11, surge: 'darting', body: '#6fc3d8', belly: '#e8f7f5', fin: '#2e7f9e', spots: '#dff6ff', shape: 'darter' },
  { name: 'Puffball Puffer', alt: 0, kg: [1.8, 3.8], coins: 14, surge: 'steady', body: '#f2c879', belly: '#fdf0d0', fin: '#d89a4a', spots: '#b97a35', shape: 'puffer' },
  { name: 'Lowcloud Ray', alt: 0, kg: [6, 14], coins: 26, surge: 'diving', body: '#7fa8c9', belly: '#e6f0f7', fin: '#4a7196', spots: '#cfe4f2', shape: 'ray' },
  { name: 'Tradewind Tuna', alt: 1, kg: [4, 9], coins: 22, surge: 'steady', body: '#3e7fb8', belly: '#dceef7', fin: '#f2b04a', spots: '#ffffff', shape: 'tuna' },
  { name: 'Sailfin Glider', alt: 1, kg: [3, 7], coins: 24, surge: 'darting', body: '#8a6fc9', belly: '#efe8fa', fin: '#e86a9e', spots: '#ffd9ec', shape: 'sailfin' },
  { name: 'Brass Koi', alt: 1, kg: [2.5, 5.5], coins: 28, surge: 'thrashing', body: '#e8a13c', belly: '#fdeec9', fin: '#c46a1e', spots: '#fff3d6', shape: 'koi' },
  { name: 'Cumulus Whale', alt: 1, kg: [28, 48], coins: 38, surge: 'steady', body: '#4a90b8', belly: '#eaf6fa', fin: '#2b6285', spots: '#bfe6f2', shape: 'whale' },
  { name: 'Storm Eel', alt: 2, kg: [5, 11], coins: 34, surge: 'thrashing', body: '#4a5a7a', belly: '#c9d4e6', fin: '#f2d24a', spots: '#ffe98a', shape: 'eel' },
  { name: 'Hailback Turtlefish', alt: 2, kg: [12, 24], coins: 40, surge: 'diving', body: '#5a8a6a', belly: '#e2f0dd', fin: '#38604a', spots: '#d6ecd0', shape: 'turtle' },
  { name: 'Thunder Mackerel', alt: 2, kg: [3.5, 8], coins: 36, surge: 'darting', body: '#6a7fc9', belly: '#e6ebfa', fin: '#f2d24a', spots: '#ffffff', shape: 'tuna' },
  { name: 'Shelf Leviathan', alt: 2, kg: [40, 70], coins: 62, surge: 'thrashing', body: '#3c5a8a', belly: '#dbe8f5', fin: '#e86a5a', spots: '#a9c6e8', shape: 'whale' },
  { name: 'Aurora Ribbonfish', alt: 3, kg: [2, 5], coins: 48, surge: 'darting', body: '#5ad2b0', belly: '#e2faf2', fin: '#e86ac9', spots: '#c9ffe8', shape: 'eel' },
  { name: 'Starlight Angler', alt: 3, kg: [4, 9], coins: 54, surge: 'diving', body: '#3a3a6e', belly: '#b9b9e0', fin: '#8a8ae0', spots: '#ffe98a', shape: 'angler' },
  { name: 'High Blue Marlin', alt: 3, kg: [18, 36], coins: 66, surge: 'thrashing', body: '#2b6ac9', belly: '#dcecfb', fin: '#f2b04a', spots: '#ffffff', shape: 'marlin' },
  { name: 'Skywhale Matriarch', alt: 3, kg: [60, 95], coins: 95, surge: 'steady', body: '#7a6ac9', belly: '#f0ebfa', fin: '#4a3a8a', spots: '#ffd9f2', shape: 'whale' },
];
export const CONTRACTS = [
  { text: 'Land 3 fish before the mist lifts', need: 3, kind: 'catches', reward: 20 },
  { text: 'Land a Cumulus Whale', need: 1, kind: 'species', species: 'Cumulus Whale', reward: 30 },
  { text: 'Earn 150 coins of day value', need: 150, kind: 'value', reward: 25 },
  { text: 'Land a fish over 30 kg', need: 30, kind: 'bestkg', reward: 35 },
  { text: 'See 9 of 16 species', need: 9, kind: 'seen', reward: 30 },
  { text: 'Land 2 fish at STORM SHELF', need: 2, kind: 'alt', alt: 2, reward: 45 },
  { text: 'Land a High Blue Marlin', need: 1, kind: 'species', species: 'High Blue Marlin', reward: 60 },
  { text: 'Land the Skywhale Matriarch', need: 1, kind: 'species', species: 'Skywhale Matriarch', reward: 120 },
];
export const UPGRADES = [
  { id: 'harpoon', name: 'HARPOON', levels: [
    { cost: 28, note: 'Barbed tip: wider hit ring on the fish' },
    { cost: 55, note: 'Twin barbs: fish tire 20% faster' },
    { cost: 95, note: 'Sky-iron tip: harpoon flies 30% faster' } ] },
  { id: 'winch', name: 'WINCH', levels: [
    { cost: 30, note: 'Geared drum: wider green tension band' },
    { cost: 60, note: 'Counterweight: winch pulls 20% harder' },
    { cost: 100, note: 'Steam assist: stamina drains in amber too' } ] },
  { id: 'tether', name: 'TETHER', levels: [
    { cost: 26, note: 'Braided line: holds 2s longer in the red' },
    { cost: 52, note: 'Elastic core: surges spike 25% softer' },
    { cost: 90, note: 'Anchor weave: slack slips half as fast' } ] },
  { id: 'lure', name: 'LURE LANTERN', levels: [
    { cost: 24, note: 'Warm glow: rare fish surface more often' },
    { cost: 50, note: 'Twin lanterns: shadows show species size' },
    { cost: 85, note: 'Aurora lens: matriarchs answer the light' } ] },
];
// The screenshot day: 7 catches, values sum to 212, 28 spent, 184 coins.
export const DEMO_LOG = [
  { species: 'Foam Darter', kg: 2.1, coins: 18, alt: 'LOW MIST' },
  { species: 'Tradewind Tuna', kg: 6.4, coins: 24, alt: 'TRADE WINDS' },
  { species: 'Brass Koi', kg: 4.8, coins: 31, alt: 'TRADE WINDS' },
  { species: 'Lowcloud Ray', kg: 11.2, coins: 27, alt: 'LOW MIST' },
  { species: 'Sailfin Glider', kg: 5.6, coins: 42, alt: 'TRADE WINDS' },
  { species: 'Tradewind Tuna', kg: 8.9, coins: 32, alt: 'TRADE WINDS' },
  { species: 'Cumulus Whale', kg: 42.5, coins: 38, alt: 'TRADE WINDS' },
];
export const DEMO = { catches: 7, dayValue: 212, spent: 28, coins: 184, bestKg: 42.5, seen: 9, contractsDone: 5 };
