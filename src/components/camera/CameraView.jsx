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
    </div>
  );
}

export default CameraView;
