import './StripShotCountToggle.css';

const OPTIONS = [
  { value: 3, label: '3 Shots' },
  { value: 4, label: '4 Shots' },
];

/**
 * StripShotCountToggle
 * Small segmented control shown under the mode toggle once "Photo
 * Strip" is selected, letting the person choose 3 or 4 shots.
 */
function StripShotCountToggle({ stripShotCount, onChange }) {
  return (
    <div className="strip-shot-count-toggle" role="tablist" aria-label="Number of shots">
      {OPTIONS.map(({ value, label }) => (
        <button
          key={value}
          role="tab"
          aria-selected={stripShotCount === value}
          className={`strip-shot-count-option ${stripShotCount === value ? 'active' : ''}`}
          onClick={() => onChange(value)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

export default StripShotCountToggle;