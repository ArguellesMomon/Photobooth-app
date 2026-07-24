import './CaptureFlash.css';

/**
 * CaptureFlash
 * Full-frame white flash + a quick shutter-blade close/open, shown
 * for a moment right when a photo is captured — echoes an old film
 * camera's physical shutter and flash, giving capture a visible
 * "it happened" moment.
 */
function CaptureFlash({ active }) {
  if (!active) return null;
  return (
    <div className="capture-flash" aria-hidden="true">
      <div className="capture-flash-white" />
      <div className="capture-flash-shutter-top" />
      <div className="capture-flash-shutter-bottom" />
    </div>
  );
}

export default CaptureFlash;
