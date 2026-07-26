import { useMemo, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { STICKER_PACKS } from './stickerData';
import './StickerPicker.css';

/**
 * StickerPicker
 * Compact sticker tray with horizontal pack tabs.
 * This keeps the panel short so the photo strip stays larger on mobile.
 */
function StickerPicker({ onAddSticker, placedCount, onClearAll }) {
  const [activePackId, setActivePackId] = useState(STICKER_PACKS[0]?.id || '');
  const activePack = STICKER_PACKS.find((pack) => pack.id === activePackId) || STICKER_PACKS[0];

  const packNames = useMemo(() => {
    return new Map(
      STICKER_PACKS.map((pack) => [
        pack.id,
        pack.label || pack.name || pack.title || pack.id,
      ]),
    );
  }, []);

  return (
    <div className="sticker-picker">
      <div className="sticker-picker-header">
        <div className="sticker-picker-title">Stickers</div>

        {placedCount > 0 && (
          <button type="button" className="sticker-clear-all" onClick={onClearAll}>
            <Trash2 size={13} strokeWidth={2.25} />
            Clear ({placedCount})
          </button>
        )}
      </div>

      <div className="sticker-pack-tabs" role="tablist" aria-label="Sticker packs">
        {STICKER_PACKS.map((pack) => {
          const isActive = activePackId === pack.id;
          const label = packNames.get(pack.id) || pack.id;

          return (
            <button
              key={pack.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={isActive ? 'active' : ''}
              onClick={() => setActivePackId(pack.id)}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div className="sticker-grid">
        {activePack?.stickers?.map((emoji, index) => (
          <button
            key={`${activePackId}-${index}`}
            className="sticker-option"
            onClick={() => onAddSticker(emoji)}
            type="button"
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