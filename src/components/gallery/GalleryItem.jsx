import { useEffect, useState } from 'react';
import { Pin, Check } from 'lucide-react';
import './GalleryItem.css';

// Formats a stored timestamp the way a handwritten polaroid caption
// would read: short month + day, e.g. "Jul 24".
function formatCaptionDate(timestamp) {
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

/**
 * GalleryItem
 * One strip/photo thumbnail in the grid, styled as a pinned polaroid
 * print: a pushpin, a square photo, and a caption strip with the
 * capture mode + date. Creates a temporary object URL from the
 * stored Blob and revokes it on unmount to avoid memory leaks.
 */
function GalleryItem({ item, isSelected, isSelectMode, onToggleSelect, onOpen }) {
  const [imageUrl, setImageUrl] = useState(null);

  useEffect(() => {
    const url = URL.createObjectURL(item.image);
    setImageUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [item.image]);

  const handleClick = () => {
    if (isSelectMode) {
      onToggleSelect(item.id);
    } else {
      onOpen(item);
    }
  };

  if (!imageUrl) return null;

  return (
    <div className={`gallery-item ${isSelected ? 'selected' : ''}`}>
      {/* Decorative pushpin — purely visual, gives each print the feel
          of being tacked to the corkboard behind it */}
      <span className="gallery-item-pushpin" aria-hidden="true" />

      <button className="gallery-item-image-button" onClick={handleClick}>
        <img src={imageUrl} alt={`${item.captureMode} photo from gallery`} />
        {item.pinned && (
          <span className="gallery-item-favorite">
            <Pin size={12} strokeWidth={2.25} fill="currentColor" />
          </span>
        )}
        {isSelectMode && (
          <span className={`gallery-item-checkbox ${isSelected ? 'checked' : ''}`} aria-hidden="true">
            {isSelected && <Check size={14} strokeWidth={3} />}
          </span>
        )}
      </button>


      {/* Caption strip — the white margin a real polaroid leaves along
          the bottom, holding the capture mode + date like a note */}
      <div className="gallery-item-caption">
        <span>{item.captureMode}</span>
        <span className="gallery-item-caption-date">{formatCaptionDate(item.createdAt)}</span>
      </div>
    </div>
  );
}

export default GalleryItem;