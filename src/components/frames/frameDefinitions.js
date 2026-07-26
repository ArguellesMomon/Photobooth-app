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
  { id: 'momentoBlack', label: 'Momento (Black)' },
  { id: 'cream', label: 'Cream Edge' },
  { id: 'ribbon', label: 'Ribbon' },
  { id: 'hearts', label: 'Hearts' },

  // More distinctive, more “frame-like”
  { id: 'postcard', label: 'Postcard' },
  { id: 'scrapbook', label: 'Scrapbook' },
  { id: 'neon', label: 'Neon Glow' },
  { id: 'ticket', label: 'Ticket Stub' },
  { id: 'lace', label: 'Lace Trim' },

  { id: 'color', label: 'Custom Color' },
];

// Frames that should never show a caption, even if customText exists.
const FRAMES_WITHOUT_CAPTION = new Set(['none', 'film', 'cream', 'hearts']);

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
  },

  polaroid: {
    border: 60,
    background: '#faf3e3',
    bottomBarRatio: 0.18,
    captionColor: '#2b1b12',
    captionFont: "'Great Vibes', cursive",
    captionSize: 120,
    gapColor: '#faf3e3',
  },

  black: {
    border: 60,
    background: '#000000',
    bottomBarRatio: 0.18,
    captionColor: '#ffffff',
    captionFont: "'Great Vibes', cursive",
    captionSize: 120,
    gapColor: '#000000',
  },

  momento: {
    border: 14,
    background: '#f5ede0',
    bottomBarRatio: 0.14,
    defaultCaption: 'MOMENTO',
    captionColor: '#2b1b12',
    captionFont: "'Courier New', monospace",
    captionSize: 120,
    gapColor: '#f5ede0',
  },

  momentoBlack: {
    border: 14,
    background: '#000000',
    bottomBarRatio: 0.14,
    defaultCaption: 'MOMENTO',
    captionColor: '#ffffff',
    captionFont: "'Courier New', monospace",
    captionSize: 120,
    gapColor: '#000000',
  },

  color: {
    border: 15,
    bottomBarRatio: 0.18,
    // background AND gapColor come from customColor at render time, not here
    captionColor: '#ffffff',
  },

  cream: {
    border: 16,
    background: '#f2e4c9',
    gapColor: '#f2e4c9',
  },

  ribbon: {
    border: 24,
    background: '#3a2618',
    gapColor: '#3a2618',
    topBanner: {
      height: 46,
      background: '#b5791f',
      textColor: '#faf3e3',
      font: "'Abril Fatface', serif",
      fontSize: 120,
      defaultText: 'PHOTO BOOTH',
    },
  },

  hearts: {
    border: 26,
    background: '#2b1b12',
    gapColor: '#2b1b12',
    cornerGlyph: '🧡',
  },

  postcard: {
    border: 22,
    background: '#f7efe2',
    gapColor: '#f7efe2',
    bottomBarRatio: 0.16,
    captionColor: '#7a4b2a',
    captionFont: "'Courier New', monospace",
    captionSize: 120,
    topStamp: {
      size: 64,
      text: 'POSTCARD',
      color: '#c97c47',
      rotate: -8,
    },
    cornerDecor: '✦',
  },

  scrapbook: {
    border: 28,
    background: '#efe2c6',
    gapColor: '#efe2c6',
    bottomBarRatio: 0.16,
    captionColor: '#5c4331',
    captionFont: "'Trebuchet MS', sans-serif",
    captionSize: 120,
    tapeCorners: true,
    doodleBorder: true,
  },

  neon: {
    border: 26,
    background: '#110b1f',
    gapColor: '#110b1f',
    bottomBarRatio: 0.12,
    captionColor: '#f8f1ff',
    captionFont: "'Orbitron', sans-serif",
    captionSize: 120,
    glowFrame: true,
    glowColor: '#ff4fd8',
  },

  ticket: {
    border: 20,
    background: '#f7ecd1',
    gapColor: '#f7ecd1',
    bottomBarRatio: 0.15,
    captionColor: '#55371e',
    captionFont: "'Courier New', monospace",
    captionSize: 120,
    perforationHoles: true,
    stampBox: true,
  },

  lace: {
    border: 26,
    background: '#fff8f4',
    gapColor: '#fff8f4',
    bottomBarRatio: 0.14,
    captionColor: '#8b5f6a',
    captionFont: "'Georgia', serif",
    captionSize: 120,
    laceCorners: true,
  },
};

const CAPTION_FONT_CACHE = new Set();

/**
 * Ensures a frame's caption webfont (if it has one) is actually
 * downloaded before we draw text with it on canvas.
 */
export async function ensureCaptionFontLoaded(frameId) {
  const style = FRAME_CONFIG[frameId];
  if (!style) return;
  if (typeof document === 'undefined' || !document.fonts) return;

  const fontsToLoad = [];
  if (style.captionFont) fontsToLoad.push({ font: style.captionFont, size: style.captionSize || 28 });
  if (style.topBanner?.font) fontsToLoad.push({ font: style.topBanner.font, size: style.topBanner.fontSize || 22 });

  for (const { font, size } of fontsToLoad) {
    if (CAPTION_FONT_CACHE.has(font)) continue;
    try {
      await document.fonts.load(`${size}px ${font}`);
      CAPTION_FONT_CACHE.add(font);
    } catch {
      // Fallback font is fine if the webfont is unavailable.
    }
  }
}

/**
 * Returns a NEW canvas with the chosen frame drawn around the source
 * canvas. `customColor` only applies to the 'color' frame. `customText`
 * applies to any frame — except frames in FRAMES_WITHOUT_CAPTION.
 *
 * `stripLayout` (only relevant in strip capture mode) is
 * `{ shotCount, cellHeight }` describing how the flush-stacked source
 * canvas is divided into individual shots. When the chosen frame has
 * a `gapColor`, a gap of that color is inserted between shots before
 * the border is drawn.
 */
export function applyFrame(sourceCanvas, frameId, customColor = '#b45219', customText = '', stripLayout = null) {
  if (frameId === 'none') return sourceCanvas;

  const style = FRAME_CONFIG[frameId];
  if (!style) return sourceCanvas;

  const gapColor = frameId === 'color' ? customColor : style.gapColor;
  const gappedSource = stripLayout && gapColor
    ? insertStripGaps(sourceCanvas, stripLayout.shotCount, stripLayout.cellHeight, gapColor)
    : sourceCanvas;

  const border = style.border;
  const topBannerHeight = style.topBanner ? style.topBanner.height : 0;
  const bottomBar = style.bottomBarRatio ? Math.round(gappedSource.height * style.bottomBarRatio) : 0;

  const canvas = document.createElement('canvas');
  canvas.width = gappedSource.width + border * 2;
  canvas.height = gappedSource.height + border * 2 + bottomBar + topBannerHeight;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = frameId === 'color' ? customColor : style.background;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (style.glowFrame) {
    drawGlowFrame(ctx, canvas.width, canvas.height, style.glowColor || '#ff4fd8');
  }

  if (style.sprocketHoles) {
    drawSprocketHoles(ctx, canvas.width, canvas.height, style.sprocketColor);
  }

  if (style.perforationHoles) {
    drawPerforationHoles(ctx, canvas.width, canvas.height, '#8b6a3d');
  }

  if (style.topBanner) {
    const banner = style.topBanner;
    ctx.fillStyle = banner.background;
    ctx.fillRect(0, 0, canvas.width, banner.height);

    ctx.save();
    ctx.translate(canvas.width / 2, banner.height / 2);
    ctx.rotate((banner.rotate || 0) * Math.PI / 180);
    ctx.fillStyle = banner.textColor;
    ctx.font = `${banner.fontSize}px ${banner.font}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText((customText || banner.defaultText || '').toUpperCase(), 0, 0);
    ctx.restore();

    drawTopBannerDecor(ctx, canvas.width, banner.height, banner.textColor);
  }

  ctx.drawImage(gappedSource, border, border + topBannerHeight);

  if (style.cornerGlyph) {
    const glyphSize = Math.round(border * 0.9);
    ctx.font = `${glyphSize}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const topY = topBannerHeight + border / 2;
    const bottomY = topBannerHeight + border + gappedSource.height + border / 2;
    ctx.fillText(style.cornerGlyph, border / 2, topY);
    ctx.fillText(style.cornerGlyph, canvas.width - border / 2, topY);
    ctx.fillText(style.cornerGlyph, border / 2, bottomY);
    ctx.fillText(style.cornerGlyph, canvas.width - border / 2, bottomY);
  }

  if (style.cornerDecor) {
    const decorSize = Math.round(border * 0.7);
    ctx.font = `${decorSize}px serif`;
    ctx.fillStyle = style.captionColor || '#000';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const topY = topBannerHeight + border / 2;
    const bottomY = topBannerHeight + border + gappedSource.height + border / 2;
    ctx.fillText(style.cornerDecor, border / 2, topY);
    ctx.fillText(style.cornerDecor, canvas.width - border / 2, topY);
    ctx.fillText(style.cornerDecor, border / 2, bottomY);
    ctx.fillText(style.cornerDecor, canvas.width - border / 2, bottomY);
  }

  if (style.tapeCorners) {
    drawTape(ctx, 12, topBannerHeight + 10, 54, 20, -12);
    drawTape(ctx, canvas.width - 66, topBannerHeight + 10, 54, 20, 12);
  }

  if (style.doodleBorder) {
    drawDoodleBorder(ctx, canvas.width, canvas.height, topBannerHeight, '#7a624d');
  }

  if (style.stampBox) {
    drawStampBox(ctx, canvas.width, topBannerHeight, border, canvas.height, '#7a4a22');
  }

  if (style.laceCorners) {
    drawLaceCorners(ctx, canvas.width, canvas.height, topBannerHeight, '#d9b8c2');
  }

  // Caption rendering:
  // - ribbon uses its top banner instead
  // - film / cream / hearts never show any caption at all
  // - other frames can use customText or a default caption
  const captionText = style.topBanner || FRAMES_WITHOUT_CAPTION.has(frameId)
    ? ''
    : (customText || style.defaultCaption || '');

  if (captionText) {
    ctx.fillStyle = style.captionColor;
    ctx.font = `${style.captionSize || 120}px ${style.captionFont || 'monospace'}`;
    ctx.textAlign = 'center';
    const textY = bottomBar > 0
      ? border + topBannerHeight + gappedSource.height + bottomBar / 2 + 12
      : canvas.height - 12;
    ctx.fillText(captionText, canvas.width / 2, textY);
  }

  return canvas;
}

/**
 * Re-slices a flush-stacked strip (shots back-to-back with zero gap,
 * each exactly `cellHeight` tall) into a NEW canvas with `gapColor`
 * inserted between each shot.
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

function drawPerforationHoles(ctx, width, height, holeColor) {
  const holeWidth = 8;
  const holeHeight = 10;
  const spacing = 24;
  ctx.fillStyle = holeColor;
  for (let x = spacing; x < width - spacing; x += spacing) {
    ctx.fillRect(x, 4, holeWidth, holeHeight);
    ctx.fillRect(x, height - 14, holeWidth, holeHeight);
  }
}

function drawGlowFrame(ctx, width, height, glowColor) {
  ctx.save();
  ctx.shadowColor = glowColor;
  ctx.shadowBlur = 24;
  ctx.strokeStyle = glowColor;
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, width - 12, height - 12);
  ctx.restore();

  ctx.save();
  ctx.shadowColor = glowColor;
  ctx.shadowBlur = 12;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1;
  ctx.strokeRect(14, 14, width - 28, height - 28);
  ctx.restore();
}

function drawTopBannerDecor(ctx, width, bannerHeight, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(20, bannerHeight / 2, 4, 0, Math.PI * 2);
  ctx.arc(width - 20, bannerHeight / 2, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawTape(ctx, x, y, w, h, angleDeg) {
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(angleDeg * Math.PI / 180);
  ctx.fillStyle = 'rgba(255, 243, 214, 0.75)';
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.strokeStyle = 'rgba(120, 96, 65, 0.25)';
  ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.restore();
}

function drawDoodleBorder(ctx, width, height, topBannerHeight, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.strokeRect(10, topBannerHeight + 10, width - 20, height - topBannerHeight - 20);
  ctx.restore();
}

function drawStampBox(ctx, width, topBannerHeight, border, totalHeight, color) {
  const boxW = 92;
  const boxH = 38;
  const x = width - border - boxW - 8;
  const y = topBannerHeight + border + 8;

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.setLineDash([]);
  ctx.strokeRect(x, y, boxW, boxH);

  ctx.font = '12px monospace';
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('STAMP', x + boxW / 2, y + boxH / 2);
  ctx.restore();
}

function drawLaceCorners(ctx, width, height, topBannerHeight, color) {
  const r = 14;
  const corners = [
    [18, topBannerHeight + 18],
    [width - 18, topBannerHeight + 18],
    [18, height - 18],
    [width - 18, height - 18],
  ];

  ctx.save();
  ctx.fillStyle = color;
  for (const [cx, cy] of corners) {
    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI * 2 * i) / 8;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}