// ROOTLINE data: species, channels, tides, orders, gear, ledger.
// Every count named on screen is counted from these tables.
'use strict';
const CHANNELS = [
  { id: 1, name: 'Mudflat Edge', depth: 2, current: 'CALM', prize: 'Mudskipper', roots: 1, hue: '#7fb069' },
  { id: 2, name: 'Prop Roots', depth: 4, current: 'SLOW', prize: 'Root Perch', roots: 3, hue: '#588157' },
  { id: 3, name: 'Crab Hollow', depth: 5, current: 'SLOW', prize: 'Hollow Bream', roots: 2, hue: '#3a7d5d' },
  { id: 4, name: 'Sluice Mouth', depth: 8, current: 'PUSH', prize: 'Sluice Jack', roots: 2, hue: '#2a9d8f' },
  { id: 5, name: 'King Channel', depth: 12, current: 'RUN', prize: 'Root King', roots: 4, hue: '#1d7874' },
  { id: 6, name: 'Night Estuary', depth: 16, current: 'SURGE', prize: 'Moon Eel', roots: 3, hue: '#14505c' },
];
// name, channel, kg range, coins, rarity 1-5, pattern, body, belly, fin, shape
const SPECIES = [
  ['Mudskipper',1,0.3,8,1,'STEADY','#8a9a5b','#e9edc9','#606c38','skip'],
  ['Glass Minnow',1,0.2,6,1,'DART','#a8dadc','#f1faee','#457b9d','slim'],
  ['Fiddler Bream',1,0.8,14,2,'STEADY','#bc6c25','#fefae0','#7f4f24','deep'],
  ['Saltmarsh Dace',1,0.6,12,1,'DART','#90a955','#ecf39e','#31572c','slim'],
  ['Root Perch',2,1.4,24,2,'THRASH','#588157','#dad7cd','#344e41','deep'],
  ['Bark Tetra',2,0.5,16,2,'DART','#6a994e','#f2e8cf','#386641','slim'],
  ['Prop-Root Pike',2,2.8,38,3,'DIVE','#386641','#d8f3dc','#1b4332','long'],
  ['Amber Snapper',2,2.2,44,3,'THRASH','#e07a5f','#f2cc8f','#9c6644','deep'],
  ['Hollow Bream',3,1.9,34,3,'STEADY','#3a7d5d','#e0f2e9','#14532d','deep'],
  ['Crab-Eater Cat',3,3.6,52,3,'DIVE','#5f6c7b','#dbe4ee','#334155','cat'],
  ['Oyster Drum',3,2.6,46,3,'THRASH','#7d8597','#edf2f4','#3d405b','deep'],
  ['Jade Archer',3,1.1,40,4,'DART','#2a9d8f','#caf0f8','#155e63','slim'],
  ['Sluice Jack',4,4.4,64,4,'SURGE','#219ebc','#caf0f8','#023047','long'],
  ['Current Runner',4,3.1,58,3,'DART','#48cae4','#e0fbfc','#0077b6','slim'],
  ['Gate Barracuda',4,5.2,78,4,'SURGE','#4361ee','#dbeafe','#1e3a8a','long'],
  ['Foam Trevally',4,4.0,70,4,'THRASH','#4cc9f0','#f0faff','#3a0ca3','deep'],
  ['Root King',5,11.6,86,5,'SURGE','#e9a13b','#fff3d6','#9a5b13','king'],
  ['Channel Emperor',5,9.8,92,5,'DIVE','#c97b2d','#ffe8c2','#7c4a12','king'],
  ['Golden Threadfin',5,6.7,84,5,'DART','#f4d35e','#fff8dc','#b08900','long'],
  ['Estuary Tarpon',5,8.9,88,5,'THRASH','#8ecae6','#ffffff','#457b9d','long'],
  ['Moon Eel',6,3.3,76,5,'DIVE','#5e60ce','#e0e7ff','#312e81','eel'],
  ['Lantern Ray',6,7.4,90,5,'STEADY','#6d597a','#f3e8ff','#3b2d4d','ray'],
  ['Night Croaker',6,4.8,68,4,'THRASH','#355070','#dbeafe','#1d3557','deep'],
  ['Tide Ghost',6,2.9,82,5,'DART','#b8f1cc','#ffffff','#2d6a4f','slim'],
].map((r, i) => ({
  id: i, name: r[0], channel: r[1], kg: r[2], coins: r[3], rarity: r[4],
  pattern: r[5], body: r[6], belly: r[7], fin: r[8], shape: r[9],
  seen: i < 19,
  caught: [0, 4, 7, 8, 11, 12, 15].includes(i),
  best: [0, 4, 7, 8, 11, 12, 15].includes(i) ? r[2] : 0,
}));
const TIDES = [
  { name: 'LOW TIDE', mins: 18, sky: ['#f7d9a0', '#f2a65a', '#c96f4a'], water: ['#2a9d8f', '#177e70', '#0d5c55'], note: 'roots bare, fish trapped in channels' },
  { name: 'RISING', mins: 12, sky: ['#f9c784', '#e88ca0', '#7d5ba6'], water: ['#219ebc', '#14707e', '#0b4f5c'], note: 'jacks push in with the push' },
  { name: 'DUSK FLOOD', mins: 9, sky: ['#f7c873', '#e58e8a', '#4a6b8a'], water: ['#1d7874', '#12565e', '#0a3542'], note: 'kings rise, eels wake' },
  { name: 'NIGHT', mins: 6, sky: ['#1b2a4a', '#24365e', '#0d1526'], water: ['#14505c', '#0d3a47', '#072630'], note: 'moon eel and lantern ray only' },
];
const ORDERS = [
  { n: 1, text: 'Two Mudskippers', pay: 15, done: true },
  { n: 2, text: 'Root Perch over 1 kg', pay: 20, done: true },
  { n: 3, text: 'Amber Snapper, any size', pay: 25, done: true },
  { n: 4, text: 'Hollow Bream over 1.5 kg', pay: 30, done: true },
  { n: 5, text: 'Jade Archer before rising', pay: 35, done: true },
  { n: 6, text: 'Sluice Jack over 4 kg', pay: 45, done: true },
  { n: 7, text: 'Foam Trevally, clean fight', pay: 50, done: true },
  { n: 8, text: 'Root King, thread the roots', pay: 50, done: false },
  { n: 9, text: 'Moon Eel after dark', pay: 80, done: false },
  { n: 10, text: 'Lantern Ray, no wrap', pay: 95, done: false },
];
const GEAR = [
  { slot: 'ROD', name: 'Split-Cane Root Rod', lv: 2, price: 56, effect: 'SAFE band +18%', owned: true },
  { slot: 'REEL', name: 'Brass Estuary Reel', lv: 2, price: 42, effect: 'stamina drain +30%', owned: true },
  { slot: 'LINE', name: 'Braided Root Line', lv: 3, price: 30, effect: 'survives 3 root wraps', owned: true },
  { slot: 'BAIT', name: 'Crab-Paste Bait', lv: 1, price: 20, effect: 'rare bite +25%', owned: true },
  { slot: 'ROD', name: 'King Channel Rod', lv: 3, price: 480, effect: 'SAFE band +30%', owned: false },
  { slot: 'REEL', name: 'Tidewinch Reel', lv: 3, price: 455, effect: 'stamina drain +55%', owned: false },
];
const PATTERNS = {
  STEADY: { cue: 'HOLD — steady pull', dir: 0, load: 14 },
  DART: { cue: 'EASE — it darts sideways', dir: 1, load: 22 },
  THRASH: { cue: 'PULSE — short holds', dir: -1, load: 28 },
  DIVE: { cue: 'RELEASE — it dives for roots', dir: 1, load: 36 },
  SURGE: { cue: 'SURGE — RELEASE NOW!', dir: 1, load: 48 },
};
// The day's 8 catches, in order. They ARE orders #1-#7: two
// Mudskippers, then one fish per order. kg sums to 15.6, fish coins
// to 292; done orders pay 220; 292 + 220 = 512 earned. Best landed
// is the 4.4 kg Sluice Jack - the 11.6 kg King is still on the line.
const CATCH_LOG = [
  { name: 'Mudskipper', kg: 0.3, coins: 8 },
  { name: 'Mudskipper', kg: 0.3, coins: 8 },
  { name: 'Root Perch', kg: 1.4, coins: 24 },
  { name: 'Amber Snapper', kg: 2.2, coins: 44 },
  { name: 'Hollow Bream', kg: 1.9, coins: 34 },
  { name: 'Jade Archer', kg: 1.1, coins: 40 },
  { name: 'Sluice Jack', kg: 4.4, coins: 64 },
  { name: 'Foam Trevally', kg: 4.0, coins: 70 },
];
// One ledger, read by cover, journal and shop so numbers cannot drift.
const LEDGER = {
  catches: 8, fishEarned: 292, ordersEarned: 220, earned: 512,
  spent: 148, coins: 364, bestKg: 4.4,
  speciesSeen: 19, speciesCaught: 7, ordersDone: 7, dayKg: 15.6,
};
const COVER = { species: 'Root King', kg: 11.6, coins: 86, orderPay: 50, tension: 68, stamina: 18, wraps: 2, wrapMax: 3 };
function speciesIn(channelId) { return SPECIES.filter(s => s.channel === channelId); }
function channelById(id) { return CHANNELS.find(c => c.id === id) || CHANNELS[4]; }
function stars(rarity) { return '★'.repeat(rarity) + '☆'.repeat(5 - rarity); }
if (typeof module !== 'undefined') module.exports = { CHANNELS, SPECIES, TIDES, ORDERS, GEAR, PATTERNS, LEDGER, COVER, CATCH_LOG, speciesIn, channelById, stars };
