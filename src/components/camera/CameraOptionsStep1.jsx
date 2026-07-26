import CaptureModeToggle from './CaptureModeToggle';
import WizardProgress from './WizardProgress';
import OptionsPreviewCard from './OptionsPreviewCard';
import './CameraOptionsStep.css';

/**
 * CameraOptionsStep1
 * Step 1 of 3: capture mode only. Previous goes back to the Hub
 * screen; Next moves on to the ratio step (where, for Photo Strip,
 * the person also picks 3 or 4 shots).
 */
function CameraOptionsStep1({ captureMode, onChangeCaptureMode, onPrevious, onNext }) {
  return (
    <div className="camera-options-screen">
      <WizardProgress currentStep={1} totalSteps={3} />
      <h2 className="camera-options-title">What's Your Style?</h2>
      <p className="camera-options-step-label">Step 1 — Photo Type</p>

      <OptionsPreviewCard captureMode={captureMode} />

      <div className="camera-options-section">
        <CaptureModeToggle captureMode={captureMode} onChange={onChangeCaptureMode} />
      </div>

      <div className="camera-options-nav">
        <button className="nav-previous" onClick={onPrevious}>Previous</button>
        <button className="nav-next" onClick={onNext}>Next</button>
      </div>
    </div>
  );
}

export default CameraOptionsStep1;