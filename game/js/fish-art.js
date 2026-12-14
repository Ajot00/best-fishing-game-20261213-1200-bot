// Fish portraits: every species drawn from its shape, palette and
// markings so the journal reads as species, not recolours of one fish.
'use strict';
function drawFish(ctx, sp, x, y, w, opts) {
  opts = opts || {};
  const shapeH = { king: 0.48, deep: 0.46, cat: 0.38, skip: 0.36, ray: 0.34, slim: 0.26, long: 0.24, eel: 0.2 };
  const h = w * (shapeH[sp.shape] || 0.32);
  const flip = opts.flip ? -1 : 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  if (opts.angle) ctx.rotate(opts.angle);
  if (opts.shadow) {
    ctx.fillStyle = 'rgba(4,40,44,0.35)';
    ctx.beginPath(); ctx.ellipse(6, h * 0.62, w * 0.52, h * 0.24, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Tail: forked for runners, round for deep bodies, whip for eels.
  ctx.fillStyle = sp.fin;
  ctx.globalAlpha = 0.92;
  ctx.beginPath();
  if (sp.shape === 'eel') {
    ctx.moveTo(-w * 0.42, 0); ctx.quadraticCurveTo(-w * 0.72, -h * 0.5, -w * 0.86, -h * 0.1);
    ctx.quadraticCurveTo(-w * 0.7, h * 0.34, -w * 0.42, h * 0.16);
  } else if (sp.shape === 'ray') {
    ctx.moveTo(-w * 0.3, 0); ctx.quadraticCurveTo(-w * 0.85, h * 0.1, -w * 0.98, h * 0.55);
    ctx.quadraticCurveTo(-w * 0.6, h * 0.3, -w * 0.3, h * 0.2);
  } else {
    ctx.moveTo(-w * 0.36, 0);
    ctx.lineTo(-w * 0.62, -h * 0.62); ctx.lineTo(-w * 0.52, 0); ctx.lineTo(-w * 0.62, h * 0.62);
  }
  ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 1;
  // Body with cylindrical shading: dark back, lit flank, pale belly.
  const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  grad.addColorStop(0, sp.fin);
  grad.addColorStop(0.32, sp.body);
  grad.addColorStop(0.72, sp.body);
  grad.addColorStop(1, sp.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  if (sp.shape === 'ray') {
    ctx.moveTo(-w * 0.42, 0);
    ctx.quadraticCurveTo(-w * 0.1, -h * 0.95, w * 0.34, -h * 0.4);
    ctx.quadraticCurveTo(w * 0.52, 0, w * 0.34, h * 0.42);
    ctx.quadraticCurveTo(-w * 0.1, h * 0.9, -w * 0.42, 0);
  } else if (sp.shape === 'skip') {
    ctx.moveTo(-w * 0.42, h * 0.1);
    ctx.quadraticCurveTo(-w * 0.1, -h * 0.62, w * 0.28, -h * 0.34);
    ctx.quadraticCurveTo(w * 0.52, -h * 0.05, w * 0.4, h * 0.3);
    ctx.quadraticCurveTo(0, h * 0.55, -w * 0.42, h * 0.1);
  } else {
    ctx.moveTo(-w * 0.44, 0);
    ctx.quadraticCurveTo(-w * 0.12, -h * 0.58, w * 0.24, -h * 0.42);
    ctx.quadraticCurveTo(w * 0.54, -h * 0.12, w * 0.5, h * 0.08);
    ctx.quadraticCurveTo(w * 0.3, h * 0.5, -w * 0.05, h * 0.48);
    ctx.quadraticCurveTo(-w * 0.34, h * 0.4, -w * 0.44, 0);
  }
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle='rgba(60,35,10,0.55)'; ctx.lineWidth=Math.max(1.6,w*0.007); ctx.stroke();
  // Scale arcs clipped to the body.
  ctx.save(); ctx.clip();
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = Math.max(1, w * 0.006);
  const rows = 5, cols = 9;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const sx = -w * 0.34 + c * w * 0.085 + (r % 2) * w * 0.04;
      const sy = -h * 0.34 + r * h * 0.17;
      ctx.beginPath(); ctx.arc(sx, sy, w * 0.045, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    }
  }
  // Species markings: king bars, eel spots, ray rings, slim stripe.
  ctx.fillStyle = 'rgba(20,40,40,0.22)';
  if (sp.shape === 'king') {
    for (let i = 0; i < 4; i++) {
      ctx.save(); ctx.translate(-w * 0.22 + i * w * 0.15, 0); ctx.rotate(0.22);
      ctx.fillRect(-w * 0.028, -h * 0.52, w * 0.056, h * 1.04); ctx.restore();
    }
  } else if (sp.shape === 'eel' || sp.shape === 'ray') {
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    for (let i = 0; i < 12; i++) {
      const px = -w * 0.3 + (i % 6) * w * 0.12;
      const py = -h * 0.24 + Math.floor(i / 6) * h * 0.42;
      ctx.beginPath(); ctx.arc(px, py, w * 0.02, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    ctx.fillRect(-w * 0.4, -h * 0.07, w * 0.82, h * 0.14);
  }
  // Specular lateral streak.
  const sheen = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
  sheen.addColorStop(0, 'rgba(255,255,255,0)');
  sheen.addColorStop(0.55, 'rgba(255,255,255,0.34)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(-w / 2, -h * 0.3, w, h * 0.3);
  ctx.restore();
  // Dorsal fin, pectoral fin, gill curve.
  ctx.fillStyle = sp.fin; ctx.globalAlpha = 0.9;
  ctx.beginPath();
  ctx.moveTo(-w * 0.16, -h * 0.42);
  ctx.quadraticCurveTo(w * 0.05, -h * 0.86, w * 0.24, -h * 0.4);
  ctx.quadraticCurveTo(w * 0.02, -h * 0.3, -w * 0.16, -h * 0.42);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(w * 0.1, h * 0.12);
  ctx.quadraticCurveTo(-w * 0.05, h * 0.62, -w * 0.16, h * 0.58);
  ctx.quadraticCurveTo(-w * 0.02, h * 0.2, w * 0.1, h * 0.12);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(10,35,35,0.45)';
  ctx.lineWidth = Math.max(1.4, w * 0.008);
  ctx.beginPath(); ctx.arc(w * 0.3, 0, h * 0.42, -1.05, 1.05); ctx.stroke();
  // Eye with highlight; catfish whiskers; king crown ridge.
  ctx.fillStyle = opts.ghost ? 'rgba(10,40,44,0.85)' : '#ffffff';
  ctx.beginPath(); ctx.arc(w * 0.36, -h * 0.14, Math.max(2.6, w * 0.034), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#10222b';
  ctx.beginPath(); ctx.arc(w * 0.372, -h * 0.14, Math.max(1.6, w * 0.02), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(w * 0.385, -h * 0.19, Math.max(1, w * 0.011), 0, Math.PI * 2); ctx.fill();
  if (sp.shape === 'cat') {
    ctx.strokeStyle = 'rgba(240,240,230,0.9)'; ctx.lineWidth = Math.max(1.2, w * 0.007);
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(w * 0.48, h * 0.1);
      ctx.quadraticCurveTo(w * 0.68, h * (0.1 + 0.22 * s), w * 0.8, h * (0.05 + 0.4 * s)); ctx.stroke();
    }
  }
  if (sp.shape === 'king') {
    ctx.fillStyle = sp.fin;
    for (let i = 0; i < 5; i++) {
      const cx = w * 0.02 + i * w * 0.07;
      ctx.beginPath();
      ctx.moveTo(cx, -h * 0.46); ctx.lineTo(cx + w * 0.03, -h * 0.72); ctx.lineTo(cx + w * 0.06, -h * 0.44);
      ctx.closePath(); ctx.fill();
    }
  }
  // Mouth, hooked corner marked when fighting.
  ctx.strokeStyle = 'rgba(10,35,35,0.6)';
  ctx.lineWidth = Math.max(1.4, w * 0.008);
  ctx.beginPath(); ctx.arc(w * 0.47, h * 0.08, w * 0.045, 0.4, 2.2); ctx.stroke();
  ctx.restore();
  return { mouthX: x + flip * w * 0.5, mouthY: y + h * 0.08, h };
}
function drawSplash(ctx, x, y, scale, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 3; i++) {
    ctx.lineWidth = 3 - i * 0.7;
    ctx.beginPath();
    ctx.ellipse(0, 4 + i * 5, 46 + i * 30 + Math.sin(t * 3 + i) * 4, 11 + i * 6, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  for (let i = 0; i < 44; i++) {
    const a = (i / 44) * Math.PI - Math.PI;
    const r = 52 + ((i * 37) % 64);
    const dx = Math.cos(a) * r;
    const dy = -Math.abs(Math.sin(a)) * (14 + ((i * 23) % 38)) + 8;
    ctx.beginPath(); ctx.arc(dx, dy, 2 + (i % 3), 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
if (typeof module !== 'undefined') module.exports = { drawFish, drawSplash };
