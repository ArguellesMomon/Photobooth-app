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

// Gap inserted between strip shots when a frame has one — see
// `gapColor` per frame below. `none` and `film` have no `gapColor`
// at all, so shots for those stay perfectly flush (no gap, no line).
const STRIP_GAP_SIZE = 12;

const FRAME_CONFIG = {
  film: {
    border: 20,
    background: '#2b1b12',
    sprocketHoles: true,
    sprocketColor: '#faf3e3',
    // No gapColor: a real filmstrip's frames run continuously with no
    // cuts between them, so shots stay flush inside the sprocket border.
  },
  polaroid: {
    border: 15,
    background: '#faf3e3',
    bottomBarRatio: 0.18,
    captionColor: '#2b1b12',
    captionFont: "'Great Vibes', cursive",
    captionSize: 52,
    gapColor: '#faf3e3',
  },
  black: {
    border: 15,
    background: '#000000',
    bottomBarRatio: 0.18,
    captionColor: '#ffffff',
    captionFont: "'Great Vibes', cursive",
    captionSize: 52,
    gapColor: '#000000',
  },
  momento: {
    border: 14,
    background: '#f5ede0',
    bottomBarRatio: 0.14,
    defaultCaption: 'MOMENTO',
    captionColor: '#2b1b12',
    captionFont: "'Courier New', monospace",
    captionSize: 68,
    gapColor: '#f5ede0',
  },
  color: {
    border: 15,
    bottomBarRatio: 0.18,

    // background AND gapColor come from customColor at render time, not here
    captionColor: '#ffffff',
  },
};

const CAPTION_FONT_CACHE = new Set();

/**
 * Ensures a frame's caption webfont (if it has one) is actually
 * downloaded before we draw text with it on canvas. Canvas text
 * silently falls back to a default font if the webfont hasn't
 * finished loading yet — and unlike ordinary DOM text, a font family
 * that's only ever referenced inside ctx.font (never applied to real
 * DOM/CSS text) is NOT automatically fetched by the browser just
 * because it's declared via a Google Fonts <link>. It has to be
 * explicitly requested with the Font Loading API.
 *
 * Cached per font so repeated frame switches don't re-request it.
 * Callers should `await` this before calling `applyFrame` for a
 * frame that has a `captionFont`.
 */
export async function ensureCaptionFontLoaded(frameId) {
  const style = FRAME_CONFIG[frameId];
  if (!style?.captionFont || CAPTION_FONT_CACHE.has(style.captionFont)) return;
  if (typeof document === 'undefined' || !document.fonts) return;

  try {
    await document.fonts.load(`${style.captionSize || 28}px ${style.captionFont}`);
    CAPTION_FONT_CACHE.add(style.captionFont);
  } catch {
    // If the font fails to load (offline, blocked request, etc.), the
    // caption just draws in a fallback font — not worth failing the
    // whole photo render over a caption typeface.
  }
}

/**
 * Returns a NEW canvas with the chosen frame drawn around the source
 * canvas. `customColor` only applies to the 'color' frame. `customText`
 * applies to any frame — it overrides that frame's default caption
 * (e.g. Momento's "MOMENTO") if it has one, or adds a caption to frames
 * that don't (Polaroid, Black, Custom Color) when typed in.
 *
 * `stripLayout` (only relevant in strip capture mode) is
 * `{ shotCount, cellHeight }` describing how the flush-stacked source
 * canvas is divided into individual shots. When the chosen frame has
 * a `gapColor`, a gap of that color is inserted between shots before
 * the border is drawn — so the gap always matches the frame instead
 * of a fixed hardcoded color, and frames with no `gapColor` (None,
 * Film Border) keep the shots perfectly flush.
 *
 * If the frame has a `captionFont`, call `ensureCaptionFontLoaded`
 * first and await it — this function itself stays synchronous.
 */
export function applyFrame(sourceCanvas, frameId, customColor = '#b5501f', customText = '', stripLayout = null) {
  if (frameId === 'none') return sourceCanvas;

  const style = FRAME_CONFIG[frameId];
  if (!style) return sourceCanvas;

  const gapColor = frameId === 'color' ? customColor : style.gapColor;
  const gappedSource = stripLayout && gapColor
    ? insertStripGaps(sourceCanvas, stripLayout.shotCount, stripLayout.cellHeight, gapColor)
    : sourceCanvas;

  const border = style.border;
  const bottomBar = style.bottomBarRatio ? Math.round(gappedSource.height * style.bottomBarRatio) : 0;

  const canvas = document.createElement('canvas');
  canvas.width = gappedSource.width + border * 2;
  canvas.height = gappedSource.height + border * 2 + bottomBar;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = frameId === 'color' ? customColor : style.background;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (style.sprocketHoles) {
    drawSprocketHoles(ctx, canvas.width, canvas.height, style.sprocketColor);
  }

  ctx.drawImage(gappedSource, border, border);

  const captionText = customText || style.defaultCaption || '';
  if (captionText) {
    ctx.fillStyle = style.captionColor;
    ctx.font = `${style.captionSize || 28}px ${style.captionFont || 'monospace'}`;
    ctx.textAlign = 'center';
    const textY = bottomBar > 0
      ? border + gappedSource.height + bottomBar / 2 + 12
      : canvas.height - 12;
    ctx.fillText(captionText, canvas.width / 2, textY);
  }

  return canvas;
}

/**
 * Re-slices a flush-stacked strip (shots back-to-back with zero gap,
 * each exactly `cellHeight` tall) into a NEW canvas with `gapColor`
 * inserted between each shot. Slicing is safe/deterministic because
 * composeStrip always stacks shots with no gap in the first place —
 * shot boundaries are just multiples of cellHeight.
 */
function insertStripGaps(sourceCanvas, shotCount, cellHeight, gapColor) {
  const canvas = document.createElement('canvas');
  canvas.width = sourceCanvas.width;
  canvas.height = cellHeight * shotCount + STRIP_GAP_SIZE * (shotCount - 1);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = gapColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < shotCount; i++) {
    const srcY = i * cellHeight;
    const destY = i * (cellHeight + STRIP_GAP_SIZE);
    ctx.drawImage(
      sourceCanvas,
      0, srcY, canvas.width, cellHeight,
      0, destY, canvas.width, cellHeight,
    );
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