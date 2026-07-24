import './StripReview.css';

/**
 * StripReview
 * Shown after all shots in a strip are captured. Lets the user retake
 * any single shot — not the whole strip — before continuing to the
 * editor.
 */
function StripReview({ shots, onRetake, onContinue }) {
  return (
    <div className="strip-review film-edge">
      <h3>How do they look?</h3>
      <div className="strip-review-thumbs" data-count={shots.length}>
        {shots.map((canvas, index) => (
          <ShotThumb key={index} canvas={canvas} onRetake={() => onRetake(index)} />
        ))}
      </div>
      <button className="strip-review-continue" onClick={onContinue}>
        Continue
      </button>
    </div>
  );
}

function ShotThumb({ canvas, onRetake }) {
  // Render the canvas as an <img> via a data URL for a lightweight thumbnail
  const src = canvas.toDataURL('image/jpeg', 0.6);
  return (
    <div className="strip-review-thumb">
      <img src={src} alt="Captured shot" />
      <button onClick={onRetake}>Retake</button>
    </div>
  );
}

export default StripReview;