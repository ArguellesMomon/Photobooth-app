import './DevelopingOverlay.css';

/**
 * DevelopingOverlay
 * Brief full-screen state shown while a photo is being compressed and
 * saved — echoes the "watching a photobooth print develop" moment.
 */
function DevelopingOverlay() {
  return (
    <div className="developing-overlay" role="status" aria-live="polite">
      <div className="developing-spinner" />
      <p>Developing your photo...</p>
    </div>
  );
}

export default DevelopingOverlay;
