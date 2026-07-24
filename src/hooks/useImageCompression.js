import { useCallback } from 'react';

const MAX_DIMENSION = 1600; // resize the long edge to at most 1600px
const JPEG_QUALITY = 0.8;   // ~80% quality

/**
 * useImageCompression
 * Takes a <canvas> that already has the final image drawn on it and
 * returns a compressed JPEG Blob, resized so its longest edge is at
 * most MAX_DIMENSION. Keeps IndexedDB storage usage predictable.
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
        ctx.drawImage(sourceCanvas, 0, 0, outputCanvas.width, outputCanvas.height);
      }

      outputCanvas.toBlob((blob) => resolve(blob), 'image/jpeg', JPEG_QUALITY);
    });
  }, []);

  return { compressCanvas };
}
