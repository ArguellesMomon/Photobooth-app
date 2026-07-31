import { useState, useCallback, useRef, useEffect } from 'react';
import { captureVideoFrame } from '../utils/canvasHelpers';
import { playShutterSound, playCountdownBeep, vibrate } from '../utils/sound';

const DEFAULT_STRIP_SHOT_COUNT = 3;
const FLASH_DURATION_MS = 500; // shutter-blade click, plays on every capture

// A camera's auto-exposure needs real time to react to a sudden change
// in scene brightness — a phone's actual flash/torch has this same
// delay baked into how "taking a flash photo" feels. Capturing too
// soon after the light turns on grabs a frame from mid-adjustment,
// which is what produces a blown-out, washed-out shot instead of a
// properly-exposed one. These lead times are deliberately generous
// rather than snappy for that reason.
const SCREEN_FLASH_LEAD_MS = 600; // front camera: white overlay ramps up before the frame is grabbed
const SCREEN_FLASH_HOLD_MS = 350; // front camera: white overlay stays lit after capture, then fades
const TORCH_LEAD_MS = 550; // back camera: give the physical LED + auto-exposure a moment to settle
const TORCH_HOLD_MS = 400; // back camera: keep torch on after capture, like a real flash pulse
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * useCaptureFlow
 * Manages the shutter/countdown/multi-shot sequence. For "single" mode
 * this captures one shot; for "strip" mode it walks through
 * `stripShotCount` shots in sequence (3 or 4, chosen in the options
 * step), and exposes retakeShot so any one shot can be redone without
 * restarting the whole strip.
 *
 * Flash: when isFlashOn is true, the front camera gets a bright white
 * screen-flash (there's no physical flash to mimic a selfie flash with),
 * while the back camera pulses the real hardware torch, if the device
 * supports it (falls back to no-op otherwise).
 */
export function useCaptureFlow({
  videoRef,
  captureMode,
  ratio,
  isMirrored,
  timerDuration,
  stripShotCount = DEFAULT_STRIP_SHOT_COUNT,
  facingMode = 'user',
  isFlashOn = false,
  isTorchSupported = false,
  setTorch,
}) {
  const [shots, setShots] = useState([]);
  const [countdownValue, setCountdownValue] = useState(null);
  const [isReviewing, setIsReviewing] = useState(false);
  const [justCaptured, setJustCaptured] = useState(false);
  const [screenFlashActive, setScreenFlashActive] = useState(false);
  const retakeIndexRef = useRef(null);
  const countdownTimerRef = useRef(null);
  const flashTimerRef = useRef(null);

  const totalShots = captureMode === 'strip' ? stripShotCount : 1;

  const captureNow = useCallback(async () => {
    const useScreenFlash = isFlashOn && facingMode === 'user';
    const useTorchFlash = isFlashOn && facingMode === 'environment' && isTorchSupported;

    // Light things up BEFORE grabbing the frame, same as a real flash
    // firing just ahead of the shutter, then hold the frame captured
    // moment before releasing.
    if (useScreenFlash) {
      setScreenFlashActive(true);
      await wait(SCREEN_FLASH_LEAD_MS);
    } else if (useTorchFlash) {
      await setTorch(true);
      await wait(TORCH_LEAD_MS);
    }

    const canvas = captureVideoFrame(videoRef.current, ratio, isMirrored);
    const retakeIndex = retakeIndexRef.current;

    // Shutter-blade click animation plays on every capture, flash or not —
    // paired with the actual shutter sound/haptic buzz at the same instant.
    setJustCaptured(true);
    playShutterSound();
    vibrate(40);
    clearTimeout(flashTimerRef.current);
    flashTimerRef.current = setTimeout(() => setJustCaptured(false), FLASH_DURATION_MS);

    if (useScreenFlash) {
      setTimeout(() => setScreenFlashActive(false), SCREEN_FLASH_HOLD_MS);
    }
    if (useTorchFlash) {
      setTimeout(() => setTorch(false), TORCH_HOLD_MS);
    }

    if (retakeIndex !== null) {
      setShots((prev) => {
        const next = [...prev];
        next[retakeIndex] = canvas;
        return next;
      });
      retakeIndexRef.current = null;
      setIsReviewing(true);
      return;
    }

    setShots((prev) => {
      const next = [...prev, canvas];
      if (next.length >= totalShots) {
        setIsReviewing(true);
      }
      return next;
    });
  }, [videoRef, ratio, isMirrored, totalShots, isFlashOn, facingMode, isTorchSupported, setTorch]);

  const startCapture = useCallback(() => {
    if (timerDuration > 0) {
      let remaining = timerDuration;
      setCountdownValue(remaining);
      playCountdownBeep();
      countdownTimerRef.current = setInterval(() => {
        remaining -= 1;
        if (remaining <= 0) {
          clearInterval(countdownTimerRef.current);
          setCountdownValue(null);
          captureNow();
        } else {
          setCountdownValue(remaining);
          playCountdownBeep();
        }
      }, 1000);
    } else {
      captureNow();
    }
  }, [timerDuration, captureNow]);

  const retakeShot = useCallback((index) => {
    retakeIndexRef.current = index;
    setIsReviewing(false);
  }, []);

  const reset = useCallback(() => {
    setShots([]);
    setIsReviewing(false);
    setScreenFlashActive(false);
    retakeIndexRef.current = null;
    clearInterval(countdownTimerRef.current);
    setCountdownValue(null);
  }, []);

  // If the component using this hook unmounts mid-countdown (e.g. the
  // user switches to the Gallery tab), stop the interval — otherwise
  // it fires later and tries to capture from a video element that's
  // already gone. Also make sure the torch never gets left on.
  useEffect(() => {
    return () => {
      clearInterval(countdownTimerRef.current);
      clearTimeout(flashTimerRef.current);
      if (isTorchSupported) setTorch?.(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    shots,
    totalShots,
    countdownValue,
    isReviewing,
    justCaptured,
    screenFlashActive,
    startCapture,
    retakeShot,
    reset,
    currentShotNumber: Math.min(shots.length + 1, totalShots),
  };
}