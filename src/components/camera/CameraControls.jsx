import { ArrowLeft, SwitchCamera, FlipHorizontal } from 'lucide-react';
import './CameraControls.css';

/**
 * CameraControls
 * Bottom-sheet control bar for the live camera view. Timer, mode, and
 * ratio are all decided upfront on the Options screen now — this bar
 * only holds the two things worth adjusting in the moment: mirror and
 * front/back camera.
 */
function CameraControls({ isMirrored, onToggleMirror, onToggleFacing, onBackToOptions }) {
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
    </div>
  );
}

export default CameraControls;
