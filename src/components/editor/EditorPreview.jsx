import { useEffect, useRef, useState } from 'react';
import DraggableSticker from '../stickers/DraggableSticker';
import { bakeFilter } from '../../utils/canvasHelpers';
import { applyFrame, ensureCaptionFontLoaded } from '../frames/frameDefinitions';
import './EditorPreview.css';

/**
 * EditorPreview
 * Renders a genuinely accurate live preview: the filter and frame are
 * baked onto a real <canvas> using the exact same bakeFilter/applyFrame
 * functions used for the final export — so what's shown here always
 * matches what actually gets saved (full strip visible, real sprocket
 * holes, real caption text, no CSS approximation, no cropping).
 * Stickers stay as separate draggable DOM overlays, positioned to
 * match the canvas's on-screen bounds exactly.
 */
function EditorPreview({
  rawCanvas,
  filterId,
  frameId,
  customColor,
  customText,
  stripLayout,
  stickers,
  onUpdateSticker,
  onRemoveSticker,
  selectedStickerId,
  onSelectSticker,
  containerRef,
}) {
  const canvasRef = useRef(null);
  const stageRef = useRef(null);
  const [overlayRect, setOverlayRect] = useState({ width: 0, height: 0, top: 0, left: 0 });

  // Redraw the preview canvas whenever filter/frame settings change.
  useEffect(() => {
    const displayCanvas = canvasRef.current;
    if (!displayCanvas) return;
    let cancelled = false;

    async function draw() {
      let composed = bakeFilter(rawCanvas, filterId);

      // Wait for the frame's caption webfont (if any) to actually be
      // downloaded before drawing — otherwise the caption would
      // silently render in a fallback font for a frame or two.
      await ensureCaptionFontLoaded(frameId);
      if (cancelled) return;

      composed = applyFrame(composed, frameId, customColor, customText, stripLayout);
      if (cancelled) return;

      displayCanvas.width = composed.width;
      displayCanvas.height = composed.height;
      displayCanvas.getContext('2d').drawImage(composed, 0, 0);
    }

    draw();
    return () => {
      cancelled = true;
    };
  }, [rawCanvas, filterId, frameId, customColor, customText, stripLayout]);

  // Keep the sticker overlay positioned exactly over the canvas's
  // rendered (letterboxed) bounds — recalculated whenever the canvas's
  // own size changes, since a frame can change its aspect ratio.
  useEffect(() => {
    const canvasEl = canvasRef.current;
    const stageEl = stageRef.current;
    if (!canvasEl || !stageEl) return;

    const updateOverlayRect = () => {
      const canvasBox = canvasEl.getBoundingClientRect();
      const stageBox = stageEl.getBoundingClientRect();
      setOverlayRect({
        width: canvasBox.width,
        height: canvasBox.height,
        top: canvasBox.top - stageBox.top,
        left: canvasBox.left - stageBox.left,
      });
    };

    updateOverlayRect();
    const observer = new ResizeObserver(updateOverlayRect);
    observer.observe(canvasEl);
    observer.observe(stageEl);
    return () => observer.disconnect();
  }, [filterId, frameId, customColor, customText]);

  return (
    <div className="editor-preview-stage" ref={stageRef}>
      <canvas ref={canvasRef} className="editor-preview-canvas" />
      <div
        className="editor-preview-sticker-layer"
        ref={containerRef}
        style={{
          width: overlayRect.width,
          height: overlayRect.height,
          top: overlayRect.top,
          left: overlayRect.left,
        }}
        onPointerDown={() => onSelectSticker(null)}
      >
        {stickers.map((sticker) => (
          <DraggableSticker
            key={sticker.id}
            sticker={sticker}
            containerRef={containerRef}
            containerWidth={overlayRect.width}
            onUpdate={onUpdateSticker}
            onRemove={onRemoveSticker}
            isSelected={selectedStickerId === sticker.id}
            onSelect={onSelectSticker}
          />
        ))}
      </div>
    </div>
  );
}

export default EditorPreview;