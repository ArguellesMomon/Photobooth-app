import { Image, Rows3, Timer, TimerOff } from 'lucide-react';
import { RATIOS } from '../../utils/canvasHelpers';
import './OptionsPreviewCard.css';

// Real single-photo aspect ratios; strip ratios render as a stack of
// small frames instead (handled separately below), since they're
// multiple shots rather than one box.
const ASPECT_BY_ID = {
  square: '1 / 1',
  portrait: '4 / 5',
};

/**
 * OptionsPreviewCard
 * A live "instant print" mockup shown at the top of each Options
 * wizard step, plus a row of chips summarizing every choice made so
 * far. Reused across all three steps with more props passed in at
 * each step, so the preview visibly grows as the person moves
 * through the wizard — ratio and timerDuration are only passed once
 * those steps are reached.
 */
function OptionsPreviewCard({ captureMode, ratio, timerDuration }) {
  const ratioData = ratio ? RATIOS[ratio] : null;
  const shotCount = ratioData?.shotCount || (captureMode === 'strip' ? 3 : null);
  const hasTimer = timerDuration !== undefined;

  return (
    <div className="options-preview-card">
      <div className="options-preview-mockup" key={`${captureMode}-${ratio}`}>
        {captureMode === 'strip' ? (
          <div className="options-preview-strip">
            {Array.from({ length: shotCount }).map((_, i) => (
              <span key={i} className="options-preview-frame" />
            ))}
          </div>
        ) : (
          <span
            className="options-preview-frame options-preview-frame-single"
            style={{ aspectRatio: ratioData ? ASPECT_BY_ID[ratioData.id] : '1 / 1' }}
          />
        )}
        {hasTimer && timerDuration > 0 && (
          <span className="options-preview-timer-badge" key={timerDuration}>
            <Timer size={12} strokeWidth={2.5} />
            {timerDuration}s
          </span>
        )}
      </div>

      <div className="options-preview-chips">
        <span className="options-preview-chip">
          {captureMode === 'strip' ? <Rows3 size={13} strokeWidth={2} /> : <Image size={13} strokeWidth={2} />}
          {captureMode === 'strip' ? 'Photo Strip' : 'Single Photo'}
        </span>
        {ratioData && <span className="options-preview-chip">{ratioData.label}</span>}
        {hasTimer && (
          <span className="options-preview-chip">
            {timerDuration === 0 ? <TimerOff size={13} strokeWidth={2} /> : <Timer size={13} strokeWidth={2} />}
            {timerDuration === 0 ? 'No Timer' : `${timerDuration}s Timer`}
          </span>
        )}
      </div>
    </div>
  );
}

export default OptionsPreviewCard;