import './WizardProgress.css';

/**
 * WizardProgress
 * Small dot indicator shown at the top of each Options wizard step,
 * so it's always clear how far through the flow the person is.
 */
function WizardProgress({ currentStep, totalSteps }) {
  return (
    <div className="wizard-progress" aria-hidden="true">
      {Array.from({ length: totalSteps }, (_, i) => (
        <span key={i} className={i + 1 <= currentStep ? 'wizard-dot active' : 'wizard-dot'} />
      ))}
    </div>
  );
}

export default WizardProgress;
