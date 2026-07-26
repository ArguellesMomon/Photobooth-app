import { useRef, useEffect } from 'react';
import './CameraView.css';

/**
 * CameraView
 * Renders the live camera preview by attaching the media stream to a
 * <video> element. Accepts an optional external videoRef so a parent
 * (like the capture-flow hook) can read frames directly off it.
 */
function CameraView({ stream, isMirrored, videoRef: externalRef }) {
  const internalRef = useRef(null);
  const videoRef = externalRef || internalRef;

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream, videoRef]);

  return (
    <div className="camera-view">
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
    </div>
  );
}

export default CameraView;