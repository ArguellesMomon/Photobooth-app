import { Pin, Trash2, X } from 'lucide-react';
import './BatchActionsBar.css';

/**
 * BatchActionsBar
 * Shown while in multi-select mode with at least one item selected —
 * lets the user pin or delete everything selected at once.
 */
function BatchActionsBar({ selectedCount, onDelete, onPin, onCancel }) {
  return (
    <div className="batch-actions-bar film-edge">
      <span className="batch-actions-count">{selectedCount} selected</span>
      <div className="batch-actions-buttons">
        <button onClick={onPin}>
          <Pin size={16} strokeWidth={2} />
          Pin
        </button>
        <button onClick={onDelete} className="danger">
          <Trash2 size={16} strokeWidth={2} />
          Delete
        </button>
        <button onClick={onCancel} className="batch-cancel" aria-label="Cancel">
          <X size={18} strokeWidth={2.5} />
        </button>
      </div>
    </div>
  );
}

export default BatchActionsBar;
