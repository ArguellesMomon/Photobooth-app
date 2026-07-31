import { ArrowLeft, SwitchCamera, FlipHorizontal, Zap, ZapOff, Volume2, VolumeX } from 'lucide-react';
import './CameraControls.css';

/**
 * CameraControls
 * Bottom-sheet control bar for the live camera view. Timer, mode, and
 * ratio are all decided upfront on the Options screen now — this bar
 * holds the things worth adjusting in the moment: mirror, front/back
 * camera, flash, and the shutter/countdown sound+haptics toggle.
 */
function CameraControls({
  isMirrored,
  onToggleMirror,
  onToggleFacing,
  onBackToOptions,
  isFlashOn,
  onToggleFlash,
  isSoundOn,
  onToggleSound,
}) {
  return (
    <div className="camera-controls film-edge">
      <button className="control-button" onClick={onBackToOptions} aria-label="Back to options">
        <ArrowLeft size={20} strokeWidth={2} />
        <span className="control-label">Options</span>
      </button>

      <button className="control-button" onClick={onToggleFacing} aria-label="Flip camera">
        <SwitchCamera size={20} strokeWidth={2} />
        <span className="control-label">Flip</span>
      </button>

      <button
        className={`control-button ${isMirrored ? 'active' : ''}`}
        onClick={onToggleMirror}
        aria-label="Toggle mirror preview"
        aria-pressed={isMirrored}
      >
        <FlipHorizontal size={20} strokeWidth={2} />
        <span className="control-label">Mirror</span>
      </button>

      <button
        className={`control-button ${isFlashOn ? 'active' : ''}`}
        onClick={onToggleFlash}
        aria-label="Toggle flash"
        aria-pressed={isFlashOn}
      >
        {isFlashOn ? <Zap size={20} strokeWidth={2} /> : <ZapOff size={20} strokeWidth={2} />}
        <span className="control-label">Flash</span>
      </button>

      <button
        className={`control-button ${isSoundOn ? 'active' : ''}`}
        onClick={onToggleSound}
        aria-label="Toggle shutter sound and vibration"
        aria-pressed={isSoundOn}
      >
        {isSoundOn ? <Volume2 size={20} strokeWidth={2} /> : <VolumeX size={20} strokeWidth={2} />}
        <span className="control-label">Sound</span>
      </button>
    </div>
  );
}

export default CameraControls;