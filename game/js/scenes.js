// PICKLELINE scenes — the four screenshot states, one job:
// show the whole loop. Cover = one cause-effect chain
// (rod bend -> SURGE cue -> tension 58% SAFE -> stamina 34%
// -> tuna counted -> MISO jar -> order #18 decision).
// Numbers identical everywhere: 36/6/12/24, day 246-62=184,
// catches 7, best 18.4 kg, seen 29/36, orders 17/24.
function tideChip(c, x, y) {
  chip(c, x, y, `DUSK · ${TIDE_NOW.minutesLeft} MIN LEFT`, "#7a3a5e");
}
function drawCover() {
  const c = ctx;
  drawSky(c, 0, 58, 830, 250); drawScenery(c, 0, 308, 830);
  drawWater(c, 0, 308, 830, 412, WATERS[5], state.t);
  drawUnderwater(c, 0, 308, 830, 412);
  drawFish(c, 150, 486, 120, 200, 1, 1, 0.5);
  drawFish(c, 300, 656, 100, 150, 0, 1, 0.4);
  drawPier(c, 0, 330, 360);
  const tip = drawFisher(c, 120, 332, 1.05, 0.85);
  const fx = 560, fy = 424 + Math.sin(state.t * 2) * 6;
  c.strokeStyle = "#ffffff"; c.lineWidth = 3.5; c.beginPath();
  c.moveTo(tip.tipX, tip.tipY); c.quadraticCurveTo(470, 292, fx + 95, fy - 40); c.stroke();
  c.strokeStyle = "#24303a"; c.lineWidth = 4; c.beginPath();
  c.arc(fx + 92, fy - 32, 13, 2.6, 5.6); c.stroke();
  splashCrown(c, fx, 516, 1);
  // reflection under the breach
  c.save(); c.globalAlpha = 0.13; c.translate(fx, 566); c.scale(1, -0.30);
  drawFish(c, 0, 0, 330, 225, 0, -1); c.restore();
  drawFish(c, fx, fy, 330, 225, 0, -1);
  surgeCue(c, fx, 318, "SURGE");
  chip(c, 392, 548, "SWELL TUNA 18.4 kg  ·  +96 coins", "#e8452c");
  chip(c, 392, 592, "CATCHES 6 → 7", "#12303e");
  tensionBar2(c, 86, 592, 268, 0.58);
  staminaBar(c, 86, 678, 268, 34, "TUNA STAMINA");
  verbPlate(c, 86, 86);
  tideChip(c, 86, 152);
  // right: cure counter with the AGING decision
  grad(c, 830, 58, 450, 662, [[0, "#5a3a22"], [1, "#3c2614"]]);
  for (let i = 0; i < 9; i++) { c.strokeStyle = "rgba(30,16,6,.35)"; c.lineWidth = 2; c.beginPath();
    c.moveTo(830, 110 + i * 72); c.bezierCurveTo(960, 104 + i * 72, 1150, 118 + i * 72, 1280, 108 + i * 72); c.stroke(); }
  lanternString(c, 852, 66, 406, 7);
  txt(c, "CURE COUNTER", 1055, 122, 30, "#ffd97a", "center");
  txt(c, "12 cures · 24 orders · age the jar, beat the clock", 1055, 150, 18, "#f5d9ae", "center");
  [CURES[0], CURES[1], CURES[2]].forEach((cure, i) =>
    drawJar(c, 872 + i * 140, 188, 104, 132, cure, 0.85 - i * 0.14, i === 0));
  txt(c, "MISO aging +24 · timers 2:10 · 3:40 · 1:05", 1055, 362, 18, "#ffe9c4", "center");
  c.fillStyle = "#8a5a34"; c.fillRect(846, 424, 418, 18);
  c.fillStyle = "rgba(255,220,160,.30)"; c.fillRect(846, 424, 418, 4);
  grad(c, 846, 442, 418, 44, [[0, "#6e4525"], [1, "#4e3016"]]);
  drawPlate(c, 930, 412, 58, 225); drawPlate(c, 1055, 412, 58, 0); drawPlate(c, 1180, 412, 58, 48);
  agingLadder(c, 852, 500, 406);
  chip(c, 852, 590, "ORDER #18 · MISO SWELL TUNA", "#12303e");
  chip(c, 852, 632, "DAY 246−62=184 · fish → jar → plate", "#1e7a4a");
  hud(c, "OPEN SWELL");
}
function drawFight() {
  const c = ctx, water = WATERS[state.water], spot = SPOTS[state.water];
  drawSky(c, 0, 58, W, 270); drawScenery(c, 0, 328, W);
  drawWater(c, 0, 328, W, 392, water, state.t);
  drawUnderwater(c, 0, 328, W, 392);
  // spot cards: depth + current + prize — spots that matter
  WATERS.forEach((w, i) => {
    const x = 20 + i * 208, active = i === state.water;
    c.fillStyle = active ? "#e8452c" : "rgba(9,30,44,.88)";
    rr(c, x, 70, 196, 74, 14); c.fill();
    if (active) { c.strokeStyle = "#fff"; c.lineWidth = 3; rr(c, x, 70, 196, 74, 14); c.stroke(); }
    txt(c, `${i + 1} ${w.name}`, x + 98, 92, 17, "#fff", "center");
    txt(c, `${SPOTS[i].depth} · ${SPOTS[i].current}`, x + 98, 114, 15, active ? "#ffe9c4" : "#9fd3e8", "center");
    txt(c, `★ ${SPOTS[i].prize}`, x + 98, 133, 14, active ? "#fff" : "#7fa8bc", "center");
  });
  drawPier(c, 0, 352, 330);
  const tip = drawFisher(c, 110, 354, 1.05, 0.7);
  const fx = 800, fy = 462 + Math.sin(state.t * 2.4) * 10;
  c.strokeStyle = "#fff"; c.lineWidth = 3.5; c.beginPath();
  c.moveTo(tip.tipX, tip.tipY); c.quadraticCurveTo(580, 296, fx + 80, fy - 32); c.stroke();
  splashCrown(c, fx, 540, 0.92);
  drawFish(c, fx, fy, 300, state.fish.hue, state.fish.shape, -1);
  drawFish(c, 300, 628, 130, 140, 1, 1, 0.45);
  drawFish(c, 1120, 648, 150, 0, 0, -1, 0.45);
  surgeCue(c, fx, 356, state.phase === "fight" ? FIGHT.surge : spot.surge);
  chip(c, 616, 550, `${state.fish.name.toUpperCase()} ${state.fish.kg} kg · ${state.fish.coins} coins · ${"★".repeat(rarity(state.fish.coins))}`, "#e8452c");
  tensionBar2(c, 540, 624, 330, state.phase === "fight" ? state.tension : 0.58);
  staminaBar(c, 912, 624, 330, state.phase === "fight" ? Math.max(0, FIGHT.stamina) : 34, "FISH STAMINA — drain in SAFE");
  verbPlate(c, 86, 162);
  tideChip(c, 86, 228);
  txt(c, "DUSK: swell fish rise · NIGHT: eels + rays", 86, 292, 17, "#fff3d6");
  gearStrip(c, 24, 612);
  hud(c, water.name);
}
function drawJournal() {
  const c = ctx; grad(c, 0, 58, W, 662, [[0, "#17394c"], [1, "#0e2838"]]);
  txt(c, "CATCH JOURNAL — 36 SPECIES", 40, 98, 34, "#ffd97a");
  txt(c, "6 waters × 6 species · seen 29/36 · best 18.4 kg · ★ = rarity, coins = cure value", 40, 132, 20, "#bfe8f5");
  SPECIES.forEach((sp, i) => {
    const col = i % 6, row = Math.floor(i / 6), x = 128 + col * 188, y = 152 + row * 84;
    if (col === 0) { // water row label: where it lives
      txt(c, WATERS[row].name.split(" ")[0], 112, y + 30, 16, "#ffd97a", "right");
      txt(c, WATERS[row].name.split(" ").slice(1).join(" "), 112, y + 50, 14, "#7fa8bc", "right");
      txt(c, SPOTS[row].depth, 112, y + 68, 13, "#5f879c", "right");
    }
    c.fillStyle = sp.seen ? "rgba(255,247,232,.96)" : "rgba(20,50,70,.9)";
    rr(c, x, y, 176, 72, 12); c.fill();
    if (sp.coins >= 80 && sp.seen) { c.strokeStyle = "#e8b23a"; c.lineWidth = 3; rr(c, x, y, 176, 72, 12); c.stroke(); }
    drawFish(c, x + 38, y + 36, 50, sp.hue, sp.shape, 1, sp.seen ? 1 : 0.25);
    const nm = sp.seen ? sp.name : "???";
    c.font = "800 14px system-ui,sans-serif";
    const ns = c.measureText(nm).width > 104 ? 12 : 14;
    txt(c, nm, x + 70, y + 22, ns, sp.seen ? "#17394c" : "#7fa8bc");
    txt(c, sp.seen ? `${sp.kg} kg · ${sp.coins}c` : WATERS[sp.water].name, x + 70, y + 42, 13, sp.seen ? "#5a6a72" : "#5f879c");
    txt(c, sp.seen ? "★".repeat(rarity(sp.coins)) : "☆☆☆", x + 70, y + 60, 13, sp.seen ? "#e8a23a" : "#44687c");
  });
  chip(c, 128, 666, "DAY 246 − SPENT 62 = 184 coins", "#1e7a4a");
  chip(c, 520, 666, "NEXT: 7 UNSEEN — 5 IN OPEN SWELL AT DUSK", "#7a3a5e");
  hud(c, "JOURNAL");
}
function drawCounter() {
  const c = ctx; grad(c, 0, 58, W, 662, [[0, "#5a3a22"], [1, "#33200f"]]);
  lanternString(c, 40, 62, 780, 11);
  txt(c, "CURE COUNTER — 12 CURES", 40, 122, 34, "#ffd97a");
  txt(c, "serve now, or age the jar +24c — before the order expires", 40, 154, 20, "#f5d9ae");
  CURES.forEach((cure, i) => {
    const col = i % 6, row = Math.floor(i / 6), x = 56 + col * 132, y = 186 + row * 188;
    drawJar(c, x, y, 96, 120, cure, 0.55 + ((i * 29) % 40) / 100, i === 0);
    txt(c, `+${cure.bonus}c · ${cure.minutes} min`, x + 48, y + 158, 16, "#ffe9c4", "center");
  });
  c.fillStyle = "#fdf6ea"; rr(c, 872, 150, 368, 392, 16); c.fill();
  txt(c, "ORDERS 17/24 DONE", 1056, 184, 25, "#17394c", "center");
  ORDERS.slice(14, 24).forEach((o, i) => {
    const y = 220 + i * 32;
    if (o.n === 18) { c.fillStyle = "rgba(255,210,62,.45)"; rr(c, 884, y - 15, 344, 30, 9); c.fill(); }
    txt(c, `${o.done ? "✓" : "○"} #${o.n} ${o.cure} ${o.species}`, 892, y, 17, o.done ? "#1e7a4a" : "#17394c");
    txt(c, `${o.pay}c`, 1220, y, 17, "#b06a1e", "right");
  });
  agingLadder(c, 872, 556, 368);
  drawPlate(c, 150, 648, 64, 225); drawPlate(c, 310, 648, 64, 0); drawPlate(c, 470, 648, 64, 48);
  chip(c, 566, 632, "DAY 246−62=184", "#1e7a4a");
  txt(c, "GEAR 24+18+12+8 = 62 spent", 566, 690, 16, "#ffe9c4");
  hud(c, "COUNTER");
}
function draw() {
  ctx.clearRect(0, 0, W, H);
  if (scene === "journal") drawJournal();
  else if (scene === "counter") drawCounter();
  else if (scene === "fight") drawFight();
  else drawCover();
  atmosphere(ctx);
  if (state.phase === "bite") { // bite that reads in the frame
    c_bite();
  }
}
function c_bite() {
  const c = ctx, x = 640, y = 300;
  c.fillStyle = "#e8452c"; c.beginPath(); c.arc(x, y, 44, 0, 7); c.fill();
  c.strokeStyle = "#fff"; c.lineWidth = 5; c.stroke();
  txt(c, "!", x, y + 2, 56, "#fff", "center", 900);
  txt(c, "BITE — CLICK TO HOOK", x, y + 74, 24, "#fff", "center", 900);
}
