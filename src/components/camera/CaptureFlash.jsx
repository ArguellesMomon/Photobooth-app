import './CaptureFlash.css';

/**
 * CaptureFlash
 * A quick shutter-blade close/open, shown for a moment right when a
 * photo is captured — echoes an old film camera's physical shutter,
 * giving capture a visible "it happened" moment. Plays on every
 * capture regardless of flash. The bright white flash itself lives in
 * ScreenFlash, since it needs to light up before the shutter click.
 */
function CaptureFlash({ active }) {
  if (!active) return null;
  return (
    <div className="capture-flash" aria-hidden="true">
      <div className="capture-flash-shutter-top" />
      <div className="capture-flash-shutter-bottom" />
    </div>
  );
}

export default CaptureFlash;