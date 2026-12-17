const puppyImage = new Image();
puppyImage.src = 'assets/puppy.png';

export function drawAnimation(ctx, state, gameFrame) {
  if (!puppyImage.complete) return;

  // Keep the puppy's natural proportions scaled cleanly to fit the 400x400 canvas
  const targetHeight = 220;
  const aspectRatio = puppyImage.naturalWidth / puppyImage.naturalHeight;
  const targetWidth = targetHeight * aspectRatio;

  let offsetX = 0;
  let offsetY = 0;
  let rotation = 0;
  let scaleX = 1;
  let scaleY = 1;

  // Animate the single image based on the current voice/keyboard command
  if (state === 'idle') {
    // Gentle breathing motion
    scaleY = 1 + Math.sin(gameFrame * 0.08) * 0.03;
    scaleX = 1 - Math.sin(gameFrame * 0.08) * 0.02;
  } else if (state === 'run') {
    // Fast energetic hop and forward lean
    offsetY = -Math.abs(Math.sin(gameFrame * 0.25)) * 28;
    offsetX = Math.sin(gameFrame * 0.12) * 12;
    rotation = Math.sin(gameFrame * 0.25) * 0.12;
  } else if (state === 'jump') {
    // High jump with stretch & squash
    const jumpWave = Math.sin(gameFrame * 0.14);
    offsetY = -Math.abs(jumpWave) * 85;
    scaleY = 1 + Math.abs(jumpWave) * 0.12;
    scaleX = 1 - Math.abs(jumpWave) * 0.08;
  } else if (state === 'sit') {
    // Settled down lower on the ground
    offsetY = 25;
    scaleY = 0.92;
    scaleX = 1.05;
  } else if (state === 'bark') {
    // Quick excited bounce + "WOOF!" text
    offsetY = -Math.abs(Math.sin(gameFrame * 0.35)) * 14;
    rotation = Math.sin(gameFrame * 0.35) * 0.08;
  }

  ctx.save();
  // Anchor at the bottom-center of the puppy so squishing/sitting stays on the ground
  ctx.translate(200 + offsetX, 320 + offsetY);
  ctx.rotate(rotation);
  ctx.scale(scaleX, scaleY);

  ctx.drawImage(
    puppyImage,
    -targetWidth / 2,
    -targetHeight,
    targetWidth,
    targetHeight
  );
  ctx.restore();

  // Draw speech bubble when barking
  if (state === 'bark') {
    ctx.save();
    ctx.fillStyle = '#333';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('WOOF! 🐾', 255, 110);
    ctx.restore();
  }
}