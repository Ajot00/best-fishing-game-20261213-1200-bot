// market.js — the sluice-side market: gear upgrades and numbered orders.
//
// Four upgrade tracks (rod, reel, line, bait), three levels each, every
// level naming the visible change it makes to the cast or the fight.
// Beside them the orders board: eight numbered orders worked in
// sequence, done ones stamped, the active one showing its progress.

import { UPGRADES, ORDERS } from './species.js';

const ICONS = {
  rod: '<svg viewBox="0 0 48 48"><path d="M6 42 Q30 34 44 6" fill="none" stroke="#7a4e2b" stroke-width="4" stroke-linecap="round"/><path d="M44 6 L44 22" stroke="#26343a" stroke-width="2"/><circle cx="44" cy="26" r="4" fill="#d94f3d"/></svg>',
  reel: '<svg viewBox="0 0 48 48"><circle cx="24" cy="26" r="14" fill="none" stroke="#c9a86a" stroke-width="5"/><circle cx="24" cy="26" r="4" fill="#8a6f3d"/><path d="M24 12 L24 4 M36 34 L43 41" stroke="#8a6f3d" stroke-width="4" stroke-linecap="round"/></svg>',
  line: '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="15" fill="none" stroke="#1f7a7d" stroke-width="3"/><circle cx="24" cy="24" r="9" fill="none" stroke="#35a39b" stroke-width="3"/><path d="M36 32 Q46 38 44 46" fill="none" stroke="#1f7a7d" stroke-width="3"/></svg>',
  bait: '<svg viewBox="0 0 48 48"><path d="M14 8 Q34 14 30 28 Q27 40 14 42 Q24 32 20 22 Q17 14 14 8Z" fill="#e86a7e"/><circle cx="24" cy="16" r="3" fill="#26343a"/><path d="M30 28 L40 36 M28 34 L38 40" stroke="#c94f63" stroke-width="3" stroke-linecap="round"/></svg>',
};

export function renderMarket(el, shift, onBuy) {
  const tracks = UPGRADES.map((track) => {
    const level = shift.gear[track.id];
    const current = track.levels[level - 1];
    const next = track.levels[level]; // undefined when maxed
    const pips = track.levels.map((_, i) =>
      `<span class="pip ${i < level ? 'on' : ''}"></span>`).join('');
    const afford = next && shift.coins >= next.cost;
    return `<div class="upgrade-row">
      <div class="upgrade-icon">${ICONS[track.icon]}</div>
      <div class="upgrade-main">
        <div class="upgrade-title">${track.name} <span class="upgrade-level">LV ${level}</span> ${pips}</div>
        <div class="upgrade-current">${current.name} — ${current.effect}</div>
        ${next ? `<div class="upgrade-next">Next: ${next.name} — ${next.effect}</div>`
               : '<div class="upgrade-next">Best on the pans. Nothing above this.</div>'}
      </div>
      ${next
        ? `<button class="buy-btn ${afford ? 'afford' : 'cant'}" data-buy="${track.id}" ${afford ? '' : 'disabled'}>
             BUY<br><b>${next.cost}</b> coins</button>`
        : '<div class="buy-btn maxed">MAX</div>'}
    </div>`;
  }).join('');

  const orders = ORDERS.map((order, i) => {
    const state = i < shift.orderIndex ? 'done' : i === shift.orderIndex ? 'active' : 'locked';
    const progress = state === 'active' && order.check.count
      ? ` · ${shift.orderProgress}/${order.check.count}` : '';
    const stamp = state === 'done' ? '<span class="order-stamp">DONE</span>'
      : state === 'active' ? '<span class="order-stamp active">ACTIVE</span>' : '';
    return `<div class="order-row ${state}">
      <div class="order-n">${order.n}</div>
      <div class="order-text">${order.text}${progress}</div>
      <div class="order-bonus">+${order.bonus}</div>
      ${stamp}
    </div>`;
  }).join('');

  el.innerHTML = `
    <div class="market-cols">
      <div class="market-left">
        <div class="panel-head">
          <h2>SLUICE MARKET</h2>
          <div class="panel-sub">Gear that changes the cast · <b>${shift.coins} coins</b> in hand</div>
        </div>
        ${tracks}
        <div class="market-decision">${shift.coins} in hand — one big buy or two small ones. The flood will not wait.</div>
      </div>
      <div class="market-right">
        <div class="panel-head">
          <h2>ORDERS BOARD</h2>
          <div class="panel-sub">Worked in order · bonus on completion</div>
        </div>
        ${orders}
      </div>
    </div>`;

  for (const btn of el.querySelectorAll('[data-buy]')) {
    btn.addEventListener('click', () => onBuy(btn.dataset.buy));
  }
}

// Try to buy the next level of a track. Returns the bought level or null.
export function buyUpgrade(shift, trackId) {
  const track = UPGRADES.find((t) => t.id === trackId);
  const level = shift.gear[trackId];
  const next = track.levels[level];
  if (!next || shift.coins < next.cost) return null;
  shift.coins -= next.cost;
  shift.spent += next.cost;
  shift.gear[trackId] = level + 1;
  return next;
}

// Count a landed catch toward the active order. Returns a note for the
// catch card, and whether the order just completed (bonus paid here so
// coins, earned and the board can never disagree).
export function countTowardOrder(shift, catchRow) {
  const order = ORDERS[shift.orderIndex];
  if (!order) return { note: null, completed: null };
  const c = order.check;
  let counts = false;
  if (c.species) {
    counts = catchRow.speciesId === c.species && (!c.minKg || catchRow.kg >= c.minKg);
  } else if (c.pans) {
    if (!shift.orderPans.includes(catchRow.spotIdx)) shift.orderPans.push(catchRow.spotIdx);
    shift.orderProgress = shift.orderPans.length;
    counts = true;
  } else if (c.phase) {
    counts = catchRow.phaseId === c.phase;
  }
  if (!counts) return { note: null, completed: null };
  if (!c.pans) shift.orderProgress += 1;
  const need = c.count || c.pans;
  if (shift.orderProgress >= need) {
    shift.coins += order.bonus;
    shift.earned += order.bonus;
    shift.orderIndex += 1;
    shift.orderProgress = 0;
    shift.orderPans = [];
    return {
      note: `ORDER ${order.n} COMPLETE · +${order.bonus} COINS`,
      completed: order,
    };
  }
  return { note: `ORDER ${order.n} · ${shift.orderProgress}/${need}`, completed: null };
}
