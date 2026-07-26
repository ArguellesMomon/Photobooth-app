import { useMemo, useState } from 'react';
import { ChevronDown, Trash2 } from 'lucide-react';
import { STICKER_PACKS } from './stickerData';
import './StickerPicker.css';

/**
 * StickerPicker
 * Sectioned sticker tray: packs are grouped into collapsible sections
 * so the panel feels less overwhelming. Tap a sticker to add it to the
 * photo. Actual placement/dragging happens in DraggableSticker, rendered
 * over the photo preview by the editor. `placedCount` and `onClearAll`
 * let the person see how many stickers are on the photo and remove them
 * all in one tap instead of one at a time.
 */
function StickerPicker({ onAddSticker, placedCount, onClearAll }) {
  const [openPackId, setOpenPackId] = useState(STICKER_PACKS[0]?.id || '');

  const packLabelMap = useMemo(() => {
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
          <button className="sticker-clear-all" onClick={onClearAll} type="button">
            <Trash2 size={13} strokeWidth={2.25} />
            Clear ({placedCount})
          </button>
        )}
      </div>

      <div className="sticker-sections">
        {STICKER_PACKS.map((pack) => {
          const isOpen = openPackId === pack.id;
          const packName = packLabelMap.get(pack.id) || pack.id;

          return (
            <section className="sticker-section" key={pack.id}>
              <button
                type="button"
                className={`sticker-section-header ${isOpen ? 'open' : ''}`}
                onClick={() => setOpenPackId(isOpen ? '' : pack.id)}
                aria-expanded={isOpen}
                aria-controls={`sticker-pack-${pack.id}`}
              >
                <span>{packName}</span>
                <ChevronDown size={16} strokeWidth={2.25} />
              </button>

              {isOpen && (
                <div
                  id={`sticker-pack-${pack.id}`}
                  className="sticker-grid"
                  role="list"
                  aria-label={`${packName} stickers`}
                >
                  {pack.stickers.map((emoji, index) => (
                    <button
                      key={`${pack.id}-${index}`}
                      className="sticker-option"
                      onClick={() => onAddSticker(emoji)}
                      type="button"
                      aria-label={`Add sticker ${emoji}`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}

export default StickerPicker;