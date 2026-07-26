import { useEffect, useState } from 'react';
import { ArrowLeft, ListChecks, X, AlertTriangle } from 'lucide-react';
import { useGallery } from '../../hooks/useGallery';
import { useToast } from '../../hooks/useToast';
import GalleryGrid from './GalleryGrid';
import GalleryFilters from './GalleryFilters';
import BatchActionsBar from './BatchActionsBar';
import EmptyState from './EmptyState';
import Toast from '../shared/Toast';
import Modal from '../shared/Modal';
import './GalleryView.css';

/**
 * GalleryView
 * Container for the whole Gallery tab: loads strips via useGallery,
 * renders filters/sort, the grid, multi-select batch actions, and a
 * full-size preview modal when a photo is tapped.
 */
function GalleryView({ onBack, onTakePhoto }) {
  const gallery = useGallery();
  const { toast, showToast, dismissToast } = useToast();
  const [isSelectMode, setIsSelectMode] = useState(false);
  const [openedItem, setOpenedItem] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  // Create the full-size preview URL once per opened item, and revoke
  // it on cleanup — creating it inline in JSX would generate a new
  // (leaked) URL on every re-render while the modal is open.
  useEffect(() => {
    if (!openedItem) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(openedItem.image);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [openedItem]);

  const handleDelete = (id) => {
    gallery.deleteStrip(id);
    showToast('Photo deleted', {
      actionLabel: 'Undo',
      onAction: () => gallery.undoDelete(id),
    });
  };

  const handleBatchDelete = () => {
    const count = gallery.selectedIds.length;
    gallery.batchDelete();
    setIsSelectMode(false);
    showToast(`${count} photos deleted`);
  };

  if (gallery.dbError) {
    return (
      <div className="gallery-error">
        <AlertTriangle size={28} strokeWidth={1.75} />
        <p>Storage full — delete some strips or pin your favorites.</p>
      </div>
    );
  }

  return (
    <div className="gallery-view">
      <div className="gallery-top-bar">
        <button className="gallery-back-button" onClick={onBack}>
          <ArrowLeft size={18} strokeWidth={2} />
          Back
        </button>
        <div className="gallery-top-bar-title">
          <h2>Your Photos</h2>
          {gallery.allCount > 0 && (
            <span className="gallery-count">{gallery.allCount} saved</span>
          )}
        </div>
        <button
          className={`gallery-select-toggle ${isSelectMode ? 'active' : ''}`}
          onClick={() => {
            setIsSelectMode((prev) => !prev);
            gallery.clearSelection();
          }}
        >
          {isSelectMode ? <X size={16} strokeWidth={2.5} /> : <ListChecks size={16} strokeWidth={2} />}
          {isSelectMode ? 'Done' : 'Select'}
        </button>
      </div>

      <div className="gallery-view-header">
        <GalleryFilters
          filterPinned={gallery.filterPinned}
          onTogglePinnedFilter={gallery.setFilterPinned}
          filterMode={gallery.filterMode}
          onChangeMode={gallery.setFilterMode}
          filterDateRange={gallery.filterDateRange}
          onChangeDateRange={gallery.setFilterDateRange}
          sortOrder={gallery.sortOrder}
          onChangeSort={gallery.setSortOrder}
        />
      </div>

      {!gallery.isLoading && gallery.allCount === 0 && <EmptyState onTakePhoto={onTakePhoto} />}

      {gallery.allCount > 0 && (
        <GalleryGrid
          items={gallery.items}
          selectedIds={gallery.selectedIds}
          isSelectMode={isSelectMode}
          onToggleSelect={gallery.toggleSelect}
          onTogglePin={gallery.togglePin}
          onDelete={handleDelete}
          onOpen={setOpenedItem}
        />
      )}

      {isSelectMode && gallery.selectedIds.length > 0 && (
        <BatchActionsBar
          selectedCount={gallery.selectedIds.length}
          onDelete={handleBatchDelete}
          onPin={gallery.batchPin}
          onCancel={() => {
            setIsSelectMode(false);
            gallery.clearSelection();
          }}
        />
      )}

      <Modal isOpen={!!openedItem} onClose={() => setOpenedItem(null)}>
        {previewUrl && (
          <div className="gallery-preview-frame">
            <span className="gallery-preview-sprockets" aria-hidden="true" />
            <img
              src={previewUrl}
              alt="Full-size photo"
              className="gallery-preview-image"
            />
            <span className="gallery-preview-sprockets" aria-hidden="true" />
          </div>
        )}
      </Modal>

      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  );
}

export default GalleryView;