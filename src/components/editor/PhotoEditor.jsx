import { useRef, useState, useCallback, useMemo } from 'react';
import EditorPreview from './EditorPreview';
import EditorToolbar from './EditorToolbar';
import PhotoResultViewer from './PhotoResultViewer';
import DevelopingOverlay from '../shared/DevelopingOverlay';
import { bakeFilter, drawStickersOnCanvas, createThumbnailDataUrl, RATIOS } from '../../utils/canvasHelpers';
import { applyFrame, ensureCaptionFontLoaded } from '../frames/frameDefinitions';
import { useImageCompression } from '../../hooks/useImageCompression';
import './PhotoEditor.css';

let stickerIdCounter = 0;

/**
 * PhotoEditor
 * Orchestrates the post-capture editing flow: live filter/sticker/frame
 * preview, then bakes everything into a final image on "Done" and
 * saves it to the gallery. "Edit Again" and "Retake" both discard that
 * save first (via onDiscardSaved) so re-finalizing never leaves a
 * duplicate orphaned entry behind.
 */
function PhotoEditor({ rawCanvas, captureMode, ratio, onSaved, onDiscardSaved, onRetake, onViewGallery }) {
  const containerRef = useRef(null);
  const { compressCanvas } = useImageCompression();

  const [filterId, setFilterId] = useState('none');
  const [stickers, setStickers] = useState([]);
  const [selectedStickerId, setSelectedStickerId] = useState(null);
  const [frameId, setFrameId] = useState('none');
  const [customColor, setCustomColor] = useState('#b5501f');
  const [customText, setCustomText] = useState('');
  const [stage, setStage] = useState('editing'); // 'editing' | 'developing' | 'done'
  const [finalBlob, setFinalBlob] = useState(null);
  const [savedStripId, setSavedStripId] = useState(null);
  const [saveError, setSaveError] = useState(null);

  // Only meaningful in strip mode: tells applyFrame how the flush-
  // stacked strip divides into individual shots, so it can insert a
  // frame-matched gap (or none, for frames that want shots flush).
  const stripLayout = useMemo(
    () => (captureMode === 'strip'
      ? { shotCount: RATIOS[ratio]?.shotCount, cellHeight: RATIOS[ratio]?.height }
      : null),
    [captureMode, ratio],
  );

  // A small real-photo thumbnail for the filter picker's swatches —
  // computed once per photo, not on every filter change.
  const photoThumbnail = useMemo(() => createThumbnailDataUrl(rawCanvas), [rawCanvas]);

  const hasEdits = filterId !== 'none' || stickers.length > 0 || frameId !== 'none';

  const handleAddSticker = useCallback((emoji) => {
    const id = `sticker-${stickerIdCounter++}`;
    setStickers((prev) => [...prev, { id, emoji, x: 50, y: 50, scale: 1 }]);
    setSelectedStickerId(id);
  }, []);

  const handleUpdateSticker = useCallback((id, updates) => {
    setStickers((prev) => prev.map((s) => (s.id === id ? { ...s, ...updates } : s)));
  }, []);

  const handleRemoveSticker = useCallback((id) => {
    setStickers((prev) => prev.filter((s) => s.id !== id));
    setSelectedStickerId(null);
  }, []);

  const handleClearStickers = useCallback(() => {
    setStickers([]);
    setSelectedStickerId(null);
  }, []);

  const handleResetAll = useCallback(() => {
    setFilterId('none');
    setStickers([]);
    setSelectedStickerId(null);
    setFrameId('none');
    setCustomColor('#b5501f');
    setCustomText('');
  }, []);

  const handleFinalize = useCallback(async () => {
    setSaveError(null);
    setStage('developing');

    try {
      // Bake filter, then stickers, then frame — in that order, so the
      // frame always sits on top and stickers sit above the filtered photo
      let finalCanvas = bakeFilter(rawCanvas, filterId);
      finalCanvas = drawStickersOnCanvas(finalCanvas, stickers);
      await ensureCaptionFontLoaded(frameId);
      finalCanvas = applyFrame(finalCanvas, frameId, customColor, customText, stripLayout);

      const blob = await compressCanvas(finalCanvas);
      setFinalBlob(blob);

      const id = await onSaved({ blob, captureMode, ratio });
      setSavedStripId(id);
      setStage('done');
    } catch {
      setSaveError('Storage full — delete some strips or pin your favorites.');
      setStage('editing');
    }
  }, [rawCanvas, filterId, stickers, frameId, customColor, customText, stripLayout, compressCanvas, onSaved, captureMode, ratio]);

  const handleEditAgain = useCallback(async () => {
    if (savedStripId) {
      await onDiscardSaved(savedStripId);
      setSavedStripId(null);
    }
    setStage('editing');
  }, [savedStripId, onDiscardSaved]);

  const handleRetake = useCallback(async () => {
    if (savedStripId) {
      await onDiscardSaved(savedStripId);
    }
    onRetake();
  }, [savedStripId, onDiscardSaved, onRetake]);

  if (stage === 'developing') {
    return <DevelopingOverlay />;
  }

  if (stage === 'done') {
    return (
      <PhotoResultViewer
        blob={finalBlob}
        captureMode={captureMode}
        onEditAgain={handleEditAgain}
        onRetake={handleRetake}
        onViewGallery={onViewGallery}
      />
    );
  }

  return (
    <div className="photo-editor">
      <EditorPreview
        rawCanvas={rawCanvas}
        filterId={filterId}
        frameId={frameId}
        customColor={customColor}
        customText={customText}
        stripLayout={stripLayout}
        stickers={stickers}
        onUpdateSticker={handleUpdateSticker}
        onRemoveSticker={handleRemoveSticker}
        selectedStickerId={selectedStickerId}
        onSelectSticker={setSelectedStickerId}
        containerRef={containerRef}
      />
      <EditorToolbar
        filterId={filterId}
        onSelectFilter={setFilterId}
        photoThumbnail={photoThumbnail}
        onAddSticker={handleAddSticker}
        stickerCount={stickers.length}
        onClearStickers={handleClearStickers}
        frameId={frameId}
        onSelectFrame={setFrameId}
        customColor={customColor}
        onChangeColor={setCustomColor}
        customText={customText}
        onChangeText={setCustomText}
        onFinalize={handleFinalize}
        onResetAll={handleResetAll}
        hasEdits={hasEdits}
        saveError={saveError}
      />
    </div>
  );
}

export default PhotoEditor;