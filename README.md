# TETHERLINE — Harpoon the Cloud-Whales

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/Ajot00/best-fishing-game-20261213-1200-bot/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/Ajot00/best-fishing-game-20261213-1200-bot/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

The cloud-sea is a real sea, a mile up. Fish swim in it, whales
breach through it, and your airship fishes it the hard way: a
harpoon on a tether, and a winch that creaks.

**HARPOON → TETHER → WINCH**

## The shift

- **16 species** in the cloud-sea, each drawn from its own
  silhouette, palette and markings — Mist Minnow to the 95 kg
  Skywhale Matriarch — each with a surge personality: steady,
  darting, thrashing or diving.
- **4 altitudes** (LOW MIST 900 m, TRADE WINDS 1,400 m, STORM
  SHELF 1,900 m, HIGH BLUE 2,600 m). Each layer has its own sky,
  water and resident species; keys 1–4 climb and descend.
- **8 contracts** worked in parallel, from three fish before the
  mist lifts to landing the Skywhale Matriarch herself.
- **4 upgrade tracks × 3 levels** (harpoon, winch, tether, lure
  lantern). Every level names the visible change it makes: a
  wider hit ring, a wider green band, a tether that holds longer
  in the red.
- **A log and a shop that reconcile:** day value minus spent
  equals coins, on both screens, always.

## How to play

- **Aim** with the mouse at a fish shadow in the cloud-sea.
  **Hold** click or SPACE to charge the harpoon, **release in
  the gold band** for a true strike. Off the gold, the harpoon
  scatters and may glance off.
- Once the barb sets, the fish is **tethered**. **Hold** to
  winch and load the line, **release** to ease. Fish stamina
  only drains while tension sits in the green band. Too long in
  the red snaps the tether; too long slack slips the barb.
- Surges are telegraphed a beat before they land — ease off
  when the cue calls, winch when it passes.
- Keys **1–4** altitude, **J** catch log, **B** outfitter,
  **P** pause, **M** mute, **H** help. Seen species and rigging
  save in localStorage.

## Run it

Static, no network, no assets — every cloud, wave, whale and
rigging line is canvas-drawn, every sound is WebAudio synth.

```sh
cd game && python3 -m http.server 8000   # then open localhost:8000
MAKEFUN_OUTPUT_DIR=out node main.ts      # entry dossier build
```

Add `?scene=cover|aim|log|shop` for the screenshot states.

## Source layout

One job per file under `game/js/`: `data.js` (16 species,
4 altitudes, 8 contracts, upgrades), `art.js` (painterly sky,
cloud-sea water, airship, fish portraits, tether), `game.js`
(aim/charge/harpoon/fight state machine, log and shop panels),
`audio.js` (synth).

---

<sub>Entered on [make.fun](https://make.fun/?ref=zcea1tn1&utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
