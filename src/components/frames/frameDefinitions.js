/**
 * Frame styles are applied by drawing directly onto the final canvas
 * (after filters + stickers are baked in), so the exported image
 * includes the frame permanently.
 *
 * Each frame (besides 'none') has a config below describing its
 * border width, background color, and optional caption. Adding a new
 * frame preset is just adding one entry here plus a swatch style in
 * FramePicker.css — applyFrame doesn't need to change.
 */
export const FRAME_STYLES = [
  { id: 'none', label: 'None' },
  { id: 'film', label: 'Film Border' },
  { id: 'polaroid', label: 'Polaroid' },
  { id: 'black', label: 'Black Border' },
  { id: 'momento', label: 'Momento' },
  { id: 'color', label: 'Custom Color' },
];

const FRAME_CONFIG = {
  film: {
    border: 20,
    background: '#2b1b12',
    sprocketHoles: true,
    sprocketColor: '#faf3e3',
  },
  polaroid: {
    border: 15,
    background: '#faf3e3',
    bottomBarRatio: 0.18,
    captionColor: '#2b1b12',
  },
  black: {
    border: 15,
    background: '#000000',
    bottomBarRatio: 0.18,
    captionColor: '#ffffff',
  },
  momento: {
    border: 14,
    background: '#f5ede0',
    bottomBarRatio: 0.14,
    defaultCaption: 'MOMENTO',
    captionColor: '#2b1b12',
    captionFont: "'Courier New', monospace",
    captionSize: 34,
  },
  color: {
    border: 20,
    bottomBarRatio: 0.14,

    // background comes from customColor at render time, not here
    captionColor: '#ffffff',
  },
};

/**
 * Returns a NEW canvas with the chosen frame drawn around the source
 * canvas. `customColor` only applies to the 'color' frame. `customText`
 * applies to any frame — it overrides that frame's default caption
 * (e.g. Momento's "MOMENTO") if it has one, or adds a caption to frames
 * that don't (Polaroid, Black, Custom Color) when typed in.
 */
export function applyFrame(sourceCanvas, frameId, customColor = '#b5501f', customText = '') {
  if (frameId === 'none') return sourceCanvas;

  const style = FRAME_CONFIG[frameId];
  if (!style) return sourceCanvas;

  const border = style.border;
  const bottomBar = style.bottomBarRatio ? Math.round(sourceCanvas.height * style.bottomBarRatio) : 0;

  const canvas = document.createElement('canvas');
  canvas.width = sourceCanvas.width + border * 2;
  canvas.height = sourceCanvas.height + border * 2 + bottomBar;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = frameId === 'color' ? customColor : style.background;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (style.sprocketHoles) {
    drawSprocketHoles(ctx, canvas.width, canvas.height, style.sprocketColor);
  }

  ctx.drawImage(sourceCanvas, border, border);

  const captionText = customText || style.defaultCaption || '';
  if (captionText) {
    ctx.fillStyle = style.captionColor;
    ctx.font = `${style.captionSize || 28}px ${style.captionFont || 'monospace'}`;
    ctx.textAlign = 'center';
    const textY = bottomBar > 0
      ? border + sourceCanvas.height + bottomBar / 2 + 12
      : canvas.height - 12;
    ctx.fillText(captionText, canvas.width / 2, textY);
  }

  return canvas;
}

/** Draws small rectangular "sprocket holes" down both sides — the film-strip motif. */
function drawSprocketHoles(ctx, width, height, holeColor) {
  const holeSize = 8;
  const spacing = 24;
  ctx.fillStyle = holeColor;
  for (let y = spacing; y < height - spacing; y += spacing) {
    ctx.fillRect(6, y, holeSize, holeSize);
    ctx.fillRect(width - 6 - holeSize, y, holeSize, holeSize);
  }
}