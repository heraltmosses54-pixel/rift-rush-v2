// Rings: a glow band, 12 dial ticks and rim sparkles; the collapse
// timer reads as a shrinking arc. Gold rings are brighter, with a GOLD
// label and a faster-draining arc — the risk is visible at a glance.
export function drawRing(ctx, ring, t) {
  const gold = ring.gold;
  const frac = Math.max(0, ring.life / ring.maxLife);
  const main = gold ? '#ffd24a' : '#7ae2ff';
  const dim = gold ? 'rgba(255,210,74,0.25)' : 'rgba(122,226,255,0.22)';
  ctx.save();
  ctx.translate(ring.x, ring.y);
  // Glow band.
  ctx.strokeStyle = dim;
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.arc(0, 0, ring.r, 0, Math.PI * 2); ctx.stroke();
  // Collapse arc: the time left, draining clockwise from the top.
  ctx.strokeStyle = gold ? '#ff9d2e' : '#ff7a6e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, ring.r + 8, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2);
  ctx.stroke();
  // The gate itself.
  ctx.strokeStyle = main;
  ctx.lineWidth = gold ? 5 : 4;
  ctx.shadowColor = main;
  ctx.shadowBlur = 12;
  ctx.beginPath(); ctx.arc(0, 0, ring.r, 0, Math.PI * 2); ctx.stroke();
  ctx.shadowBlur = 0;
  // 12 dial ticks, spinning slowly.
  ctx.strokeStyle = main;
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i += 1) {
    const a = ring.angle + (i / 12) * Math.PI * 2;
    const r1 = ring.r - 7, r2 = ring.r - 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
    ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
    ctx.stroke();
  }
  // Rim sparkles.
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 4; i += 1) {
    const a = ring.angle * 1.7 + (i / 4) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * ring.r, Math.sin(a) * ring.r, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  // Passed: a check; gold: the label.
  ctx.fillStyle = main;
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (ring.passed) {
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('✓', 0, 1);
  } else if (gold) {
    ctx.fillText('GOLD ×3', 0, 1);
  }
  ctx.restore();
}
