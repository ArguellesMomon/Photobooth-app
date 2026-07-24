import { X } from 'lucide-react';
import './Modal.css';

/**
 * Modal
 * Minimal reusable overlay modal — used for the full-size gallery
 * preview. Clicking the backdrop or the close button closes it.
 */
function Modal({ isOpen, onClose, children }) {
  if (!isOpen) return null;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close">
          <X size={18} strokeWidth={2.5} />
        </button>
        {children}
      </div>
    </div>
  );
}

export default Modal;
