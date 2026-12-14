// PICKLELINE — CAST the line, CURE the catch, SERVE the counter.
// State machine + input + loop only; fight reading lives in
// fight.js, the four scenes in scenes.js, art in art.js.
// Loop: cast -> bite (!) -> hook -> read the surge cue, hold in
// SAFE to drain stamina -> landed + counted -> cure jar ages
// (+2c/s, cap +24) -> serve before the order expires at half.
// Keys 1-6 waters, T tide, J journal, B counter, S serve.
const cv = document.getElementById("scene"), ctx = cv.getContext("2d");
const params = new URLSearchParams(location.search);
let scene = params.get("scene") || "cover";
const state = { phase: "ready", tension: 0.58, fish: SPECIES[30], water: 5,
  t: 0, msg: "Click or SPACE to CAST", holding: false, biteAt: 0,
  cure: null, cureStart: 0, tide: TIDE_NOW.phase };
const $ = id => document.getElementById(id);
function setMsg(s) { state.msg = s; const el = $("prompt"); if (el) el.textContent = s; }

function cast() {
  if (state.phase !== "ready") return;
  state.phase = "waiting";
  state.biteAt = performance.now() + 900 + Math.random() * 1400;
  // Tide + bait shape the table: at DUSK with Yuzu Crumb the
  // heavy residents of this water bite far more often.
  const pool = SPECIES.filter(s => s.water === state.water);
  const weighted = [];
  pool.forEach(s => {
    let w = 1;
    if (state.tide === 1 && s.kg > 4) w += 2;       // DUSK swell rise
    if (state.tide === 2 && (s.shape === 4 || s.shape === 5)) w += 3; // NIGHT eels/rays
    if (rarity(s.coins) >= 4) w += 1;               // BAIT rare +25%
    for (let i = 0; i < w; i++) weighted.push(s);
  });
  state.fish = weighted[Math.floor(Math.random() * weighted.length)];
  setMsg(`Line out in ${WATERS[state.water].name} (${SPOTS[state.water].depth}, ${SPOTS[state.water].current}) — watch for the !`);
  blip(520, 0.08);
}
function hook() {
  state.phase = "fight"; state.tension = 0.4;
  startFight(performance.now());
  setMsg(`HOOKED: ${state.fish.name}! Read the cue — hold in SAFE, release on SURGE`);
  blip(880, 0.12);
}
function land() {
  state.phase = "cure";
  LEDGER.catches++;
  LEDGER.seen = Math.min(36, LEDGER.seen + (state.fish.seen ? 0 : 1));
  state.fish.seen = true;
  LEDGER.bestKg = Math.max(LEDGER.bestKg, state.fish.kg);
  setMsg(`Landed ${state.fish.name} ${state.fish.kg} kg — catches ${LEDGER.catches}. Pick a cure jar at the counter`);
  blip(1170, 0.16);
}
// AGING decision: serve at once for fish + cure bonus, or let
// the jar age (+2c/s, cap +24) while the order clock runs —
// after 20s the order expires and pay halves.
function startCure(cure) {
  if (state.phase !== "cure") return;
  state.phase = "aging"; state.cure = cure; state.cureStart = performance.now();
  setMsg(`${cure.name} jar aging: SERVE (S) now +${state.fish.coins + cure.bonus}, or age up to +${AGING.maxBonus} more — order expires in ${AGING.expirySeconds}s`);
  blip(1040, 0.12);
}
function ageBonus(now) {
  return Math.min(AGING.maxBonus, Math.floor((now - state.cureStart) / 1000) * AGING.perSecond);
}
function serve(expired = false) {
  if (state.phase !== "aging") return;
  let pay = state.fish.coins + state.cure.bonus + ageBonus(performance.now());
  if (expired) pay = Math.floor(pay / 2);
  LEDGER.coins += pay; LEDGER.dayValue += pay;
  LEDGER.ordersDone = Math.min(24, LEDGER.ordersDone + 1);
  const cureName = state.cure.name;
  state.phase = "ready"; state.cure = null;
  setMsg(expired ? `Order expired — served late +${pay} coins. CAST again!`
    : `${cureName}-cured ${state.fish.name} served +${pay} coins. CAST again!`);
  blip(expired ? 300 : 1320, 0.18);
}
cv.addEventListener("pointerdown", e => {
  const r = cv.getBoundingClientRect();
  const x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
  if (scene !== "cover" && scene !== "fight") { scene = "cover"; return; }
  if (state.phase === "cure" && x > 830) { startCure(CURES[Math.floor((x - 850) / 140) % 3]); return; }
  if (state.phase === "aging" && x > 830 && y > 420) { serve(); return; }
  state.holding = true;
  if (state.phase === "ready") cast();
  else if (state.phase === "bite") hook();
});
addEventListener("pointerup", () => state.holding = false);
addEventListener("keydown", e => {
  if (e.code === "Space") { e.preventDefault(); state.holding = true;
    if (state.phase === "ready") cast(); else if (state.phase === "bite") hook(); }
  if (e.key >= "1" && e.key <= "6") { state.water = +e.key - 1; scene = "fight";
    setMsg(`${WATERS[state.water].name} ${SPOTS[state.water].depth} ${SPOTS[state.water].current} — prize ${SPOTS[state.water].prize}. CAST when ready`); }
  if (e.key === "t" || e.key === "T") { state.tide = (state.tide + 1) % 3;
    setMsg(`Tide: ${TIDES[state.tide].name} — ${TIDES[state.tide].note}`); }
  if (e.key === "j" || e.key === "J") scene = "journal";
  if (e.key === "b" || e.key === "B") scene = "counter";
  if (e.key === "s" || e.key === "S") serve();
  if (e.key === "Escape") scene = "cover";
});
addEventListener("keyup", e => { if (e.code === "Space") state.holding = false; });
function tick(now) {
  state.t = now / 1000;
  if (state.phase === "aging" && now - state.cureStart > AGING.expirySeconds * 1000) serve(true);
  if (state.phase === "waiting" && now > state.biteAt) {
    state.phase = "bite"; setMsg("BITE! Click / SPACE to hook!"); blip(990, 0.1);
    setTimeout(() => { if (state.phase === "bite") {
      state.phase = "ready"; setMsg("It slipped away — CAST again"); } }, 1100);
  }
  if (state.phase === "fight") {
    const outcome = tickFight(now);
    if (outcome === "landed") land();
    else if (outcome === "snapped") { state.phase = "ready";
      setMsg("Line snapped at 100% — release on SURGE. CAST again"); blip(180, 0.25); }
    else if (outcome === "slipped") { state.phase = "ready";
      setMsg("Hook slipped in the SLACK — keep tension in SAFE. CAST again"); blip(240, 0.2); }
    else setMsg(fightCue());
  }
  draw(); requestAnimationFrame(tick);
}
if (params.get("scene")) {
  const a = $("prompt"), b = $("help");
  if (a) a.style.display = "none";
  if (b) b.style.display = "none";
}
setMsg(state.msg);
requestAnimationFrame(tick);
