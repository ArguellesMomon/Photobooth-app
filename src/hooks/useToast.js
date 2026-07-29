import { useState, useCallback, useRef } from 'react';

const EXIT_ANIMATION_MS = 200; // must match the CSS exit transition duration in Toast.css

/**
 * useToast
 * Minimal toast notification queue — shows one message at a time.
 * Toasts with an action (like "Undo") stay until acted on or timed out;
 * plain toasts auto-dismiss after a few seconds. `isLeaving` gives the
 * Toast component a brief window to play an exit animation instead of
 * just vanishing the instant the timer or dismiss fires.
 */
export function useToast() {
  const [toast, setToast] = useState(null);
  const [isLeaving, setIsLeaving] = useState(false);
  const timeoutRef = useRef(null);
  const exitTimeoutRef = useRef(null);

  const showToast = useCallback((message, { actionLabel, onAction, icon, duration = 4000 } = {}) => {
    clearTimeout(timeoutRef.current);
    clearTimeout(exitTimeoutRef.current);
    setIsLeaving(false);
    setToast({ message, actionLabel, onAction, icon });
    timeoutRef.current = setTimeout(() => {
      setIsLeaving(true);
      exitTimeoutRef.current = setTimeout(() => setToast(null), EXIT_ANIMATION_MS);
    }, duration);
  }, []);

  const dismissToast = useCallback(() => {
    clearTimeout(timeoutRef.current);
    clearTimeout(exitTimeoutRef.current);
    setIsLeaving(true);
    exitTimeoutRef.current = setTimeout(() => setToast(null), EXIT_ANIMATION_MS);
  }, []);

  return { toast, isLeaving, showToast, dismissToast };
}