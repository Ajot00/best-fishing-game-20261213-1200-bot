// Catch journal: 24 species grid, best weight per species,
// and the day ledger that reconciles with cover and shop.
'use strict';
function drawJournal(ctx, W, H, state) {
  ctx.fillStyle = '#0d2b33';
  ctx.fillRect(0, 0, W, H);
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, 'rgba(42,157,143,0.35)');
  grad.addColorStop(1, 'rgba(6,32,38,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#fff7e0';
  ctx.font = '800 40px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('CATCH JOURNAL', 44, 62);
  ctx.font = '700 21px system-ui, sans-serif';
  ctx.fillStyle = '#ffd166';
  ctx.fillText(`${LEDGER.speciesSeen} / ${SPECIES.length} species seen · ${LEDGER.speciesCaught} caught · best ${LEDGER.bestKg} kg · ${LEDGER.catches} catches today`, 44, 96);
  // Species grid: caught in full colour, missing as silhouettes.
  const cols = 6, cellW = (W - 88) / cols, cellH = 118, top = 118;
  SPECIES.forEach((sp, i) => {
    const cx = 44 + (i % cols) * cellW;
    const cy = top + Math.floor(i / cols) * cellH;
    ctx.fillStyle = sp.seen ? 'rgba(255,247,224,0.96)' : 'rgba(20,52,60,0.9)';
    rr(ctx, cx + 5, cy + 5, cellW - 10, cellH - 10, 14); ctx.fill();
    if (sp.seen) {
      // Portrait width scales with the fish: minnow small, King huge.
      const fw = cellW * Math.min(0.8, 0.44 + 0.11 * Math.sqrt(sp.kg));
      drawFish(ctx, sp, cx + cellW / 2, cy + 44, fw, {});
      ctx.fillStyle = '#17323b';
      ctx.font = '800 17px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(sp.name, cx + cellW / 2, cy + 86);
      ctx.font = '700 14px system-ui, sans-serif';
      if (sp.name === 'Root King') {
        ctx.fillStyle = '#b02a2a';
        ctx.fillText(`★${sp.rarity} · ON THE LINE ~${sp.kg.toFixed(1)} kg`, cx + cellW / 2, cy + 105);
      } else if (sp.caught) {
        ctx.fillStyle = '#1d7a4f';
        ctx.fillText(`★${sp.rarity} · caught · best ${sp.best.toFixed(1)} kg`, cx + cellW / 2, cy + 105);
      } else {
        ctx.fillStyle = '#8a5a13';
        ctx.fillText(`★${sp.rarity} · seen · up to ${sp.kg.toFixed(1)} kg`, cx + cellW / 2, cy + 105);
      }
    } else {
      ctx.save();
      ctx.globalAlpha = 0.35;
      const ghost = Object.assign({}, sp, { body: '#9db8bd', belly: '#9db8bd', fin: '#7d9aa0' });
      drawFish(ctx, ghost, cx + cellW / 2, cy + 44, cellW * (sp.shape === 'eel' || sp.shape === 'ray' ? 0.52 : 0.72), {});
      ctx.restore();
      ctx.fillStyle = '#cfe3e6';
      ctx.font = '800 16px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('? ? ?', cx + cellW / 2, cy + 86);
      ctx.font = '700 14px system-ui, sans-serif';
      ctx.fillText(channelById(sp.channel).name, cx + cellW / 2, cy + 105);
    }
  });
  // Day ledger strip: earned - spent = coins, same as every frame.
  const ly = top + 4 * cellH + 14;
  ctx.fillStyle = '#ffd166';
  rr(ctx, 44, ly, W - 88, 52, 14); ctx.fill();
  ctx.fillStyle = '#17323b';
  ctx.font = '800 21px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`DAY LEDGER   fish ${LEDGER.fishEarned} + orders ${LEDGER.ordersEarned} = earned ${LEDGER.earned}  −  spent ${LEDGER.spent}  =  ${LEDGER.coins} coins   ·   ${LEDGER.dayKg} kg   ·   orders ${LEDGER.ordersDone}/${ORDERS.length}`, W / 2, ly + 34);
  ctx.textAlign = 'left';
}
if (typeof module !== 'undefined') module.exports = { drawJournal };
