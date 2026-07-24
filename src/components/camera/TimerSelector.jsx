import { TimerOff, Timer } from 'lucide-react';
import './TimerSelector.css';

const TIMER_OPTIONS = [0, 3, 5, 10]; // 0 = timer off

/**
 * TimerSelector
 * Segmented control for picking the countdown timer.
 */
function TimerSelector({ timerDuration, onChangeTimer }) {
  return (
    <div className="timer-selector" role="tablist" aria-label="Countdown timer">
      {TIMER_OPTIONS.map((seconds) => (
        <button
          key={seconds}
          role="tab"
          aria-selected={timerDuration === seconds}
          className={timerDuration === seconds ? 'active' : ''}
          onClick={() => onChangeTimer(seconds)}
        >
          {seconds === 0 ? (
            <TimerOff size={22} strokeWidth={1.75} />
          ) : (
            <Timer size={22} strokeWidth={1.75} />
          )}
          <span>{seconds === 0 ? 'Off' : `${seconds}s`}</span>
        </button>
      ))}
    </div>
  );
}

export default TimerSelector;
