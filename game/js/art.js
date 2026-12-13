// Painterly canvas art: dawn sky, layered cloud-sea water, the airship
// deck, and every fish drawn from its species silhouette and palette.
import { ALTITUDES } from './data.js';

// Deterministic seeded rng so screenshots render identically every time.
export function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function ellipse(ctx, x, y, rx, ry, color, alpha = 1) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}
export function drawSky(ctx, W, H, alt, t) {
  const A = ALTITUDES[alt];
  const g = ctx.createLinearGradient(0, 0, 0, H * 0.62);
  g.addColorStop(0, A.sky[0]); g.addColorStop(0.55, A.sky[1]); g.addColorStop(1, A.sky[2]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // sun with layered glow
  const sx = W * 0.82, sy = H * 0.16;
  for (const [r, a] of [[150, 0.16], [105, 0.22], [68, 0.35]]) ellipse(ctx, sx, sy, r, r, '#fff3cf', a);
  ellipse(ctx, sx, sy, 44, 44, '#fff8e2', 0.95);
  // distant floating islets with tiny pines
  const R = rng(41 + alt);
  for (let i = 0; i < 5; i++) {
    const x = 90 + R() * (W - 180), y = 70 + R() * 190, w = 46 + R() * 90;
    ctx.save(); ctx.globalAlpha = 0.30 + R() * 0.18;
    ctx.fillStyle = '#5a7a8a';
    ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.quadraticCurveTo(x, y + w * 0.42, x + w / 2, y);
    ctx.quadraticCurveTo(x, y - 10, x - w / 2, y); ctx.fill();
    ctx.fillStyle = '#3f6a5a';
    for (let p = 0; p < 4; p++) {
      const px = x - w / 3 + p * (w / 4.5), ph = 12 + R() * 14;
      ctx.beginPath(); ctx.moveTo(px, y - ph); ctx.lineTo(px - 6, y); ctx.lineTo(px + 6, y); ctx.fill();
    }
    ctx.restore();
  }
  // drifting cloud banks (layered puffs, warm tops, cool bellies)
  for (let layer = 0; layer < 2; layer++) {
    const R2 = rng(100 + layer * 17 + alt);
    const baseY = 66 + layer * 118, drift = (t * (4 + layer * 3)) % (W + 420);
    for (let i = 0; i < 4; i++) {
      const cx = ((R2() * (W + 420) + drift) % (W + 420)) - 210;
      const cy = baseY + R2() * 46, s = 0.7 + R2() * 0.9;
      for (let p = 0; p < 7; p++) {
        const px = cx + (p - 3) * 44 * s, py = cy + Math.sin(p * 1.7) * 9 * s;
        ellipse(ctx, px, py + 8 * s, 52 * s, 15 * s, '#9db8c9', 0.22);
        ellipse(ctx, px, py, 52 * s, 17 * s, '#ffffff', 0.38 + layer * 0.08);
        ellipse(ctx, px - 12 * s, py - 8 * s, 32 * s, 12 * s, '#fff6e0', 0.5);
      }
    }
  }
}
// The cloud-sea: billowing cumulus mass, NOT ocean. Cream tops lit by the
// sun, lavender bellies, teal depth showing only in the gaps between puffs
// so the fish shadows still read against it.
function puffRow(ctx, W, y, scale, seed, t, alpha) {
  const R = rng(seed);
  for (let x = -140; x < W + 140; x += 118 * scale) {
    const cx = x + (R() - 0.5) * 46 * scale + Math.sin(t * 0.35 + seed + x * 0.01) * 7;
    const cy = y + (R() - 0.5) * 20 * scale;
    const rx = (96 + R() * 70) * scale, ry = rx * (0.30 + R() * 0.08);
    ellipse(ctx, cx, cy + ry * 0.5, rx * 0.92, ry * 0.85, '#9db4d4', alpha * 0.38); // lavender belly
    ellipse(ctx, cx, cy, rx, ry, '#fdf6e9', alpha);                     // cream body
    ellipse(ctx, cx - rx * 0.28, cy - ry * 0.42, rx * 0.55, ry * 0.62, '#ffffff', alpha * 0.95);
    ellipse(ctx, cx + rx * 0.34, cy - ry * 0.30, rx * 0.42, ry * 0.52, '#fff1d6', alpha * 0.8);
  }
}
export function drawSea(ctx, W, H, alt, t) {
  const A = ALTITUDES[alt], top = H * 0.52;
  const g = ctx.createLinearGradient(0, top, 0, H);
  g.addColorStop(0, A.sea[0]); g.addColorStop(1, A.sea[1]);
  ctx.fillStyle = g; ctx.fillRect(0, top + 6, W, H - top);
  // distant puff rows shrink toward the horizon, near rows swell
  puffRow(ctx, W, top + 26, 0.62, 11 + alt, t, 0.72);
  puffRow(ctx, W, top + 78, 0.88, 23 + alt, t, 0.80);
  puffRow(ctx, W, top + 140, 1.18, 37 + alt, t, 0.86);
  puffRow(ctx, W, top + 216, 1.55, 51 + alt, t, 0.90);
  // warm sun-kiss on the right-hand puffs
  const sg = ctx.createRadialGradient(W * 0.84, top + 30, 30, W * 0.84, top + 30, 460);
  sg.addColorStop(0, 'rgba(255,226,160,0.34)'); sg.addColorStop(1, 'rgba(255,226,160,0)');
  ctx.fillStyle = sg; ctx.fillRect(0, top, W, H - top);
  // mist where cloud-sea meets sky
  const mg = ctx.createLinearGradient(0, top - 30, 0, top + 40);
  mg.addColorStop(0, 'rgba(255,255,255,0)'); mg.addColorStop(0.55, 'rgba(255,252,240,0.8)');
  mg.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = mg; ctx.fillRect(0, top - 30, W, 70);
}
// Foreground cloud lip drawn OVER the fish: belly disappears into the
// cloud-sea, so the whale reads as surfacing through cloud, not pasted on.
export function drawCloudForeground(ctx, W, H, t) {
  puffRow(ctx, W, H - 8, 1.5, 97, t, 0.94);
  puffRow(ctx, W, H + 52, 1.9, 113, t, 0.98);
}
export function splash(ctx, x, y, scale, t) {
  // cloud burst, not water splash: puffs kicked up where the whale surfaces
  const R = rng(55);
  for (let i = 0; i < 22; i++) {
    const a = R() * Math.PI, d = (16 + R() * 150) * scale;
    const px = x + Math.cos(a) * d, py = y - Math.sin(a) * d * 0.30 - R() * 20 * scale;
    const r = (10 + R() * 26) * scale;
    ellipse(ctx, px, py + r * 0.4, r, r * 0.55, '#a9bedd', 0.5);
    ellipse(ctx, px, py, r, r * 0.58, '#fffaf0', 0.75 + R() * 0.25);
  }
  for (let ring = 0; ring < 2; ring++) {
    const r = (52 + ring * 52) * scale * (1 + Math.sin(t * 3 + ring) * 0.04);
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 4 - ring;
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.26, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  }
}
// The airship: striped balloon, rigging, wooden deck, harpoon winch, crew.
export function drawAirship(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 0.8) * 4); ctx.scale(s, s);
  // balloon with painted stripes and shading
  const bg = ctx.createLinearGradient(-150, -190, 150, -60);
  bg.addColorStop(0, '#c94f3d'); bg.addColorStop(0.5, '#e87a52'); bg.addColorStop(1, '#a83a2e');
  ctx.fillStyle = bg;
  ctx.beginPath(); ctx.ellipse(0, -128, 158, 66, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, -128, 158, 66, 0, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = 'rgba(253,240,208,0.9)';
  for (const bx of [-104, -38, 28, 94]) ctx.fillRect(bx, -200, 30, 150);
  ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.beginPath();
  ctx.ellipse(-52, -158, 92, 30, -0.25, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(70,20,20,0.25)'; ctx.beginPath();
  ctx.ellipse(30, -84, 140, 30, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(90,40,30,0.55)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.ellipse(0, -128, 158, 66, 0, 0, Math.PI * 2); ctx.stroke();
  // balloon seams + streaming pennant (wind you can see)
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, -128, 158, 66, 0, 0, Math.PI * 2); ctx.clip();
  ctx.strokeStyle = 'rgba(120,50,36,0.35)'; ctx.lineWidth = 1.6;
  for (const bx of [-120, -72, -8, 58, 122]) {
    ctx.beginPath(); ctx.moveTo(bx, -196);
    ctx.quadraticCurveTo(bx + 16, -128, bx, -60); ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = '#5f3d22'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-132, -70); ctx.lineTo(-132, -112); ctx.stroke();
  ctx.fillStyle = '#d94f3d'; ctx.beginPath();
  const flap = Math.sin(t * 7) * 4;
  ctx.moveTo(-132, -112); ctx.quadraticCurveTo(-158, -116 + flap, -180, -108 + flap);
  ctx.quadraticCurveTo(-158, -102 + flap, -132, -100); ctx.closePath(); ctx.fill();
  // stern propeller: this hull flies, it does not float
  ctx.save(); ctx.translate(-158, 6); ctx.rotate(t * 9);
  ctx.fillStyle = 'rgba(90,60,36,0.9)';
  for (const a of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
    ctx.save(); ctx.rotate(a); ctx.beginPath();
    ctx.ellipse(0, -17, 6, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  ctx.restore(); ellipse(ctx, -158, 6, 6, 6, '#3c3c46');
  // tail fin + nose cap
  ctx.fillStyle = '#a83a2e';
  ctx.beginPath(); ctx.moveTo(-150, -128); ctx.lineTo(-196, -168); ctx.lineTo(-188, -128);
  ctx.lineTo(-196, -88); ctx.closePath(); ctx.fill();
  ellipse(ctx, 156, -128, 12, 20, '#7a4a2b');
  // rigging
  ctx.strokeStyle = 'rgba(60,40,30,0.75)'; ctx.lineWidth = 2;
  for (const [bx, dx] of [[-128, -118], [-58, -70], [30, 6], [112, 92], [148, 128]]) {
    ctx.beginPath(); ctx.moveTo(bx, -82); ctx.lineTo(dx, -6); ctx.stroke();
  }
  // deck hull
  const hg = ctx.createLinearGradient(0, -8, 0, 62);
  hg.addColorStop(0, '#9a683c'); hg.addColorStop(1, '#5f3d22');
  ctx.fillStyle = hg;
  ctx.beginPath(); ctx.moveTo(-148, -6); ctx.lineTo(150, -6);
  ctx.quadraticCurveTo(128, 46, 62, 58); ctx.lineTo(-72, 58);
  ctx.quadraticCurveTo(-132, 44, -148, -6); ctx.fill();
  ctx.strokeStyle = 'rgba(50,30,16,0.6)'; ctx.lineWidth = 2;
  for (const py of [12, 28, 44]) { ctx.beginPath(); ctx.moveTo(-140 + py, py); ctx.lineTo(140 - py, py); ctx.stroke(); }
  ctx.fillStyle = '#c98f4e'; ctx.fillRect(-152, -14, 306, 10); // rail cap
  for (let px = -144; px <= 144; px += 24) ctx.fillRect(px, -30, 5, 18);
  ctx.fillRect(-152, -34, 306, 6);
  // cabin, lantern, crates of the day's catch
  ctx.fillStyle = '#7a5230'; ctx.fillRect(-128, -66, 74, 54);
  ctx.fillStyle = '#a83a2e'; ctx.beginPath();
  ctx.moveTo(-136, -66); ctx.lineTo(-91, -92); ctx.lineTo(-46, -66); ctx.fill();
  ctx.fillStyle = '#ffe9a8'; ctx.fillRect(-112, -54, 20, 20); ctx.fillRect(-82, -54, 20, 20);
  ctx.strokeStyle = '#5f3d22'; ctx.strokeRect(-112, -54, 20, 20); ctx.strokeRect(-82, -54, 20, 20);
  ellipse(ctx, -30, -58, 9, 12, '#ffd76a', 0.95);
  ellipse(ctx, -30, -58, 20, 24, '#ffd76a', 0.25);
  ctx.fillStyle = '#8a5f36'; ctx.fillRect(8, -40, 44, 28); ctx.fillRect(16, -64, 36, 24);
  ctx.strokeStyle = 'rgba(50,30,16,0.7)';
  ctx.strokeRect(8, -40, 44, 28); ctx.strokeRect(16, -64, 36, 24);
  // harpoon winch at the bow: drum, frame, loaded harpoon
  ctx.fillStyle = '#4a4a55'; ctx.fillRect(84, -34, 12, 24); ctx.fillRect(122, -34, 12, 24);
  ellipse(ctx, 109, -30, 21, 21, '#6a6a78'); ellipse(ctx, 109, -30, 12, 12, '#3c3c46');
  ctx.strokeStyle = '#d8c9a8'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(109, -30, 17, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(109, -30, 13.5, 0, Math.PI * 2); ctx.stroke();
  // fisher silhouette leaning on the rail, hat and coat
  ctx.fillStyle = '#2e3a4a';
  ctx.beginPath(); ctx.arc(66, -76, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(48, -84, 36, 5);
  ctx.beginPath(); ctx.moveTo(54, -66); ctx.lineTo(80, -66); ctx.lineTo(86, -12); ctx.lineTo(52, -12);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#2e3a4a'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(76, -58); ctx.lineTo(104, -40); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(58, -58); ctx.lineTo(44, -34); ctx.stroke();
  ctx.restore();
  return { winchX: x + 109 * s, winchY: y + Math.sin(t * 0.8) * 4 - 30 * s };
}
// One fish, whole and readable: layered body, belly, fin, eye, markings.
export function drawFish(ctx, sp, x, y, len, flip, t, opts = {}) {
  const h = len * (sp.shape === 'whale' ? 0.46 : sp.shape === 'ray' ? 0.30 : sp.shape === 'puffer' ? 0.72 : 0.36);
  ctx.save(); ctx.translate(x, y + Math.sin(t * 2.2) * len * 0.012);
  ctx.scale(flip ? -1 : 1, 1);
  ctx.rotate(opts.tilt || 0);
  const wag = Math.sin(t * 6) * len * 0.03;
  // tail fin
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  if (sp.shape === 'whale') {
    // horizontal flukes with a centre notch: whale, never tuna/shark
    // two fat rounded lobes with a clear centre notch
    ctx.moveTo(-len * 0.40, -h * 0.07);
    ctx.quadraticCurveTo(-len * 0.54, -h * 0.38 + wag, -len * 0.65, -h * 0.47 + wag);
    ctx.quadraticCurveTo(-len * 0.54, -h * 0.13 + wag, -len * 0.465, -h * 0.01 + wag);
    ctx.quadraticCurveTo(-len * 0.54, h * 0.15 + wag, -len * 0.65, h * 0.49 + wag);
    ctx.quadraticCurveTo(-len * 0.52, h * 0.34, -len * 0.40, h * 0.13);
    ctx.closePath();
  } else if (sp.shape === 'ray') {
    ctx.moveTo(-len * 0.4, 0); ctx.quadraticCurveTo(-len * 0.85, h * 0.5 + wag, -len * 0.95, h * 0.9 + wag);
    ctx.quadraticCurveTo(-len * 0.6, h * 0.25, -len * 0.4, h * 0.25);
  } else {
    ctx.moveTo(-len * 0.38, 0); ctx.lineTo(-len * 0.62, -h * 0.75 + wag);
    ctx.quadraticCurveTo(-len * 0.52, 0, -len * 0.62, h * 0.75 + wag); ctx.closePath();
  }
  ctx.fill();
  // body with vertical painterly gradient
  const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  g.addColorStop(0, sp.body); g.addColorStop(0.62, sp.body); g.addColorStop(1, sp.belly);
  ctx.fillStyle = g; ctx.beginPath();
  if (sp.shape === 'ray') {
    ctx.moveTo(len * 0.5, 0); ctx.quadraticCurveTo(len * 0.1, -h * 0.95, -len * 0.42, -h * 0.2);
    ctx.quadraticCurveTo(-len * 0.1, h * 0.75, len * 0.5, 0);
  } else if (sp.shape === 'puffer') {
    ctx.ellipse(0, 0, len * 0.46, h * 0.52, 0, 0, Math.PI * 2);
  } else if (sp.shape === 'whale') {
    // blunt rounded head, arched back, deep belly, narrow peduncle
    ctx.moveTo(len * 0.46, -h * 0.06);
    ctx.quadraticCurveTo(len * 0.50, -h * 0.38, len * 0.30, -h * 0.50);
    ctx.quadraticCurveTo(len * 0.02, -h * 0.58, -len * 0.26, -h * 0.42);
    ctx.quadraticCurveTo(-len * 0.42, -h * 0.28, -len * 0.46, -h * 0.04);
    ctx.quadraticCurveTo(-len * 0.44, h * 0.20, -len * 0.30, h * 0.38);
    ctx.quadraticCurveTo(-len * 0.02, h * 0.58, len * 0.26, h * 0.50);
    ctx.quadraticCurveTo(len * 0.46, h * 0.38, len * 0.46, -h * 0.06);
  } else {
    ctx.moveTo(len * 0.52, 0);
    ctx.quadraticCurveTo(len * 0.28, -h * 0.58, -len * 0.1, -h * 0.5);
    ctx.quadraticCurveTo(-len * 0.42, -h * 0.34, -len * 0.46, 0);
    ctx.quadraticCurveTo(-len * 0.42, h * 0.4, -len * 0.05, h * 0.5);
    ctx.quadraticCurveTo(len * 0.3, h * 0.55, len * 0.52, 0);
  }
  ctx.fill();
  // belly sheen + back highlight
  ctx.save(); ctx.clip();
  ellipse(ctx, len * 0.05, h * 0.42, len * 0.4, h * 0.3, sp.belly, 0.85);
  ellipse(ctx, -len * 0.02, -h * 0.38, len * 0.38, h * 0.22, '#ffffff', 0.30);
  // markings: spots / stripes by species
  const R = rng(sp.name.length * 131 + 7);
  ctx.fillStyle = sp.spots;
  for (let i = 0; i < 16; i++) {
    ctx.save(); ctx.globalAlpha = 0.22 + R() * 0.3;
    ctx.beginPath();
    ctx.ellipse(-len * 0.36 + R() * len * 0.72, -h * 0.34 + R() * h * 0.55,
      len * (0.012 + R() * 0.02), h * (0.04 + R() * 0.05), 0, 0, Math.PI * 2);
    ctx.fill(); ctx.restore();
  }
  if (sp.shape === 'whale') {
    // painterly planes: indigo back, lavender shade band, warm rim light
    ellipse(ctx, -len * 0.04, -h * 0.52, len * 0.44, h * 0.30, '#2c5f8f', 0.55);
    ellipse(ctx, len * 0.02, h * 0.30, len * 0.42, h * 0.26, '#a8b8dd', 0.38);
    ctx.strokeStyle = 'rgba(255,214,150,0.5)'; ctx.lineWidth = Math.max(2, len * 0.006);
    ctx.lineCap = 'round'; ctx.beginPath();
    ctx.moveTo(len * 0.40, -h * 0.34);
    ctx.quadraticCurveTo(len * 0.05, -h * 0.60, -len * 0.34, -h * 0.36); ctx.stroke();
    // throat pleats: the baleen-whale tell, readable at thumbnail size
    ctx.strokeStyle = 'rgba(40,80,110,0.42)'; ctx.lineWidth = Math.max(2, len * 0.006);
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(len * (0.44 - i * 0.055), h * 0.16);
      ctx.quadraticCurveTo(len * (0.34 - i * 0.055), h * 0.42, len * (0.16 - i * 0.045), h * 0.50);
      ctx.stroke();
    }
    // pale barnacle patches on the crown
    const Rb = rng(913);
    for (let i = 0; i < 6; i++) {
      ellipse(ctx, len * (0.18 + Rb() * 0.24), -h * (0.30 + Rb() * 0.16),
        len * (0.012 + Rb() * 0.016), len * (0.010 + Rb() * 0.012), '#f4ead2', 0.75);
    }
  }
  if (sp.shape === 'tuna' || sp.shape === 'marlin') {
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = len * 0.012;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(-len * 0.2 + i * len * 0.14, -h * 0.45);
      ctx.quadraticCurveTo(-len * 0.14 + i * len * 0.14, 0, -len * 0.2 + i * len * 0.14, h * 0.45); ctx.stroke();
    }
  }
  ctx.restore();
  // dorsal + pectoral fins
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  if (sp.shape === 'sailfin') {
    ctx.moveTo(-len * 0.3, -h * 0.42); ctx.quadraticCurveTo(len * 0.02, -h * 1.5, len * 0.3, -h * 0.4);
    ctx.quadraticCurveTo(0, -h * 0.62, -len * 0.3, -h * 0.42);
  } else if (sp.shape === 'whale') {
    // NO dorsal fin (that was the shark tell) — just a low dorsal ridge
    ctx.moveTo(-len * 0.30, -h * 0.40); ctx.quadraticCurveTo(-len * 0.20, -h * 0.50, -len * 0.12, -h * 0.44);
    ctx.quadraticCurveTo(-len * 0.22, -h * 0.44, -len * 0.30, -h * 0.40);
  } else if (sp.shape !== 'ray' && sp.shape !== 'puffer') {
    ctx.moveTo(-len * 0.24, -h * 0.44); ctx.quadraticCurveTo(len * 0.02, -h * 0.95, len * 0.22, -h * 0.42);
    ctx.quadraticCurveTo(0, -h * 0.58, -len * 0.24, -h * 0.44);
  }
  ctx.fill();
  ctx.save(); ctx.globalAlpha = 0.95; ctx.beginPath();
  if (sp.shape === 'whale') {
    // long wing-like pectoral flipper, humpback style
    ctx.moveTo(len * 0.22, h * 0.20);
    ctx.quadraticCurveTo(len * 0.02, h * 0.52 + wag * 0.4, -len * 0.13, h * 0.60 + wag * 0.4);
    ctx.quadraticCurveTo(-len * 0.02, h * 0.40, len * 0.08, h * 0.30);
    ctx.quadraticCurveTo(len * 0.16, h * 0.22, len * 0.22, h * 0.20);
  } else {
    ctx.moveTo(len * 0.12, h * 0.22);
    ctx.quadraticCurveTo(-len * 0.04, h * 0.62 + wag * 0.4, -len * 0.14, h * 0.58);
    ctx.quadraticCurveTo(-len * 0.02, h * 0.3, len * 0.12, h * 0.22);
  }
  ctx.fill(); ctx.restore();
  // bill / lure / puffer spikes
  if (sp.shape === 'marlin') {
    ctx.strokeStyle = sp.fin; ctx.lineWidth = len * 0.02; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(len * 0.5, -h * 0.04); ctx.lineTo(len * 0.86, -h * 0.1); ctx.stroke();
  }
  if (sp.shape === 'angler') {
    ctx.strokeStyle = sp.fin; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(len * 0.34, -h * 0.4);
    ctx.quadraticCurveTo(len * 0.55, -h * 0.95, len * 0.68, -h * 0.7); ctx.stroke();
    ellipse(ctx, len * 0.68, -h * 0.68, len * 0.045, len * 0.045, '#ffe98a', 1);
    ellipse(ctx, len * 0.68, -h * 0.68, len * 0.1, len * 0.1, '#ffe98a', 0.3);
  }
  // gill curve, mouth, eye
  ctx.strokeStyle = 'rgba(20,40,60,0.35)'; ctx.lineWidth = Math.max(2, len * 0.008);
  if (sp.shape === 'whale') {
    // long baleen smile sweeping back under the eye
    ctx.strokeStyle = 'rgba(18,44,68,0.62)'; ctx.lineWidth = Math.max(3, len * 0.009);
    ctx.lineCap = 'round'; ctx.beginPath();
    ctx.moveTo(len * 0.455, h * 0.10);
    ctx.quadraticCurveTo(len * 0.30, h * 0.30, len * 0.10, h * 0.30); ctx.stroke();
    // blowhole + cloud spout: it breathes cloud, not water
    ellipse(ctx, len * 0.34, -h * 0.47, len * 0.020, len * 0.010, '#1d425f', 0.8);
    const Rs = rng(271);
    for (let i = 0; i < 14; i++) {
      const a = -Math.PI / 2 + (Rs() - 0.5) * 0.8, d = len * (0.03 + Rs() * 0.09);
      ellipse(ctx, len * 0.34 + Math.cos(a) * d, -h * 0.48 + Math.sin(a) * d,
        len * (0.016 + Rs() * 0.022), len * (0.014 + Rs() * 0.018), '#cfe4f2', 0.65 + Rs() * 0.35);
    }
    ellipse(ctx, len * 0.30, h * 0.10, len * 0.026, len * 0.026, '#ffffff');
    ellipse(ctx, len * 0.306, h * 0.10, len * 0.016, len * 0.016, '#12283c');
    ellipse(ctx, len * 0.312, h * 0.075, len * 0.006, len * 0.006, '#ffffff');
  } else {
    ctx.beginPath(); ctx.arc(len * 0.26, 0, h * 0.34, -1.1, 1.1); ctx.stroke();
    ctx.beginPath(); ctx.arc(len * 0.46, h * 0.1, len * 0.045, 0.2, 2.2); ctx.stroke();
    ellipse(ctx, len * 0.36, -h * 0.14, len * 0.022, len * 0.022, '#ffffff');
    ellipse(ctx, len * 0.37, -h * 0.14, len * 0.013, len * 0.013, '#16283a');
    ellipse(ctx, len * 0.374, -h * 0.165, len * 0.005, len * 0.005, '#ffffff');
  }
  ctx.restore();
}
// Harpoon + tether line from winch to fish, sagging under tension.
export function drawTether(ctx, x1, y1, x2, y2, tension, t) {
  const sag = (1 - tension) * 46 + Math.sin(t * 9) * tension * 3;
  ctx.save();
  ctx.strokeStyle = 'rgba(40,30,20,0.9)'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + sag, x2, y2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,240,200,0.55)'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(x1, y1 - 1.6);
  ctx.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + sag - 1.6, x2, y2 - 1.6); ctx.stroke();
  // harpoon head buried at the fish, barbs visible
  const ang = Math.atan2(y2 - y1, x2 - x1);
  ctx.translate(x2, y2); ctx.rotate(ang);
  ctx.fillStyle = '#d9dee6';
  ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-4, -7); ctx.lineTo(-1, 0); ctx.lineTo(-4, 7);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a93a3';
  ctx.beginPath(); ctx.moveTo(-2, -6); ctx.lineTo(-14, -13); ctx.lineTo(-8, -2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-2, 6); ctx.lineTo(-14, 13); ctx.lineTo(-8, 2); ctx.fill();
  ctx.restore();
}
export function drawShadowFish(ctx, x, y, len, t, seen) {
  ctx.save(); ctx.globalAlpha = seen ? 0.52 : 0.4; ctx.fillStyle = '#143d5c';
  ctx.beginPath(); ctx.ellipse(x, y + Math.sin(t * 2 + x) * 3, len / 2, len * 0.13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - len / 2, y);
  ctx.lineTo(x - len * 0.66, y - len * 0.11); ctx.lineTo(x - len * 0.66, y + len * 0.11);
  ctx.fill(); ctx.restore();
}
