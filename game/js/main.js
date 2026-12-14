// ROOTLINE main: state machine, input, loop, and the four scenes.
// THREAD the roots -> READ the run -> LAND the estuary giant.
// Screenshot scenes are honest game states, fixed by ?scene=.
'use strict';
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = 1280, H = 720;
const params = new URLSearchParams(location.search);
const sceneParam = params.get('scene');
const state = Save.load();
let channel = channelById(state.channel || 5);
let tide = TIDES[state.tide != null ? state.tide : 2];
let view = sceneParam || 'water'; // water | journal | shop
let cast = new Cast();
let fight = null;
let hookedSpecies = null;
let holding = false;
let message = 'Hold SPACE to charge · release in the gold to thread the gap';
let rng = seededRng(20261214);
let startTime = performance.now();

function pill(x, y, text, fill, fg, font) {
  ctx.font = font || '800 19px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 34;
  ctx.fillStyle = fill;
  rr(ctx, x, y, w, 40, 20); ctx.fill();
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.fillText(text, x + w / 2, y + 27);
  ctx.textAlign = 'left';
  return w;
}
function drawHud() {
  ctx.fillStyle = 'rgba(10,38,44,0.92)';
  ctx.fillRect(0, 0, W, 58);
  ctx.fillStyle = '#ffd166';
  ctx.font = '800 30px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('ROOTLINE', 22, 40);
  let x = 212;
  x += pill(x, 9, `${tide.name} · ${tide.mins} MIN LEFT`, '#c75146', '#ffffff') + 10;
  x += pill(x, 9, `CATCHES ${LEDGER.catches}`, '#1d4e5e', '#ffffff') + 10;
  x += pill(x, 9, `COINS ${LEDGER.coins}`, '#1d4e5e', '#ffd166') + 10;
  x += pill(x, 9, `BEST ${LEDGER.bestKg} kg`, '#1d4e5e', '#ffffff') + 10;
  pill(x, 9, `ORDER 8 · KING +${COVER.orderPay}`, '#a85b14', '#ffffff');
}
function drawVerbPlate() {
  ctx.fillStyle = 'rgba(255,247,224,0.96)';
  rr(ctx, 22, H - 78, 392, 56, 14); ctx.fill();
  ctx.font = '800 27px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#17323b';
  ctx.fillText('THREAD → READ →', 168, H - 42);
  ctx.fillStyle = '#c75146';
  ctx.fillText('LAND', 362, H - 42);
  ctx.textAlign = 'left';
}
function drawTension(tension, stamina, wraps, wrapMax, cueText) {
  // Big bottom-centre tension with the cue as its top banner: one
  // panel, nothing floating over the fish, reads at 300px.
  const x = 438, y = H - 158, w = 492, h = 138;
  ctx.fillStyle = 'rgba(255,247,224,0.97)';
  rr(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(23,50,59,0.25)'; ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 16); ctx.stroke();
  ctx.textAlign = 'center';
  if (cueText) {
    ctx.fillStyle = '#d64545';
    rr(ctx, x + 6, y + 6, w - 12, 40, 12); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 27px system-ui, sans-serif';
    ctx.fillText(cueText, x + w / 2, y + 35);
  }
  ctx.fillStyle = '#17323b';
  ctx.font = '800 22px system-ui, sans-serif';
  const band = tension < 25 ? 'SLACK' : tension <= 78 ? 'SAFE' : tension <= 92 ? 'HOT' : 'SNAP!';
  ctx.fillText(`TENSION ${Math.round(tension)} · ${band}`, x + w / 2, y + 72);
  // Band bar: slack | safe | hot | snap, needle on top.
  const bx = x + 24, bw = w - 48, by = y + 84;
  const zones = [[0, 25, '#7fb3c8'], [25, 78, '#3fae6a'], [78, 92, '#e9a13b'], [92, 112, '#d64545']];
  for (const [lo, hi, col] of zones) {
    ctx.fillStyle = col;
    ctx.fillRect(bx + bw * lo / 112, by, bw * (hi - lo) / 112, 20);
  }
  ctx.strokeStyle = 'rgba(23,50,59,0.5)'; ctx.lineWidth = 2;
  ctx.strokeRect(bx, by, bw, 20);
  const nx = bx + bw * Math.min(112, tension) / 112;
  ctx.fillStyle = '#17323b';
  ctx.beginPath();
  ctx.moveTo(nx, by - 3); ctx.lineTo(nx - 7, by - 13); ctx.lineTo(nx + 7, by - 13);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(nx - 2, by - 6, 4, 32);
  ctx.font = '800 16px system-ui, sans-serif';
  ctx.fillStyle = '#386641';
  ctx.fillText(`STAMINA ${Math.round(stamina)}%`, x + 96, y + 126);
  ctx.fillStyle = '#8a5a13';
  ctx.fillText(`ROOT WRAPS ${wraps}/${wrapMax} — STEER ←`, x + w - 132, y + 126);
  ctx.textAlign = 'left';
}
function drawFishCard(sp, kg, coins, stamina) {
  const x = 536, y = 76, w = 372, h = 118;
  ctx.fillStyle = 'rgba(255,247,224,0.97)';
  rr(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(23,50,59,0.25)'; ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 16); ctx.stroke();
  ctx.fillStyle = '#17323b';
  ctx.font = '800 29px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${sp.name} ${stars(sp.rarity)}`, x + 20, y + 40);
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.fillStyle = '#5b7180';
  ctx.fillText(`~${kg} kg · ${sp.pattern} · 2.6× your best ${LEDGER.bestKg} kg`, x + 20, y + 68);
  ctx.fillStyle = '#e8ddc4';
  rr(ctx, x + 20, y + 80, w - 40, 13, 7); ctx.fill();
  ctx.fillStyle = '#d64545';
  rr(ctx, x + 20, y + 80, (w - 40) * stamina / 100, 13, 7); ctx.fill();
  ctx.font = '800 16px system-ui, sans-serif';
  ctx.fillStyle = '#8a2f2f';
  ctx.fillText(`LAND IT +${coins} · ORDER 8 +${COVER.orderPay} → ${LEDGER.coins + coins + COVER.orderPay} COINS`, x + 20, y + 112);
}
function drawWaterScene(t, mode) {
  drawSky(ctx, W, H, tide, t);
  drawWater(ctx, W, H, tide, t);
  drawRoots(ctx, W, H, t, true);
  drawBoardwalk(ctx, W, H);
  const king = SPECIES.find(s => s.name === 'Root King');
  if (mode === 'cover') {
    const rod = drawAngler(ctx, W, H, 0.9, t);
    const fish = drawFish(ctx, king, W * 0.60, H * 0.63, 348, { flip: true, shadow: true, angle: -0.06 });
    drawSplash(ctx, W * 0.60, H * 0.72, 1.35, t);
    drawSplash(ctx, W * 0.47, H * 0.70, 0.9, t + 1.3);
    // The decision, drawn as one causal line: rod -> twice round the
    // root arch -> the King's mouth. One more wrap parts it.
    const wrapPt = { x: W * 0.898, y: H * 0.655 };
    drawLine(ctx, { x: rod.tipX, y: rod.tipY }, wrapPt, COVER.tension, false);
    drawLine(ctx, wrapPt, { x: fish.mouthX, y: fish.mouthY }, COVER.tension, false);
    ctx.strokeStyle = 'rgba(255,252,240,0.95)';
    ctx.lineWidth = 3;
    for (let i = 0; i < COVER.wraps; i++) {
      ctx.beginPath();
      ctx.ellipse(wrapPt.x, wrapPt.y - 14 + i * 28, 15, 24, 0.35, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#b02a2a';
    rr(ctx, wrapPt.x - 52, H * 0.545, 104, 34, 17); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 19px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('WRAP ×2', wrapPt.x, H * 0.545 + 24);
    ctx.textAlign = 'left';
    drawHud();
    drawFishCard(king, COVER.kg, COVER.coins, COVER.stamina);
    drawTension(COVER.tension, COVER.stamina, COVER.wraps, COVER.wrapMax, '◀ SURGE — RELEASE!');
    drawVerbPlate();
  } else if (mode === 'cast') {
    const rod = drawAngler(ctx, W, H, 0.35, t);
    // Bobber threaded through the gap, bite bursting.
    const bx = W * 0.72, by = H * 0.62;
    drawLine(ctx, { x: rod.tipX, y: rod.tipY }, { x: bx, y: by }, 30);
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2.5;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.ellipse(bx, by + 8, 26 + i * 22, 7 + i * 5, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = '#d64545';
    ctx.beginPath(); ctx.arc(bx, by, 11, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(bx, by, 11, 0, Math.PI); ctx.fill();
    // BITE burst.
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2;
      const r = i % 2 ? 30 : 52;
      const px = bx + Math.cos(a) * r, py = by - 74 + Math.sin(a) * r * 0.8;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a2f2f';
    ctx.font = '800 44px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', bx, by - 58);
    ctx.textAlign = 'left';
    // Shadow of the king under the bobber.
    ctx.save(); ctx.globalAlpha = 0.42;
    const ghost = Object.assign({}, king, { body: '#17616a', belly: '#17616a', fin: '#0f4a52' });
    drawFish(ctx, ghost, bx + 96, by + 92, 228, { flip: true, ghost: true });
    ctx.restore();
    drawHud();
    // Cast meter with gold band + channel cards along the bottom.
    const mx = 330, my = H - 196, mw = 560;
    ctx.fillStyle = 'rgba(255,247,224,0.97)';
    rr(ctx, mx, my, mw, 76, 14); ctx.fill();
    ctx.fillStyle = '#17323b';
    ctx.font = '800 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CAST 70 · THREADED THE GAP · BITE — STRIKE!', mx + mw / 2, my + 30);
    ctx.fillStyle = '#cfe3e6'; ctx.fillRect(mx + 24, my + 44, mw - 48, 16);
    ctx.fillStyle = '#e9a13b';
    ctx.fillRect(mx + 24 + (mw - 48) * 0.58, my + 44, (mw - 48) * 0.24, 16);
    ctx.fillStyle = '#17323b';
    ctx.fillRect(mx + 24 + (mw - 48) * 0.7 - 2, my + 40, 5, 24);
    ctx.textAlign = 'left';
    CHANNELS.forEach((c, i) => {
      const cx = 22 + i * 208, cy = H - 104;
      const active = c.id === channel.id;
      ctx.fillStyle = active ? '#ffd166' : 'rgba(255,247,224,0.94)';
      rr(ctx, cx, cy, 196, 82, 13); ctx.fill();
      ctx.fillStyle = '#17323b';
      ctx.font = '800 17px system-ui, sans-serif';
      ctx.fillText(`${c.id} ${c.name}`, cx + 12, cy + 26);
      ctx.font = '700 15px system-ui, sans-serif';
      ctx.fillStyle = '#386641';
      ctx.fillText(`${c.depth} m · ${c.current} · ${c.roots} roots`, cx + 12, cy + 49);
      ctx.fillStyle = '#8a5a13';
      ctx.fillText(`prize: ${c.prize}`, cx + 12, cy + 70);
    });
  } else {
    // Live water: whatever the state machine is doing.
    const bend = fight ? Math.min(1, fight.tension / 100) : cast.state === 'charging' ? cast.power / 160 : 0.15;
    const rod = drawAngler(ctx, W, H, bend, t);
    if (fight && hookedSpecies) {
      const fx = W * fight.fishX, fy = H * 0.66;
      const fish = drawFish(ctx, hookedSpecies, fx, fy, 300 + hookedSpecies.kg * 9, { flip: true, shadow: true });
      if (fight.tension > 55) drawSplash(ctx, fx, fy + 52, 1.1, t);
      drawLine(ctx, { x: rod.tipX, y: rod.tipY }, { x: fish.mouthX, y: fish.mouthY }, fight.tension);
      drawHud();
      drawFishCard(hookedSpecies, hookedSpecies.kg, hookedSpecies.coins, Math.max(0, fight.stamina));
      drawTension(fight.tension, Math.max(0, fight.stamina), fight.wraps, fight.wrapMax, fight.cue());
    } else {
      if (cast.state !== 'ready') {
        const bx = W * cast.bobberX, by = H * cast.bobberY;
        drawLine(ctx, { x: rod.tipX, y: rod.tipY }, { x: bx, y: by }, 24);
        ctx.fillStyle = '#d64545';
        ctx.beginPath(); ctx.arc(bx, by, 10, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(bx, by, 10, 0, Math.PI); ctx.fill();
        if (cast.state === 'bite') {
          ctx.fillStyle = '#8a2f2f';
          ctx.font = '800 54px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('!', bx, by - 34);
          ctx.textAlign = 'left';
        }
      }
      drawHud();
      drawVerbPlate();
      if (cast.state === 'charging') {
        const mx = 390, mw = 500;
        ctx.fillStyle = 'rgba(255,247,224,0.97)';
        rr(ctx, mx, H - 150, mw, 70, 14); ctx.fill();
        ctx.fillStyle = '#17323b';
        ctx.font = '800 20px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`CAST ${Math.round(cast.power)} — RELEASE IN THE GOLD`, mx + mw / 2, H - 122);
        ctx.fillStyle = '#cfe3e6'; ctx.fillRect(mx + 24, H - 108, mw - 48, 15);
        ctx.fillStyle = '#e9a13b';
        ctx.fillRect(mx + 24 + (mw - 48) * 0.58, H - 108, (mw - 48) * 0.24, 15);
        ctx.fillStyle = '#17323b';
        ctx.fillRect(mx + 24 + (mw - 48) * cast.power / 100 - 2, H - 112, 5, 23);
        ctx.textAlign = 'left';
      }
    }
    // Message + controls footer.
    ctx.fillStyle = 'rgba(10,38,44,0.92)';
    ctx.fillRect(0, H - 34, W, 34);
    ctx.fillStyle = '#eaf6f6';
    ctx.font = '700 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${message}   ·   1–6 channel · T tide · J journal · B outfitter · ←/→ steer`, W / 2, H - 12);
    ctx.textAlign = 'left';
  }
  grain(ctx, W, H);
}
function pickSpecies() {
  const pool = speciesIn(channel.id);
  const rareBoost = tide.name === 'DUSK FLOOD' || tide.name === 'NIGHT' ? 0.3 : 0;
  const roll = rng() + rareBoost;
  const idx = Math.min(pool.length - 1, Math.floor(roll * pool.length * 0.82));
  return pool[idx];
}
function press() {
  Sound.ensure();
  if (view !== 'water') return;
  if (fight) { holding = true; return; }
  if (cast.state === 'ready') { cast.startCharge(); message = 'Release in the gold band to thread the root gap'; }
  else if (cast.state === 'bite' || cast.state === 'nibble') {
    const result = cast.strike();
    if (result === 'hooked') {
      hookedSpecies = pickSpecies();
      fight = new Fight(hookedSpecies, { line: 3 });
      holding = false;
      Sound.bite();
      message = `${hookedSpecies.name} on! Read the cue — hold in SAFE, release on SURGE`;
    } else {
      Sound.splash(false);
      message = 'Too early — it spooked. Cast again';
      cast.reset();
    }
  }
}
function release() {
  if (fight) { holding = false; return; }
  if (cast.state === 'charging') {
    const result = cast.release(channel);
    Sound.cast();
    setTimeout(() => Sound.splash(false), 260);
    message = `${result.quality} in ${channel.name} — wait for the !`;
  }
}
function endFight() {
  const order = ORDERS.find(o => !o.done);
  if (fight.state === 'landed') {
    const payout = fight.payout(order && hookedSpecies.name === 'Root King' ? order : null);
    Save.recordCatch(state, hookedSpecies, payout);
    if (order && hookedSpecies.name === 'Root King') order.done = true;
    Sound.land(); Sound.coin();
    message = `LANDED ${hookedSpecies.name} ${hookedSpecies.kg} kg · +${payout} coins · catches counted`;
  } else if (fight.state === 'snapped') {
    Sound.snap();
    message = 'Line snapped in the red — release on the SURGE';
  } else if (fight.state === 'wrapped') {
    Sound.creak();
    message = 'Wrapped on the roots — steer ← away from the arches';
  } else {
    message = 'Hook slipped on slack — keep tension in SAFE';
  }
  fight = null; hookedSpecies = null; holding = false;
  cast.reset();
}
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = sceneParam ? 2.4 : (now - startTime) / 1000;
  if (!sceneParam) {
    if (cast.state === 'charging') cast.stepCharge(dt);
    cast.stepWait(dt, rng);
    if (cast.state === 'missed') { message = 'It got away — cast again'; cast.reset(); }
    if (fight) {
      if (holding && Math.random() < dt * 8) Sound.reel();
      fight.step(holding, dt, rng);
      if (fight.state !== 'fighting') endFight();
    }
  }
  if (view === 'journal') { drawJournal(ctx, W, H, state); grain(ctx, W, H); }
  else if (view === 'shop') { drawShop(ctx, W, H, state); grain(ctx, W, H); }
  else if (sceneParam === 'cover') drawWaterScene(t, 'cover');
  else if (sceneParam === 'cast' || sceneParam === 'fight') drawWaterScene(t, 'cast');
  else drawWaterScene(t, 'live');
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

window.addEventListener('keydown', e => {
  if (e.repeat) return;
  const k = e.key.toLowerCase();
  if (k === ' ' || k === 'enter') { e.preventDefault(); press(); }
  else if (k >= '1' && k <= '6') {
    channel = channelById(Number(k));
    state.channel = channel.id; Save.store(state);
    message = `${channel.name}: ${channel.depth} m, ${channel.current}, prize ${channel.prize}`;
  } else if (k === 't') {
    const idx = (TIDES.indexOf(tide) + 1) % TIDES.length;
    tide = TIDES[idx]; state.tide = idx; Save.store(state);
    message = `${tide.name} — ${tide.note}`;
  } else if (k === 'j') view = view === 'journal' ? 'water' : 'journal';
  else if (k === 'b') view = view === 'shop' ? 'water' : 'shop';
  else if (k === 'escape') view = 'water';
  else if (k === 'arrowleft' && fight) fight.steer = -1;
  else if (k === 'arrowright' && fight) fight.steer = 1;
  else if (k === 'm') message = Sound.toggle() ? 'Sound on' : 'Sound off';
});
window.addEventListener('keyup', e => {
  if (e.key === ' ') release();
  if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && fight) fight.steer = 0;
});
canvas.addEventListener('pointerdown', press);
window.addEventListener('pointerup', release);
