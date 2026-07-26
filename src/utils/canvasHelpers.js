import { getFilterById } from './filterDefinitions';
import { applyCssFilterToImageData } from './pixelFilters';

/** Output pixel dimensions for a single photo cell, per ratio.
 *
 * These are set as high as they safely can be — the real ceiling here
 * isn't storage (that's a separate, deliberately generous cap in
 * useImageCompression.js), it's that many mobile browsers refuse to
 * render a <canvas> past roughly 4096px on a side (or ~16.7 megapixels
 * total) and will silently produce a blank image past that, rather
 * than erroring. `applyFrame` adds a border (and sometimes a caption
 * bar sized as a % of height) on top of these numbers, and a strip
 * stacks 3-4 shots into ONE tall canvas before that — so the true
 * worst case to check against that ceiling is a 4-shot strip with the
 * biggest-border frame (Black/Polaroid: 60px border + 18% bottom bar),
 * not a single photo. At the numbers below, that worst case lands
 * around 1120x3702px (~4.1MP) — comfortably under the ceiling. Single
 * square/portrait photos have no stacking, so they land even further
 * from it (~3120x3660, ~11.4MP) despite their larger base size.
 */
export const RATIOS = {
  strip3: { id: 'strip3', label: '3 Strip Photo', width: 1000, height: 750, shotCount: 3 },
  strip4: { id: 'strip4', label: '4 Strip Photo', width: 1000, height: 750, shotCount: 4 },
  square: { id: 'square', label: 'Square', width: 3000, height: 3000 },
  portrait: { id: 'portrait', label: 'Portrait', width: 2400, height: 3000 },
};

/**
 * Which ratios make sense depends on the capture mode — a "strip" is
 * always the tall multi-shot shape (pick 3 or 4 shots); a single photo
 * is square or portrait, never a multi-shot strip shape.
 */
export const RATIOS_BY_MODE = {
  single: ['square', 'portrait'],
  strip: ['strip3', 'strip4'],
};

/**
 * Crops `source` to "cover" a target box (like CSS object-fit: cover)
 * and draws it onto ctx, optionally mirrored horizontally.
 */
function drawCover(ctx, source, sourceWidth, sourceHeight, targetWidth, targetHeight, mirror) {
  const sourceRatio = sourceWidth / sourceHeight;
  const targetRatio = targetWidth / targetHeight;

  let sx, sy, sw, sh;
  if (sourceRatio > targetRatio) {
    sh = sourceHeight;
    sw = sourceHeight * targetRatio;
    sx = (sourceWidth - sw) / 2;
    sy = 0;
  } else {
    sw = sourceWidth;
    sh = sourceWidth / targetRatio;
    sx = 0;
    sy = (sourceHeight - sh) / 2;
  }

  // Browsers default new canvases to LOW/MEDIUM smoothing quality —
  // fine for 1:1 copies, but this draw is a crop-and-scale, and low
  // quality here is a real, visible source of blur/softness on its
  // own, independent of the source or output resolution.
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  if (mirror) {
    ctx.translate(targetWidth, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(source, sx, sy, sw, sh, 0, 0, targetWidth, targetHeight);
  if (mirror) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
}

/** Captures a single raw (unfiltered) frame from a live <video> element. */
export function captureVideoFrame(videoEl, ratioId, isMirrored) {
  const ratio = RATIOS[ratioId] || RATIOS.strip3;
  const canvas = document.createElement('canvas');
  canvas.width = ratio.width;
  canvas.height = ratio.height;
  const ctx = canvas.getContext('2d');
  drawCover(ctx, videoEl, videoEl.videoWidth, videoEl.videoHeight, ratio.width, ratio.height, isMirrored);
  return canvas;
}

/** Converts an uploaded <img> into a raw canvas matching the chosen ratio (upload fallback path). */
export function imageToCanvas(imgEl, ratioId) {
  const ratio = RATIOS[ratioId] || RATIOS.strip3;
  const canvas = document.createElement('canvas');
  canvas.width = ratio.width;
  canvas.height = ratio.height;
  const ctx = canvas.getContext('2d');
  drawCover(ctx, imgEl, imgEl.naturalWidth, imgEl.naturalHeight, ratio.width, ratio.height, false);
  return canvas;
}

/**
 * Combines an array of raw shot canvases into one tall strip, shots
 * stacked directly edge-to-edge with zero gap between them.
 *
 * Deliberately no gap and no fill color here: whether there's a gap
 * at all — and what color it is — depends on which frame gets chosen
 * later (a Polaroid frame wants a white gap, a Black frame wants a
 * black gap, "None"/"Film Border" want no gap at all). Since frame
 * choice happens after this runs, baking in a fixed gap here would
 * either be the wrong color or need to get re-composed anyway.
 * `applyFrame` handles inserting a frame-matched gap when needed.
 */
export function composeStrip(shotCanvases) {
  const cellWidth = shotCanvases[0].width;
  const cellHeight = shotCanvases[0].height;

  const canvas = document.createElement('canvas');
  canvas.width = cellWidth;
  canvas.height = cellHeight * shotCanvases.length;
  const ctx = canvas.getContext('2d');

  shotCanvases.forEach((shotCanvas, index) => {
    ctx.drawImage(shotCanvas, 0, index * cellHeight);
  });

  return canvas;
}

/** Picks the right composition depending on capture mode. */
export function composeRawShots(shots, captureMode) {
  return captureMode === 'strip' ? composeStrip(shots) : shots[0];
}

/**
 * Bakes the chosen filter (and film grain, if applicable) permanently into a NEW canvas.
 *
 * Filters are applied by hand, pixel-by-pixel, rather than via the canvas
 * `ctx.filter` property. `ctx.filter` support is inconsistent across
 * browsers/WebViews (notably older Safari and many embedded/Android
 * WebViews) — it can be set without error and simply never change the
 * rendered pixels, which looks exactly like "nothing happens when I tap
 * a filter." Doing the math ourselves works the same everywhere.
 */
export function bakeFilter(sourceCanvas, filterId) {
  const filter = getFilterById(filterId);
  const canvas = document.createElement('canvas');
  canvas.width = sourceCanvas.width;
  canvas.height = sourceCanvas.height;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(sourceCanvas, 0, 0);

  if (filter.css && filter.css !== 'none') {
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    applyCssFilterToImageData(imageData, filter.css);
    ctx.putImageData(imageData, 0, 0);
  }

  if (filter.hasGrainOverlay) {
    addFilmGrain(ctx, canvas.width, canvas.height);
  }
  return canvas;
}

/** Adds a light film-grain texture. Runs once at bake time, not per frame, so it stays cheap. */
function addFilmGrain(ctx, width, height) {
  const grainCount = Math.floor((width * height) / 400);
  for (let i = 0; i < grainCount; i++) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    const shade = Math.random() > 0.5 ? 255 : 0;
    ctx.fillStyle = `rgba(${shade}, ${shade}, ${shade}, 0.06)`;
    ctx.fillRect(x, y, 1.5, 1.5);
  }
}

/** Sticker font size as a fraction of the photo's width, at scale=1. Shared by the live editor preview and the final bake so the two always agree. */
export const STICKER_SIZE_RATIO = 0.08;

/**
 * Creates a small square JPEG data URL cropped from the center of a
 * canvas — used for the filter picker's swatches so people preview
 * each filter on their own actual photo instead of a generic
 * placeholder graphic. This only feeds a decorative CSS `filter`
 * preview, never the real export (that always goes through the
 * pixel-accurate bakeFilter above), so relying on the browser's CSS
 * filter support here is fine.
 */
export function createThumbnailDataUrl(sourceCanvas, size = 100) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const side = Math.min(sourceCanvas.width, sourceCanvas.height);
  const sx = (sourceCanvas.width - side) / 2;
  const sy = (sourceCanvas.height - side) / 2;
  ctx.drawImage(sourceCanvas, sx, sy, side, side, 0, 0, size, size);

  return canvas.toDataURL('image/jpeg', 0.7);
}

/** Draws placed stickers (percentage-positioned) directly onto a canvas. */
export function drawStickersOnCanvas(canvas, stickers) {
  const ctx = canvas.getContext('2d');
  stickers.forEach((sticker) => {
    const fontSize = sticker.scale * canvas.width * STICKER_SIZE_RATIO;
    ctx.font = `${fontSize}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const x = (sticker.x / 100) * canvas.width;
    const y = (sticker.y / 100) * canvas.height;
    ctx.fillText(sticker.emoji, x, y);
  });
  return canvas;
}