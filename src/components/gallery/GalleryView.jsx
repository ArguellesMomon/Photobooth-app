import { useEffect, useState } from 'react';
import { ArrowLeft, ListChecks, X, AlertTriangle, Pin, PinOff, Trash2, Download, Share } from 'lucide-react';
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
 * full-size preview modal when a photo is tapped. Pin/delete for a
 * single photo live in that preview modal rather than on each grid
 * card, keeping the grid uncluttered while still reachable in one tap.
 */
function GalleryView({ onBack, onTakePhoto }) {
  const gallery = useGallery();
  const { toast, isLeaving, showToast, dismissToast } = useToast();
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

  const handleTogglePinInModal = () => {
    gallery.togglePin(openedItem.id);
    // Keep the modal's own pinned-state in sync immediately, rather
    // than waiting for the next gallery reload to flip the icon.
    setOpenedItem((prev) => (prev ? { ...prev, pinned: !prev.pinned } : prev));
  };

  const canShare = typeof navigator.share === 'function' && typeof navigator.canShare === 'function';

  const handleDownloadFromModal = () => {
    const url = URL.createObjectURL(openedItem.image);
    const link = document.createElement('a');
    link.href = url;
    link.download = `photobooth-${openedItem.id}.jpg`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleShareFromModal = async () => {
    try {
      const file = new File([openedItem.image], `photobooth-${openedItem.id}.jpg`, { type: 'image/jpeg' });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: 'My Photobooth Strip' });
      }
    } catch {
      // User cancelled the share sheet — nothing to do
    }
  };

  const handleDeleteFromModal = () => {
    gallery.deleteStrip(openedItem.id);
    setOpenedItem(null);
    showToast('Photo deleted', {
      actionLabel: 'Undo',
      onAction: () => gallery.undoDelete(openedItem.id),
      icon: Trash2,
    });
  };

  const handleBatchDelete = () => {
    const count = gallery.selectedIds.length;
    gallery.batchDelete();
    setIsSelectMode(false);
    showToast(`${count} photos deleted`, { icon: Trash2 });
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
        {openedItem && (
          <div className="gallery-preview-actions">
            <button onClick={handleTogglePinInModal}>
              {openedItem.pinned ? <PinOff size={16} strokeWidth={2.25} /> : <Pin size={16} strokeWidth={2.25} />}
              {openedItem.pinned ? 'Unpin' : 'Pin'}
            </button>
            <button onClick={handleDownloadFromModal}>
              <Download size={16} strokeWidth={2.25} />
              Download
            </button>
            {canShare && (
              <button onClick={handleShareFromModal}>
                <Share size={16} strokeWidth={2.25} />
                Share
              </button>
            )}
            <button className="gallery-preview-delete" onClick={handleDeleteFromModal}>
              <Trash2 size={16} strokeWidth={2.25} />
              Delete
            </button>
          </div>
        )}
      </Modal>

      <Toast toast={toast} isLeaving={isLeaving} onDismiss={dismissToast} />
    </div>
  );
}

export default GalleryView;