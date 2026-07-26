import './WizardProgress.css';

const STEP_LABELS = ['Type', 'Shape', 'Timer'];

/**
 * WizardProgress
 * Filmstrip-style progress indicator shown at the top of each Options
 * wizard step — small numbered frames connected by a rail, filled in
 * as the person moves forward, so it reads as "frames on a strip"
 * rather than generic dots.
 */
function WizardProgress({ currentStep, totalSteps }) {
  const steps = Array.from({ length: totalSteps }, (_, i) => i + 1);

  return (
    <div className="wizard-progress" aria-hidden="true">
      {steps.map((stepNumber, i) => (
        <div className="wizard-step" key={stepNumber}>
          <div className="wizard-frame-wrap">
            <span
              className={`wizard-frame ${
                stepNumber < currentStep ? 'done' : stepNumber === currentStep ? 'active' : ''
              }`}
            >
              {stepNumber}
            </span>
            {i < totalSteps - 1 && (
              <span className={`wizard-rail ${stepNumber < currentStep ? 'done' : ''}`} />
            )}
          </div>
          <span className="wizard-frame-label">{STEP_LABELS[i]}</span>
        </div>
      ))}
    </div>
  );
}

export default WizardProgress;