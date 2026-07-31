/**
 * sound.js
 * Tiny synthesized sound effects using the Web Audio API — no audio
 * files to bundle or fetch, so these work offline just like the rest
 * of this PWA. A single shared AudioContext is created lazily (the
 * first call always happens from inside a click handler — the
 * shutter button or the countdown tick — so browser autoplay
 * restrictions never block it) and reused for every later call.
 *
 * Every export here checks isSoundEnabled() itself, so call sites
 * (useCaptureFlow, etc.) never need to think about the on/off toggle —
 * they just call playShutterSound()/vibrate() and this file silently
 * no-ops when the person has turned sound off in CameraControls.
 */
import { isSoundEnabled } from './soundPreference';

let audioContext = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;

  if (!audioContext) {
    audioContext = new AudioContextClass();
  }
  // A freshly-created (or backgrounded-tab) context can start
  // 'suspended' until explicitly resumed.
  if (audioContext.state === 'suspended') {
    audioContext.resume();
  }
  return audioContext;
}

/** Plays a short tone with a percussive volume envelope (attack then quick decay). */
function playTone({ frequency, endFrequency, type = 'sine', duration, volume }) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, now);
  if (endFrequency) {
    oscillator.frequency.exponentialRampToValueAtTime(endFrequency, now + duration);
  }

  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(now);
  oscillator.stop(now + duration);
}

/** A short, bright camera-shutter click — plays right as a photo is captured. */
export function playShutterSound() {
  if (!isSoundEnabled()) return;
  playTone({ frequency: 1200, endFrequency: 300, type: 'square', duration: 0.08, volume: 0.25 });
}

/** A soft beep — one per countdown tick (3, 2, 1). */
export function playCountdownBeep() {
  if (!isSoundEnabled()) return;
  playTone({ frequency: 880, type: 'sine', duration: 0.1, volume: 0.15 });
}

/** Brief haptic pulse on devices/browsers that support it; silently does nothing elsewhere. */
export function vibrate(pattern = 40) {
  if (!isSoundEnabled()) return;
  navigator.vibrate?.(pattern);
}