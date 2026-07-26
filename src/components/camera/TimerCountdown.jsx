import './TimerCountdown.css';

/**
 * TimerCountdown
 * Big number overlay shown on top of the camera preview while the
 * countdown timer is running. Renders nothing when there's no
 * countdown in progress.
 */
function TimerCountdown({ value }) {
  if (value === null) return null;
  return (
    <div className="timer-countdown" aria-live="assertive">
      <span className="timer-countdown-ring" key={value}>
        {value}
      </span>
    </div>
  );
}

export default TimerCountdown;