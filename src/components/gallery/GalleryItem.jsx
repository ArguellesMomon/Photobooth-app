import { useEffect, useState } from 'react';
import { Pin, PinOff, Trash2, Check } from 'lucide-react';
import './GalleryItem.css';

/**
 * GalleryItem
 * One strip/photo thumbnail in the grid. Creates a temporary object
 * URL from the stored Blob and revokes it on unmount to avoid memory
 * leaks.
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
      <button className="gallery-item-image-button" onClick={handleClick}>
        <img src={imageUrl} alt={`${item.captureMode} photo from gallery`} />
        {item.pinned && (
          <span className="gallery-item-pin">
            <Pin size={14} strokeWidth={2} fill="currentColor" />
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
          <button onClick={() => onDelete(item.id)} aria-label="Delete">
            <Trash2 size={16} strokeWidth={2} />
          </button>
        </div>
      )}
    </div>
  );
}

export default GalleryItem;
