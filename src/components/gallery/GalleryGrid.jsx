import GalleryItem from './GalleryItem';
import './GalleryGrid.css';

/**
 * GalleryGrid
 * Responsive grid of saved strips/photos.
 */
function GalleryGrid({ items, selectedIds, isSelectMode, onToggleSelect, onTogglePin, onDelete, onOpen }) {
  return (
    <div className="gallery-grid">
      {items.map((item) => (
        <GalleryItem
          key={item.id}
          item={item}
          isSelected={selectedIds.includes(item.id)}
          isSelectMode={isSelectMode}
          onToggleSelect={onToggleSelect}
          onTogglePin={onTogglePin}
          onDelete={onDelete}
          onOpen={onOpen}
        />
      ))}
    </div>
  );
}

export default GalleryGrid;
