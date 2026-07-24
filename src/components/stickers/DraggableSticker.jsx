import { useRef, useCallback } from 'react';
import { STICKER_SIZE_RATIO } from '../../utils/canvasHelpers';
import './DraggableSticker.css';

/**
 * DraggableSticker
 * A single sticker placed on the photo. Drag anywhere on the sticker
 * to move it; drag the small handle in the corner to resize it.
 * Position is stored as a percentage of the container so it stays
 * correctly placed across different screen sizes.
 */
function DraggableSticker({ sticker, containerRef, containerWidth, onUpdate, onRemove, isSelected, onSelect }) {
  const dragState = useRef(null);

  const handlePointerDown = useCallback((event) => {
    event.stopPropagation();
    onSelect(sticker.id);
    dragState.current = {
      mode: 'move',
      startX: event.clientX,
      startY: event.clientY,
      startPosX: sticker.x,
      startPosY: sticker.y,
    };
    event.target.setPointerCapture(event.pointerId);
  }, [sticker, onSelect]);

  const handleResizeStart = useCallback((event) => {
    event.stopPropagation();
    dragState.current = {
      mode: 'resize',
      startX: event.clientX,
      startScale: sticker.scale,
    };
    event.target.setPointerCapture(event.pointerId);
  }, [sticker]);

  const handlePointerMove = useCallback((event) => {
    if (!dragState.current || !containerRef.current) return;
    const bounds = containerRef.current.getBoundingClientRect();

    if (dragState.current.mode === 'move') {
      const deltaXPercent = ((event.clientX - dragState.current.startX) / bounds.width) * 100;
      const deltaYPercent = ((event.clientY - dragState.current.startY) / bounds.height) * 100;
      onUpdate(sticker.id, {
        x: Math.min(95, Math.max(0, dragState.current.startPosX + deltaXPercent)),
        y: Math.min(95, Math.max(0, dragState.current.startPosY + deltaYPercent)),
      });
    } else if (dragState.current.mode === 'resize') {
      const delta = (event.clientX - dragState.current.startX) / 100;
      onUpdate(sticker.id, {
        scale: Math.min(3, Math.max(0.4, dragState.current.startScale + delta)),
      });
    }
  }, [sticker.id, onUpdate, containerRef]);

  const handlePointerUp = useCallback(() => {
    dragState.current = null;
  }, []);

  // Sized as a fraction of the photo's on-screen width, using the same
  // ratio the final export uses (as a fraction of the photo's actual
  // pixel width) — so what you see while editing is what you get.
  const fontSizePx = (containerWidth || 0) * STICKER_SIZE_RATIO * sticker.scale;

  return (
    <div
      className={`draggable-sticker ${isSelected ? 'selected' : ''}`}
      style={{
        left: `${sticker.x}%`,
        top: `${sticker.y}%`,
        fontSize: `${fontSizePx}px`,
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      role="button"
      tabIndex={0}
      aria-label={`Sticker ${sticker.emoji}, draggable`}
    >
      {sticker.emoji}
      {isSelected && (
        <>
          <button
            className="sticker-remove"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => onRemove(sticker.id)}
            aria-label="Remove sticker"
          >
            ✕
          </button>
          <div
            className="sticker-resize-handle"
            onPointerDown={handleResizeStart}
            aria-hidden="true"
          />
        </>
      )}
    </div>
  );
}

export default DraggableSticker;