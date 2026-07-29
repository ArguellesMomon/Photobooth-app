import { useEffect, useState } from 'react';

/**
 * HubPhotoStrip
 * One of the two floating strips in the Hub's background decoration.
 * Shows the person's own most recent saved photo when one exists —
 * tappable, jumping straight into the Gallery — so the "decoration"
 * is actually a glanceable memory instead of a generic graphic.
 * Falls back to the placeholder image when there's no photo yet (a
 * first launch, or an empty gallery), so the screen still looks
 * intentional rather than broken.
 */
function HubPhotoStrip({ item, fallbackSrc, className, onOpenGallery }) {
  const [photoUrl, setPhotoUrl] = useState(null);

  useEffect(() => {
    if (!item) {
      setPhotoUrl(null);
      return;
    }
    const url = URL.createObjectURL(item.image);
    setPhotoUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [item]);

  if (item && photoUrl) {
    return (
      <button
        type="button"
        className={`hub-strip hub-strip--interactive ${className}`}
        onClick={onOpenGallery}
        aria-label="View your recent photos in the gallery"
      >
        <img src={photoUrl} alt="" />
      </button>
    );
  }

  return (
    <div className={`hub-strip ${className}`}>
      <img src={fallbackSrc} alt="" />
    </div>
  );
}

export default HubPhotoStrip;