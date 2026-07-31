import { ArrowLeft } from 'lucide-react';
import './LegalTopBar.css';

/**
 * LegalTopBar
 * Shared header for standalone informational screens (About, Terms &
 * Conditions) — a pinned back button on the left with the screen title
 * centered, mirroring the pill-button back navigation already used on
 * the Gallery screen so the pattern feels native to the rest of the app.
 */
function LegalTopBar({ title, onBack }) {
  return (
    <div className="legal-top-bar">
      <button
        className="legal-back-button"
        onClick={onBack}
        aria-label="Go back to the hub"
      >
        <ArrowLeft size={18} strokeWidth={2} />
        Back
      </button>

      <h2 className="legal-top-bar-title">{title}</h2>

      {/* empty spacer keeps the title visually centered against the
          back button's width, matching the 3-column gallery top bar */}
      <span className="legal-top-bar-spacer" aria-hidden="true" />
    </div>
  );
}

export default LegalTopBar;