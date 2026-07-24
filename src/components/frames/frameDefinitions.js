/**
 * Frame styles are applied by drawing directly onto the final canvas
 * (after filters + stickers are baked in), so the exported image
 * includes the frame permanently.
 */
export const FRAME_STYLES = [
  { id: 'none', label: 'None' },
  { id: 'film', label: 'Film Border' },
  { id: 'polaroid', label: 'Polaroid' },
  { id: 'color', label: 'Custom Color' },
];

/**
 * Returns a NEW canvas with the chosen frame drawn around the source
 * canvas. `customColor` and `customText` only apply to frames that use
 * them (color border, polaroid caption).
 */
export function applyFrame(sourceCanvas, frameId, customColor = '#b5501f', customText = '') {
  if (frameId === 'none') return sourceCanvas;

  const BORDER = frameId === 'polaroid' ? 0 : 20;
  const BOTTOM_BAR = frameId === 'polaroid' ? Math.round(sourceCanvas.height * 0.18) : 0;

  const canvas = document.createElement('canvas');
  canvas.width = sourceCanvas.width + BORDER * 2;
  canvas.height = sourceCanvas.height + BORDER * 2 + BOTTOM_BAR;
  const ctx = canvas.getContext('2d');

  if (frameId === 'film') {
    ctx.fillStyle = '#2b1b12';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawSprocketHoles(ctx, canvas.width, canvas.height);
  } else if (frameId === 'polaroid') {
    ctx.fillStyle = '#faf3e3';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  } else if (frameId === 'color') {
    ctx.fillStyle = customColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  ctx.drawImage(sourceCanvas, BORDER, BORDER);

  if (frameId === 'polaroid' && customText) {
    ctx.fillStyle = '#2b1b12';
    ctx.font = '32px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(customText, canvas.width / 2, sourceCanvas.height + BOTTOM_BAR / 2 + 12);
  }
  if (frameId === 'color' && customText) {
    ctx.fillStyle = '#ffffff';
    ctx.font = '28px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(customText, canvas.width / 2, canvas.height - 12);
  }

  return canvas;
}

/** Draws small rectangular "sprocket holes" down both sides — the film-strip motif. */
function drawSprocketHoles(ctx, width, height) {
  const holeSize = 8;
  const spacing = 24;
  ctx.fillStyle = '#faf3e3';
  for (let y = spacing; y < height - spacing; y += spacing) {
    ctx.fillRect(6, y, holeSize, holeSize);
    ctx.fillRect(width - 6 - holeSize, y, holeSize, holeSize);
  }
}
