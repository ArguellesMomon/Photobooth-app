import { ImageOff } from 'lucide-react';
import './EmptyState.css';

/**
 * EmptyState
 * Friendly message shown when the gallery has zero saved strips yet.
 */
function EmptyState() {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">
        <ImageOff size={32} strokeWidth={1.5} />
      </div>
      <h3>No photos yet</h3>
      <p>Take your first photo and it'll show up here.</p>
    </div>
  );
}

export default EmptyState;
