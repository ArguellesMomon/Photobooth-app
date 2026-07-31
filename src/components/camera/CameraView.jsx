import { useRef, useEffect, useState } from 'react';
import './CameraView.css';

/**
 * CameraView
 * Renders the live camera preview by attaching the media stream to a
 * <video> element. Accepts an optional external videoRef so a parent
 * (like the capture-flow hook) can read frames directly off it.
 *
 * Tapping the preview re-focuses the camera at that point (the same
 * gesture as a phone's native camera app) via the optional onFocusAt
 * callback, and always shows a brief focus-ring at the tap location
 * for feedback — even on browsers where the underlying refocus isn't
 * actually supported, the ring still tells the person their tap
 * registered.
 */
function CameraView({ stream, isMirrored, videoRef: externalRef, onFocusAt }) {
  const internalRef = useRef(null);
  const videoRef = externalRef || internalRef;
  const [focusRing, setFocusRing] = useState(null);
  const ringTimeoutRef = useRef(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream, videoRef]);

  useEffect(() => {
    return () => clearTimeout(ringTimeoutRef.current);
  }, []);

  const handleTap = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const relativeX = (event.clientX - rect.left) / rect.width;
    const relativeY = (event.clientY - rect.top) / rect.height;

    // The video is flipped on-screen for a mirrored (front-camera)
    // preview, but the underlying camera sensor isn't — flip the X
    // back so a real refocus request lands on the actual point tapped.
    const sensorX = isMirrored ? 1 - relativeX : relativeX;
    onFocusAt?.({ x: sensorX, y: relativeY });

    clearTimeout(ringTimeoutRef.current);
    setFocusRing({ left: `${relativeX * 100}%`, top: `${relativeY * 100}%`, key: Date.now() });
    ringTimeoutRef.current = setTimeout(() => setFocusRing(null), 600);
  };

  return (
    <div className="camera-view" onClick={handleTap}>
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className={isMirrored ? 'mirrored' : ''}
      />
      {/* Viewfinder corner brackets — purely decorative, echoes a
          camera's autofocus frame so the preview feels like looking
          through a viewfinder rather than a plain video tile */}
      <span className="camera-view-bracket top-left" aria-hidden="true" />
      <span className="camera-view-bracket top-right" aria-hidden="true" />
      <span className="camera-view-bracket bottom-left" aria-hidden="true" />
      <span className="camera-view-bracket bottom-right" aria-hidden="true" />

      {focusRing && (
        <span
          key={focusRing.key}
          className="camera-view-focus-ring"
          style={{ left: focusRing.left, top: focusRing.top }}
          aria-hidden="true"
        />
      )}
    </div>
  );
}

export default CameraView;