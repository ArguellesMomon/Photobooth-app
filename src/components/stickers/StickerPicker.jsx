import { useState } from 'react';
import { STICKER_PACKS } from './stickerData';
import StickerPackTabs from './StickerPackTabs';
import './StickerPicker.css';

/**
 * StickerPicker
 * Bottom-sheet sticker tray: pick a pack, tap a sticker to add it to
 * the photo. Actual placement/dragging happens in DraggableSticker,
 * rendered over the photo preview by the editor.
 */
function StickerPicker({ onAddSticker }) {
  const [activePackId, setActivePackId] = useState(STICKER_PACKS[0].id);
  const activePack = STICKER_PACKS.find((pack) => pack.id === activePackId);

  return (
    <div className="sticker-picker">
      <StickerPackTabs
        packs={STICKER_PACKS}
        activePackId={activePackId}
        onSelectPack={setActivePackId}
      />
      <div className="sticker-grid">
        {activePack.stickers.map((emoji, index) => (
          <button
            key={`${activePackId}-${index}`}
            className="sticker-option"
            onClick={() => onAddSticker(emoji)}
            aria-label={`Add sticker ${emoji}`}
          >
            {emoji}
          </button>
        ))}
      </div>
    </div>
  );
}

export default StickerPicker;
