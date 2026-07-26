import { RATIOS } from '../../utils/canvasHelpers';
import './RatioSelector.css';

// Real aspect ratios for the simple single-photo shapes; strip ratios
// get their own stacked-rectangles preview instead (one rectangle per
// shot), since they're multi-shot strips, not a single box.
const ASPECT_BY_ID = {
  square: '1 / 1',
  portrait: '4 / 5',
};

/**
 * RatioSelector
 * Lets the user pick the output shape for their photo, shown as an
 * actual scaled preview of that shape rather than just a text label.
 * Only shows the ratios passed in `availableRatioIds`.
 */
function RatioSelector({ activeRatio, onSelectRatio, availableRatioIds }) {
  const ratios = availableRatioIds.map((id) => RATIOS[id]);

  return (
    <div className="ratio-selector" role="tablist" aria-label="Photo ratio">
      {ratios.map((ratio) => (
        <button
          key={ratio.id}
          role="tab"
          aria-selected={activeRatio === ratio.id}
          className={`ratio-card ${activeRatio === ratio.id ? 'active' : ''}`}
          onClick={() => onSelectRatio(ratio.id)}
        >
          {activeRatio === ratio.id && <span className="ratio-card-stamp" aria-hidden="true">✓</span>}
          <span className="ratio-preview">
            {ratio.shotCount ? (
              <span className="ratio-preview-strip">
                {Array.from({ length: ratio.shotCount }).map((_, index) => (
                  <span key={index} />
                ))}
              </span>
            ) : (
              <span className="ratio-preview-box" style={{ aspectRatio: ASPECT_BY_ID[ratio.id] }} />
            )}
          </span>
          <span className="ratio-card-label">{ratio.label}</span>
        </button>
      ))}
    </div>
  );
}

export default RatioSelector;