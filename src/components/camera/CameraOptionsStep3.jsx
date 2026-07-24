import TimerSelector from './TimerSelector';
import WizardProgress from './WizardProgress';
import './CameraOptionsStep.css';

/**
 * CameraOptionsStep3
 * Step 3 of 3: countdown timer. Previous returns to Step 2; Next
 * starts the camera.
 */
function CameraOptionsStep3({ timerDuration, onChangeTimer, onPrevious, onStart }) {
  return (
    <div className="camera-options-screen">
      <WizardProgress currentStep={3} totalSteps={3} />
      <h2 className="camera-options-title">Pick Your Style</h2>
      <p className="camera-options-step-label">Step 3 — Timer</p>

      <div className="camera-options-section">
        <TimerSelector timerDuration={timerDuration} onChangeTimer={onChangeTimer} />
      </div>

      <p className="camera-options-trust">Your photos stay on this device — no login, no cloud.</p>

      <div className="camera-options-nav">
        <button className="nav-previous" onClick={onPrevious}>Previous</button>
        <button className="nav-next" onClick={onStart}>Start Camera</button>
      </div>
    </div>
  );
}

export default CameraOptionsStep3;
