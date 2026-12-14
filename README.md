# PICKLELINE — CAST the line, CURE the catch, SERVE the counter

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/Ajot00/best-fishing-game-20261213-1200-bot/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/Ajot00/best-fishing-game-20261213-1200-bot/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

The pier sells what the water gives, but cured fish sells twice.
Cast from the pier, fight the fish on a tension line, drop the catch
into a cure jar, and serve it at the counter before the order cools.

**CAST → CURE → SERVE**

## The day

- **36 species** across **6 waters** (Pier Basin to Open Swell),
  six residents each, every one drawn with its own silhouette,
  palette and markings in the catch journal.
- **12 cures** (miso, yuzu, smoke, brine, vinegar, chili, ginger,
  shiso, salt, sugar, pepper, citrus). Each cure adds its bonus
  coins to the plate.
- **The aging decision:** a jar left to age pays +2 coins a second
  up to +24 more, but the order clock runs — hold too long and the
  order expires at half pay. Order #18 is the cover in numbers:
  MISO Swell Tuna serves now for 96 + 4 = 100, ages to 124 at
  2:00, and expires at 3:00.
- **24 orders** on the board, each naming a species and a cure.
  Serving the named pair pays species coins plus cure bonus plus
  whatever aging bonus the jar earned.
- **Spots and times that matter:** each water shows its depth,
  current and resident prize (Pier Basin 4 m CALM to Open Swell
  38 m SURGE), and the tide clock runs DAWN → DUSK → NIGHT —
  swell fish rise at dusk, eels and rays own the night.
- **Gear that changes the cast:** ROD Lv2 (safe zone +18%),
  REEL Lv2 (stamina drain +30%), LINE Lv3 (snap at 100%) and
  Yuzu Crumb bait (rare bite +25%) — 24 + 18 + 12 + 8 = 62
  coins, exactly the spent line of the day ledger.
- **A catch that needs reading:** every fish surges in a
  telegraphed pattern — STEADY, DART, THRASH, DIVE, SURGE —
  and the cue names the answer (HOLD / EASE / RELEASE!).
  Hold in the SAFE tension band to drain stamina; mashing
  through a SURGE snaps the line, slack slips the hook.
- **A ledger that reconciles:** day value 246 − spent 62 = 184
  coins, catches 38, best 18.4 kg, species seen 29/36, orders
  17/24 — the same numbers on cover, journal and counter.

## How to play

- **Click or SPACE** to cast. When the **!** bites, click again to
  hook. Read the surge cue, **hold** in the SAFE band to drain
  the fish's stamina, **release** on SURGE/DIVE before tension
  hits the SNAP zone.
- Land the fish and it is counted. Click a **cure jar** at the
  counter to start aging, then **S** (or click the plates) to
  serve — now for the base pay, or later for up to +24 aging
  coins before the 20-second order clock expires it at half pay.
- Keys **1–6** change water, **T** tide, **J** journal, **B** counter,
  **S** serve, **ESC** back to the pier.

## Run it

Static, no network, no assets — every fish, jar and plate is
canvas-drawn, every sound is WebAudio synth.

```sh
cd game && python3 -m http.server 8000   # then open localhost:8000
MAKEFUN_OUTPUT_DIR=out node main.ts      # entry dossier build
```

Add `?scene=cover|fight|journal|counter` for the screenshot states.

## Source layout

One job per file under `game/js/`: `data.js` (36 species, 6 waters
with depth/current/prize, 12 cures, 24 orders, gear, tides, surge
patterns, reconciled ledger), `art.js` (sky, water, pier, fisher,
fish portraits, cure jars, plates, tension/stamina bars, surge
cue, aging ladder), `fight.js` (surge reading: stamina drain in
SAFE, snap on mash, slip on slack), `scenes.js` (cover, fight,
journal, counter), `game.js` (cast/bite/hook/cure/serve state
machine, input, loop), `audio.js` (synth).

---

<sub>Entered on [make.fun](https://make.fun/?ref=zcea1tn1&utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
