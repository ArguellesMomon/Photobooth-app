import { useState, useCallback, useRef } from 'react';

/**
 * useToast
 * Minimal toast notification queue — shows one message at a time.
 * Toasts with an action (like "Undo") stay until acted on or timed out;
 * plain toasts auto-dismiss after a few seconds.
 */
export function useToast() {
  const [toast, setToast] = useState(null);
  const timeoutRef = useRef(null);

  const showToast = useCallback((message, { actionLabel, onAction, duration = 4000 } = {}) => {
    clearTimeout(timeoutRef.current);
    setToast({ message, actionLabel, onAction });
    timeoutRef.current = setTimeout(() => setToast(null), duration);
  }, []);

  const dismissToast = useCallback(() => {
    clearTimeout(timeoutRef.current);
    setToast(null);
  }, []);

  return { toast, showToast, dismissToast };
}
