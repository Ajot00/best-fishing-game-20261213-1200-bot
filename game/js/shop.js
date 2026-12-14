// Outfitter shop + orders board: gear that changes the cast and
// the fight, priced so owned gear sums to the ledger spent line.
'use strict';
function drawShop(ctx, W, H, state) {
  ctx.fillStyle = '#102e2a';
  ctx.fillRect(0, 0, W, H);
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, 'rgba(233,161,59,0.28)');
  grad.addColorStop(1, 'rgba(6,32,38,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#fff7e0';
  ctx.font = '800 40px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('ROOT OUTFITTER', 44, 62);
  ctx.font = '700 21px system-ui, sans-serif';
  ctx.fillStyle = '#ffd166';
  ctx.fillText(`gear changes the cast · ${LEDGER.coins} coins in hand · spent ${LEDGER.spent} = 56 + 42 + 30 + 20 · land the King → 500, pick ONE`, 44, 96);
  // Gear cards, owned first with the effect written out.
  const cardW = (W * 0.58 - 66) / 2, cardH = 128;
  GEAR.forEach((g, i) => {
    const cx = 44 + (i % 2) * (cardW + 14);
    const cy = 120 + Math.floor(i / 2) * (cardH + 14);
    ctx.fillStyle = g.owned ? '#fff7e0' : 'rgba(255,247,224,0.82)';
    rr(ctx, cx, cy, cardW, cardH, 16); ctx.fill();
    ctx.fillStyle = g.owned ? '#1d7a4f' : '#8a5a13';
    rr(ctx, cx + 16, cy + 14, 92, 30, 9); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${g.slot} Lv${g.lv}`, cx + 62, cy + 35);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#17323b';
    ctx.font = '800 20px system-ui, sans-serif';
    ctx.fillText(g.name, cx + 16, cy + 74);
    ctx.font = '700 17px system-ui, sans-serif';
    ctx.fillStyle = '#386641';
    ctx.fillText(g.effect, cx + 16, cy + 100);
    if (!g.owned) {
      ctx.font = '700 15px system-ui, sans-serif';
      ctx.fillStyle = '#b3541e';
      ctx.fillText(`after the King: 500 − ${g.price} = ${500 - g.price} left`, cx + 16, cy + 122);
    }
    ctx.textAlign = 'right';
    ctx.font = '800 19px system-ui, sans-serif';
    ctx.fillStyle = g.owned ? '#1d7a4f' : '#b3541e';
    ctx.fillText(g.owned ? `OWNED · ${g.price}` : `${g.price} coins`, cx + cardW - 16, cy + 35);
    ctx.textAlign = 'left';
  });
  // Orders board on the right: done ticked, next order lit.
  const ox = W * 0.62, ow = W - ox - 44;
  ctx.fillStyle = '#fff7e0';
  rr(ctx, ox, 120, ow, 412, 16); ctx.fill();
  ctx.fillStyle = '#17323b';
  ctx.font = '800 24px system-ui, sans-serif';
  ctx.fillText(`ORDERS ${LEDGER.ordersDone}/${ORDERS.length}`, ox + 20, 158);
  ORDERS.forEach((o, i) => {
    const oy = 182 + i * 34;
    const isNext = !o.done && ORDERS.slice(0, i).every(p => p.done);
    if (isNext) {
      ctx.fillStyle = '#ffe3a3';
      rr(ctx, ox + 10, oy - 22, ow - 20, 30, 9); ctx.fill();
    }
    ctx.font = '800 17px system-ui, sans-serif';
    ctx.fillStyle = o.done ? '#1d7a4f' : isNext ? '#8a5a13' : '#5b7180';
    ctx.fillText(o.done ? '✓' : isNext ? '▶' : '·', ox + 20, oy);
    ctx.font = '700 17px system-ui, sans-serif';
    ctx.fillStyle = '#17323b';
    ctx.fillText(`#${o.n} ${o.text}`, ox + 46, oy);
    ctx.textAlign = 'right';
    ctx.font = '800 17px system-ui, sans-serif';
    ctx.fillText(`+${o.pay}`, ox + ow - 20, oy);
    ctx.textAlign = 'left';
  });
  // Ledger strip, identical numbers to journal and cover.
  const ly = 552;
  ctx.fillStyle = '#ffd166';
  rr(ctx, 44, ly, W - 88, 52, 14); ctx.fill();
  ctx.fillStyle = '#17323b';
  ctx.font = '800 21px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`DAY LEDGER   fish ${LEDGER.fishEarned} + orders ${LEDGER.ordersEarned} = earned ${LEDGER.earned}  −  spent ${LEDGER.spent}  =  ${LEDGER.coins} coins   ·   best ${LEDGER.bestKg} kg`, W / 2, ly + 34);
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.fillStyle = '#cfe3e6';
  ctx.fillText('Click a card to buy · ESC back to the water · J journal', W / 2, ly + 88);
  ctx.textAlign = 'left';
}
function buyGear(state, index) {
  const g = GEAR[index];
  if (!g || g.owned || state.coins < g.price) return false;
  state.coins -= g.price;
  g.owned = true;
  Sound.buy();
  return true;
}
if (typeof module !== 'undefined') module.exports = { drawShop, buyGear };
