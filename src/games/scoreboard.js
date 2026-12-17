// Keep the score legible over the moving artwork, even at phone scale.
export function scoreboard(ctx, game, label) {
  ctx.save();
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.font = '800 29px "Baloo 2", sans-serif';
  const plaque = (x, w) => {
    ctx.beginPath();
    ctx.roundRect(x, 9, w, 46, 21);
    ctx.fillStyle = "#fff2c8";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#5c2643";
    ctx.stroke();
  };
  plaque(12, ctx.measureText(label).width + 38);
  ctx.fillStyle = "#56243c";
  ctx.fillText(label, 31, 34);
  plaque(ctx.canvas.width - 144, 132);
  for (let i = 0; i < 3; i++) {
    const x = ctx.canvas.width - 114 + 36 * i;
    ctx.save();
    ctx.translate(x, 32);
    ctx.fillStyle = game.hearts > i ? "#f5526d" : "#d2b19a";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 13);
    ctx.bezierCurveTo(-29, -6, -8, -21, 0, -9);
    ctx.bezierCurveTo(8, -21, 29, -6, 0, 13);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fff1c5";
    ctx.fillRect(-8, -8, 5, 4);
    ctx.restore();
  }
  ctx.restore();
}

export function pointerPoint(e) {
  const canvas = e.currentTarget;
  const rect = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) * canvas.width / rect.width,
    y: (e.clientY - rect.top) * canvas.height / rect.height,
  };
}

// Feedback follows the simulation clock so it also freezes on pause.
export function reward(ctx, game) {
  const hit = game.reward;
  if (!hit) return;
  const t = (game.frame - hit.frame) / 48;
  if (t >= 1) return;
  ctx.save();
  ctx.translate(hit.x, hit.y - 45 * t);
  ctx.globalAlpha = Math.min(1, (1-t)*3);
  ctx.fillStyle = "#ffdc65";
  ctx.strokeStyle = "#502646";
  ctx.lineWidth = 5;
  ctx.textAlign = "center";
  ctx.font = '800 32px "Baloo 2", sans-serif';
  ctx.strokeText(hit.label, 0, 0);
  ctx.fillText(hit.label, 0, 0);
  for (let i = 0; i < 7; i++) {
    const a = i * Math.PI * 2 / 7;
    const r = 26 + 32*t;
    const x = Math.cos(a)*r, y = Math.sin(a)*r - 8;
    ctx.fillStyle = i%2 ? "#fffef0" : "#ffcf58";
    ctx.fillRect(x-2, y-6, 4, 12);
    ctx.fillRect(x-6, y-2, 12, 4);
  }
  ctx.restore();
}
