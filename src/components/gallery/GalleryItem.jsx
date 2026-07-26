import { useEffect, useState } from 'react';
import { Pin, PinOff, Trash2, Check } from 'lucide-react';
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
function GalleryItem({ item, isSelected, isSelectMode, onToggleSelect, onTogglePin, onDelete, onOpen }) {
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
        {/* Bottom scrim keeps the pin/delete buttons legible over any photo */}
        <span className="gallery-item-scrim" aria-hidden="true" />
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

      {!isSelectMode && (
        <div className="gallery-item-actions">
          <button onClick={() => onTogglePin(item.id)} aria-label={item.pinned ? 'Unpin' : 'Pin'}>
            {item.pinned ? <PinOff size={16} strokeWidth={2} /> : <Pin size={16} strokeWidth={2} />}
          </button>
          <button onClick={() => onDelete(item.id)} aria-label="Delete" className="gallery-item-delete">
            <Trash2 size={16} strokeWidth={2} />
          </button>
        </div>
      )}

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