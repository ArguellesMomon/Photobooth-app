import './ShutterButton.css';

/**
 * ShutterButton
 * The big tap-to-capture button. Disabled while a countdown is running
 * so the user can't stack multiple captures at once.
 */
function ShutterButton({ onCapture, disabled }) {
  return (
    <button
      className="shutter-button"
      onClick={onCapture}
      disabled={disabled}
      aria-label="Take photo"
    >
      <span className="shutter-inner" />
    </button>
  );
}

export default ShutterButton;
