import { useState } from 'react';
import { SlidersHorizontal, Sticker as StickerIcon, Frame as FrameIcon, Check, RotateCcw } from 'lucide-react';
import FilterPicker from '../filters/FilterPicker';
import StickerPicker from '../stickers/StickerPicker';
import FramePicker from '../frames/FramePicker';
import './EditorToolbar.css';

const TABS = [
  { id: 'filters', label: 'Filters', icon: SlidersHorizontal },
  { id: 'stickers', label: 'Stickers', icon: StickerIcon },
  { id: 'frame', label: 'Frame', icon: FrameIcon },
];

/**
 * EditorToolbar
 * Compact bottom sheet for editing tools.
 * Only one panel shows at a time, and each panel is designed to stay
 * short enough on mobile so the photo preview remains large.
 */
function EditorToolbar({
  filterId, onSelectFilter, photoThumbnail,
  onAddSticker, stickerCount, onClearStickers,
  frameId, onSelectFrame, customColor, onChangeColor, customText, onChangeText,
  onFinalize, onResetAll, hasEdits,
  saveError,
}) {
  const [activeTab, setActiveTab] = useState('filters');

  return (
    <div className="editor-toolbar film-edge">
      <div className="editor-tabs-row">
        <div className="editor-tabs" role="tablist" aria-label="Editor tools">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={activeTab === id}
              className={activeTab === id ? 'active' : ''}
              onClick={() => setActiveTab(id)}
            >
              <span className="editor-tab-icon">
                <Icon size={18} strokeWidth={1.75} />
              </span>
              <span>{label}</span>
            </button>
          ))}
        </div>

        {hasEdits && (
          <button
            type="button"
            className="editor-reset-button"
            onClick={onResetAll}
            aria-label="Reset all edits"
          >
            <RotateCcw size={15} strokeWidth={2.25} />
          </button>
        )}
      </div>

      <div className="editor-panel">
        {activeTab === 'filters' && (
          <FilterPicker
            activeFilterId={filterId}
            onSelectFilter={onSelectFilter}
            photoThumbnail={photoThumbnail}
          />
        )}

        {activeTab === 'stickers' && (
          <StickerPicker
            onAddSticker={onAddSticker}
            placedCount={stickerCount}
            onClearAll={onClearStickers}
          />
        )}

        {activeTab === 'frame' && (
          <FramePicker
            activeFrameId={frameId}
            onSelectFrame={onSelectFrame}
            customColor={customColor}
            onChangeColor={onChangeColor}
            customText={customText}
            onChangeText={onChangeText}
          />
        )}
      </div>

      {saveError && <p className="editor-save-error">{saveError}</p>}

      <button type="button" className="editor-done-button" onClick={onFinalize}>
        <Check size={18} strokeWidth={2.5} />
        Done
      </button>
    </div>
  );
}

export default EditorToolbar;