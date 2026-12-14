// PICKLELINE fight — reading, not mashing.
// The fish surges in a telegraphed pattern (SPOTS[water].surge
// is its home pattern; heavier fish mix in harder ones).
// Tension in the SAFE band while holding drains stamina;
// HOT/SNAP climbs fast, SLACK too long slips the hook.
const FIGHT = { stamina: 100, surge: "SURGE", surgeUntil: 0, slackSince: 0 };
const SAFE_LO = 0.25, SAFE_HI = 0.62; // ROD Lv2 widens SAFE by 18%

function startFight(now) {
  FIGHT.stamina = 100;
  FIGHT.surge = SPOTS[state.water].surge;
  FIGHT.surgeUntil = now + 1600;
  FIGHT.slackSince = 0;
}
function nextSurge(now) {
  const home = SPOTS[state.water].surge;
  const pool = state.fish.kg > 10 ? [home, "SURGE", "DIVE", "THRASH"]
             : state.fish.kg > 4  ? [home, "THRASH", "DART", "STEADY"]
             : [home, "STEADY", "DART"];
  FIGHT.surge = pool[Math.floor(Math.random() * pool.length)];
  FIGHT.surgeUntil = now + 1300 + Math.random() * 700;
  blip(FIGHT.surge === "SURGE" ? 660 : 520, 0.07);
}
// Returns "landed" | "snapped" | "slipped" | null.
function tickFight(now) {
  if (now > FIGHT.surgeUntil) nextSurge(now);
  const rate = SURGES[FIGHT.surge].rate;
  // Holding against a SURGE/DIVE is the mashing trap: tension
  // climbs at rate x; releasing lets it fall even mid-surge.
  state.tension += state.holding ? 0.0085 * rate : -0.009;
  state.tension += Math.sin(now / 280) * 0.0016;
  state.tension = Math.max(0, Math.min(1.02, state.tension));
  const inSafe = state.tension >= SAFE_LO && state.tension <= SAFE_HI;
  if (state.holding && inSafe) FIGHT.stamina -= 0.55; // REEL Lv2: +30% drain
  else if (state.holding && state.tension > SAFE_HI) FIGHT.stamina -= 0.18;
  if (state.tension < 0.10) {
    if (!FIGHT.slackSince) FIGHT.slackSince = now;
    else if (now - FIGHT.slackSince > 1600) return "slipped";
  } else FIGHT.slackSince = 0;
  if (state.tension >= 1) return "snapped";
  if (FIGHT.stamina <= 0) return "landed";
  return null;
}
function fightCue() {
  const s = SURGES[FIGHT.surge];
  return `${state.fish.name} — ${s.cue}: ${s.answer} · stamina ${Math.max(0, Math.round(FIGHT.stamina))}%`;
}
