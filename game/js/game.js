// TETHERLINE main: aim -> charge -> harpoon -> tether fight -> winch in.
// One verb chain, counted catches, a log and a shop that reconcile.
import { ALTITUDES, SPECIES, CONTRACTS, UPGRADES, DEMO_LOG, DEMO } from './data.js';
import { drawSky, drawSea, drawCloudForeground, drawAirship, drawFish, drawTether, drawShadowFish, splash, rng } from './art.js';
import { sfx } from './audio.js';

const cv = document.getElementById('scene'), ctx = cv.getContext('2d');
const W = 1280, H = 720;
const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const scene = params.get('scene'); // cover | aim | log | shop (screenshot states)
const rand = rng(20261214);

const S = {
  mode: 'aim', // aim | charge | flying | fight | landed | panel
  alt: 1, t: 0, paused: false, started: !!scene,
  catches: 0, coins: 0, dayValue: 0, spent: 0, bestKg: 0,
  seen: new Set(), log: [], upgrades: { harpoon: 0, winch: 0, tether: 0, lure: 0 },
  mouse: { x: 860, y: 540 }, charge: 0, chargeDir: 1,
  shadows: [], harpoon: null, fight: null, landedFish: null, toastUntil: 0,
};
const SHIP = { x: 300, y: 330, s: 1.05 };

function save() {
  try { localStorage.setItem('tetherline', JSON.stringify({
    seen: [...S.seen], upgrades: S.upgrades, bestKg: S.bestKg })); } catch (e) {}
}
function load() {
  try {
    const d = JSON.parse(localStorage.getItem('tetherline') || 'null');
    if (d) { S.seen = new Set(d.seen || []); S.upgrades = d.upgrades || S.upgrades; S.bestKg = d.bestKg || 0; }
  } catch (e) {}
}
function speciesAt(alt) { return SPECIES.filter(s => s.alt === alt); }
function spawnShadows() {
  S.shadows = [];
  const pool = speciesAt(S.alt);
  for (let i = 0; i < 4; i++) {
    const sp = pool[Math.floor(rand() * pool.length)];
    S.shadows.push({ sp, x: 560 + rand() * 620, y: 470 + rand() * 190,
      len: 90 + rand() * 150 + (sp.shape === 'whale' ? 130 : 0),
      vx: (rand() - 0.5) * 26, seen: S.seen.has(sp.name) });
  }
}
function hud() {
  $('hud-alt').textContent = `${ALTITUDES[S.alt].name} · ${ALTITUDES[S.alt].depth}`;
  $('hud-catches').textContent = S.catches;
  $('hud-coins').textContent = S.coins;
  $('hud-best').textContent = S.bestKg.toFixed(1) + ' kg';
  $('hud-seen').textContent = `${S.seen.size}/16`;
}
function prompt(txt) { $('prompt').innerHTML = txt; }
function toast(txt, secs = 3.2) {
  const el = $('toast'); el.textContent = txt; el.classList.add('show');
  S.toastUntil = S.t + secs;
}
function contractsDone() {
  return CONTRACTS.filter(c => {
    if (c.kind === 'catches') return S.catches >= c.need;
    if (c.kind === 'species') return S.log.some(l => l.species === c.species);
    if (c.kind === 'value') return S.dayValue >= c.need;
    if (c.kind === 'bestkg') return S.bestKg >= c.need;
    if (c.kind === 'seen') return S.seen.size >= c.need;
    if (c.kind === 'alt') return S.log.filter(l => l.alt === ALTITUDES[c.alt].name).length >= c.need;
    return false;
  }).length;
}

// ---------- panels: catch log + outfitter shop, numbers reconciled ----------
function showLog() {
  S.mode = 'panel';
  const rows = S.log.map((l, i) =>
    `<tr><td>${i + 1}. ${l.species}</td><td>${l.alt}</td><td class="r">${l.kg.toFixed(1)} kg</td><td class="r">${l.coins} coins</td></tr>`).join('');
  const cons = CONTRACTS.map(c => {
    const done = contractsDoneList().includes(c);
    return `<div class="contract ${done ? 'done' : ''}">${done ? '✓' : '○'} ${c.text} — ${c.reward} coins</div>`;
  }).join('');
  $('panel').innerHTML = `<h2>CATCH LOG</h2>
    <div class="sub">The day so far · ${S.catches} catches · best ${S.bestKg.toFixed(1)} kg · seen ${S.seen.size}/16 species</div>
    <table>${rows || '<tr><td>No catches yet. The cloud-sea is waiting.</td></tr>'}</table>
    <div class="total">DAY VALUE <b>${S.dayValue} coins</b> − SPENT <b>${S.spent}</b> = COINS <b>${S.coins}</b></div>
    <h2 style="margin-top:16px;font-size:21px">CONTRACTS ${contractsDone()}/8</h2>${cons}
    <div class="close-hint">Press J or click LOG to close</div>`;
  $('panel').classList.remove('hidden');
}
function contractsDoneList() {
  return CONTRACTS.filter(c => {
    if (c.kind === 'catches') return S.catches >= c.need;
    if (c.kind === 'species') return S.log.some(l => l.species === c.species);
    if (c.kind === 'value') return S.dayValue >= c.need;
    if (c.kind === 'bestkg') return S.bestKg >= c.need;
    if (c.kind === 'seen') return S.seen.size >= c.need;
    if (c.kind === 'alt') return S.log.filter(l => l.alt === ALTITUDES[c.alt].name).length >= c.need;
    return false;
  });
}
function showShop() {
  S.mode = 'panel';
  const rows = UPGRADES.map(u => {
    const lvl = S.upgrades[u.id], next = u.levels[lvl];
    const pips = '●'.repeat(lvl) + '○'.repeat(3 - lvl);
    const btn = next
      ? `<button class="buy" data-buy="${u.id}" ${S.coins < next.cost ? 'disabled' : ''}>BUY · ${next.cost} coins</button>`
      : '<button class="buy" disabled>MAXED</button>';
    return `<div class="shop-row"><div class="grow">
      <div class="shop-name">${u.name} <span class="pips">${pips}</span></div>
      <div class="shop-note">${next ? 'Next: ' + next.note : 'Fully rigged.'}</div></div>${btn}</div>`;
  }).join('');
  $('panel').innerHTML = `<h2>OUTFITTER</h2>
    <div class="sub">Rig the airship · 4 tracks × 3 levels · every level changes the fight</div>
    ${rows}
    <div class="total">DAY VALUE <b>${S.dayValue} coins</b> − SPENT <b>${S.spent}</b> = COINS <b>${S.coins}</b></div>
    <h2 style="margin-top:16px;font-size:21px">SPECIES SEEN ${S.seen.size}/16</h2>
    <div class="roster">${SPECIES.map(sp => `<span class="${S.seen.has(sp.name) ? 'seen' : 'unseen'}">${S.seen.has(sp.name) ? sp.name : '· · ·'}</span>`).join('')}</div>
    <div class="close-hint">Press B or click SHOP to close</div>`;
  $('panel').classList.remove('hidden');
  $('panel').querySelectorAll('[data-buy]').forEach(b => b.onclick = () => buy(b.dataset.buy));
}
function buy(id) {
  const u = UPGRADES.find(x => x.id === id), lvl = S.upgrades[id], next = u.levels[lvl];
  if (!next || S.coins < next.cost) return;
  S.coins -= next.cost; S.spent += next.cost; S.upgrades[id]++;
  sfx.buy(); hud(); save(); showShop();
  toast(`${u.name} LEVEL ${S.upgrades[id]} RIGGED · COINS ${S.coins}`);
}
function closePanel() { $('panel').classList.add('hidden'); if (S.mode === 'panel') S.mode = 'aim'; }

// ---------- the verb chain ----------
function startCharge() {
  if (S.mode !== 'aim' || !S.started || S.paused) return;
  S.mode = 'charge'; S.charge = 0; S.chargeDir = 1;
  $('charge-wrap').classList.remove('hidden');
  prompt('Release in the <b>gold band</b> — a true strike, a deep tether.');
}
function fire() {
  if (S.mode !== 'charge') return;
  $('charge-wrap').classList.add('hidden');
  const gold = S.charge >= 0.68 && S.charge <= 0.86;
  const spread = gold ? 6 : 26 + Math.abs(S.charge - 0.77) * 190;
  const tx = S.mouse.x + (rand() - 0.5) * spread, ty = Math.max(430, S.mouse.y + (rand() - 0.5) * spread);
  S.harpoon = { x: SHIP.x + 115, y: SHIP.y - 32, tx, ty, p: 0, gold };
  S.mode = 'flying'; sfx.fire();
  prompt(gold ? 'Gold strike — harpoon away!' : 'Harpoon away — off the gold, it may glance…');
}
function resolveHit() {
  const h = S.harpoon; S.harpoon = null;
  let best = null, bd = 1e9;
  for (const sh of S.shadows) {
    const d = Math.hypot(sh.x - h.tx, (sh.y - h.ty) * 1.7);
    if (d < bd) { bd = d; best = sh; }
  }
  const ring = (best ? best.len * 0.42 : 0) + S.upgrades.harpoon * 22 + (h.gold ? 26 : 0);
  if (!best || bd > ring) {
    sfx.splash(); S.mode = 'aim';
    prompt('Missed — the harpoon splashes into the cloud-sea. Aim at a shadow, release in the gold.');
    return;
  }
  const sp = best.sp;
  const kg = sp.kg[0] + rand() * (sp.kg[1] - sp.kg[0]);
  S.seen.add(sp.name);
  S.fight = { sp, kg, x: best.x, y: best.y, len: Math.max(190, best.len),
    stamina: 100, tension: 0.42, dist: 1, surgeIn: 2.2, surging: 0, cue: '',
    redTime: 0, slackTime: 0, holding: false, flip: best.vx < 0 };
  S.shadows = S.shadows.filter(s => s !== best);
  S.mode = 'fight'; sfx.hit(); sfx.splash();
  $('tension-wrap').classList.remove('hidden');
  $('fish-chip').textContent = `${sp.name} · ${kg.toFixed(1)} kg · ${sp.surge}`;
  prompt('<b>Tethered!</b> Hold to winch, release to ease. Keep tension in the green.');
  hud();
}
function landFish() {
  const f = S.fight; S.fight = null;
  $('tension-wrap').classList.add('hidden'); $('cue-chip').textContent = '';
  const coins = Math.round(f.sp.coins * (0.75 + (f.kg - f.sp.kg[0]) / Math.max(1, f.sp.kg[1] - f.sp.kg[0]) * 0.7));
  const before = S.catches;
  S.catches++; S.dayValue += coins; S.coins += coins;
  S.bestKg = Math.max(S.bestKg, f.kg);
  S.log.push({ species: f.sp.name, kg: f.kg, coins, alt: ALTITUDES[S.alt].name });
  S.landedFish = { sp: f.sp, kg: f.kg, coins, until: S.t + 4 };
  S.mode = 'landed'; sfx.coin(); sfx.splash(); hud(); save();
  $('fish-chip').textContent = `${f.sp.name} · ${f.kg.toFixed(1)} kg · +${coins} coins`;
  toast(`+1 LANDED · CATCHES ${before} → ${S.catches} · +${coins} COINS`);
  prompt('Winched aboard and counted. Press J for the log, B for the outfitter, or aim again.');
  spawnShadows();
}
function loseFish(why) {
  S.fight = null; S.mode = 'aim';
  $('tension-wrap').classList.add('hidden'); $('cue-chip').textContent = ''; $('fish-chip').textContent = '';
  sfx.snap();
  prompt(why === 'snap'
    ? 'The tether <b>snapped</b> in the red. Ease off before the surge lands.'
    : 'Slack line — the barb <b>slipped free</b>. Keep some tension on.');
  spawnShadows();
}
function updateFight(dt) {
  const f = S.fight; if (!f) return;
  const greenLo = 0.22, greenHi = 0.60 + S.upgrades.winch * 0.04;
  f.surgeIn -= dt;
  if (f.surgeIn < 0.85 && f.surgeIn > 0) {
    f.cue = { steady: 'IT PULLS STEADY — EASE A TOUCH', darting: 'IT WILL DART — EASE NOW',
      thrashing: 'IT WILL THRASH — EASE NOW', diving: 'IT WILL DIVE — EASE NOW' }[f.sp.surge];
  } else f.cue = '';
  if (f.surgeIn <= 0) {
    f.surging = 0.75; f.surgeIn = 2.4 + rand() * 1.8;
    f.surgePower = { steady: 0.16, darting: 0.3, thrashing: 0.38, diving: 0.34 }[f.sp.surge]
      * (1 - S.upgrades.tether * 0.08);
  }
  let pull = f.holding ? 0.55 + S.upgrades.winch * 0.07 : -0.62;
  if (f.surging > 0) { f.surging -= dt; pull += f.surgePower * 1.9; f.x += dt * 46; }
  f.tension = Math.max(0, Math.min(1, f.tension + pull * dt));
  const inGreen = f.tension >= greenLo && f.tension <= greenHi;
  const inAmber = f.tension > greenHi && f.tension <= 0.82;
  if (inGreen || (inAmber && S.upgrades.winch >= 3)) {
    f.stamina -= dt * (7.5 + S.upgrades.harpoon * 1.2);
    f.dist = Math.max(0.25, f.dist - dt * 0.05);
    if (Math.random() < dt * 2.2) sfx.creak();
  }
  if (f.tension > 0.82) { f.redTime += dt; if (f.redTime > 1.1 + S.upgrades.tether * 0.7) return loseFish('snap'); }
  else f.redTime = Math.max(0, f.redTime - dt * 2);
  if (f.tension < 0.1) { f.slackTime += dt; if (f.slackTime > 2.2 + S.upgrades.tether * 0.8) return loseFish('slack'); }
  else f.slackTime = Math.max(0, f.slackTime - dt * 2);
  f.x += Math.sin(S.t * 1.4) * dt * 14;
  f.y += Math.cos(S.t * 1.9) * dt * 9;
  $('tension-needle').style.left = (f.tension * 100) + '%';
  $('stamina-fill').style.width = Math.max(0, f.stamina) + '%';
  $('cue-chip').textContent = f.cue;
  if (f.stamina <= 0) landFish();
}

// ---------- render ----------
function render() {
  drawSky(ctx, W, H, S.alt, S.t);
  drawSea(ctx, W, H, S.alt, S.t);
  for (const sh of S.shadows) drawShadowFish(ctx, sh.x, sh.y, sh.len, S.t, sh.seen);
  const winch = drawAirship(ctx, SHIP.x, SHIP.y, SHIP.s, S.t);
  // aim reticle on the water
  if (S.mode === 'aim' || S.mode === 'charge') {
    const { x, y } = S.mouse;
    ctx.save(); ctx.strokeStyle = 'rgba(24,54,78,0.9)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(x, y, 44, 17, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(x, y, 44, 17, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#ffd76a'; ctx.beginPath();
    ctx.ellipse(x, y, 26, 10, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 1.5, y - 12, 3, 24); ctx.fillRect(x - 14, y - 1.5, 28, 3);
    ctx.restore();
    ctx.save(); ctx.strokeStyle = 'rgba(60,40,30,0.5)'; ctx.lineWidth = 2; ctx.setLineDash([7, 8]);
    ctx.beginPath(); ctx.moveTo(winch.winchX, winch.winchY); ctx.lineTo(x, y); ctx.stroke(); ctx.restore();
  }
  if (S.harpoon) {
    const h = S.harpoon, p = h.p;
    const x = h.x + (h.tx - h.x) * p, y = h.y + (h.ty - h.y) * p - Math.sin(p * Math.PI) * 60;
    drawTether(ctx, winch.winchX, winch.winchY, x, y, 0.35, S.t);
  }
  if (S.fight) {
    const f = S.fight;
    splash(ctx, f.x, f.y + f.len * 0.14, f.len / 300, S.t);
    drawFish(ctx, f.sp, f.x, f.y, f.len, f.flip, S.t, { tilt: f.surging > 0 ? -0.09 : 0.03 });
    drawTether(ctx, winch.winchX, winch.winchY, f.x + f.len * 0.14, f.y - f.len * 0.13, f.tension, S.t);
  }
  if (S.landedFish && S.t < S.landedFish.until) {
    const lf = S.landedFish;
    splash(ctx, 855, 592, 1.45, S.t);
    drawFish(ctx, lf.sp, 855, 514, 505, false, S.t, { tilt: -0.05 });
    drawTether(ctx, winch.winchX, winch.winchY, 855 + 72, 514 - 68, 0.72, S.t);
  }
  drawCloudForeground(ctx, W, H, S.t);
  if (S.toastUntil && S.t > S.toastUntil) { $('toast').classList.remove('show'); S.toastUntil = 0; }
}
function tick(ts) {
  requestAnimationFrame(tick);
  const now = ts / 1000, dt = Math.min(0.05, now - (tick.last || now)); tick.last = now;
  if (S.paused) return;
  S.t += dt;
  for (const sh of S.shadows) {
    sh.x += sh.vx * dt;
    if (sh.x < 520 || sh.x > 1230) sh.vx *= -1;
  }
  if (S.mode === 'charge') {
    S.charge += S.chargeDir * dt * 0.85;
    if (S.charge >= 1) { S.charge = 1; S.chargeDir = -1; }
    if (S.charge <= 0) { S.charge = 0; S.chargeDir = 1; }
    $('charge-fill').style.width = (S.charge * 100) + '%';
  }
  if (S.harpoon) {
    S.harpoon.p += dt * (1.7 + S.upgrades.harpoon * 0.25);
    if (S.harpoon.p >= 1) resolveHit();
  }
  if (S.mode === 'fight') updateFight(dt);
  if (S.mode === 'landed' && S.landedFish && S.t >= S.landedFish.until) {
    S.mode = 'aim'; S.landedFish = null; $('fish-chip').textContent = '';
    prompt('Aim at a shadow in the cloud-sea. Hold to charge the harpoon.');
  }
  render();
}

// ---------- input ----------
cv.addEventListener('mousemove', e => {
  const r = cv.getBoundingClientRect();
  S.mouse.x = (e.clientX - r.left) * (W / r.width);
  S.mouse.y = Math.max(430, (e.clientY - r.top) * (H / r.height));
});
cv.addEventListener('mousedown', () => {
  if (S.mode === 'fight' && S.fight) S.fight.holding = true; else startCharge();
});
window.addEventListener('mouseup', () => {
  if (S.fight) S.fight.holding = false;
  if (S.mode === 'charge') fire();
});
window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (k === ' ' && !e.repeat) { e.preventDefault(); if (S.mode === 'fight' && S.fight) S.fight.holding = true; else startCharge(); }
  if (k >= '1' && k <= '4' && S.mode !== 'fight') {
    S.alt = +k - 1; spawnShadows(); hud();
    prompt(`Altitude: <b>${ALTITUDES[S.alt].name}</b> · ${ALTITUDES[S.alt].depth}. New species ride this layer.`);
  }
  if (k === 'j') S.mode === 'panel' ? closePanel() : showLog();
  if (k === 'b') S.mode === 'panel' ? closePanel() : showShop();
  if (k === 'p') { S.paused = !S.paused; prompt(S.paused ? 'Paused. Press P to resume.' : 'Aim at a shadow in the cloud-sea.'); }
  if (k === 'm') $('btn-mute').textContent = sfx.toggleMute() ? 'MUTED' : 'SOUND';
  if (k === 'h') $('help').classList.toggle('hidden');
  if (k === 'escape') closePanel();
});
window.addEventListener('keyup', e => {
  if (e.key === ' ') { if (S.fight) S.fight.holding = false; if (S.mode === 'charge') fire(); }
});
$('btn-log').onclick = () => S.mode === 'panel' ? closePanel() : showLog();
$('btn-shop').onclick = () => S.mode === 'panel' ? closePanel() : showShop();
$('btn-mute').onclick = () => $('btn-mute').textContent = sfx.toggleMute() ? 'MUTED' : 'SOUND';
$('btn-start').onclick = () => {
  S.started = true; $('help').classList.add('hidden');
  prompt('Aim at a shadow in the cloud-sea. Hold to charge the harpoon, release in the gold.');
};

// ---------- boot + deterministic screenshot states ----------
load();
if (scene) {
  $('help').classList.add('hidden');
  S.catches = DEMO.catches; S.coins = DEMO.coins; S.dayValue = DEMO.dayValue;
  S.spent = DEMO.spent; S.bestKg = DEMO.bestKg; S.log = DEMO_LOG.map(l => ({ ...l }));
  S.seen = new Set(SPECIES.slice(0, DEMO.seen).map(s => s.name));
  S.upgrades = { harpoon: 1, winch: 0, tether: 0, lure: 0 }; // the 28 spent
  S.t = 12.4;
  const whale = SPECIES.find(s => s.name === 'Cumulus Whale');
  if (scene === 'cover') {
    S.mode = 'landed';
    S.landedFish = { sp: whale, kg: 42.5, coins: 38, until: 1e9 };
    S.shadows = [{ sp: SPECIES[4], x: 1085, y: 655, len: 150, vx: 0, seen: true },
                 { sp: SPECIES[5], x: 620, y: 668, len: 120, vx: 0, seen: true }];
    $('fish-chip').textContent = 'Cumulus Whale · 42.5 kg · +38 coins';
    toast('+1 LANDED · CATCHES 6 → 7 · +38 COINS', 1e9);
    prompt('Winched aboard and counted. Press J for the log, B for the outfitter.');
  } else if (scene === 'aim') {
    S.mode = 'charge'; S.charge = 0.74; S.mouse = { x: 920, y: 560 };
    $('charge-wrap').classList.remove('hidden');
    $('charge-fill').style.width = '74%';
    S.shadows = [{ sp: whale, x: 920, y: 565, len: 270, vx: 0, seen: true },
                 { sp: SPECIES[4], x: 640, y: 650, len: 150, vx: 0, seen: true },
                 { sp: SPECIES[6], x: 1140, y: 665, len: 130, vx: 0, seen: false }];
    prompt('Release in the <b>gold band</b>!');
  } else if (scene === 'log') {
    S.shadows = [{ sp: whale, x: 330, y: 600, len: 300, vx: 0, seen: true }];
    prompt('Seven catches counted. The log shows what the day was worth.');
    showLog();
  } else if (scene === 'shop') {
    S.shadows = [{ sp: whale, x: 330, y: 600, len: 300, vx: 0, seen: true }];
    prompt('Spend the day\'s coins. Every level changes the fight.');
    showShop();
  }
} else {
  spawnShadows();
  prompt('Aim at a shadow in the cloud-sea. Hold to charge the harpoon, release in the gold.');
}
hud();
requestAnimationFrame(tick);
