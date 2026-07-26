import { useState } from 'react';
import { SlidersHorizontal, Sticker as StickerIcon, Frame as FrameIcon, Check } from 'lucide-react';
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
 * Tabbed bottom sheet holding the three editing tools. Only one panel
 * shows at a time (progressive disclosure) so the editor doesn't feel
 * cluttered.
 */
function EditorToolbar({
  filterId, onSelectFilter,
  onAddSticker,
  frameId, onSelectFrame, customColor, onChangeColor, customText, onChangeText,
  onFinalize,
  saveError,
}) {
  const [activeTab, setActiveTab] = useState('filters');

  return (
    <div className="editor-toolbar film-edge">
      <div className="editor-tabs" role="tablist">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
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

      <div className="editor-panel">
        {activeTab === 'filters' && (
          <FilterPicker activeFilterId={filterId} onSelectFilter={onSelectFilter} />
        )}
        {activeTab === 'stickers' && <StickerPicker onAddSticker={onAddSticker} />}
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

      <button className="editor-done-button" onClick={onFinalize}>
        <Check size={18} strokeWidth={2.5} />
        Done
      </button>
    </div>
  );
}

export default EditorToolbar;