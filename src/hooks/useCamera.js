import { useState, useRef, useCallback, useEffect } from 'react';
import { markCameraPermissionGranted } from '../utils/cameraPermissionStorage';

/**
 * useCamera
 * Handles requesting camera access, switching between front/back
 * cameras, and cleaning up the media stream. Marks permission granted
 * (session-scoped) on success so the calling component can silently
 * reconnect later without showing the explainer screen again — see
 * CameraFlow, which triggers that reconnect explicitly when the
 * person reaches the live camera step (not the moment this hook
 * mounts, so the camera doesn't turn on while still on Options).
 */
export function useCamera() {
  const [stream, setStream] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [facingMode, setFacingMode] = useState('user'); // 'user' = front, 'environment' = back
  // Whether the active video track exposes hardware torch control — only
  // ever true for a back camera on a device/browser that supports it
  // (mainly Android Chrome). Front cameras never have a physical flash.
  const [isTorchSupported, setIsTorchSupported] = useState(false);
  const streamRef = useRef(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setStream(null);
    setIsTorchSupported(false);
  }, []);

  const requestCamera = useCallback(async (mode = facingMode) => {
    setIsLoading(true);
    setError(null);
    stopCamera();

    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: mode,
          // No hard width/height requirement (some devices/cameras would
          // fail to satisfy an exact size) — "ideal" asks for the best
          // the device can give without ever rejecting the request.
          // Most modern phone cameras support at least 1080p, many
          // support 4K on the rear camera. Without this, browsers
          // commonly default to something as low as 640x480, which is
          // the single biggest cause of a blurry-looking capture.
          width: { ideal: 3840 },
          height: { ideal: 2160 },
          // Keeps the camera continuously refocusing rather than
          // locking focus on whatever was in frame at the first tick —
          // only takes effect on devices/browsers that support it
          // (mainly Android Chrome); ignored elsewhere, not required.
          advanced: [{ focusMode: 'continuous' }],
        },
        audio: false,
      });
      streamRef.current = mediaStream;
      setStream(mediaStream);
      setFacingMode(mode);
      markCameraPermissionGranted();

      // Check whether this track's hardware supports a torch, so the UI
      // knows to use the real flash (back camera) vs. a screen-flash
      // mimic (front camera / unsupported devices).
      const videoTrack = mediaStream.getVideoTracks()[0];
      const capabilities = videoTrack?.getCapabilities?.() || {};
      setIsTorchSupported(!!capabilities.torch);

      // Belt-and-suspenders: some browsers only honor focusMode via an
      // explicit applyConstraints call on the live track rather than
      // inside the initial getUserMedia request. Silently does nothing
      // if unsupported.
      if (capabilities.focusMode?.includes?.('continuous')) {
        try {
          await videoTrack.applyConstraints({ advanced: [{ focusMode: 'continuous' }] });
        } catch {
          // Not fatal — the camera just uses its default focus behavior.
        }
      }
    } catch (err) {
      // NotAllowedError = user denied permission
      // NotFoundError = no camera on this device
      setError(err.name || 'CameraError');
    } finally {
      setIsLoading(false);
    }
  }, [facingMode, stopCamera]);

  // Turns the physical camera flash (torch) on/off. Only has an effect on
  // devices/browsers that expose torch as a track capability — safe to
  // call anywhere else, it just silently does nothing.
  const setTorch = useCallback(async (enabled) => {
    const videoTrack = streamRef.current?.getVideoTracks()[0];
    if (!videoTrack) return;
    try {
      await videoTrack.applyConstraints({ advanced: [{ torch: enabled }] });
    } catch (err) {
      console.warn('Torch control not available:', err);
    }
  }, []);

  // Re-focuses the camera at a specific point (0-1 normalized, relative
  // to the video frame) — used when the person taps the live preview to
  // focus on a subject, the same gesture as a phone's native camera
  // app. Only takes effect on devices/browsers that expose
  // pointsOfInterest (mainly Android Chrome); silently does nothing
  // elsewhere, since the tap's visual focus-ring in CameraView still
  // gives feedback either way.
  const triggerFocus = useCallback(async (point) => {
    const videoTrack = streamRef.current?.getVideoTracks()[0];
    if (!videoTrack) return;
    const capabilities = videoTrack.getCapabilities?.() || {};
    if (!capabilities.pointsOfInterest) return;

    try {
      const constraints = { advanced: [{ pointsOfInterest: [{ x: point.x, y: point.y }] }] };
      if (capabilities.focusMode?.includes?.('single-shot')) {
        constraints.advanced[0].focusMode = 'single-shot';
      }
      await videoTrack.applyConstraints(constraints);
    } catch {
      // Best-effort only — not every device honors a refocus request.
    }
  }, []);

  const toggleFacingMode = useCallback(() => {
    const nextMode = facingMode === 'user' ? 'environment' : 'user';
    requestCamera(nextMode);
  }, [facingMode, requestCamera]);

  // Release the camera hardware whenever the component using this hook
  // unmounts (e.g. switching from the Camera tab to Gallery) — without
  // this, the webcam stays active and the camera light stays on.
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  return {
    stream,
    error,
    isLoading,
    facingMode,
    isTorchSupported,
    requestCamera,
    stopCamera,
    toggleFacingMode,
    setTorch,
    triggerFocus,
  };
}