import './ScreenFlash.css';

/**
 * ScreenFlash
 * Bright full-frame white overlay used to mimic a real flash on the
 * front camera, which has no physical flash to light up a selfie with.
 * Always mounted so opacity transitions (ramp up, then fade) run
 * smoothly instead of replaying a keyframe animation from scratch.
 */
function ScreenFlash({ active }) {
  return <div className={`screen-flash ${active ? 'screen-flash-active' : ''}`} aria-hidden="true" />;
}

export default ScreenFlash;