// Debris: a tumbling rock — an irregular polygon with a lighter facet
// and craters, so it reads as solid, not a flat blob.
export function drawDebris(ctx, d) {
  ctx.save();
  ctx.translate(d.x, d.y);
  ctx.rotate(d.rot);
  ctx.beginPath();
  for (let i = 0; i < d.verts.length; i += 1) {
    const a = (i / d.verts.length) * Math.PI * 2;
    const rr = d.r * d.verts[i];
    if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
    else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fillStyle = '#8a7f74';
  ctx.fill();
  ctx.strokeStyle = '#5d534a';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Lighter facet on the sun side.
  ctx.fillStyle = 'rgba(255,235,200,0.35)';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(-0.7) * d.r * 0.9, Math.sin(-0.7) * d.r * 0.9);
  ctx.lineTo(Math.cos(0.7) * d.r * 0.9, Math.sin(0.7) * d.r * 0.9);
  ctx.closePath();
  ctx.fill();
  // Craters.
  ctx.fillStyle = 'rgba(60,50,44,0.8)';
  ctx.beginPath(); ctx.arc(-d.r * 0.25, -d.r * 0.2, d.r * 0.22, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(d.r * 0.3, d.r * 0.3, d.r * 0.16, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
