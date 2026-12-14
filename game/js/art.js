// Scene art: painterly mangrove estuary. Layered sky, root arches,
// perspective water with light flecks, boardwalk, angler, line.
// The water owns the middle of the frame; UI stays at the edges.
'use strict';
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function drawSky(ctx, W, H, tide, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, H * 0.52);
  sky.addColorStop(0, tide.sky[0]);
  sky.addColorStop(0.55, tide.sky[1]);
  sky.addColorStop(1, tide.sky[2]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H * 0.54);
  // Sun low over the estuary with halo.
  const sunX = W * 0.66, sunY = H * 0.30;
  const halo = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 190);
  halo.addColorStop(0, 'rgba(255,244,200,0.95)');
  halo.addColorStop(0.25, 'rgba(255,214,140,0.55)');
  halo.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.fillStyle = '#fff3cf';
  ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, Math.PI * 2); ctx.fill();
  // Long painterly cloud bands.
  ctx.fillStyle = 'rgba(255,236,210,0.5)';
  const bands = [[0.08, 0.13, 0.42], [0.42, 0.09, 0.34], [0.18, 0.22, 0.3], [0.62, 0.17, 0.3]];
  for (const [bx, by, bw] of bands) {
    ctx.beginPath();
    ctx.ellipse(W * bx + Math.sin(t * 0.1 + bx * 9) * 6, H * by, W * bw * 0.5, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(W * bx + 40, H * by + 14, W * bw * 0.36, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Egrets crossing.
  ctx.strokeStyle = 'rgba(40,45,60,0.75)';
  ctx.lineWidth = 2.4;
  for (const [ex, ey, s] of [[0.3, 0.16, 1], [0.37, 0.2, 0.7], [0.82, 0.12, 0.85]]) {
    const flap = Math.sin(t * 4 + ex * 20) * 5 * s;
    ctx.beginPath();
    ctx.moveTo(W * ex - 13 * s, H * ey + flap);
    ctx.quadraticCurveTo(W * ex, H * ey - 6 * s, W * ex + 13 * s, H * ey + flap);
    ctx.stroke();
  }
  // Far mangrove treeline, two depths.
  for (const [base, col, amp] of [[0.5, 'rgba(46,84,64,0.55)', 16], [0.525, 'rgba(30,64,48,0.8)', 22]]) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(0, H * base);
    for (let x = 0; x <= W; x += 32) {
      ctx.quadraticCurveTo(x + 16, H * base - amp - Math.sin(x * 0.021) * 10, x + 32, H * base);
    }
    ctx.lineTo(W, H * 0.56); ctx.lineTo(0, H * 0.56); ctx.closePath(); ctx.fill();
  }
}
function drawWater(ctx, W, H, tide, t) {
  const top = H * 0.535;
  const grad = ctx.createLinearGradient(0, top, 0, H);
  grad.addColorStop(0, tide.water[0]);
  grad.addColorStop(0.45, tide.water[1]);
  grad.addColorStop(1, tide.water[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, top, W, H - top);
  // Sun reflection trapezoid.
  const refl = ctx.createLinearGradient(0, top, 0, H);
  refl.addColorStop(0, 'rgba(255,220,150,0.26)');
  refl.addColorStop(1, 'rgba(255,220,150,0.04)');
  ctx.fillStyle = refl;
  ctx.beginPath();
  ctx.moveTo(W * 0.615, top); ctx.lineTo(W * 0.705, top);
  ctx.lineTo(W * 0.78, H); ctx.lineTo(W * 0.52, H);
  ctx.closePath(); ctx.fill();
  // Perspective light flecks, longer near the viewer.
  for (let i = 0; i < 90; i++) {
    const fy = top + ((i * 53) % 100) / 100 * (H - top);
    const depth = (fy - top) / (H - top);
    const fx = ((i * 197) % 100) / 100 * W + Math.sin(t * 1.4 + i) * 7;
    const len = 14 + depth * 66;
    ctx.strokeStyle = `rgba(255,240,200,${0.16 + depth * 0.38})`;
    ctx.lineWidth = 1.6 + depth * 2.2;
    ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + len, fy); ctx.stroke();
  }
  // Dark current seams showing the channel run.
  ctx.strokeStyle = 'rgba(6,50,54,0.35)';
  ctx.lineWidth = 7;
  for (const off of [0.62, 0.72, 0.84]) {
    ctx.beginPath();
    ctx.moveTo(W * 0.3, H * off);
    ctx.bezierCurveTo(W * 0.55, H * (off - 0.02), W * 0.75, H * (off + 0.02), W, H * (off - 0.01));
    ctx.stroke();
  }
  // Underwater fish shadows cruising the channel.
  ctx.fillStyle = 'rgba(5,45,50,0.4)';
  for (const [sx, sy, sw] of [[0.4, 0.78, 90], [0.56, 0.88, 120], [0.3, 0.66, 64]]) {
    const drift = Math.sin(t * 0.5 + sx * 12) * 16;
    ctx.beginPath();
    ctx.ellipse(W * sx + drift, H * sy, sw / 2, sw * 0.13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(W * sx + drift - sw / 2, H * sy);
    ctx.lineTo(W * sx + drift - sw * 0.72, H * sy - sw * 0.16);
    ctx.lineTo(W * sx + drift - sw * 0.72, H * sy + sw * 0.16);
    ctx.closePath(); ctx.fill();
  }
}
function drawRoots(ctx, W, H, t, highlightGap) {
  // Prop-root arches on the right bank: the maze the line must thread.
  const trunks = [0.86, 0.93, 0.995];
  for (const tx of trunks) {
    const x = W * tx;
    const trunkGrad = ctx.createLinearGradient(x - 16, 0, x + 16, 0);
    trunkGrad.addColorStop(0, '#4a3220');
    trunkGrad.addColorStop(0.5, '#7a5636');
    trunkGrad.addColorStop(1, '#3c2817');
    ctx.fillStyle = trunkGrad;
    ctx.beginPath();
    ctx.moveTo(x - 15, H * 0.54);
    ctx.quadraticCurveTo(x - 8, H * 0.3, x - 4, H * 0.08);
    ctx.lineTo(x + 12, H * 0.08);
    ctx.quadraticCurveTo(x + 14, H * 0.32, x + 17, H * 0.54);
    ctx.closePath(); ctx.fill();
    // Canopy blobs with rim light.
    for (const [cx, cy, cr] of [[-26, 0.1, 52], [22, 0.07, 62], [0, 0.16, 46]]) {
      ctx.fillStyle = '#2d5a3d';
      ctx.beginPath(); ctx.arc(x + cx, H * cy, cr, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3f7d50';
      ctx.beginPath(); ctx.arc(x + cx - cr * 0.25, H * cy - cr * 0.3, cr * 0.62, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,205,120,0.35)';
      ctx.beginPath(); ctx.arc(x + cx - cr * 0.45, H * cy - cr * 0.45, cr * 0.3, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Root arches diving into the water, leaving one lit gap.
  const arches = [
    { x0: 0.795, x1: 0.89, top: 0.44, w: 17 },
    { x0: 0.85, x1: 0.95, top: 0.4, w: 19 },
    { x0: 0.91, x1: 1.005, top: 0.44, w: 18 },
    { x0: 0.77, x1: 0.835, top: 0.5, w: 13 },
  ];
  for (const a of arches) {
    ctx.strokeStyle = '#5d3f27';
    ctx.lineWidth = a.w;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(W * a.x0, H * 0.78);
    ctx.quadraticCurveTo(W * ((a.x0 + a.x1) / 2), H * a.top, W * a.x1, H * 0.8);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,200,130,0.4)';
    ctx.lineWidth = a.w * 0.32;
    ctx.beginPath();
    ctx.moveTo(W * a.x0 - 3, H * 0.76);
    ctx.quadraticCurveTo(W * ((a.x0 + a.x1) / 2) - 3, H * a.top - 3, W * a.x1 - 3, H * 0.78);
    ctx.stroke();
    // Root reflection + ripple at each foot.
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2;
    for (const fx of [a.x0, a.x1]) {
      ctx.beginPath();
      ctx.ellipse(W * fx, H * 0.8, 26 + Math.sin(t * 2 + fx * 30) * 4, 6, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  if (highlightGap) {
    // The threaded gap glows so the verb reads at thumbnail size.
    const gx = W * 0.832, gy = H * 0.6;
    const glow = ctx.createRadialGradient(gx, gy, 4, gx, gy, 74);
    glow.addColorStop(0, 'rgba(255,230,150,0.55)');
    glow.addColorStop(1, 'rgba(255,230,150,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(gx - 80, gy - 80, 160, 160);
  }
  // Foreground reeds, bottom corners only, never over the subject.
  ctx.strokeStyle = '#2d5a3d';
  ctx.lineCap = 'round';
  for (let i = 0; i < 14; i++) {
    const side = i < 7 ? 0 : 1;
    const bx = side ? W - 8 - (i - 7) * 13 : 8 + i * 13;
    const bh = 54 + ((i * 29) % 46);
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(bx, H);
    ctx.quadraticCurveTo(bx + (side ? -9 : 9), H - bh * 0.6, bx + (side ? -18 : 18), H - bh);
    ctx.stroke();
  }
}
function drawBoardwalk(ctx, W, H) {
  // Extruded boardwalk from the left bank.
  const deckY = H * 0.68, deckX = 0, deckW = W * 0.27;
  ctx.fillStyle = 'rgba(4,40,44,0.35)';
  ctx.beginPath(); ctx.ellipse(deckW * 0.5, deckY + 74, deckW * 0.55, 15, 0, 0, Math.PI * 2); ctx.fill();
  for (const px of [0.03, 0.13, 0.235]) {
    ctx.fillStyle = '#4a3220';
    ctx.fillRect(W * px, deckY + 12, 13, 86);
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.beginPath(); ctx.ellipse(W * px + 6, deckY + 98, 24, 5, 0, 0, Math.PI * 2); ctx.fill();
  }
  const topGrad = ctx.createLinearGradient(0, deckY - 8, 0, deckY + 16);
  topGrad.addColorStop(0, '#a97c50');
  topGrad.addColorStop(1, '#7a5636');
  ctx.fillStyle = topGrad;
  ctx.beginPath();
  ctx.moveTo(deckX, deckY);
  ctx.lineTo(deckW, deckY - 10);
  ctx.lineTo(deckW + 16, deckY + 8);
  ctx.lineTo(deckX, deckY + 18);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(60,38,20,0.55)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 7; i++) {
    const px = deckX + (deckW / 7) * i;
    ctx.beginPath(); ctx.moveTo(px, deckY - (i / 7) * 10 + 1); ctx.lineTo(px + 8, deckY + 17); ctx.stroke();
  }
  ctx.fillStyle = '#5d3f27';
  ctx.fillRect(deckX, deckY + 18, deckW + 16, 10);
  // Creel basket with the day's catch tails showing.
  const bx = W * 0.185, by = deckY - 34;
  ctx.fillStyle = '#8a6238';
  ctx.beginPath();
  ctx.moveTo(bx, by); ctx.lineTo(bx + 54, by); ctx.lineTo(bx + 47, by + 38); ctx.lineTo(bx + 7, by + 38);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(60,38,20,0.6)'; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(bx + 3, by + 8 + i * 9); ctx.lineTo(bx + 51, by + 8 + i * 9); ctx.stroke(); }
  ctx.fillStyle = '#2a9d8f';
  ctx.beginPath();
  ctx.moveTo(bx + 16, by + 2); ctx.lineTo(bx + 6, by - 17); ctx.lineTo(bx + 26, by - 13);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e9a13b';
  ctx.beginPath();
  ctx.moveTo(bx + 38, by + 2); ctx.lineTo(bx + 31, by - 15); ctx.lineTo(bx + 48, by - 10);
  ctx.closePath(); ctx.fill();
  return { deckY, deckW };
}
function drawAngler(ctx, W, H, bend, t) {
  // Volumetric angler leaning back against the fish, rod bent hard.
  const ax = W * 0.135, ay = H * 0.665;
  ctx.fillStyle = 'rgba(4,40,44,0.4)';
  ctx.beginPath(); ctx.ellipse(ax + 8, ay + 6, 52, 9, 0, 0, Math.PI * 2); ctx.fill();
  const lean = bend * 0.16;
  ctx.save();
  ctx.translate(ax, ay);
  ctx.rotate(-lean);
  // Legs braced, boots.
  ctx.strokeStyle = '#334155'; ctx.lineWidth = 15; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -58); ctx.lineTo(-20, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -58); ctx.lineTo(26, -4); ctx.stroke();
  ctx.fillStyle = '#1f2937';
  ctx.fillRect(-34, -9, 26, 9); ctx.fillRect(16, -9, 28, 9);
  // Coat as a shaded cylinder with a sash.
  const coat = ctx.createLinearGradient(-24, 0, 24, 0);
  coat.addColorStop(0, '#14532d'); coat.addColorStop(0.5, '#1d7a4f'); coat.addColorStop(1, '#0f3d24');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-22, -56);
  ctx.quadraticCurveTo(-26, -118, -13, -138);
  ctx.lineTo(17, -138);
  ctx.quadraticCurveTo(27, -110, 22, -56);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e63946';
  ctx.save(); ctx.translate(0, -104); ctx.rotate(0.5); ctx.fillRect(-30, -7, 60, 13); ctx.restore();
  // Arms to the rod grip, reel circle.
  ctx.strokeStyle = '#1d7a4f'; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(12, -126); ctx.quadraticCurveTo(40, -112, 54, -92); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -118); ctx.quadraticCurveTo(30, -96, 44, -80); ctx.stroke();
  ctx.fillStyle = '#f2c29b';
  ctx.beginPath(); ctx.arc(55, -91, 8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(45, -79, 8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(50, -82, 11, 0, Math.PI * 2); ctx.stroke();
  // Head, hat with band, face in profile.
  ctx.fillStyle = '#f2c29b';
  ctx.beginPath(); ctx.arc(4, -156, 19, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#10222b';
  ctx.beginPath(); ctx.arc(13, -158, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(16,34,43,0.7)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(15, -148, 6, 0.2, 1.5); ctx.stroke();
  ctx.fillStyle = '#e9d8a6';
  ctx.beginPath(); ctx.ellipse(4, -170, 34, 8, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(4, -172, 19, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#e63946';
  ctx.fillRect(-15, -176, 38, 7);
  ctx.restore();
  // Rod: quadratic bent by load, tip returned for the line.
  const gripX = ax + 52, gripY = ay - 92;
  const tipX = ax + 210 - bend * 58, tipY = ay - 252 + bend * 74;
  ctx.strokeStyle = '#3c2817'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(gripX - 26, gripY + 22);
  ctx.quadraticCurveTo(ax + 150, ay - 238 + bend * 26, tipX, tipY);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,210,150,0.65)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(gripX - 24, gripY + 19);
  ctx.quadraticCurveTo(ax + 148, ay - 241 + bend * 26, tipX, tipY - 2);
  ctx.stroke();
  return { tipX, tipY, gripX, gripY };
}
function drawLine(ctx, tip, mouth, tension, marker) {
  // Taut line with a sag that vanishes as tension climbs.
  const sag = Math.max(2, 46 - tension * 0.55);
  const midX = (tip.x + mouth.x) / 2;
  const midY = (tip.y + mouth.y) / 2 + sag;
  ctx.strokeStyle = tension > 82 ? '#ff5964' : 'rgba(255,252,240,0.95)';
  ctx.lineWidth = tension > 82 ? 3.4 : 2.6;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo(midX, midY, mouth.x, mouth.y);
  ctx.stroke();
  if (marker === false) return;
  // Thread point marker where the line passes the root gap.
  ctx.fillStyle = '#ffe66d';
  ctx.beginPath(); ctx.arc(midX + (mouth.x - midX) * 0.42, midY + (mouth.y - midY) * 0.42, 5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(120,80,10,0.8)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(midX + (mouth.x - midX) * 0.42, midY + (mouth.y - midY) * 0.42, 9, 0, Math.PI * 2); ctx.stroke();
}
function grain(ctx, W, H) {
  // Deterministic painterly grain + vignette, same every render.
  let s = 1234567;
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  for (let i = 0; i < 700; i++) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const x = (s % 1000) / 1000 * W;
    s = (s * 1664525 + 1013904223) >>> 0;
    const y = (s % 1000) / 1000 * H;
    ctx.fillRect(x, y, 2, 2);
  }
  const vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(8,24,28,0.34)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);
}
if (typeof module !== 'undefined') module.exports = { rr, drawSky, drawWater, drawRoots, drawBoardwalk, drawAngler, drawLine, grain };
