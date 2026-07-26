import { ImageOff, Camera } from 'lucide-react';
import './EmptyState.css';

/**
 * EmptyState
 * Friendly message shown when the gallery has zero saved strips yet,
 * styled as a single pinned note card on the corkboard. Includes a
 * direct call-to-action into the camera so the empty gallery isn't a
 * dead end.
 */
function EmptyState({ onTakePhoto }) {
  return (
    <div className="empty-state">
      <div className="empty-state-card">
        <span className="empty-state-pushpin" aria-hidden="true" />
        <div className="empty-state-icon">
          <ImageOff size={30} strokeWidth={1.5} />
        </div>
        <h3>No photos yet</h3>
        <p>Take your first photo and it'll show up here.</p>
        {onTakePhoto && (
          <button className="empty-state-cta" onClick={onTakePhoto}>
            <Camera size={17} strokeWidth={2.25} />
            Take a Photo
          </button>
        )}
      </div>
    </div>
  );
}

export default EmptyState;