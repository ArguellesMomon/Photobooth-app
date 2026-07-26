import { useCallback } from 'react';

// This is now a device-safety ceiling, not a storage budget — per the
// request, quality is no longer traded off against file size. RATIOS
// in canvasHelpers.js is already tuned so its own worst case (a
// 4-shot strip with a big-border frame) tops out around 3702px, so in
// normal use this cap never actually engages; it's just a backstop in
// case a future frame preset pushes a canvas past what mobile
// browsers can reliably render (~4096px on a side).
const MAX_DIMENSION = 4096;
const JPEG_QUALITY = 0.95; // near-lossless — file size is no longer the priority

/**
 * useImageCompression
 * Takes a <canvas> that already has the final image drawn on it and
 * returns a JPEG Blob at (practically) full resolution — only resized
 * if it would exceed MAX_DIMENSION, the device-safety ceiling above.
 */
export function useImageCompression() {
  const compressCanvas = useCallback((sourceCanvas) => {
    return new Promise((resolve) => {
      const { width, height } = sourceCanvas;
      const scale = Math.min(1, MAX_DIMENSION / Math.max(width, height));

      let outputCanvas = sourceCanvas;
      if (scale < 1) {
        outputCanvas = document.createElement('canvas');
        outputCanvas.width = Math.round(width * scale);
        outputCanvas.height = Math.round(height * scale);
        const ctx = outputCanvas.getContext('2d');
        // Same reasoning as drawCover in canvasHelpers.js: the default
        // smoothing quality makes any scaled draw look softer than it
        // needs to, independent of the actual resolution involved.
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(sourceCanvas, 0, 0, outputCanvas.width, outputCanvas.height);
      }

      outputCanvas.toBlob((blob) => resolve(blob), 'image/jpeg', JPEG_QUALITY);
    });
  }, []);

  return { compressCanvas };
}