// render.js — the salt-pan scene in 2.5D depth.
//
// Layered canvas painting, no assets, built like a diorama: gradient
// dawn sky, perspective salt pans converging on a vanishing point,
// a mangrove treeline, stilt huts and a bagan lift-net platform on
// the far shore, teal channel water in perspective bands that grow toward the
// viewer, an extruded sluice deck with top/front/side faces, and a
// foreground salt crust with reeds for parallax. The interface lives
// at the edges; the water owns the middle of the frame.

import { drawFish } from './fish-art.js';

export const W = 1280;
export const H = 720;
export const HORIZON = 318;
export const GATE = { x: 150, deckY: 486 };       // angler stands here
export const WATER = { x: 300, y: 360, w: 940, h: 320 }; // castable water

function seeded(n) {
  // Deterministic pseudo-random from an index, for flecks and grain.
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export class Renderer {
  constructor(ctx) {
    this.ctx = ctx;
    this.droplets = [];
    this.rings = [];
  }

  splash(x, y, count = 26, power = 1) {
    for (let i = 0; i < count; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.7;
      const v = (90 + Math.random() * 210) * power;
      this.droplets.push({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
        r: 1.8 + Math.random() * 3.6, life: 1.15 + Math.random() * 0.95,
      });
    }
    this.rings.push({ x, y, r: 8, alpha: 0.9 });
    this.rings.push({ x, y, r: 3, alpha: 0.7, delay: 0.16 });
  }

  tickFx(dt) {
    for (const d of this.droplets) {
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.vy += 520 * dt;
      d.life -= dt;
    }
    this.droplets = this.droplets.filter((d) => d.life > 0);
    for (const r of this.rings) {
      if (r.delay > 0) { r.delay -= dt; continue; }
      r.r += dt * 120;
      r.alpha -= dt * 0.75;
    }
    this.rings = this.rings.filter((r) => r.alpha > 0);
  }

  draw(view) {
    const { ctx } = this;
    const pal = view.palette;
    this.sky(pal, view.time);
    this.farBank(pal, view.time);
    this.water(pal, view.time);
    this.gate(view);
    if (view.targetRing) this.targetRing(view.targetRing, view.time);
    if (view.fish) this.fightFish(view);
    if (view.bobber) this.bobber(view);
    if (view.lineTo) this.line(view);
    this.angler(view);
    this.fx();
    this.foreground(view.time);
    this.vignette();
  }

  sky(pal, time) {
    const { ctx } = this;
    const grad = ctx.createLinearGradient(0, 0, 0, HORIZON + 30);
    grad.addColorStop(0, pal.sky[0]);
    grad.addColorStop(0.62, pal.sky[1]);
    grad.addColorStop(1, pal.sky[2]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, HORIZON + 30);
    // Sun: low disc with a soft halo, climbing across the shift.
    const sunX = 880;
    const sunY = HORIZON - 26 - pal.sun * 190;
    const halo = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 210);
    halo.addColorStop(0, 'rgba(255,236,190,0.95)');
    halo.addColorStop(0.25, 'rgba(255,214,150,0.45)');
    halo.addColorStop(1, 'rgba(255,214,150,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(sunX - 220, sunY - 220, 440, 440);
    // Sun as a sphere: bright core upper-left, warm limb below.
    const sunGrad = ctx.createRadialGradient(sunX - 12, sunY - 14, 4, sunX, sunY, 38);
    sunGrad.addColorStop(0, '#fffdf2');
    sunGrad.addColorStop(0.55, '#fff3d0');
    sunGrad.addColorStop(1, '#f7c98a');
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
    ctx.fill();
    // Dawn cloud bands, long and thin, each with a shadow underside so
    // they float in front of the sky instead of painting on it.
    for (let i = 0; i < 6; i++) {
      const y = 52 + i * 40 + seeded(i) * 14;
      const x = ((seeded(i + 40) * 1400 + time * (4 + i)) % 1500) - 120;
      const w = 170 + seeded(i + 9) * 150;
      const hgt = 5.5 + seeded(i + 3) * 4.5;
      ctx.fillStyle = 'rgba(196,130,140,0.28)';
      ctx.beginPath();
      ctx.ellipse(x + 6, y + hgt * 0.9, w, hgt, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,240,225,0.40)';
      ctx.beginPath();
      ctx.ellipse(x, y, w, hgt, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,252,244,0.35)';
      ctx.beginPath();
      ctx.ellipse(x - w * 0.18, y - hgt * 0.55, w * 0.55, hgt * 0.6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Two distant birds, because dawn.
    ctx.strokeStyle = 'rgba(60,70,90,0.65)';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 3; i++) {
      const bx = 300 + i * 90 + Math.sin(time * 0.3 + i) * 12;
      const by = 96 + i * 26 + Math.cos(time * 0.8 + i * 2) * 4;
      const flap = Math.sin(time * 5 + i * 2.1) * 5;
      ctx.beginPath();
      ctx.moveTo(bx - 13, by + flap);
      ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
      ctx.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap);
      ctx.stroke();
    }
  }

  farBank(pal, time) {
    const { ctx } = this;
    // Perspective salt pans: levee lines converge on a vanishing point
    // behind the sun, pan rows grow toward the viewer. This is the
    // depth cue that turns the backdrop into a place.
    const vpX = 800;
    const vpY = HORIZON - 4;
    const panTop = HORIZON - 2;
    const panBot = HORIZON + 30;
    ctx.fillStyle = pal.flat;
    ctx.fillRect(0, panTop, W, panBot - panTop);
    const rows = [0, 0.18, 0.42, 0.72, 1];
    for (let r = 0; r < rows.length - 1; r++) {
      const y0 = panTop + (panBot - panTop) * rows[r];
      const y1 = panTop + (panBot - panTop) * rows[r + 1];
      for (let c = -6; c < 7; c++) {
        const spread = (y) => vpX + c * 150 * (0.25 + ((y - vpY) / 90));
        const x0a = spread(y0); const x0b = vpX + (c + 1) * 150 * (0.25 + ((y0 - vpY) / 90));
        const x1a = spread(y1); const x1b = vpX + (c + 1) * 150 * (0.25 + ((y1 - vpY) / 90));
        ctx.fillStyle = (r + c) % 2 === 0 ? 'rgba(255,246,236,0.20)' : 'rgba(190,110,125,0.20)';
        ctx.beginPath();
        ctx.moveTo(x0a, y0); ctx.lineTo(x0b, y0); ctx.lineTo(x1b, y1); ctx.lineTo(x1a, y1);
        ctx.closePath(); ctx.fill();
      }
    }
    ctx.strokeStyle = 'rgba(255,248,236,0.55)';
    ctx.lineWidth = 1.6;
    for (let c = -6; c <= 7; c++) {
      ctx.beginPath();
      ctx.moveTo(vpX + c * 38, vpY);
      ctx.lineTo(vpX + c * 150 * 0.62, panBot);
      ctx.stroke();
    }
    // Coastal far shore: open sea band, mangrove treeline, stilt
    // huts and a bagan lift-net — this is a tambak coast, not desert.
    const seaGrad = ctx.createLinearGradient(0, HORIZON - 26, 0, HORIZON + 16);
    seaGrad.addColorStop(0, '#7fc4bd'); seaGrad.addColorStop(1, '#2e8f96');
    ctx.fillStyle = seaGrad;
    ctx.fillRect(0, HORIZON - 24, W, 34);
    ctx.strokeStyle = 'rgba(255,248,230,0.55)'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 26; i++) {
      const wx = seeded(i + 90) * W, wy = HORIZON - 18 + seeded(i + 120) * 22;
      ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + 16 + seeded(i) * 26, wy); ctx.stroke();
    }
    // Mangrove canopy: overlapping dark-green crowns on root stilts.
    for (let i = 0; i < 34; i++) {
      const mx = 210 + i * 31 + seeded(i + 7) * 14;
      if (mx > 700 && mx < 980) continue; // gap for sun + bagan
      const mh = 26 + seeded(i + 21) * 30, my = HORIZON - 8;
      ctx.strokeStyle = 'rgba(74,58,44,0.85)'; ctx.lineWidth = 2.4;
      for (const dx of [-7, 0, 7]) {
        ctx.beginPath(); ctx.moveTo(mx + dx, my + 8); ctx.lineTo(mx + dx * 0.4, my - mh * 0.45); ctx.stroke();
      }
      ctx.fillStyle = i % 3 ? 'rgba(38,92,72,0.92)' : 'rgba(52,112,80,0.92)';
      ctx.beginPath(); ctx.ellipse(mx, my - mh * 0.72, 24 + seeded(i) * 12, mh * 0.42, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(120,180,120,0.35)';
      ctx.beginPath(); ctx.ellipse(mx - 8, my - mh * 0.88, 13, mh * 0.2, 0, 0, Math.PI * 2); ctx.fill();
    }
    // Tambak bunds: low earthen levees with sluice gaps + pink brine
    // rectangles read as salt ponds, never dunes.
    for (const [bx, bw, tone] of [[300,190,'rgba(244,160,170,0.75)'],[520,150,'rgba(140,210,200,0.75)'],[985,210,'rgba(244,180,160,0.75)']]) {
      ctx.fillStyle = tone;
      ctx.beginPath();
      ctx.moveTo(bx, HORIZON + 26); ctx.lineTo(bx + 26, HORIZON + 6);
      ctx.lineTo(bx + bw - 26, HORIZON + 6); ctx.lineTo(bx + bw, HORIZON + 26);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#7a5c42'; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = '#5d4630'; ctx.fillRect(bx + bw / 2 - 4, HORIZON + 12, 8, 15);
      // low rounded salt heaps under tarps, small and squat
      for (const hx of [bx + 42, bx + bw - 52]) {
        ctx.fillStyle = '#fdf6ec';
        ctx.beginPath(); ctx.ellipse(hx, HORIZON + 18, 20, 7, 0, Math.PI, 0); ctx.fill();
        ctx.fillStyle = 'rgba(70,130,140,0.8)';
        ctx.beginPath(); ctx.ellipse(hx + 8, HORIZON + 16, 11, 5, 0, Math.PI, 0); ctx.fill();
      }
    }
    this.stiltHut(392, HORIZON + 10, 1);
    this.stiltHut(1086, HORIZON + 12, 0.82);
    this.bagan(880, HORIZON + 16, time);
    this.boat(648, HORIZON + 2, time);
    this.boat(1188, HORIZON - 2, time + 2);
    // Sluice posts marching into the distance on the left bank, each
    // smaller and paler — aerial perspective.
    for (let i = 0; i < 5; i++) {
      const x = 330 + i * 46;
      const hgt = 44 - i * 5;
      ctx.fillStyle = `rgba(107,74,53,${1 - i * 0.13})`;
      ctx.fillRect(x, HORIZON + 16 - hgt, 7, hgt);
      ctx.fillRect(x - 5, HORIZON + 16 - hgt, 17, 6);
      ctx.fillStyle = 'rgba(255,214,150,0.5)';
      ctx.fillRect(x, HORIZON + 16 - hgt, 2, hgt);
    }
  }

  stiltHut(x, baseY, k) {
    const { ctx } = this;
    ctx.strokeStyle = '#5d4630'; ctx.lineWidth = 4 * k;
    for (const dx of [-26, -9, 9, 26]) {
      ctx.beginPath(); ctx.moveTo(x + dx * k, baseY); ctx.lineTo(x + dx * 0.8 * k, baseY - 34 * k); ctx.stroke();
    }
    ctx.fillStyle = '#8a6a4a'; ctx.fillRect(x - 34 * k, baseY - 62 * k, 68 * k, 30 * k);
    ctx.fillStyle = '#6e5138'; ctx.fillRect(x + 14 * k, baseY - 62 * k, 20 * k, 30 * k);
    ctx.fillStyle = '#3d2c20'; ctx.fillRect(x - 8 * k, baseY - 54 * k, 15 * k, 22 * k);
    ctx.fillStyle = '#ffd9a0'; ctx.fillRect(x - 26 * k, baseY - 54 * k, 11 * k, 11 * k);
    // thatch roof, wide and low
    ctx.fillStyle = '#b98a52';
    ctx.beginPath();
    ctx.moveTo(x - 46 * k, baseY - 60 * k); ctx.lineTo(x, baseY - 88 * k);
    ctx.lineTo(x + 46 * k, baseY - 60 * k); ctx.lineTo(x + 34 * k, baseY - 54 * k);
    ctx.lineTo(x - 34 * k, baseY - 54 * k); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(120,84,44,0.7)'; ctx.lineWidth = 1.6;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath(); ctx.moveTo(x + i * 11 * k, baseY - 62 * k);
      ctx.lineTo(x + i * 4 * k, baseY - 84 * k); ctx.stroke();
    }
  }

  bagan(x, baseY, time) {
    const { ctx } = this;
    // Bagan lift-net platform: bamboo poles, cross beams, hanging net.
    ctx.strokeStyle = '#6e5138'; ctx.lineWidth = 4;
    for (const dx of [-52, -18, 18, 52]) {
      ctx.beginPath(); ctx.moveTo(x + dx, baseY + 6); ctx.lineTo(x + dx * 0.82, baseY - 78); ctx.stroke();
    }
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x - 62, baseY - 78); ctx.lineTo(x + 62, baseY - 78); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 62, baseY - 78); ctx.lineTo(x, baseY - 112); ctx.lineTo(x + 62, baseY - 78); ctx.stroke();
    // net curtain with mesh
    ctx.fillStyle = 'rgba(240,248,240,0.20)';
    ctx.fillRect(x - 46, baseY - 76, 92, 52);
    ctx.strokeStyle = 'rgba(255,248,230,0.55)'; ctx.lineWidth = 1.1;
    for (let i = 0; i <= 8; i++) {
      ctx.beginPath(); ctx.moveTo(x - 46 + i * 11.5, baseY - 76); ctx.lineTo(x - 46 + i * 11.5, baseY - 24); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - 46, baseY - 76 + i * 6.5); ctx.lineTo(x + 46, baseY - 76 + i * 6.5); ctx.stroke();
    }
    // lamp glow + hut box on platform
    const glow = ctx.createRadialGradient(x, baseY - 96, 2, x, baseY - 96, 34);
    glow.addColorStop(0, 'rgba(255,224,150,0.95)'); glow.addColorStop(1, 'rgba(255,224,150,0)');
    ctx.fillStyle = glow; ctx.fillRect(x - 36, baseY - 132, 72, 72);
    ctx.fillStyle = '#fff3d0'; ctx.beginPath(); ctx.arc(x, baseY - 96, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7a5c42'; ctx.fillRect(x - 58, baseY - 92, 30, 16);
  }

  boat(x, y, time) {
    const { ctx } = this;
    const bob = Math.sin(time * 1.4 + x) * 1.6;
    ctx.fillStyle = '#7a4a34';
    ctx.beginPath();
    ctx.moveTo(x - 34, y + bob); ctx.lineTo(x + 34, y + bob);
    ctx.lineTo(x + 22, y + 10 + bob); ctx.lineTo(x - 22, y + 10 + bob);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5d4630'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, y + bob); ctx.lineTo(x, y - 44 + bob); ctx.stroke();
    ctx.fillStyle = 'rgba(255,248,230,0.92)';
    ctx.beginPath();
    ctx.moveTo(x + 2, y - 42 + bob); ctx.lineTo(x + 2, y - 4 + bob); ctx.lineTo(x + 26, y - 4 + bob);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(217,79,106,0.85)';
    ctx.beginPath();
    ctx.moveTo(x - 2, y - 36 + bob); ctx.lineTo(x - 2, y - 4 + bob); ctx.lineTo(x - 20, y - 4 + bob);
    ctx.closePath(); ctx.fill();
  }

  water(pal, time) {
    const { ctx } = this;
    const top = HORIZON + 18;
    const grad = ctx.createLinearGradient(0, top, 0, H);
    grad.addColorStop(0, pal.water[0]);
    grad.addColorStop(0.45, pal.water[1]);
    grad.addColorStop(1, pal.water[2]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, top, W, H - top);
    // Perspective current bands: thin and tight at the horizon, tall
    // and wide in the foreground, sliding toward the gate. The growth
    // rate IS the depth.
    const bandEdges = [0, 0.05, 0.12, 0.22, 0.36, 0.54, 0.76, 1];
    for (let band = 0; band < bandEdges.length - 1; band++) {
      const y = top + (H - top) * bandEdges[band];
      const y2 = top + (H - top) * bandEdges[band + 1];
      ctx.fillStyle = band % 2 ? 'rgba(255,255,255,0.055)' : 'rgba(10,50,60,0.11)';
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= W; x += 64) {
        ctx.lineTo(x, y + Math.sin(x * 0.012 + time * 0.9 + band * 1.7) * (2 + band));
      }
      ctx.lineTo(W, y2);
      ctx.lineTo(0, y2);
      ctx.closePath();
      ctx.fill();
      // Lit lip on each band edge, thicker as it nears the viewer.
      ctx.strokeStyle = `rgba(220,245,240,${0.05 + band * 0.02})`;
      ctx.lineWidth = 1 + band * 0.55;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 64) {
        const yy = y + Math.sin(x * 0.012 + time * 0.9 + band * 1.7) * (2 + band);
        if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
    // Converging current streaks running to the vanishing point.
    ctx.strokeStyle = 'rgba(220,245,240,0.05)';
    for (let i = -5; i <= 5; i++) {
      ctx.lineWidth = 1 + Math.abs(i) * 0.22;
      ctx.beginPath();
      ctx.moveTo(800 + i * 46, top + 4);
      ctx.lineTo(800 + i * 210, H);
      ctx.stroke();
    }
    // Sun reflection column: a trapezoid widening toward the viewer.
    const refl = ctx.createLinearGradient(0, top, 0, H);
    refl.addColorStop(0, 'rgba(255,226,160,0.30)');
    refl.addColorStop(1, 'rgba(255,226,160,0.05)');
    ctx.fillStyle = refl;
    ctx.beginPath();
    ctx.moveTo(848, top);
    ctx.lineTo(912, top);
    ctx.lineTo(1010, H);
    ctx.lineTo(750, H);
    ctx.closePath();
    ctx.fill();
    // Underwater fish shadows cruising the mid-depth — life below the
    // surface plane, smaller and paler with distance.
    for (let i = 0; i < 4; i++) {
      const depth = 0.25 + i * 0.2;
      const fx = ((seeded(i + 900) * 1500 + time * (14 + i * 7)) % 1500) - 110;
      const fy = top + 46 + depth * (H - top - 120);
      const len = 44 + depth * 92;
      ctx.fillStyle = `rgba(10,46,56,${0.10 + depth * 0.10})`;
      ctx.beginPath();
      ctx.ellipse(fx, fy, len / 2, len * 0.16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(fx - len / 2, fy);
      ctx.lineTo(fx - len * 0.72, fy - len * 0.17);
      ctx.lineTo(fx - len * 0.72, fy + len * 0.17);
      ctx.closePath();
      ctx.fill();
    }
    // Sun glitter path under the sun.
    for (let i = 0; i < 90; i++) {
      const fy = top + 14 + seeded(i + 200) * (H - top - 30);
      const spread = 30 + (fy - top) * 0.55;
      const fx = 880 + (seeded(i + 300) - 0.5) * spread * 2 +
        Math.sin(time * 2.2 + i * 1.7) * 9;
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(time * 1.8 + i * 2.3));
      ctx.fillStyle = `rgba(255,226,160,${0.5 * tw})`;
      ctx.beginPath();
      ctx.ellipse(fx, fy, 7 + seeded(i) * 16, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // General light flecks across the channel.
    ctx.fillStyle = 'rgba(220,245,240,0.35)';
    for (let i = 0; i < 70; i++) {
      const fx = (seeded(i + 500) * W + time * (10 + seeded(i) * 22)) % W;
      const fy = top + 20 + seeded(i + 600) * (H - top - 44);
      ctx.beginPath();
      ctx.ellipse(fx, fy, 5 + seeded(i + 7) * 11, 1.8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Pink flat foreground corners frame the channel.
    ctx.fillStyle = pal.flat;
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, H - 58);
    ctx.quadraticCurveTo(210, H - 92, 420, H);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(W, H);
    ctx.lineTo(W, H - 44);
    ctx.quadraticCurveTo(W - 240, H - 80, W - 470, H);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    for (let i = 0; i < 46; i++) {
      const onLeft = i % 2 === 0;
      const fx = onLeft ? seeded(i + 700) * 300 : W - seeded(i + 700) * 340;
      const fy = H - 8 - seeded(i + 800) * 46;
      ctx.fillRect(fx, fy, 3.5, 2);
    }
  }

  gate(view) {
    const { ctx } = this;
    const { x, deckY } = GATE;
    // Gate frame: two posts, crossbeam, the big hand wheel. Every
    // timber gets a dawn highlight on its left edge and a shaded right
    // edge, so the frame reads as beams with thickness.
    ctx.fillStyle = '#5d4230';
    ctx.fillRect(x - 118, deckY - 196, 16, 300);
    ctx.fillRect(x + 96, deckY - 196, 16, 300);
    ctx.fillRect(x - 130, deckY - 208, 254, 16);
    ctx.fillStyle = 'rgba(255,214,150,0.45)';
    ctx.fillRect(x - 118, deckY - 196, 3.5, 300);
    ctx.fillRect(x + 96, deckY - 196, 3.5, 300);
    ctx.fillRect(x - 130, deckY - 208, 254, 3.5);
    ctx.fillStyle = 'rgba(30,20,14,0.45)';
    ctx.fillRect(x - 106, deckY - 196, 4, 300);
    ctx.fillRect(x + 108, deckY - 196, 4, 300);
    for (let i = 0; i < 6; i++) {
      const bx = x - 104 + i * 36;
      const boardGrad = ctx.createLinearGradient(bx, 0, bx + 26, 0);
      boardGrad.addColorStop(0, '#7d5a40');
      boardGrad.addColorStop(0.5, '#6b4a35');
      boardGrad.addColorStop(1, '#523a29');
      ctx.fillStyle = boardGrad;
      ctx.fillRect(bx, deckY - 188, 26, 150);
    }
    // Water rushing under the gate boards.
    ctx.fillStyle = 'rgba(220,245,240,0.5)';
    for (let i = 0; i < 12; i++) {
      const fx = x - 100 + ((i * 37 + view.time * 130) % 210);
      ctx.beginPath();
      ctx.ellipse(fx, deckY + 66 + (i % 3) * 13, 15, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Hand wheel.
    ctx.save();
    ctx.translate(x - 104, deckY - 118);
    ctx.rotate(view.wheelAngle ?? 0.4);
    ctx.strokeStyle = '#4e3626';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(0, 0, 42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 6;
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -42);
      ctx.stroke();
    }
    ctx.restore();
    // Deck as an extruded slab: sunlit top face in perspective, dark
    // front face, shaded side face. Plank grooves converge so the
    // platform has real depth under the angler's boots.
    ctx.fillStyle = 'rgba(10,46,56,0.35)'; // cast shadow on the water
    ctx.beginPath();
    ctx.ellipse(x + 26, deckY + 58, 196, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5d4230'; // side face
    ctx.beginPath();
    ctx.moveTo(x + 160, deckY - 14);
    ctx.lineTo(x + 186, deckY - 30);
    ctx.lineTo(x + 186, deckY - 8);
    ctx.lineTo(x + 160, deckY + 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#4e3626'; // front face
    ctx.fillRect(x - 150, deckY, 310, 16);
    ctx.fillStyle = 'rgba(255,214,150,0.35)';
    ctx.fillRect(x - 150, deckY, 310, 3);
    const deckGrad = ctx.createLinearGradient(0, deckY - 34, 0, deckY);
    deckGrad.addColorStop(0, '#9a7856');
    deckGrad.addColorStop(1, '#7a5a40');
    ctx.fillStyle = deckGrad; // top face, receding to the gate
    ctx.beginPath();
    ctx.moveTo(x - 150, deckY);
    ctx.lineTo(x - 124, deckY - 30);
    ctx.lineTo(x + 186, deckY - 30);
    ctx.lineTo(x + 160, deckY);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(62,44,32,0.55)';
    ctx.lineWidth = 2;
    for (let i = 0; i <= 8; i++) { // converging plank grooves
      const fx = x - 150 + i * 39;
      const bx = x - 124 + i * 39;
      ctx.beginPath();
      ctx.moveTo(fx, deckY);
      ctx.lineTo(bx, deckY - 30);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,214,150,0.30)';
    ctx.beginPath();
    ctx.moveTo(x - 137, deckY - 15);
    ctx.lineTo(x + 173, deckY - 15);
    ctx.stroke();
    ctx.fillStyle = '#4e3626';
    ctx.fillRect(x - 138, deckY + 16, 14, 118);
    ctx.fillRect(x + 128, deckY + 16, 14, 118);
    ctx.fillStyle = 'rgba(255,214,150,0.4)';
    ctx.fillRect(x - 138, deckY + 16, 3, 118);
    ctx.fillRect(x + 128, deckY + 16, 3, 118);
    // Bucket with the day's catch: tapered cylinder, rim ellipse with
    // water inside, highlight down one side.
    ctx.fillStyle = 'rgba(30,30,40,0.30)';
    ctx.beginPath();
    ctx.ellipse(x + 120, deckY - 2, 30, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    const bucketGrad = ctx.createLinearGradient(x + 92, 0, x + 140, 0);
    bucketGrad.addColorStop(0, '#35a39b');
    bucketGrad.addColorStop(0.45, '#2a6b70');
    bucketGrad.addColorStop(1, '#1d4c52');
    ctx.fillStyle = bucketGrad;
    ctx.beginPath();
    ctx.moveTo(x + 92, deckY - 36);
    ctx.lineTo(x + 140, deckY - 36);
    ctx.lineTo(x + 134, deckY - 2);
    ctx.lineTo(x + 98, deckY - 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1d4c52';
    ctx.beginPath();
    ctx.ellipse(x + 116, deckY - 36, 24, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7fd4c8';
    ctx.beginPath();
    ctx.ellipse(x + 116, deckY - 36, 19, 4.6, 0, 0, Math.PI * 2);
    ctx.fill();
    if (view.bucketFish) {
      drawFish(ctx, view.bucketFish, x + 116, deckY - 42, 52, { angle: -0.5, bend: 0.4 });
    }
  }

  angler(view) {
    const { ctx } = this;
    const x = GATE.x;
    const deckY = GATE.deckY;
    const lean = view.lean ?? 0;         // -1 back, 1 into the fight
    const rodBend = view.rodBend ?? 0;   // 0 straight, 1 fully loaded
    const hipY = deckY - 86;
    const shoulderX = x + lean * 16;
    const shoulderY = deckY - 148;
    // Cast shadow pooling on the deck boards under the boots.
    ctx.fillStyle = 'rgba(30,24,20,0.38)';
    ctx.beginPath();
    ctx.ellipse(x + 16, deckY - 4, 58, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    // Legs in waders, braced — dark cylinder with a lit front edge.
    ctx.strokeStyle = '#2a3a42';
    ctx.lineWidth = 19;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 4, hipY);
    ctx.lineTo(x - 26, deckY - 6);
    ctx.moveTo(x + 8, hipY);
    ctx.lineTo(x + 34, deckY - 6);
    ctx.stroke();
    ctx.strokeStyle = '#41565f';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(x - 8, hipY);
    ctx.lineTo(x - 29, deckY - 8);
    ctx.moveTo(x + 4, hipY);
    ctx.lineTo(x + 30, deckY - 8);
    ctx.stroke();
    // Boots planted on the boards.
    ctx.fillStyle = '#26343a';
    ctx.beginPath();
    ctx.ellipse(x - 24, deckY - 4, 17, 7, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 38, deckY - 4, 17, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    // Coat: deep teal cylinder shading, rose scarf, dawn rim light.
    const coatGrad = ctx.createLinearGradient(shoulderX - 34, 0, shoulderX + 28, 0);
    coatGrad.addColorStop(0, '#2a737a');
    coatGrad.addColorStop(0.45, '#1f5a60');
    coatGrad.addColorStop(1, '#143f45');
    ctx.fillStyle = coatGrad;
    ctx.beginPath();
    ctx.moveTo(shoulderX - 24, shoulderY);
    ctx.quadraticCurveTo(shoulderX + 26, shoulderY + 6, shoulderX + 20, hipY + 16);
    ctx.lineTo(shoulderX - 26, hipY + 20);
    ctx.quadraticCurveTo(shoulderX - 34, shoulderY + 40, shoulderX - 24, shoulderY);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,214,150,0.8)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(shoulderX - 26, shoulderY + 4);
    ctx.quadraticCurveTo(shoulderX - 34, shoulderY + 44, shoulderX - 26, hipY + 16);
    ctx.stroke();
    // Head as a lit sphere under a wide salt-worker hat with a shaded
    // brim underside and a domed crown.
    const headGrad = ctx.createRadialGradient(
      shoulderX, shoulderY - 32, 3, shoulderX + 6, shoulderY - 24, 20);
    headGrad.addColorStop(0, '#f6cba4');
    headGrad.addColorStop(0.65, '#e8b48f');
    headGrad.addColorStop(1, '#c98f66');
    ctx.fillStyle = headGrad;
    ctx.beginPath();
    ctx.arc(shoulderX + 6, shoulderY - 24, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(120,80,50,0.55)'; // brim underside shadow
    ctx.beginPath();
    ctx.ellipse(shoulderX + 7, shoulderY - 31, 34, 8, -0.08, 0, Math.PI);
    ctx.fill();
    const hatGrad = ctx.createLinearGradient(shoulderX - 28, 0, shoulderX + 40, 0);
    hatGrad.addColorStop(0, '#fbf0d2');
    hatGrad.addColorStop(0.6, '#f4e2bc');
    hatGrad.addColorStop(1, '#d9bd8a');
    ctx.fillStyle = hatGrad;
    ctx.beginPath();
    ctx.ellipse(shoulderX + 6, shoulderY - 34, 34, 8, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(shoulderX + 4, shoulderY - 42, 19, 13, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.ellipse(shoulderX - 4, shoulderY - 48, 9, 5, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d94f6a';
    ctx.fillRect(shoulderX - 14, shoulderY - 38, 38, 6);
    // Scarf tail in the dawn breeze.
    ctx.fillStyle = '#d94f6a';
    ctx.beginPath();
    const sway = Math.sin(view.time * 2.4) * 6;
    ctx.moveTo(shoulderX - 8, shoulderY - 2);
    ctx.quadraticCurveTo(shoulderX - 42, shoulderY + 8 + sway, shoulderX - 56, shoulderY + 30 + sway);
    ctx.quadraticCurveTo(shoulderX - 34, shoulderY + 26, shoulderX - 6, shoulderY + 16);
    ctx.closePath();
    ctx.fill();
    // Arms to the rod grip.
    const gripX = shoulderX + 52;
    const gripY = shoulderY + 34 - rodBend * 10;
    ctx.strokeStyle = '#1f5a60';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(shoulderX + 10, shoulderY + 14);
    ctx.quadraticCurveTo(shoulderX + 38, shoulderY + 34, gripX, gripY);
    ctx.stroke();
    ctx.strokeStyle = '#18504f';
    ctx.beginPath();
    ctx.moveTo(shoulderX + 2, shoulderY + 22);
    ctx.quadraticCurveTo(shoulderX + 30, shoulderY + 52, gripX - 16, gripY + 18);
    ctx.stroke();
    ctx.fillStyle = '#e8b48f';
    ctx.beginPath();
    ctx.arc(gripX, gripY, 8, 0, Math.PI * 2);
    ctx.arc(gripX - 16, gripY + 18, 8, 0, Math.PI * 2);
    ctx.fill();
    // Rod: quadratic curve, tip pulled toward the fish as bend grows.
    const rodLen = 300;
    const baseAngle = -0.72 + (view.rodAngle ?? 0);
    const tipX = gripX + Math.cos(baseAngle) * rodLen - rodBend * 120;
    const tipY = gripY + Math.sin(baseAngle) * rodLen + rodBend * 105;
    const midX = gripX + Math.cos(baseAngle) * rodLen * 0.55 - rodBend * 58;
    const midY = gripY + Math.sin(baseAngle) * rodLen * 0.55 + rodBend * 40;
    ctx.strokeStyle = '#4e3626';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(gripX - 34, gripY + 30);
    ctx.lineTo(gripX, gripY);
    ctx.stroke();
    ctx.strokeStyle = '#7a4e2b';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(gripX, gripY);
    ctx.quadraticCurveTo(midX, midY, tipX, tipY);
    ctx.stroke();
    // Reel drum under the grip.
    ctx.fillStyle = '#c9a86a';
    ctx.beginPath();
    ctx.arc(gripX - 8, gripY + 20, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a6f3d';
    ctx.beginPath();
    ctx.arc(gripX - 8, gripY + 20, 5, 0, Math.PI * 2);
    ctx.fill();
    view.rodTip = { x: tipX, y: tipY };
  }

  line(view) {
    const { ctx } = this;
    const tip = view.rodTipPrev || { x: GATE.x + 250, y: 200 };
    const to = view.lineTo;
    const taut = view.lineTaut ?? 0.5;
    const sag = (1 - taut) * 90;
    const midX = (tip.x + to.x) / 2;
    const midY = (tip.y + to.y) / 2 + sag;
    ctx.strokeStyle = taut > 0.75 ? 'rgba(255,250,235,0.95)' : 'rgba(255,250,235,0.7)';
    ctx.lineWidth = taut > 0.75 ? 2.6 : 1.8;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(midX, midY, to.x, to.y);
    ctx.stroke();
    if (taut > 0.8) {
      // Strain shimmer on a loaded line.
      ctx.strokeStyle = 'rgba(255,214,150,0.5)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(tip.x, tip.y + 2);
      ctx.quadraticCurveTo(midX, midY + 3, to.x, to.y + 2);
      ctx.stroke();
    }
  }

  bobber(view) {
    const { ctx } = this;
    const b = view.bobber;
    const dip = view.bobberDip ?? 0;
    const y = b.y + Math.sin(view.time * 2.6) * 2.4 + dip * 13;
    // Ripple rings under the bobber.
    for (const r of view.ripples || []) {
      ctx.strokeStyle = `rgba(230,250,245,${r.alpha * 0.8})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(r.x, r.y + 4, r.r, r.r * 0.32, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (dip < 0.95) {
      // Bobber as a glossy sphere, red cap over cream belly.
      const bobGrad = ctx.createRadialGradient(b.x - 4, y - 5, 2, b.x, y, 12);
      bobGrad.addColorStop(0, '#fffaf0');
      bobGrad.addColorStop(0.7, '#f4ead2');
      bobGrad.addColorStop(1, '#cbbfa8');
      ctx.fillStyle = bobGrad;
      ctx.beginPath();
      ctx.arc(b.x, y, 10, 0, Math.PI * 2);
      ctx.fill();
      const capGrad = ctx.createRadialGradient(b.x - 4, y - 7, 2, b.x, y, 12);
      capGrad.addColorStop(0, '#f07a63');
      capGrad.addColorStop(1, '#b83a2a');
      ctx.fillStyle = capGrad;
      ctx.beginPath();
      ctx.arc(b.x, y, 10, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath();
      ctx.arc(b.x - 4, y - 5, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(b.x - 1.6, y - 24, 3.2, 15);
      ctx.fillStyle = '#e8a33d';
      ctx.beginPath();
      ctx.arc(b.x, y - 26, 4.4, 0, Math.PI * 2);
      ctx.fill();
    }
    if (view.biteMark) {
      // The BITE burst: a fat exclamation the whole frame can read.
      const s = 1 + Math.sin(view.time * 14) * 0.08;
      ctx.save();
      ctx.translate(b.x, y - 64);
      ctx.scale(s, s);
      ctx.fillStyle = '#d94f3d';
      ctx.strokeStyle = '#fff8ec';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-11, -34);
      ctx.lineTo(11, -34);
      ctx.lineTo(6, 12);
      ctx.lineTo(-6, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 26, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  targetRing(ring, time) {
    const { ctx } = this;
    const pulse = 1 + Math.sin(time * 4) * 0.05;
    ctx.strokeStyle = ring.gold ? '#e8a33d' : 'rgba(255,248,236,0.85)';
    ctx.lineWidth = 3.4;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.ellipse(ring.x, ring.y, 82 * pulse, 27 * pulse, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(255,248,236,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(ring.x, ring.y, 48 * pulse, 16 * pulse, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  fightFish(view) {
    const { ctx } = this;
    const f = view.fish;
    // Shadow and wake under the fish.
    ctx.fillStyle = 'rgba(10,50,60,0.35)';
    ctx.beginPath();
    ctx.ellipse(f.x, f.y + f.len * 0.16, f.len * 0.52, f.len * 0.13, 0, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 3; i++) {
      const rr = f.len * (0.42 + i * 0.20) + Math.sin(view.time * 3 + i) * 5;
      ctx.strokeStyle = `rgba(230,250,245,${0.75 - i * 0.2})`;
      ctx.lineWidth = 3 - i * 0.6;
      ctx.beginPath();
      ctx.ellipse(f.x, f.y + f.len * 0.14, rr, rr * 0.30, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Broken reflection directly under the fish, squashed and faded —
    // the surface plane the fish is breaking through.
    ctx.save();
    ctx.globalAlpha = 0.20;
    ctx.translate(f.x, f.y + f.len * 0.34);
    ctx.scale(1, -0.42);
    ctx.translate(-f.x, -f.y);
    drawFish(ctx, f.sp, f.x, f.y, f.len, {
      flip: f.flip ?? -1, angle: f.angle ?? 0, bend: f.bend ?? 0,
      openMouth: true,
    });
    ctx.restore();
    drawFish(ctx, f.sp, f.x, f.y, f.len, {
      flip: f.flip ?? -1, angle: f.angle ?? 0, bend: f.bend ?? 0,
      openMouth: true,
    });
    // Splash crown where the body exits the water: white foam teeth
    // and a foam collar, the payoff landing in the frame.
    const foamY = f.y + f.len * 0.15;
    ctx.fillStyle = 'rgba(245,253,250,0.9)';
    for (let i = 0; i < 11; i++) {
      const t = i / 10 - 0.5;
      const fx = f.x + t * f.len * 0.95;
      const fh = (14 + Math.sin(view.time * 7 + i * 1.9) * 6) * (1 - Math.abs(t) * 1.1);
      ctx.beginPath();
      ctx.moveTo(fx - 9, foamY + 6);
      ctx.quadraticCurveTo(fx, foamY - fh, fx + 9, foamY + 6);
      ctx.closePath();
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(245,253,250,0.75)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(f.x, foamY + 7, f.len * 0.52, f.len * 0.10, 0, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }

  fx() {
    const { ctx } = this;
    for (const r of this.rings) {
      if (r.delay > 0) continue;
      ctx.strokeStyle = `rgba(235,252,248,${Math.max(0, r.alpha)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, r.r, r.r * 0.32, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (const d of this.droplets) {
      // Each droplet a tiny sphere with its own highlight.
      const g = ctx.createRadialGradient(d.x - d.r * 0.35, d.y - d.r * 0.35, 0.5, d.x, d.y, d.r);
      g.addColorStop(0, 'rgba(255,255,255,0.98)');
      g.addColorStop(0.6, 'rgba(220,248,244,0.9)');
      g.addColorStop(1, 'rgba(140,210,205,0.75)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Foreground parallax plane: big salt-crust rocks and reed blades in
  // the bottom corners, darker and larger than anything behind them.
  // Kept to the corners so the layout stays lega and the fight owns
  // the middle of the frame.
  foreground(time) {
    const { ctx } = this;
    const rock = (x, y, w, hgt, tone) => {
      ctx.fillStyle = 'rgba(20,40,48,0.35)';
      ctx.beginPath();
      ctx.ellipse(x + w * 0.1, y + 6, w * 0.62, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = tone;
      ctx.beginPath();
      ctx.moveTo(x - w / 2, y);
      ctx.lineTo(x - w * 0.28, y - hgt);
      ctx.lineTo(x + w * 0.08, y - hgt * 1.12);
      ctx.lineTo(x + w / 2, y);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,246,236,0.85)';
      ctx.beginPath();
      ctx.moveTo(x - w * 0.28, y - hgt);
      ctx.lineTo(x + w * 0.08, y - hgt * 1.12);
      ctx.lineTo(x + w * 0.16, y - hgt * 0.55);
      ctx.lineTo(x - w * 0.10, y - hgt * 0.42);
      ctx.closePath();
      ctx.fill();
    };
    rock(52, H - 26, 190, 64, '#c98d97');
    rock(150, H - 18, 120, 40, '#b97d8a');
    rock(W - 46, H - 22, 210, 72, '#c98d97');
    rock(W - 158, H - 14, 116, 38, '#b97d8a');
    // Reed blades swaying in front of the lens, corner clusters only.
    ctx.lineCap = 'round';
    for (let i = 0; i < 14; i++) {
      const left = i < 7;
      const bx = left ? 8 + seeded(i + 1100) * 120 : W - 8 - seeded(i + 1100) * 120;
      const bh = 90 + seeded(i + 1200) * 110;
      const sway = Math.sin(time * 1.6 + i * 1.3) * 9;
      ctx.strokeStyle = i % 2 ? 'rgba(24,74,66,0.85)' : 'rgba(35,99,84,0.85)';
      ctx.lineWidth = 5 - (i % 3);
      ctx.beginPath();
      ctx.moveTo(bx, H);
      ctx.quadraticCurveTo(bx + sway * 0.4, H - bh * 0.6, bx + sway + (left ? 14 : -14), H - bh);
      ctx.stroke();
      if (i % 3 === 0) { // seed head
        ctx.fillStyle = 'rgba(122,78,43,0.9)';
        ctx.beginPath();
        ctx.ellipse(bx + sway + (left ? 14 : -14), H - bh - 8, 5, 15, sway * 0.02, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  vignette() {
    const { ctx } = this;
    const grad = ctx.createRadialGradient(W / 2, H / 2, H * 0.52, W / 2, H / 2, H * 0.98);
    grad.addColorStop(0, 'rgba(30,30,50,0)');
    grad.addColorStop(1, 'rgba(30,30,50,0.20)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
    // Painterly grain: seeded salt-dust speckle over the whole frame.
    for (let i = 0; i < 1100; i++) {
      const gx = seeded(i + 4000) * W;
      const gy = seeded(i + 5000) * H;
      ctx.fillStyle = i % 2 ? 'rgba(255,248,236,0.055)' : 'rgba(30,40,50,0.045)';
      ctx.fillRect(gx, gy, 1.7, 1.7);
    }
  }
}
