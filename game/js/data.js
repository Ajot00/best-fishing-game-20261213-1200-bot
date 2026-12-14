// PICKLELINE data — every count here is shown on a screenshot.
// 36 species (6 per water x 6 waters), 12 cures, 24 orders.
const WATERS = [
  { name: "PIER BASIN", tint: "#1f7fa8", deep: "#14506e" },
  { name: "KELP SHALLOWS", tint: "#1e8a6e", deep: "#12594a" },
  { name: "RIVER MOUTH", tint: "#2a7f9e", deep: "#1a5468" },
  { name: "REEF DROP", tint: "#2563a8", deep: "#173f6e" },
  { name: "BRINE FLATS", tint: "#3a8fa0", deep: "#245e6a" },
  { name: "OPEN SWELL", tint: "#1c5f8a", deep: "#123e5c" },
];
// [name, kg, coins, hue, shape]
// shape: 0 round 1 long 2 flat 3 spiky 4 eel 5 ray 6 puffer 7 billfish 8 whiskered
const SPECIES_RAW = [
  ["Glass Minnow",0.4,6,190,1],["Pier Perch",1.2,11,35,0],["Bucket Bream",2.1,16,45,2],["Copper Sprat",0.7,8,20,1],["Slate Mullet",2.8,19,210,1],["Harbour Sole",1.6,14,40,2],
  ["Kelp Ribbonfish",3.4,24,140,4],["Emerald Wrasse",1.9,21,150,0],["Moss Grouper",6.2,34,110,0],["Pale Eel",2.4,22,90,4],["Thorn Skate",4.8,31,160,5],["Jade Puffer",1.1,26,120,6],
  ["River Carp",5.5,28,40,0],["Silver Dace",0.9,9,200,1],["Amber Catfish",7.8,39,30,8],["Reed Pike",4.2,30,100,1],["Stone Loach",0.6,10,60,8],["Rain Trout",2.6,25,280,0],
  ["Reef Snapper",4.6,36,0,0],["Coral Trout",3.8,38,350,0],["Violet Anthias",0.5,18,275,2],["Spiny Lionfish",1.8,44,15,3],["Blue Trevally",6.9,47,215,0],["Golden Hind",3.1,52,48,0],
  ["Brine Herring",1.0,12,195,1],["Salt Flat Ray",8.4,49,180,5],["White Seabass",5.9,45,220,0],["Pickle Goby",0.8,20,95,6],["Mirror Sardine",0.7,13,205,1],["Ochre Flounder",2.9,27,38,2],
  ["Swell Tuna",18.4,96,225,0],["Storm Mackerel",4.4,41,200,1],["Abyss Cod",9.6,63,240,8],["Scarlet Opah",11.2,88,5,2],["King Mackerel",12.7,79,190,1],["Emperor Marlin",16.8,120,255,7],
];
const SPECIES = SPECIES_RAW.map((s, i) => ({
  id: i, name: s[0], kg: s[1], coins: s[2], hue: s[3], shape: s[4],
  water: Math.floor(i / 6), seen: i < 28 || i === 30,
}));
const CURES = ["MISO","YUZU","SMOKE","BRINE","VINEGAR","CHILI","GINGER","SHISO","SALT","SUGAR","PEPPER","CITRUS"]
  .map((name, i) => ({ name, minutes: 2 + (i % 5), bonus: 4 + i * 2, hue: [35,55,20,190,80,0,45,130,210,320,260,60][i] }));
const ORDERS = Array.from({ length: 24 }, (_, i) => {
  const sp = SPECIES[(i * 7 + 3) % 36], cure = CURES[i % 12];
  return { n: i + 1, species: sp.name, cure: cure.name, pay: sp.coins + cure.bonus, done: i < 17 };
});
// Order #18 is the cover decision, identical on cover and counter:
// MISO Swell Tuna pays 96 + 4 = 100 now; aging the jar adds up to
// +24 more (124) but the order expires — serve now or age longer.
ORDERS[17] = { n: 18, species: "Swell Tuna", cure: "MISO", pay: 100, done: false };
const AGING = { maxBonus: 24, perSecond: 2, expirySeconds: 20, coverAge: "2:00", coverExpiry: "3:00" };
// Reconciled day ledger, identical on cover, journal and counter.
const LEDGER = { dayValue: 246, spent: 62, coins: 184, catches: 7, bestKg: 18.4, seen: 29, ordersDone: 17 };
// Spots that matter: depth + current + resident prize per water.
// Deeper + stronger current = heavier fish, harder surges.
const SPOTS = [
  { depth:"4 m",  current:"CALM →",   prize:"Harbour Sole",   surge:"STEADY" },
  { depth:"9 m",  current:"KELP ≋",   prize:"Moss Grouper",   surge:"DART" },
  { depth:"6 m",  current:"FLOW →→",  prize:"Amber Catfish",  surge:"THRASH" },
  { depth:"22 m", current:"DROP ↓",   prize:"Golden Hind",    surge:"DIVE" },
  { depth:"3 m",  current:"BRINE ≋",  prize:"Salt Flat Ray",  surge:"DART" },
  { depth:"38 m", current:"SURGE ←←", prize:"Emperor Marlin", surge:"SURGE" },
];
// Gear that changes the cast — and reconciles the ledger:
// rod 24 + reel 18 + line 12 + bait 8 = 62 = LEDGER.spent.
const GEAR = [
  { name:"ROD Lv2",  item:"Carbon Pier Rod", cost:24, effect:"+18% safe" },
  { name:"REEL Lv2", item:"Brass Drag Reel", cost:18, effect:"+30% drain" },
  { name:"LINE Lv3", item:"Pickle-Braid 40lb", cost:12, effect:"snap @100%" },
  { name:"BAIT",     item:"Yuzu Crumb ×12",  cost:8,  effect:"+25% rare" },
];
// Tide clock: times that matter. DUSK is the cover moment —
// swell species rise, cure counter opens for the evening orders.
const TIDES = [
  { name:"DAWN", note:"minnows rise", sky:0 },
  { name:"DUSK", note:"swell fish rise · counter open", sky:1 },
  { name:"NIGHT", note:"eels + rays only", sky:2 },
];
const TIDE_NOW = { phase:1, minutesLeft:12 };
// Fight reading: every fish surges in a telegraphed pattern.
// The cue tells you the answer — RELEASE, HOLD or EASE —
// mashing through a SURGE snaps the line.
const SURGES = {
  STEADY:{ cue:"STEADY →", answer:"HOLD",    rate:1.0, color:"#3ecf6e" },
  DART:  { cue:"DART ≋",   answer:"EASE",    rate:1.5, color:"#ffd23e" },
  THRASH:{ cue:"THRASH ✕", answer:"EASE",    rate:1.8, color:"#ff9a3e" },
  DIVE:  { cue:"DIVE ↓",   answer:"RELEASE", rate:2.1, color:"#e8452c" },
  SURGE: { cue:"SURGE ←",  answer:"RELEASE!",rate:2.6, color:"#e8452c" },
};
function rarity(coins){ return coins>=80?5:coins>=45?4:coins>=28?3:coins>=16?2:1; }
