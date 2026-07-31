import { useRef, useState, useEffect } from 'react';
import { useCamera } from '../../hooks/useCamera';
import { useCaptureFlow } from '../../hooks/useCaptureFlow';
import { useGallery } from '../../hooks/useGallery';
import { composeRawShots, imageToCanvas, RATIOS } from '../../utils/canvasHelpers';
import { hasGrantedCameraPermission } from '../../utils/cameraPermissionStorage';
import { isSoundEnabled, setSoundEnabled } from '../../utils/soundPreference';
import CameraOptionsStep1 from './CameraOptionsStep1';
import CameraOptionsStep2 from './CameraOptionsStep2';
import CameraOptionsStep3 from './CameraOptionsStep3';
import PermissionScreen from './PermissionScreen';
import CameraView from './CameraView';
import CameraControls from './CameraControls';
import ShutterButton from './ShutterButton';
import TimerCountdown from './TimerCountdown';
import CaptureFlash from './CaptureFlash';
import ScreenFlash from './ScreenFlash';
import StripReview from './StripReview';
import CameraErrorBoundary from './CameraErrorBoundary';
import PhotoEditor from '../editor/PhotoEditor';
import './CameraFlow.css';

/**
 * CameraFlow
 * Orchestrates the whole camera tab as a kiosk-style sequence:
 * Options screen (pick mode/ratio/timer) -> live camera -> capture
 * sequence (with per-shot retake for strips) -> the photo editor ->
 * result viewer. Wrapped in an error boundary so a camera failure
 * never crashes the rest of the app.
 */
function CameraFlow({ onBackToHub, onViewGallery }) {
  const [step, setStep] = useState('options1'); // 'options1' | 'options2' | 'options3' | 'live'
  const {
    stream,
    error,
    isLoading,
    facingMode,
    isTorchSupported,
    requestCamera,
    toggleFacingMode,
    setTorch,
    triggerFocus,
  } = useCamera();
  const { addStrip, discardStrip } = useGallery();

  const [uploadedFile, setUploadedFile] = useState(null);
  const [isMirrored, setIsMirrored] = useState(true);
  const [timerDuration, setTimerDuration] = useState(0);
  const [captureMode, setCaptureMode] = useState('single');
  const [ratio, setRatio] = useState('square');
  const [composedRaw, setComposedRaw] = useState(null);
  const [isFlashOn, setIsFlashOn] = useState(false);
  const [isSoundOn, setIsSoundOn] = useState(isSoundEnabled);

  const videoRef = useRef(null);
  const stripShotCount = RATIOS[ratio]?.shotCount || 3;
  const captureFlow = useCaptureFlow({
    videoRef,
    captureMode,
    ratio,
    isMirrored,
    timerDuration,
    stripShotCount,
    facingMode,
    isFlashOn,
    isTorchSupported,
    setTorch,
  });

  const handleUploadFallback = (file) => setUploadedFile(file);

  // Uploaded photos skip the camera entirely — convert straight to a
  // raw canvas at the chosen ratio and drop into the same editor flow.
  useEffect(() => {
    if (!uploadedFile) return;
    const img = new Image();
    const url = URL.createObjectURL(uploadedFile);
    img.onload = () => {
      setComposedRaw(imageToCanvas(img, ratio));
      URL.revokeObjectURL(url);
    };
    img.src = url;
  }, [uploadedFile, ratio]);

  const handleContinueFromReview = () => {
    setComposedRaw(composeRawShots(captureFlow.shots, captureMode));
  };

  // Single-shot mode has no review screen to tap "Continue" on — as
  // soon as the one shot is captured (isReviewing flips true), compose
  // it straight into the editor. Strip mode instead shows StripReview
  // below and waits for the user to tap Continue there.
  useEffect(() => {
    if (captureMode === 'single' && captureFlow.isReviewing && !composedRaw) {
      handleContinueFromReview();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [captureMode, captureFlow.isReviewing, composedRaw]);

  const handleStartCamera = () => {
    setStep('live');
    if (!stream && hasGrantedCameraPermission()) {
      requestCamera(); // already granted earlier this session — silent reconnect, no prompt
    }
    // If permission was never granted, PermissionScreen renders on the
    // live step and the person taps "Allow" themselves.
  };

  const handleBackToOptions = () => {
    captureFlow.reset();
    setStep('options1');
  };

  const handleTakeAnother = () => {
    setComposedRaw(null);
    setUploadedFile(null);
    captureFlow.reset();
  };

  const handleSaved = async ({ blob, captureMode: mode, ratio: r }) => {
    return addStrip({ image: blob, captureMode: mode, ratio: r });
  };

  const hasCameraOrUpload = stream || uploadedFile;

  if (step === 'options1') {
    return (
      <CameraOptionsStep1
        captureMode={captureMode}
        onChangeCaptureMode={(mode) => {
          setCaptureMode(mode);
          setRatio(mode === 'strip' ? 'strip3' : 'square');
        }}
        onPrevious={onBackToHub}
        onNext={() => setStep('options2')}
      />
    );
  }

  if (step === 'options2') {
    return (
      <CameraOptionsStep2
        captureMode={captureMode}
        ratio={ratio}
        onChangeRatio={setRatio}
        onPrevious={() => setStep('options1')}
        onNext={() => setStep('options3')}
      />
    );
  }

  if (step === 'options3') {
    return (
      <CameraOptionsStep3
        captureMode={captureMode}
        ratio={ratio}
        timerDuration={timerDuration}
        onChangeTimer={setTimerDuration}
        onPrevious={() => setStep('options2')}
        onStart={handleStartCamera}
      />
    );
  }

  return (
    <CameraErrorBoundary>
      <div className="camera-flow">
        {!hasCameraOrUpload ? (
          hasGrantedCameraPermission() && isLoading ? (
            <div className="camera-reconnecting">Reconnecting camera...</div>
          ) : (
            <PermissionScreen
              onAllow={() => requestCamera()}
              isLoading={isLoading}
              error={error}
              onUploadFallback={handleUploadFallback}
            />
          )
        ) : composedRaw ? (
          <PhotoEditor
            rawCanvas={composedRaw}
            captureMode={captureMode}
            ratio={ratio}
            onSaved={handleSaved}
            onDiscardSaved={discardStrip}
            onRetake={handleTakeAnother}
            onViewGallery={onViewGallery}
          />
        ) : captureFlow.isReviewing && captureMode === 'strip' ? (
          <StripReview
            shots={captureFlow.shots}
            onRetake={captureFlow.retakeShot}
            onContinue={handleContinueFromReview}
          />
        ) : (
          <>
            <div className="camera-flow-preview">
              <div
                className="camera-viewfinder-box"
                style={{ aspectRatio: `${RATIOS[ratio].width} / ${RATIOS[ratio].height}` }}
              >
                <CameraView
                  stream={stream}
                  isMirrored={isMirrored}
                  videoRef={videoRef}
                  onFocusAt={triggerFocus}
                />
                <ScreenFlash active={captureFlow.screenFlashActive} />
                <CaptureFlash active={captureFlow.justCaptured} />
                <TimerCountdown value={captureFlow.countdownValue} />
                {captureMode === 'strip' && (
                  <span className="camera-flow-shot-count">
                    Shot {captureFlow.currentShotNumber} of {captureFlow.totalShots}
                  </span>
                )}
              </div>
            </div>

            <div className="camera-flow-shutter-row">
              <ShutterButton
                onCapture={captureFlow.startCapture}
                disabled={captureFlow.countdownValue !== null}
              />
            </div>

            <CameraControls
              isMirrored={isMirrored}
              onToggleMirror={() => setIsMirrored((prev) => !prev)}
              onToggleFacing={toggleFacingMode}
              onBackToOptions={handleBackToOptions}
              isFlashOn={isFlashOn}
              onToggleFlash={() => setIsFlashOn((prev) => !prev)}
              isSoundOn={isSoundOn}
              onToggleSound={() => {
                setIsSoundOn((prev) => {
                  const next = !prev;
                  setSoundEnabled(next);
                  return next;
                });
              }}
            />
          </>
        )}
      </div>
    </CameraErrorBoundary>
  );
}

export default CameraFlow;