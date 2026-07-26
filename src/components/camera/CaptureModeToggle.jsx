import { Image, Rows3 } from 'lucide-react';
import './CaptureModeToggle.css';

const MODES = [
  { id: 'single', label: 'Single Photo', description: 'One perfect shot', icon: Image },
  { id: 'strip', label: 'Photo Strip', description: '3 or 4 shots in a row', icon: Rows3 },
];

/**
 * CaptureModeToggle
 * Two big tactile cards for choosing single-shot vs. photo-strip mode.
 */
function CaptureModeToggle({ captureMode, onChange }) {
  return (
    <div className="capture-mode-toggle" role="tablist" aria-label="Capture mode">
      {MODES.map(({ id, label, description, icon: Icon }) => (
        <button
          key={id}
          role="tab"
          aria-selected={captureMode === id}
          className={`capture-mode-card ${captureMode === id ? 'active' : ''}`}
          onClick={() => onChange(id)}
        >
          {captureMode === id && <span className="capture-mode-card-stamp" aria-hidden="true">✓</span>}
          <span className="capture-mode-card-icon">
            <Icon size={32} strokeWidth={1.5} />
          </span>
          <span className="capture-mode-card-label">{label}</span>
          <span className="capture-mode-card-description">{description}</span>
        </button>
      ))}
    </div>
  );
}

export default CaptureModeToggle;