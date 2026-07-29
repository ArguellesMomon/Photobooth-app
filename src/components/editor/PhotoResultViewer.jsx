import { useEffect, useState } from 'react';
import { Pencil, RotateCcw, Images, Share, Download } from 'lucide-react';
import confetti from 'canvas-confetti';
import './PhotoResultViewer.css';

/**
 * PhotoResultViewer
 * Shown right after a photo/strip is captured and saved — displays
 * the actual finished image large, not just a "saved!" confirmation,
 * with options to download, share, edit it again, retake it, or move
 * on to the gallery.
 */
function PhotoResultViewer({ blob, captureMode, onEditAgain, onRetake, onViewGallery }) {
  const [previewUrl, setPreviewUrl] = useState(null);
  const canShare = typeof navigator.share === 'function' && typeof navigator.canShare === 'function';

  useEffect(() => {
    const url = URL.createObjectURL(blob);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [blob]);

  // A small celebratory burst the moment a finished photo lands here —
  // in the app's own warm palette rather than generic rainbow confetti.
  // Skipped for anyone who prefers reduced motion.
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    confetti({
      particleCount: 90,
      spread: 70,
      startVelocity: 32,
      origin: { y: 0.3 },
      colors: ['#b5791f', '#d9963c', '#f2e4c9', '#9c3b2e'],
      scalar: 0.9,
    });
  }, []);

  const handleDownload = () => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `photobooth-${Date.now()}.jpg`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleShare = async () => {
    try {
      const file = new File([blob], `photobooth-${Date.now()}.jpg`, { type: 'image/jpeg' });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: 'My Photobooth Strip' });
      }
    } catch {
      // User cancelled the share sheet — nothing to do
    }
  };

  return (
    <div className="photo-result-viewer">
      <div className="photo-result-frame film-edge">
        {previewUrl && (
          <img
            key={previewUrl}
            src={previewUrl}
            alt={`Your finished ${captureMode === 'strip' ? 'photo strip' : 'photo'}`}
          />
        )}
      </div>

      <div className="photo-result-actions">
        <button className="photo-result-button primary" onClick={handleDownload}>
          <Download size={16} strokeWidth={2.25} />
          Download
        </button>
        {canShare && (
          <button className="photo-result-button" onClick={handleShare}>
            <Share size={16} strokeWidth={2.25} />
            Share
          </button>
        )}
      </div>

      <div className="photo-result-nav">
        <button onClick={onEditAgain}>
          <Pencil size={16} strokeWidth={2} />
          Edit Again
        </button>
        <button onClick={onRetake}>
          <RotateCcw size={16} strokeWidth={2} />
          Retake
        </button>
        <button onClick={onViewGallery}>
          <Images size={16} strokeWidth={2} />
          View Gallery
        </button>
      </div>
    </div>
  );
}

export default PhotoResultViewer;