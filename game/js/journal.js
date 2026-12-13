// journal.js — the catch log and the catch card.
//
// The journal is what the day was worth: an 18-species grid (caught in
// colour, missing as silhouettes), best weight per species, and the day
// total reconciled against coins earned and spent. The catch card is
// the landing moment: species art, weight, length, rarity, price, and
// the NEW SPECIES stamp on a first catch.

import { SPECIES, stars, speciesById } from './species.js';
import { drawFish } from './fish-art.js';
import { dayTotals } from './save.js';

export function renderJournal(el, shift, journal) {
  const totals = dayTotals(shift);
  const caughtCount = SPECIES.filter((s) => journal[s.id]?.count > 0).length;
  const cells = SPECIES.map((sp) => {
    const row = journal[sp.id];
    const caught = row && row.count > 0;
    return `<div class="journal-cell ${caught ? 'caught' : 'missing'}">
      <canvas width="150" height="74" data-fish="${sp.id}"></canvas>
      <div class="journal-name">${caught ? sp.name : '???'}</div>
      <div class="journal-meta">${caught
        ? `${stars(sp.rarity)} · ${row.bestKg.toFixed(1)} kg · ×${row.count}`
        : `${stars(sp.rarity)} · not yet caught`}</div>
    </div>`;
  }).join('');
  el.innerHTML = `
    <div class="panel-head">
      <h2>SHIFT JOURNAL</h2>
      <div class="panel-sub">${caughtCount} of 18 species in the book</div>
    </div>
    <div class="journal-grid">${cells}</div>
    <div class="journal-foot">
      <span>TODAY <b>${totals.catches} catches</b></span>
      <span><b>${totals.kg.toFixed(1)} kg</b> landed</span>
      <span>best <b>${totals.bestKg.toFixed(1)} kg</b></span>
      <span>earned <b>${shift.earned}</b> · spent <b>${shift.spent}</b> · coins <b>${shift.coins}</b></span>
    </div>`;
  // Paint each species portrait into its cell canvas.
  for (const canvas of el.querySelectorAll('canvas[data-fish]')) {
    const sp = speciesById(canvas.dataset.fish);
    const caught = journal[sp.id]?.count > 0;
    const ctx = canvas.getContext('2d');
    drawFish(ctx, sp, 86, 38, 102, { silhouette: !caught });
  }
}

export function renderCatchCard(el, catchRow, isNew, orderNote) {
  const sp = speciesById(catchRow.speciesId);
  el.innerHTML = `
    <div class="catch-card-inner">
      <div class="catch-kicker">LANDED</div>
      <canvas width="330" height="150" data-catch-fish></canvas>
      <div class="catch-name">${sp.name}</div>
      <div class="catch-stars">${stars(sp.rarity)}</div>
      <div class="catch-stats">
        <div><span>${catchRow.kg.toFixed(1)}</span><label>KG</label></div>
        <div><span>${catchRow.cm}</span><label>CM</label></div>
        <div><span>+${catchRow.price}</span><label>COINS</label></div>
      </div>
      <div class="catch-note">${sp.note}</div>
      ${orderNote ? `<div class="catch-order">${orderNote}</div>` : ''}
      ${isNew ? '<div class="catch-stamp">NEW SPECIES</div>' : ''}
    </div>`;
  const canvas = el.querySelector('canvas[data-catch-fish]');
  const ctx = canvas.getContext('2d');
  drawFish(ctx, sp, 184, 76, 232, { bend: 0.18 });
}
