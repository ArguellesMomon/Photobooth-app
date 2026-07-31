const SOUND_KEY = 'photobooth-sound-enabled';

/**
 * Whether shutter/countdown sound and haptic feedback are on. Stored
 * in localStorage (not sessionStorage) so the choice sticks across
 * visits — someone who mutes it once shouldn't have to do it again
 * every session. Defaults to on for a first-time visitor.
 */
export function isSoundEnabled() {
  const stored = localStorage.getItem(SOUND_KEY);
  return stored === null ? true : stored === 'true';
}

export function setSoundEnabled(enabled) {
  localStorage.setItem(SOUND_KEY, String(enabled));
}