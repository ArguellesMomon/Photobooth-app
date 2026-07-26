import { useMemo, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FRAME_STYLES } from './frameDefinitions';
import './FramePicker.css';

const FRAME_GROUPS = [
  {
    title: 'Classic',
    frames: ['none', 'film', 'polaroid', 'black', 'cream'],
  },
  {
    title: 'Signature',
    frames: ['momento', 'ribbon', 'hearts'],
  },
  {
    title: 'Decorative',
    frames: ['postcard', 'scrapbook', 'ticket', 'lace'],
  },
  {
    title: 'Special',
    frames: ['neon', 'color'],
  },
];

// Frames that should never show a caption, even if customText exists.
const FRAMES_WITHOUT_CAPTION = new Set(['none', 'film', 'cream', 'hearts']);

// Frames that accept typed caption/banner text.
const FRAMES_WITH_CAPTION = new Set([
  'color',
  'polaroid',
  'black',
  'momento',
  'ribbon',
  'postcard',
  'scrapbook',
  'neon',
  'ticket',
  'lace',
]);

const CAPTION_PLACEHOLDERS = {
  momento: 'Add a caption (default: MOMENTO)',
  ribbon: 'Add banner text (default: PHOTO BOOTH)',
  postcard: 'Add postcard text',
  scrapbook: 'Add scrapbook text',
  neon: 'Add neon text',
  ticket: 'Add ticket text',
  lace: 'Add lace caption',
};

function FramePicker({
  activeFrameId,
  onSelectFrame,
  customColor,
  onChangeColor,
  customText,
  onChangeText,
}) {
  const [openGroup, setOpenGroup] = useState('Classic');

  const frameMap = useMemo(
    () => new Map(FRAME_STYLES.map((frame) => [frame.id, frame])),
    [],
  );

  return (
    <div className="frame-picker">
      {FRAME_GROUPS.map((group) => {
        const isOpen = openGroup === group.title;

        return (
          <section className="frame-section" key={group.title}>
            <button
              type="button"
              className={`frame-section-header ${isOpen ? 'open' : ''}`}
              onClick={() => setOpenGroup(isOpen ? '' : group.title)}
              aria-expanded={isOpen}
              aria-controls={`frame-group-${group.title.toLowerCase()}`}
            >
              <span>{group.title}</span>
              <ChevronDown size={16} strokeWidth={2.25} />
            </button>

            {isOpen && (
              <div
                id={`frame-group-${group.title.toLowerCase()}`}
                className="frame-options"
                role="tablist"
                aria-label={`${group.title} frames`}
              >
                {group.frames.map((frameId) => {
                  const frame = frameMap.get(frameId);
                  if (!frame) return null;

                  const isActive = activeFrameId === frame.id;

                  return (
                    <button
                      key={frame.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`frame-option ${isActive ? 'active' : ''}`}
                      onClick={() => onSelectFrame(frame.id)}
                    >
                      <span
                        className={`frame-swatch frame-swatch-${frame.id}`}
                        style={frame.id === 'color' ? { borderColor: customColor } : undefined}
                      />
                      <span className="frame-label">{frame.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        );
      })}

      {activeFrameId === 'color' && (
        <div className="frame-custom-row">
          <label>
            Color
            <input
              type="color"
              value={customColor}
              onChange={(e) => onChangeColor(e.target.value)}
            />
          </label>
        </div>
      )}

      {FRAMES_WITH_CAPTION.has(activeFrameId) && !FRAMES_WITHOUT_CAPTION.has(activeFrameId) && (
        <div className="frame-custom-row">
          <label className="sr-only" htmlFor="frame-caption">
            Caption text
          </label>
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