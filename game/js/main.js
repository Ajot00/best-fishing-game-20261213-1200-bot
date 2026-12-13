// main.js — SALTLINE state machine, input and game loop.
//
// One dawn shift: flood a pan, read the rings, land the fish.
// States: title → idle (choose pan / cast) → charging → flying →
// waiting/nibble/bite → fight → landing → catch card → idle …
// until the sluice clock runs out at glare. Journal and market are
// overlays on top of idle. Demo scenes (?scene=cover|cast|catch|market)
// seed a reconciled mid-shift state for screenshots; ?demo=1 seeds the
// same shift and lets you play it.

import {
  SPECIES, SPOTS, ORDERS, speciesById, rollSpecies, rollFish, stars,
} from './species.js';
import { SluiceClock, palette } from './sluice-clock.js';
import { Cast } from './cast.js';
import { Fight } from './fight.js';
import { Renderer, WATER, GATE } from './render.js';
import { fishSilhouetteSvg } from './fish-art.js';
import { renderJournal, renderCatchCard } from './journal.js';
import { renderMarket, buyUpgrade, countTowardOrder } from './market.js';
import { freshShift, loadSave, storeSave, recordInJournal, dayTotals } from './save.js';
import { ensureAudio, setMuted, isMuted, sfx } from './audio.js';

const $ = (id) => document.getElementById(id);
const canvas = $('scene');
const ctx = canvas.getContext('2d');
const renderer = new Renderer(ctx);
const params = new URLSearchParams(location.search);
const scene = params.get('scene');
const demo = params.has('demo') || Boolean(scene);

// Deterministic RNG for demo scenes so screenshots are stable.
let seed = 20261213;
function rand() {
  if (!demo) return Math.random();
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
}

// ---------- Shift state ----------
let shift = freshShift();
let journal = {};
let clock = new SluiceClock(0);
let cast = new Cast(1);
let fight = null;
let hooked = null;        // { species, kg, cm, price } while fighting
let state = 'title';      // title|idle|cast|fight|landing|card|over
let paused = false;
let panel = null;         // null|'journal'|'market'|'pans'
let landingT = 0;
let landingFrom = { x: 800, y: 480 };
let lastCatch = null;
let toastTimer = 0;
let reelClickT = 0;
let rodTipPrev = { x: 430, y: 210 };
let time = 0;

function persist() {
  if (demo) return;
  shift.elapsedMin = clock.elapsed;
  storeSave(shift, journal);
}

function restore() {
  const saved = loadSave();
  if (saved && saved.shift.elapsedMin < 180) {
    shift = { ...freshShift(), ...saved.shift };
    journal = saved.journal || {};
    clock = new SluiceClock(shift.elapsedMin);
    cast = new Cast(shift.gear.rod);
    setMuted(Boolean(shift.muted));
    return true;
  }
  if (saved) journal = saved.journal || {};
  return false;
}

// ---------- Demo seed: a believable mid-shift, numbers reconciled ----------
// 7 catches, 13.3 kg, best 4.8 kg. Catch prices sum 386, order bonuses
// 30 + 44 = 74, earned 460, spent 120 on the Rosewood Rod, coins 340.
// Order 3 active at 1/2 (the 1.6 kg Rose Dace counts, the 0.9 kg does not).
function seedDemo() {
  shift = freshShift();
  shift.elapsedMin = 106; // FLOOD, 14 minutes left
  shift.spotIdx = 1;      // Rose Pan
  shift.coins = 340;
  shift.earned = 460;
  shift.spent = 120;
  shift.gear = { rod: 2, reel: 1, line: 1, bait: 1 };
  shift.catches = [
    { speciesId: 'brine-minnow', kg: 0.4, cm: 16, price: 10, spotIdx: 1, phaseId: 'first-light' },
    { speciesId: 'saltglass-guppy', kg: 0.3, cm: 13, price: 18, spotIdx: 1, phaseId: 'first-light' },
    { speciesId: 'rose-dace', kg: 0.9, cm: 32, price: 25, spotIdx: 1, phaseId: 'first-light' },
    { speciesId: 'sluice-perch', kg: 2.1, cm: 44, price: 61, spotIdx: 2, phaseId: 'first-light' },
    { speciesId: 'rose-dace', kg: 1.6, cm: 38, price: 45, spotIdx: 1, phaseId: 'flood' },
    { speciesId: 'mirror-mullet', kg: 3.2, cm: 55, price: 83, spotIdx: 2, phaseId: 'flood' },
    { speciesId: 'old-gate-brute', kg: 4.8, cm: 74, price: 144, spotIdx: 5, phaseId: 'flood' },
  ];
  shift.orderIndex = 2;
  shift.orderProgress = 1;
  journal = {};
  for (const c of shift.catches) recordInJournal(journal, c);
  clock = new SluiceClock(shift.elapsedMin);
  cast = new Cast(shift.gear.rod);
}

// ---------- HUD ----------
function refreshHud() {
  const totals = dayTotals(shift);
  $('hud-phase').textContent = clock.label();
  $('hud-catches').textContent = totals.catches;
  $('hud-coins').textContent = shift.coins;
  $('hud-best').textContent = `${totals.bestKg.toFixed(1)} kg`;
  const order = ORDERS[shift.orderIndex];
  $('hud-order').textContent = order
    ? `ORDER ${order.n} · ${order.short}${order.check.count ? ` · ${shift.orderProgress}/${order.check.count}` : ''}`
    : 'ALL 8 ORDERS DONE';
  $('btn-mute').textContent = isMuted() ? 'MUTED' : 'SOUND';
}

function toast(text, ms = 2600) {
  const el = $('toast');
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), ms);
}

function prompt(text) {
  $('prompt').textContent = text || '';
}

// ---------- Pan cards ----------
function renderPans() {
  const phaseId = clock.phase.id;
  $('pan-cards').innerHTML = SPOTS.map((spot, i) => {
    const current = i === shift.spotIdx;
    const cost = clock.moveCost(shift.spotIdx, i);
    const residents = SPECIES
      .filter((s) => s.spots.includes(i) && s.phases.includes(phaseId))
      .sort((a, b) => b.rarity - a.rarity)
      .slice(0, 3);
    const fish = residents.map((s) =>
      `<span title="${s.name}">${fishSilhouetteSvg(s, s.colors[0])}</span>`).join('');
    return `<button class="pan-card ${current ? 'current' : ''}" data-pan="${i}">
      <div class="pan-top"><span class="pan-key">${i + 1}</span>
        <span class="pan-name">${spot.name}</span>
        ${current ? '<span class="pan-here">YOU ARE HERE</span>' : ''}</div>
      <div class="pan-meta">
        <span>${spot.depthM.toFixed(1)}m deep</span>
        <span>current ${'›'.repeat(spot.current)}</span>
        ${current ? '' : `<span class="pan-cost">walk ${cost} min</span>`}
        <span class="pan-fish">${fish}</span>
      </div>
    </button>`;
  }).join('');
  for (const card of $('pan-cards').querySelectorAll('[data-pan]')) {
    card.addEventListener('click', () => moveToPan(Number(card.dataset.pan)));
  }
}

function moveToPan(i) {
  if (state !== 'idle' || i === shift.spotIdx) return;
  const cost = clock.moveCost(shift.spotIdx, i);
  if (clock.minutesLeftInShift <= cost) {
    toast('NOT ENOUGH SHIFT LEFT TO WALK THERE');
    return;
  }
  shift.spotIdx = i;
  const changed = clock.spend(cost);
  cast.reset();
  sfx.ui();
  toast(`${SPOTS[i].name.toUpperCase()} · ${cost} MIN WALK`);
  if (changed) phaseToast(changed);
  renderPans();
  refreshHud();
  persist();
  idlePrompt();
}

function phaseToast(phase) {
  toast(`SLUICE CLOCK · ${phase.name} — ${phase.blurb}`, 3600);
  sfx.phase();
}

function idlePrompt() {
  const spot = SPOTS[shift.spotIdx];
  prompt(`${spot.name} · ${spot.blurb} Hold to charge the cast, release in the gold.`);
}

// ---------- Panels ----------
function showPanel(name) {
  panel = panel === name ? null : name;
  $('journal-panel').classList.toggle('hidden', panel !== 'journal');
  $('market-panel').classList.toggle('hidden', panel !== 'market');
  $('pan-panel').classList.toggle('hidden', panel !== 'pans');
  if (panel === 'journal') renderJournal($('journal-panel'), shift, journal);
  if (panel === 'market') renderMarket($('market-panel'), shift, onBuy);
  if (panel === 'pans') renderPans();
  $('verb-plate').style.display = panel === 'market' ? 'none' : '';
  sfx.ui();
}

function hidePanels() {
  panel = null;
  for (const id of ['journal-panel', 'market-panel', 'pan-panel']) $(id).classList.add('hidden');
}

function onBuy(trackId) {
  const bought = buyUpgrade(shift, trackId);
  if (!bought) return;
  cast.rodLevel = shift.gear.rod;
  sfx.coin();
  toast(`${bought.name.toUpperCase()} · ${bought.effect}`);
  renderMarket($('market-panel'), shift, onBuy);
  refreshHud();
  persist();
}

// ---------- Cast / bite / fight flow ----------
function press() {
  ensureAudio();
  if (paused || panel) return;
  if (state === 'idle') {
    if (cast.startCharge()) {
      state = 'cast';
      prompt('');
      $('charge-wrap').classList.remove('hidden');
      updateChargeMeter();
    }
  } else if (state === 'cast' && cast.state === 'bite') {
    if (cast.strike()) hookFish();
  } else if (state === 'fight' && fight) {
    fight.holding = true;
  } else if (state === 'card') {
    dismissCard();
  }
}

function release() {
  if (state === 'cast' && cast.state === 'charging') {
    throwCast();
  } else if (state === 'fight' && fight) {
    fight.holding = false;
  }
}

function throwCast() {
  const quality = cast.release(rodTipPrev, WATER, rand);
  $('charge-wrap').classList.add('hidden');
  sfx.cast();
  prompt(quality === 'gold' ? 'Gold cast. Deep water — watch the bobber.'
    : quality === 'over' ? 'Overcast. That splash spooked the pan a little.'
    : 'Short cast, shallow water. Small fish live there.');
}

function hookFish() {
  const sp = rollSpecies(shift.spotIdx, clock.phase.id, cast.power, shift.gear.bait, rand);
  const rolled = rollFish(sp, rand);
  hooked = { species: sp, ...rolled };
  fight = new Fight(hooked, shift.gear, rand);
  state = 'fight';
  $('strike-wrap').classList.add('hidden');
  $('tension-wrap').classList.remove('hidden');
  prompt('');
  sfx.strike();
  toast(`HOOKED · ${sp.name.toUpperCase()} ${stars(sp.rarity)}`, 2000);
  updateFightHud();
}

function endFight(result) {
  $('tension-wrap').classList.add('hidden');
  $('fish-chip').style.display = 'none';
  $('cue-chip').style.display = 'none';
  if (result === 'landed') {
    state = 'landing';
    landingT = 0;
    landingFrom = fightFishPos();
    sfx.land();
    renderer.splash(landingFrom.x, landingFrom.y + 26, 40, 1.3);
  } else {
    sfx[result === 'snapped' ? 'snap' : 'slip']();
    toast(result === 'snapped' ? 'LINE SNAPPED — too long in the red'
      : 'HOOK SLIPPED — too long slack', 3200);
    hooked = null;
    fight = null;
    cast.reset();
    state = 'idle';
    idlePrompt();
    persist();
  }
}

function landCatch() {
  const row = {
    speciesId: hooked.species.id, kg: hooked.kg, cm: hooked.cm,
    price: hooked.price, spotIdx: shift.spotIdx, phaseId: clock.phase.id,
  };
  shift.catches.push(row);
  shift.coins += row.price;
  shift.earned += row.price;
  const isNew = recordInJournal(journal, row);
  const { note, completed } = countTowardOrder(shift, row);
  lastCatch = row;
  renderCatchCard($('catch-card'), row, isNew, note);
  $('catch-card').classList.remove('hidden');
  state = 'card';
  hooked = null;
  fight = null;
  cast.reset();
  refreshHud();
  if (completed) sfx.order(); else sfx.coin();
  persist();
}

function dismissCard() {
  $('catch-card').classList.add('hidden');
  state = 'idle';
  idlePrompt();
  if (clock.over) endShift();
}

// ---------- Meters ----------
function updateChargeMeter() {
  const [lo, hi] = cast.goldBand;
  const gold = $('charge-gold');
  gold.style.left = `${lo}%`;
  gold.style.width = `${hi - lo}%`;
  $('charge-fill').style.width = `${Math.min(100, cast.power)}%`;
  $('charge-needle').style.left = `${Math.min(100, cast.power)}%`;
  $('charge-power').textContent = Math.round(cast.power);
  $('charge-metres').textContent = `${cast.metres()} m`;
  const band = $('charge-band');
  const inGold = cast.power >= lo && cast.power <= hi;
  band.textContent = inGold ? 'GOLD — DEEP SPECIES' : cast.power < lo ? 'SHALLOW' : 'OVERCAST';
  band.className = inGold ? 'gold' : '';
}

function updateFightHud() {
  if (!fight || !hooked) return;
  $('tension-num').textContent = Math.round(fight.tension);
  $('tension-needle').style.left = `${fight.tension}%`;
  const green = $('tension-green');
  green.style.left = `${fight.green[0]}%`;
  green.style.width = `${fight.green[1] - fight.green[0]}%`;
  $('tension-state').textContent = fight.inRed ? 'RED — IT WILL SNAP'
    : fight.slack ? 'SLACK — HOOK SLIPPING'
    : fight.inGreen ? 'IN THE GREEN' : 'OUT OF THE GREEN';
  const pos = fightFishPos();
  const chip = $('fish-chip');
  chip.style.display = 'block';
  chip.style.left = 'auto'; chip.style.right = '18px'; chip.style.top = '66px';
  const order = ORDERS[shift.orderIndex];
  const counts = order && order.check.species === hooked.speciesId &&
    (!order.check.minKg || hooked.kg >= order.check.minKg);
  const completes = counts && shift.orderProgress + 1 >= (order.check.count || 1);
  const payoff = completes
    ? `LAND IT +${hooked.price} · ORDER ${order.n} DONE +${order.bonus} = ${shift.coins + hooked.price + order.bonus}`
    : counts
      ? `LAND IT +${hooked.price} · ORDER ${order.n} ${shift.orderProgress + 1}/${order.check.count}`
      : `LAND IT +${hooked.price} COINS`;
  chip.innerHTML = `
    <div class="fc-name">${hooked.species.name} ${stars(hooked.species.rarity)}</div>
    <div class="fc-sub">~${hooked.kg.toFixed(1)} kg · ${fight.pattern.label}</div>
    <div class="fc-stamina"><div class="fc-stamina-fill" style="width:${fight.staminaPct()}%"></div></div>
    <div class="fc-stamina-label">STAMINA ${fight.staminaPct()}% · drains in the green</div>
    <div class="fc-payoff">${payoff}</div>`;
  $('tension-decision').textContent = fight.surge?.phase === 'warn'
    ? 'RELEASE → surge spends itself · HOLD → RED, 1.1 s to snap'
    : fight.inGreen
      ? 'HOLD → stamina drains fast · RELEASE → tension falls, fish holds its ground'
      : fight.inRed
        ? 'RELEASE → tension falls · HOLD → line snaps'
        : 'REEL → back into the green · SLACK → hook slips';
  const cue = $('cue-chip');
  const cueText = fight.cue();
  const surgeDir = fight.surge?.phase === 'warn'
    ? { left: '◀ SURGE ', right: 'SURGE ▶ ', deep: '▼ DIVE ' }[fight.surge.dir] : '';
  cue.textContent = surgeDir + cueText;
  cue.className = cueText === 'RELEASE!' ? '' : cueText === 'HOLD THE GREEN' ? 'good' : 'warn';
  cue.style.display = 'block';
}

function fightFishPos() {
  const d = fight ? fight.distance : 0.72;
  return { x: 505 + d * 425, y: 432 - Math.sin(time * 2.1) * 6 };
}

// ---------- Shift end / title ----------
function endShift() {
  state = 'over';
  hidePanels();
  const totals = dayTotals(shift);
  const caughtCount = SPECIES.filter((s) => journal[s.id]?.count > 0).length;
  $('overlay').innerHTML = `
    <div class="overlay-card">
      <h1>GLARE-OUT</h1>
      <div class="sub">THE SHIFT IS DONE</div>
      <p>The gates close, the pans go white, and the market counts up
      what the dawn was worth.</p>
      <div class="overlay-stats">
        <div><span>${totals.catches}</span><label>CATCHES</label></div>
        <div><span>${totals.kg.toFixed(1)} kg</span><label>LANDED</label></div>
        <div><span>${totals.bestKg.toFixed(1)} kg</span><label>BEST</label></div>
        <div><span>${shift.earned}</span><label>COINS EARNED</label></div>
      </div>
      <p>Journal: ${caughtCount} of 18 species · Orders done: ${Math.min(8, shift.orderIndex)} of 8</p>
      <button class="overlay-btn" id="btn-again">NEXT SHIFT</button>
    </div>`;
  $('overlay').classList.remove('hidden');
  $('btn-again').addEventListener('click', () => {
    shift = freshShift();
    clock = new SluiceClock(0);
    cast = new Cast(1);
    state = 'idle';
    $('overlay').classList.add('hidden');
    refreshHud();
    idlePrompt();
    persist();
  });
  persist();
}

function showTitle(resumed) {
  state = 'title';
  $('overlay').innerHTML = `
    <div class="overlay-card">
      <h1>SALTLINE</h1>
      <div class="sub">THE SLUICE SHIFT</div>
      <p>One dawn shift on the salt pans. Open the gates, flood a pan,
      and fish the channel before the noon glare shuts it down.
      18 species, 6 pans, 8 market orders, 180 minutes of light.</p>
      <div class="verb-line">FLOOD <span>→</span> READ <span>→</span> LAND</div>
      <p>Hold to charge the cast, release in the gold. Strike when the
      bobber goes under. In the fight, hold the tension in the green
      and release on the surge — red snaps the line, slack slips the hook.</p>
      <button class="overlay-btn" id="btn-start">${resumed ? 'BACK TO THE PANS' : 'START THE SHIFT'}</button>
    </div>`;
  $('overlay').classList.remove('hidden');
  $('btn-start').addEventListener('click', () => {
    ensureAudio();
    $('overlay').classList.add('hidden');
    state = 'idle';
    idlePrompt();
    sfx.ui();
  });
}

// ---------- Demo scenes ----------
function setVerb(stage) {
  for (const v of ['flood', 'read', 'land']) {
    $('verb-' + v).className = v === stage ? 'verb-on' : '';
  }
}
function setupScene(name) {
  seedDemo();
  setVerb(name === 'cover' ? 'land' : name === 'cast' ? 'read' : '');
  refreshHud();
  if (name === 'cover') {
    const sp = speciesById('rose-dace');
    hooked = { species: sp, speciesId: sp.id, kg: 1.9, cm: 41, price: 53 };
    fight = new Fight(hooked, shift.gear, rand);
    fight.tension = 66;
    fight.stamina = 14;
    fight.distance = 0.80;
    fight.surge = { dir: 'left', t: 0.3, phase: 'warn' };
    fight.holding = false;
    state = 'fight';
    $('tension-wrap').classList.remove('hidden');
    prompt('');
    renderer.splash(888, 520, 52, 1.5);
    renderer.splash(838, 534, 28, 1.05);
    updateFightHud();
  } else if (name === 'cast') {
    state = 'cast';
    cast.state = 'charging';
    cast.power = 61;
    cast.aimX = 0.40;
    $('charge-wrap').classList.remove('hidden');
    updateChargeMeter();
    panel = 'pans';
    $('pan-panel').classList.remove('hidden');
    renderPans();
    prompt('Rose Pan · Release in the gold — deep water, deep species.');
  } else if (name === 'catch') {
    state = 'card';
    const brute = shift.catches[6];
    renderCatchCard($('catch-card'), brute, true, 'BEST OF THE SHIFT · COINS 196 → 340');
    $('catch-card').classList.remove('hidden');
    panel = 'journal';
    $('journal-panel').classList.remove('hidden');
    renderJournal($('journal-panel'), shift, journal);
    prompt('');
  } else if (name === 'market') {
    state = 'idle';
    panel = 'market';
    $('market-panel').classList.remove('hidden');
    renderMarket($('market-panel'), shift, onBuy);
    $('verb-plate').style.display = 'none';
    prompt('');
  } else {
    state = 'idle';
    idlePrompt();
  }
}

// ---------- Main loop ----------
let lastTs = performance.now();
function frame(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000);
  lastTs = ts;
  if (!paused) {
    time += dt;
    tick(dt);
  }
  draw();
  requestAnimationFrame(frame);
}

function tick(dt) {
  renderer.tickFx(dt);
  if (state !== 'title' && state !== 'over' && !scene) {
    const changed = clock.tick(dt);
    if (changed) { phaseToast(changed); refreshHud(); }
    if (clock.over && state === 'idle') endShift();
  }
  if (state === 'cast' && !scene) {
    if (cast.state === 'charging') {
      if (cast.chargeTick(dt) === 'overcharged') throwCast();
      else updateChargeMeter();
    }
    for (const ev of cast.tick(dt)) {
      if (ev === 'splash') {
        sfx.splash(cast.quality === 'over');
        renderer.splash(cast.to.x, cast.to.y, cast.quality === 'gold' ? 22 : 14, 0.8);
        prompt('Bobber down. Nibbles are lies — strike on the BITE.');
      } else if (ev === 'nibble') {
        sfx.nibble();
      } else if (ev === 'bite') {
        sfx.bite();
        $('strike-wrap').classList.remove('hidden');
        prompt('');
      } else if (ev === 'gone') {
        $('strike-wrap').classList.add('hidden');
        toast('TOO SLOW — IT SPAT THE HOOK', 2600);
        cast.reset();
        state = 'idle';
        idlePrompt();
      }
    }
    if (cast.state === 'bite') {
      $('strike-fill').style.width = `${(cast.strikeLeft / 0.95) * 100}%`;
    }
  }
  if (state === 'fight' && fight && !scene) {
    const wasSurge = fight.surge?.phase;
    const result = fight.tick(dt);
    if (fight.surge?.phase === 'hit' && wasSurge === 'warn') sfx.surge();
    if (fight.holding) {
      reelClickT -= dt;
      if (reelClickT <= 0) { sfx.reelClick(fight.tension); reelClickT = 0.09; }
    }
    if (Math.random() < dt * 2.2) {
      const p = fightFishPos();
      renderer.splash(p.x + (Math.random() - 0.5) * 160, p.y + 30, 7, 0.55);
    }
    updateFightHud();
    if (result) endFight(result);
  }
  if (state === 'landing') {
    landingT += dt / 0.95;
    if (landingT >= 1) landCatch();
  }
  if (state !== 'title') refreshHudLight();
}

let hudT = 0;
function refreshHudLight() {
  hudT -= 1;
  if (hudT <= 0) { refreshHud(); hudT = 30; }
}

function draw() {
  const view = {
    palette: palette(clock),
    time,
    lean: 0, rodBend: 0.12, rodAngle: 0,
    wheelAngle: 0.4 + clock.dayT * 2.2,
    bucketFish: shift.catches.length
      ? speciesById(shift.catches[shift.catches.length - 1].speciesId) : null,
    rodTipPrev,
  };
  if (state === 'cast' && cast.state === 'charging') {
    view.rodBend = 0.12 + (cast.power / 100) * 0.4;
    view.rodAngle = -0.25 - (cast.power / 100) * 0.3;
    const dist = Math.min(1, cast.power / 100);
    view.targetRing = {
      x: WATER.x + (0.18 + 0.74 * cast.aimX) * WATER.w * (0.45 + 0.55 * dist),
      y: WATER.y + WATER.h * (0.22 + 0.50 * dist),
      gold: cast.power >= cast.goldBand[0] && cast.power <= cast.goldBand[1],
    };
  }
  if (state === 'cast' && ['flying', 'waiting', 'nibble', 'bite'].includes(cast.state)) {
    view.bobber = cast.bobber;
    view.ripples = cast.ripples;
    view.bobberDip = cast.state === 'bite' ? 1 : cast.state === 'nibble' ? 0.55 : 0;
    view.biteMark = cast.state === 'bite';
    view.lineTo = { x: cast.bobber.x, y: cast.bobber.y - 8 };
    view.lineTaut = cast.state === 'bite' ? 0.85 : 0.35;
    view.rodBend = cast.state === 'bite' ? 0.55 : 0.2;
  }
  if (state === 'fight' && fight && hooked) {
    const pos = fightFishPos();
    const surgeHit = fight.surge?.phase === 'hit';
    view.fish = {
      sp: hooked.species, x: pos.x, y: pos.y,
      len: 210 + Math.min(150, hooked.kg * 34),
      flip: -1,
      angle: -0.24 + Math.sin(time * 3.1) * 0.07 - (surgeHit ? 0.1 : 0),
      bend: Math.sin(time * 6.5) * 0.5,
    };
    view.lineTo = { x: pos.x - view.fish.len * 0.42, y: pos.y - 34 };
    view.lineTaut = 0.55 + fight.tension / 220;
    view.rodBend = 0.35 + fight.tension / 160;
    view.rodAngle = -0.34;
    view.lean = -0.4 - fight.tension / 260;
  }
  if (state === 'landing' && hooked) {
    const t = Math.min(1, landingT);
    const x = landingFrom.x + (GATE.x + 116 - landingFrom.x) * t;
    const y = landingFrom.y + (GATE.deckY - 44 - landingFrom.y) * t - Math.sin(t * Math.PI) * 210;
    view.fish = {
      sp: hooked.species, x, y,
      len: 210 + Math.min(150, hooked.kg * 34),
      flip: -1, angle: -0.7 + t * 1.5, bend: Math.sin(time * 9) * 0.6,
    };
    view.lineTo = { x: x - 60, y: y - 20 };
    view.lineTaut = 0.7;
    view.rodBend = 0.6 - t * 0.4;
  }
  renderer.draw(view);
  if (view.rodTip) rodTipPrev = view.rodTip;
}

// ---------- Input ----------
function stageScale() {
  const s = Math.min(innerWidth / 1280, innerHeight / 720);
  $('stage').style.transform = `scale(${s})`;
  $('stage').style.marginTop = `${Math.max(0, (innerHeight - 720 * s) / 2)}px`;
}
addEventListener('resize', stageScale);
stageScale();

canvas.addEventListener('pointermove', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * 1280;
  cast.aimX = Math.max(0, Math.min(1, (x - WATER.x) / WATER.w));
});
canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); press(); });
addEventListener('pointerup', () => release());

addEventListener('keydown', (e) => {
  if (e.repeat) return;
  ensureAudio();
  if (e.code === 'Space') { e.preventDefault(); press(); }
  else if (e.key >= '1' && e.key <= '6') moveToPan(Number(e.key) - 1);
  else if (e.key === 'j' || e.key === 'J') showPanel('journal');
  else if (e.key === 'b' || e.key === 'B') showPanel('market');
  else if (e.key === 'Tab') { e.preventDefault(); showPanel('pans'); }
  else if (e.key === 'p' || e.key === 'P') {
    paused = !paused;
    toast(paused ? 'PAUSED — the sluice clock holds' : 'BACK TO IT');
  } else if (e.key === 'm' || e.key === 'M') toggleMute();
  else if (e.key === 'Escape') { hidePanels(); if (state === 'card') dismissCard(); }
});
addEventListener('keyup', (e) => {
  if (e.code === 'Space') release();
});

function toggleMute() {
  setMuted(!isMuted());
  shift.muted = isMuted();
  refreshHud();
  persist();
}
$('btn-journal').addEventListener('click', () => { ensureAudio(); showPanel('journal'); });
$('btn-market').addEventListener('click', () => { ensureAudio(); showPanel('market'); });
$('btn-mute').addEventListener('click', () => { ensureAudio(); toggleMute(); });

// ---------- Boot ----------
if (scene) {
  setupScene(scene);
} else if (demo) {
  seedDemo();
  state = 'idle';
  refreshHud();
  idlePrompt();
} else {
  const resumed = restore();
  refreshHud();
  showTitle(resumed);
}
requestAnimationFrame(frame);

// Test hook: lets a scripted play-test read state and drive input
// through the same press/release path a player uses.
window.__saltline = {
  get state() { return state; },
  get castState() { return cast.state; },
  get tension() { return fight ? fight.tension : null; },
  get surgeWarn() { return fight?.surge?.phase === 'warn'; },
  get catches() { return shift.catches.length; },
  get coins() { return shift.coins; },
  press, release,
};
