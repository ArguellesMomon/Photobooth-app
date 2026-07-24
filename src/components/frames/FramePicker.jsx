import { FRAME_STYLES } from './frameDefinitions';
import './FramePicker.css';

// Frames that accept a typed caption. 'none' and 'film' don't have a
// spot for one — film's border is thin and busy with sprocket holes.
const FRAMES_WITH_CAPTION = ['color', 'polaroid', 'black', 'momento'];

const CAPTION_PLACEHOLDERS = {
  momento: 'Add a caption (default: MOMENTO)',
};

/**
 * FramePicker
 * Lets the user pick a frame preset, plus a color picker and caption
 * text input for the frames that support customization.
 */
function FramePicker({ activeFrameId, onSelectFrame, customColor, onChangeColor, customText, onChangeText }) {
  return (
    <div className="frame-picker">
      <div className="frame-options" role="tablist" aria-label="Frames">
        {FRAME_STYLES.map((frame) => (
          <button
            key={frame.id}
            role="tab"
            aria-selected={activeFrameId === frame.id}
            className={activeFrameId === frame.id ? 'active' : ''}
            onClick={() => onSelectFrame(frame.id)}
          >
            <span
              className={`frame-swatch frame-swatch-${frame.id}`}
              style={frame.id === 'color' ? { borderColor: customColor } : undefined}
            />
            {frame.label}
          </button>
        ))}
      </div>

      {activeFrameId === 'color' && (
        <div className="frame-custom-row">
          <label>
            Color
            <input type="color" value={customColor} onChange={(e) => onChangeColor(e.target.value)} />
          </label>
        </div>
      )}

      {FRAMES_WITH_CAPTION.includes(activeFrameId) && (
        <div className="frame-custom-row">
          <label className="sr-only" htmlFor="frame-caption">Caption text</label>
          <input
            id="frame-caption"
            type="text"
            placeholder={CAPTION_PLACEHOLDERS[activeFrameId] || 'Add a caption...'}
            maxLength={24}
            value={customText}
            onChange={(e) => onChangeText(e.target.value)}
          />
        </div>
      )}
    </div>
  );
}

export default FramePicker;