import './DevelopingOverlay.css';

/**
 * DevelopingOverlay
 * Brief full-screen state shown while a photo is being compressed and
 * saved — echoes the "watching a photobooth print develop" moment,
 * reusing the app's own lens motif instead of a generic spinner.
 */
function DevelopingOverlay() {
  return (
    <div className="developing-overlay" role="status" aria-live="polite">
      <div className="developing-lens">
        <span className="developing-lens-inner" />
      </div>
      <p>Developing your photo...</p>
    </div>
  );
}

export default DevelopingOverlay;