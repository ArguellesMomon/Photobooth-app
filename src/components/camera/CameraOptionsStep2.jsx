import RatioSelector from './RatioSelector';
import WizardProgress from './WizardProgress';
import OptionsPreviewCard from './OptionsPreviewCard';
import { RATIOS_BY_MODE } from '../../utils/canvasHelpers';
import './CameraOptionsStep.css';

/**
 * CameraOptionsStep2
 * Step 2 of 3: ratio only, filtered by the mode chosen in Step 1.
 * Previous returns to Step 1; Next moves on to the timer step.
 */
function CameraOptionsStep2({ captureMode, ratio, onChangeRatio, onPrevious, onNext }) {
  return (
    <div className="camera-options-screen">
      <WizardProgress currentStep={2} totalSteps={3} />
      <h2 className="camera-options-title">Pick Your Shape</h2>
      <p className="camera-options-step-label">Step 2 — Shape</p>
      <p className="camera-options-hint">
        {captureMode === 'strip' ? 'Pick 3 or 4 shots' : 'Pick a shape'}
      </p>

      <OptionsPreviewCard captureMode={captureMode} ratio={ratio} />

      <div className="camera-options-section">
        <RatioSelector
          activeRatio={ratio}
          onSelectRatio={onChangeRatio}
          availableRatioIds={RATIOS_BY_MODE[captureMode]}
        />
      </div>

      <div className="camera-options-nav">
        <button className="nav-previous" onClick={onPrevious}>Previous</button>
        <button className="nav-next" onClick={onNext}>Next</button>
      </div>
    </div>
  );
}

export default CameraOptionsStep2;