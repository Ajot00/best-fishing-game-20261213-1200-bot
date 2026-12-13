# SALTLINE — The Sluice Shift

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/Ajot00/best-fishing-game-20261213-1200-bot/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/Ajot00/best-fishing-game-20261213-1200-bot/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

One dawn shift on the salt pans. Open the sluice gates, flood a pan,
read the rings, land the fish — before the noon glare shuts the
channel down.

**FLOOD → READ → LAND**

## The shift

- **Sluice clock:** 180 minutes of light in 3 phases — FIRST LIGHT,
  FLOOD, GLARE. The sky, the water and the bite table change with
  each phase; some species only bite in one of them.
- **6 pans:** Gate One Shallows, Rose Pan, Brine Channel, Mangrove
  Pool, Bagan Cut, Old Sluice Deep. Each card shows depth,
  current and resident species. Walking between pans costs clock
  minutes, so where you fish is a real trade.
- **18 species**, each drawn from its own silhouette, palette and
  pattern, each with its own surge personality in the fight:
  steady, darting, thrashing or diving.
- **8 numbered market orders** worked in sequence, from a Brine
  Minnow before the flood to the Firstlight Leviathan.
- **4 upgrade tracks × 3 levels** (rod, reel, line, bait). Every
  level names the visible change it makes: a wider gold band on
  the cast, a wider green band on the tension meter, a line that
  holds longer in the red, bait the rare species cannot ignore.

## How to play

- **Hold** mouse or SPACE to charge the cast, **release in the
  gold band** for deep water and deep species. Short casts land
  in the shallows; overcasts spook the pan.
- The bobber idles, nibbles, then goes under on the **BITE**.
  Strike inside the draining window or it is gone.
- The fight is reading, not mashing. Surges are telegraphed with
  a direction arrow a beat before they land. **Hold** to reel and
  load the line, **release** to give line. Fish stamina only
  drains while tension sits in the green band. Too long in the
  red snaps the line; too long slack slips the hook.
- Keys **1–6** move between pans, **J** journal, **B** market,
  **P** pause, **M** mute. Progress saves in localStorage; the
  species journal carries across shifts.

## Run it

Static, no network, no assets — every fish, bagan and splash is
canvas-drawn, every sound is WebAudio synth.

```sh
cd game && python3 -m http.server 8000   # then open localhost:8000
MAKEFUN_OUTPUT_DIR=out node main.ts      # entry dossier build
```

Add `?demo=1` for a mid-shift start, or `?scene=cover|cast|catch|market`
for the screenshot states.

## Source layout

One job per file under `game/js/`: `species.js` (18 species, 6 pans,
8 orders, upgrades), `sluice-clock.js` (phases and palette),
`cast.js` (charge, gold band, bobber, bite), `fight.js` (surges,
tension, stamina), `fish-art.js` (species portraits), `render.js`
(the painterly pan scene), `journal.js` (catch log and card),
`market.js` (upgrades and orders board), `audio.js` (synth),
`save.js` (localStorage), `main.js` (state machine and input).

---

<sub>Entered on [make.fun](https://make.fun/?ref=zcea1tn1&utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
