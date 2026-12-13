// fish-art.js — volumetric canvas-drawn species portraits.
//
// Every one of the 18 species is drawn from its data row: body depth and
// tail shape set the silhouette, the palette sets the flank, and the
// pattern (stripes, bands, spots, scales, glass, saddle) is clipped
// inside the body so a Rose Dace never reads as a Sluice Perch, in the
// water, on the catch card or in the journal grid. The body is shaded
// like a cylinder — dark back, lit flank, pale belly, a specular streak
// along the lateral line — with an extruded shadow layer behind it and
// rayed translucent fins, so the fish reads as a solid animal with
// depth, not a flat sticker.

function bodyPath(ctx, len, depth) {
  const h = len * depth * 0.88;
  ctx.beginPath();
  ctx.moveTo(-len / 2, 0);                                   // tail joint
  ctx.bezierCurveTo(-len * 0.28, -h * 0.62, len * 0.18, -h * 0.58, len * 0.42, -h * 0.18);
  ctx.quadraticCurveTo(len * 0.52, 0, len * 0.42, h * 0.20); // snout
  ctx.bezierCurveTo(len * 0.16, h * 0.60, -len * 0.28, h * 0.60, -len / 2, 0);
  ctx.closePath();
}

function tailPath(ctx, sp, len) {
  const h = len * sp.depth;
  const x = -len / 2;
  ctx.beginPath();
  if (sp.tail === 'fork') {
    ctx.moveTo(x, 0);
    ctx.lineTo(x - len * 0.30, -h * 1.02);
    ctx.lineTo(x - len * 0.15, 0);
    ctx.lineTo(x - len * 0.30, h * 1.02);
  } else if (sp.tail === 'fan') {
    ctx.moveTo(x, 0);
    ctx.quadraticCurveTo(x - len * 0.34, -h * 0.95, x - len * 0.30, 0);
    ctx.quadraticCurveTo(x - len * 0.34, h * 0.95, x, 0);
  } else if (sp.tail === 'ribbon') {
    ctx.moveTo(x, -h * 0.32);
    ctx.quadraticCurveTo(x - len * 0.30, -h * 0.10, x - len * 0.34, 0);
    ctx.quadraticCurveTo(x - len * 0.30, h * 0.10, x, h * 0.32);
  } else { // round
    ctx.moveTo(x, 0);
    ctx.quadraticCurveTo(x - len * 0.28, -h * 0.80, x - len * 0.24, 0);
    ctx.quadraticCurveTo(x - len * 0.28, h * 0.80, x, 0);
  }
  ctx.closePath();
}

function pattern(ctx, sp, len) {
  const h = len * sp.depth;
  const [body, belly, fin] = sp.colors;
  ctx.save();
  bodyPath(ctx, len, sp.depth);
  ctx.clip();
  if (sp.pattern === 'stripes') {
    ctx.fillStyle = fin;
    ctx.globalAlpha = 0.92;
    ctx.fillRect(-len * 0.45, -h * 0.17, len * 0.9, h * 0.17);
    ctx.globalAlpha = 0.45;
    ctx.fillRect(-len * 0.45, h * 0.08, len * 0.9, h * 0.09);
  } else if (sp.pattern === 'bands') {
    ctx.fillStyle = fin;
    ctx.globalAlpha = 0.55;
    for (let i = 0; i < 4; i++) {
      const x = -len * 0.32 + i * len * 0.20;
      ctx.beginPath();
      ctx.moveTo(x, -h * 0.65);
      ctx.lineTo(x + len * 0.07, -h * 0.65);
      ctx.lineTo(x + len * 0.03, h * 0.65);
      ctx.lineTo(x - len * 0.04, h * 0.65);
      ctx.closePath();
      ctx.fill();
    }
  } else if (sp.pattern === 'spots') {
    ctx.fillStyle = fin;
    ctx.globalAlpha = 0.65;
    const spots = [[-0.30, -0.18], [-0.12, 0.10], [0.02, -0.24], [0.14, 0.06],
      [0.26, -0.12], [-0.20, 0.24], [0.08, 0.26], [-0.38, 0.05]];
    for (const [fx, fy] of spots) {
      ctx.beginPath();
      ctx.arc(fx * len, fy * h, len * 0.035, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (sp.pattern === 'scales') {
    ctx.strokeStyle = fin;
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = Math.max(1, len * 0.012);
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 7; col++) {
        const x = -len * 0.38 + col * len * 0.12 + (row % 2) * len * 0.06;
        const y = -h * 0.36 + row * h * 0.24;
        ctx.beginPath();
        ctx.arc(x, y, len * 0.065, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
    }
  } else if (sp.pattern === 'glass') {
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.ellipse(len * 0.05, -h * 0.18, len * 0.30, h * 0.20, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = fin;
    ctx.globalAlpha = 0.8;
    for (const fx of [-0.18, 0.0, 0.18]) {
      ctx.beginPath();
      ctx.arc(fx * len, h * 0.14, len * 0.028, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (sp.pattern === 'saddle') {
    ctx.fillStyle = fin;
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.ellipse(-len * 0.02, -h * 0.42, len * 0.26, h * 0.34, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Cylindrical volume: dark back rolling into a lit flank, then the
  // pale belly. This gradient is what makes the body read as round.
  const cyl = ctx.createLinearGradient(0, -h * 0.62, 0, h * 0.66);
  cyl.addColorStop(0, 'rgba(16,34,44,0.36)');
  cyl.addColorStop(0.30, 'rgba(16,34,44,0.10)');
  cyl.addColorStop(0.52, 'rgba(255,255,255,0.20)');
  cyl.addColorStop(0.78, 'rgba(255,255,255,0)');
  cyl.addColorStop(1, 'rgba(16,34,44,0.30)');
  ctx.globalAlpha = 1;
  ctx.fillStyle = cyl;
  ctx.fillRect(-len * 0.55, -h * 0.68, len * 1.1, h * 1.36);
  // Belly light: every fish is paler underneath, like the real thing.
  const grad = ctx.createLinearGradient(0, -h * 0.6, 0, h * 0.65);
  grad.addColorStop(0, 'rgba(255,255,255,0)');
  grad.addColorStop(1, belly);
  ctx.globalAlpha = 0.42;
  ctx.fillStyle = grad;
  ctx.fillRect(-len * 0.55, -h * 0.65, len * 1.1, h * 1.3);
  // Scale sheen: overlapping arcs catching the dawn, denser on the flank.
  ctx.strokeStyle = 'rgba(255,255,255,0.13)';
  ctx.lineWidth = Math.max(1, len * 0.008);
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 9; col++) {
      const x = -len * 0.42 + col * len * 0.105 + (row % 2) * len * 0.05;
      const y = -h * 0.42 + row * h * 0.21;
      ctx.beginPath();
      ctx.arc(x, y, len * 0.058, 0.12 * Math.PI, 0.88 * Math.PI);
      ctx.stroke();
    }
  }
  // Specular streak along the lateral line — wet skin in first light.
  ctx.globalAlpha = 0.30;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(len * 0.0, -h * 0.30, len * 0.36, h * 0.10, -0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.28;
  ctx.beginPath();
  ctx.ellipse(len * 0.22, -h * 0.44, len * 0.16, h * 0.07, -0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.globalAlpha = 1;
}

// Draw one fish centred at (x, y), head pointing right when flip is 1.
// `bend` curves the whole fish for the fight and the landing arc.
export function drawFish(ctx, sp, x, y, len, opts = {}) {
  const flip = opts.flip ?? 1;
  const bend = opts.bend ?? 0;
  const silhouette = opts.silhouette ?? false;
  const alpha = opts.alpha ?? 1;
  const [body, , fin] = sp.colors;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  ctx.rotate(opts.angle ?? 0);
  ctx.globalAlpha = alpha;
  if (bend) ctx.transform(1, 0, bend * 0.35, 1, 0, 0);

  const h = len * sp.depth;
  if (!silhouette) {
    // Extruded depth layer: the same silhouette offset down-back in a
    // deep shade, so the body has thickness against the water.
    ctx.save();
    ctx.translate(len * 0.022, len * 0.030);
    ctx.fillStyle = 'rgba(18,44,54,0.55)';
    tailPath(ctx, sp, len);
    ctx.fill();
    bodyPath(ctx, len, sp.depth);
    ctx.fill();
    ctx.restore();
  }

  // Tail and fins first, body over their roots. Fins are translucent
  // membranes with rays fanning from the root, lit at the edge.
  const finGrad = ctx.createLinearGradient(-len * 0.8, 0, -len * 0.4, 0);
  finGrad.addColorStop(0, silhouette ? '#33505a' : fin);
  finGrad.addColorStop(1, silhouette ? '#33505a' : body);
  ctx.fillStyle = finGrad;
  ctx.globalAlpha = alpha * (silhouette ? 1 : 0.92);
  tailPath(ctx, sp, len);
  ctx.fill();
  ctx.beginPath(); // dorsal fin
  ctx.moveTo(-len * 0.22, -h * 0.42);
  ctx.quadraticCurveTo(len * 0.02, -h * 1.12, len * 0.20, -h * 0.40);
  ctx.quadraticCurveTo(0, -h * 0.30, -len * 0.22, -h * 0.42);
  ctx.fill();
  ctx.beginPath(); // pectoral fin
  ctx.moveTo(len * 0.16, h * 0.18);
  ctx.quadraticCurveTo(len * 0.02, h * 0.62, -len * 0.10, h * 0.55);
  ctx.quadraticCurveTo(len * 0.04, h * 0.28, len * 0.16, h * 0.18);
  ctx.fill();
  ctx.globalAlpha = alpha;
  if (!silhouette) {
    ctx.strokeStyle = 'rgba(255,248,236,0.45)';
    ctx.lineWidth = Math.max(1, len * 0.007);
    for (let i = -3; i <= 3; i++) { // tail rays
      ctx.beginPath();
      ctx.moveTo(-len * 0.48, 0);
      ctx.lineTo(-len * 0.72, i * h * 0.26);
      ctx.stroke();
    }
    for (let i = 0; i < 5; i++) { // dorsal rays
      ctx.beginPath();
      ctx.moveTo(-len * 0.16 + i * len * 0.08, -h * 0.40);
      ctx.lineTo(-len * 0.10 + i * len * 0.07, -h * (0.78 - Math.abs(i - 2) * 0.10));
      ctx.stroke();
    }
  }

  bodyPath(ctx, len, sp.depth);
  ctx.fillStyle = silhouette ? '#33505a' : body;
  ctx.fill();
  if (!silhouette) pattern(ctx, sp, len);
  // Far-side pectoral fin peeking under the belly — the second plane.
  if (!silhouette) {
    ctx.save();
    ctx.globalAlpha = alpha * 0.55;
    ctx.fillStyle = fin;
    ctx.beginPath();
    ctx.moveTo(len * 0.10, h * 0.34);
    ctx.quadraticCurveTo(-len * 0.02, h * 0.72, -len * 0.14, h * 0.62);
    ctx.quadraticCurveTo(len * 0.0, h * 0.42, len * 0.10, h * 0.34);
    ctx.fill();
    ctx.restore();
  }

  // Gill curve and eye.
  ctx.strokeStyle = silhouette ? 'rgba(255,255,255,0.25)' : 'rgba(38,52,58,0.45)';
  ctx.lineWidth = Math.max(1.2, len * 0.014);
  ctx.beginPath();
  ctx.arc(len * 0.24, 0, h * 0.34, -1.1, 1.1);
  ctx.stroke();
  if (!silhouette) {
    // Gill plate volume: a soft shadow crescent behind the cheek.
    ctx.strokeStyle = 'rgba(16,34,44,0.28)';
    ctx.lineWidth = Math.max(2, len * 0.03);
    ctx.beginPath();
    ctx.arc(len * 0.20, 0, h * 0.36, -1.05, 1.05);
    ctx.stroke();
    // Eye as a sphere: white, iris, pupil, dawn highlight.
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(len * 0.36, -h * 0.14, len * 0.038, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b87718';
    ctx.beginPath();
    ctx.arc(len * 0.368, -h * 0.14, len * 0.026, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c262b';
    ctx.beginPath();
    ctx.arc(len * 0.374, -h * 0.14, len * 0.016, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(len * 0.362, -h * 0.20, len * 0.009, 0, Math.PI * 2);
    ctx.fill();
    // Mouth line, slightly open when fighting.
    ctx.strokeStyle = 'rgba(38,52,58,0.6)';
    ctx.beginPath();
    ctx.moveTo(len * 0.50, h * 0.04);
    ctx.quadraticCurveTo(len * 0.42, h * (opts.openMouth ? 0.16 : 0.08), len * 0.36, h * 0.10);
    ctx.stroke();
  }
  ctx.restore();
}

// Small flat silhouette for pan cards, as an inline SVG data string.
// Shape follows the same depth/tail data as the canvas portrait.
export function fishSilhouetteSvg(sp, color) {
  const d = sp.depth;
  const top = 50 - d * 62;
  const bot = 50 + d * 62;
  const tail = sp.tail === 'fork'
    ? 'M18 50 L2 26 L12 50 L2 74 Z'
    : sp.tail === 'fan'
      ? 'M18 50 Q-4 22 2 50 Q-4 78 18 50 Z'
      : sp.tail === 'ribbon'
        ? 'M18 44 Q0 48 -2 50 Q0 52 18 56 Z'
        : 'M18 50 Q0 26 4 50 Q0 74 18 50 Z';
  return `<svg viewBox="-4 0 112 100" aria-hidden="true"><path fill="${color}" d="${tail}"/>` +
    `<path fill="${color}" d="M16 50 C34 ${top} 78 ${top + 6} 100 44 Q108 50 100 56 C78 ${bot - 6} 34 ${bot} 16 50 Z"/></svg>`;
}
