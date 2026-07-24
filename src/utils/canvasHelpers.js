import { getFilterById } from './filterDefinitions';
import { applyCssFilterToImageData } from './pixelFilters';

/** Output pixel dimensions for a single photo cell, per ratio. */
export const RATIOS = {
  strip3: { id: 'strip3', label: '3 Strip Photo', width: 600, height: 450, shotCount: 3 },
  strip4: { id: 'strip4', label: '4 Strip Photo', width: 600, height: 450, shotCount: 4 },
  square: { id: 'square', label: 'Square', width: 900, height: 900 },
  portrait: { id: 'portrait', label: 'Portrait', width: 900, height: 1125 },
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
 * Combines an array of raw shot canvases into one tall strip (Classic
 * Strip layout). Only a small GAP is baked in between shots, for
 * visual separation — no outer margin, so the strip's own edges are
 * the photo edges. That way "no frame" really means no border, and
 * a frame picked afterward (e.g. a colored border) wraps cleanly
 * around the strip instead of layering on top of a built-in one.
 */
export function composeStrip(shotCanvases) {
  const GAP = 16;
  const cellWidth = shotCanvases[0].width;
  const cellHeight = shotCanvases[0].height;

  const canvas = document.createElement('canvas');
  canvas.width = cellWidth;
  canvas.height = cellHeight * shotCanvases.length + GAP * (shotCanvases.length - 1);
  const ctx = canvas.getContext('2d');

  // Fill just the gap color so the seams between shots read as a thin
  // divider rather than transparent (which would turn black on JPEG export).
  ctx.fillStyle = '#faf3e3';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  shotCanvases.forEach((shotCanvas, index) => {
    const y = index * (cellHeight + GAP);
    ctx.drawImage(shotCanvas, 0, y);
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