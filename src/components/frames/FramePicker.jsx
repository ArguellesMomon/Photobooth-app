import { FRAME_STYLES } from './frameDefinitions';
import './FramePicker.css';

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

      {(activeFrameId === 'color' || activeFrameId === 'polaroid') && (
        <div className="frame-custom-row">
          <label className="sr-only" htmlFor="frame-caption">Caption text</label>
          <input
            id="frame-caption"
            type="text"
            placeholder="Add a caption..."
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
