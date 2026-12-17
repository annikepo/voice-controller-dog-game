export function drawProceduralPuppy(ctx, state, gameFrame) {
  ctx.save();
  ctx.translate(200, 230); // Center of canvas

  let bounceY = 0;
  let tilt = 0;
  let tailAngle = Math.sin(gameFrame * 0.2) * 0.4;
  let bodyHeight = 50;

  if (state === 'idle') {
    bounceY = Math.sin(gameFrame * 0.08) * 3;
  } else if (state === 'run') {
    bounceY = Math.abs(Math.sin(gameFrame * 0.25)) * -18;
    tilt = 0.12;
    tailAngle = Math.sin(gameFrame * 0.5) * 0.7;
  } else if (state === 'jump') {
    bounceY = -65 + Math.sin(gameFrame * 0.15) * 15;
    tilt = -0.2;
  } else if (state === 'sit') {
    bounceY = 18;
    bodyHeight = 38;
  } else if (state === 'bark') {
    bounceY = Math.abs(Math.sin(gameFrame * 0.3)) * -8;
    tailAngle = Math.sin(gameFrame * 0.6) * 0.8;
  }

  ctx.translate(0, bounceY);
  ctx.rotate(tilt);

  // Tail
  ctx.save();
  ctx.translate(-35, -10);
  ctx.rotate(tailAngle);
  ctx.fillStyle = '#8d5524';
  ctx.fillRect(-18, -5, 20, 10);
  ctx.restore();

  // Body
  ctx.fillStyle = '#c68642';
  ctx.beginPath();
  ctx.roundRect(-40, -25, 80, bodyHeight, 16);
  ctx.fill();

  // Legs
  const legSwing = state === 'run' ? Math.sin(gameFrame * 0.3) * 12 : 0;
  ctx.fillStyle = '#8d5524';
  ctx.fillRect(-28 + legSwing, 20, 12, state === 'sit' ? 10 : 25);
  ctx.fillRect(18 - legSwing, 20, 12, state === 'sit' ? 10 : 25);

  // Head
  ctx.fillStyle = '#c68642';
  ctx.beginPath();
  ctx.arc(35, -35, 26, 0, Math.PI * 2);
  ctx.fill();

  // Floppy Ear
  ctx.fillStyle = '#5c3317';
  ctx.beginPath();
  ctx.ellipse(22, -32, 9, 18, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Eye & Nose
  ctx.fillStyle = '#111';
  ctx.beginPath();
  ctx.arc(44, -40, 4, 0, Math.PI * 2);
  ctx.arc(60, -33, 5, 0, Math.PI * 2);
  ctx.fill();

  // Bark speech bubble
  if (state === 'bark') {
    ctx.fillStyle = '#333';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('WOOF! 🐾', 55, -60);
  }

  ctx.restore();
}