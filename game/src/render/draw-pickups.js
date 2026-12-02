// Pickups: the shield (green pulsing ring + star core) and the
// overdrive bolt (magenta, crackling). Both bob and pulse so they read
// as alive, not static icons.
export function drawPickup(ctx, p, t) {
  const y = p.y + p.bob;
  ctx.save();
  ctx.translate(p.x, y);
  if (p.kind === 'shield') {
    const pulse = 1 + 0.12 * Math.sin(p.phase);
    ctx.strokeStyle = '#7dffab';
    ctx.lineWidth = 2.5;
    ctx.shadowColor = '#7dffab';
    ctx.shadowBlur = 10;
    ctx.beginPath(); ctx.arc(0, 0, 12 * pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#c8ffe0';
    ctx.beginPath();
    for (let i = 0; i < 5; i += 1) {
      const a = -Math.PI / 2 + (i / 5) * Math.PI * 2;
      const a2 = a + Math.PI / 5;
      ctx.lineTo(Math.cos(a) * 7, Math.sin(a) * 7);
      ctx.lineTo(Math.cos(a2) * 3, Math.sin(a2) * 3);
    }
    ctx.closePath(); ctx.fill();
  } else {
    // Overdrive bolt.
    const pulse = 1 + 0.15 * Math.sin(p.phase);
    ctx.fillStyle = '#ff4fd8';
    ctx.shadowColor = '#ff4fd8';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.moveTo(2 * pulse, -13 * pulse);
    ctx.lineTo(-5 * pulse, 1 * pulse);
    ctx.lineTo(0, 1 * pulse);
    ctx.lineTo(-2 * pulse, 13 * pulse);
    ctx.lineTo(6 * pulse, -1 * pulse);
    ctx.lineTo(0, -1 * pulse);
    ctx.closePath(); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffd7f6';
    ctx.font = 'bold 9px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('OVERDRIVE', 0, 24);
  }
  ctx.restore();
}
