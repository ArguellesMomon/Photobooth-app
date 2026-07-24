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
        video: { facingMode: mode },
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
  };
}