import { useState, useCallback, useRef, useEffect } from 'react';
import { captureVideoFrame } from '../utils/canvasHelpers';

const DEFAULT_STRIP_SHOT_COUNT = 3;
const FLASH_DURATION_MS = 400;

/**
 * useCaptureFlow
 * Manages the shutter/countdown/multi-shot sequence. For "single" mode
 * this captures one shot; for "strip" mode it walks through
 * `stripShotCount` shots in sequence (3 or 4, chosen in the options
 * step), and exposes retakeShot so any one shot can be redone without
 * restarting the whole strip.
 */
export function useCaptureFlow({
  videoRef,
  captureMode,
  ratio,
  isMirrored,
  timerDuration,
  stripShotCount = DEFAULT_STRIP_SHOT_COUNT,
}) {
  const [shots, setShots] = useState([]);
  const [countdownValue, setCountdownValue] = useState(null);
  const [isReviewing, setIsReviewing] = useState(false);
  const [justCaptured, setJustCaptured] = useState(false);
  const retakeIndexRef = useRef(null);
  const countdownTimerRef = useRef(null);
  const flashTimerRef = useRef(null);

  const totalShots = captureMode === 'strip' ? stripShotCount : 1;

  const captureNow = useCallback(() => {
    const canvas = captureVideoFrame(videoRef.current, ratio, isMirrored);
    const retakeIndex = retakeIndexRef.current;

    // Trigger the flash/shutter animation every time a frame is
    // actually captured, independent of the review/retake bookkeeping.
    setJustCaptured(true);
    clearTimeout(flashTimerRef.current);
    flashTimerRef.current = setTimeout(() => setJustCaptured(false), FLASH_DURATION_MS);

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
  }, [videoRef, ratio, isMirrored, totalShots]);

  const startCapture = useCallback(() => {
    if (timerDuration > 0) {
      let remaining = timerDuration;
      setCountdownValue(remaining);
      countdownTimerRef.current = setInterval(() => {
        remaining -= 1;
        if (remaining <= 0) {
          clearInterval(countdownTimerRef.current);
          setCountdownValue(null);
          captureNow();
        } else {
          setCountdownValue(remaining);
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
    retakeIndexRef.current = null;
    clearInterval(countdownTimerRef.current);
    setCountdownValue(null);
  }, []);

  // If the component using this hook unmounts mid-countdown (e.g. the
  // user switches to the Gallery tab), stop the interval — otherwise
  // it fires later and tries to capture from a video element that's
  // already gone.
  useEffect(() => {
    return () => {
      clearInterval(countdownTimerRef.current);
      clearTimeout(flashTimerRef.current);
    };
  }, []);

  return {
    shots,
    totalShots,
    countdownValue,
    isReviewing,
    justCaptured,
    startCapture,
    retakeShot,
    reset,
    currentShotNumber: Math.min(shots.length + 1, totalShots),
  };
}