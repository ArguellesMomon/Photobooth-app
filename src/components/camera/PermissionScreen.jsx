import { useRef } from 'react';
import './PermissionScreen.css';

/**
 * PermissionScreen
 * Shown before the native camera permission prompt, so the user
 * understands why we're asking. Also handles the denied/fallback
 * state by offering a photo upload option instead.
 */
function PermissionScreen({ onAllow, isLoading, error, onUploadFallback }) {
  const fileInputRef = useRef(null);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      onUploadFallback(file);
    }
  };

  const isDenied = error === 'NotAllowedError';
  const noCameraFound = error === 'NotFoundError';

  return (
    <div className="permission-screen film-edge">
      <div className={`permission-icon ${!error ? 'ready' : ''}`} aria-hidden="true">
        <span className="permission-icon-lens">
          <span className="permission-icon-lens-inner" />
        </span>
      </div>

      {!error && (
        <>
          <h2>Smile for the camera!</h2>
          <p>
            We need access to your camera to take photos. Nothing leaves
            your device — everything stays local.
          </p>
          <button
            className="permission-button"
            onClick={onAllow}
            disabled={isLoading}
          >
            {isLoading ? 'Requesting access...' : 'Allow Camera Access'}
          </button>
        </>
      )}

      {isDenied && (
        <>
          <h2>Camera access denied</h2>
          <p>
            No worries — you can still upload a photo from your device
            instead.
          </p>
        </>
      )}

      {noCameraFound && (
        <>
          <h2>No camera found</h2>
          <p>We couldn't find a camera on this device. Try uploading a photo instead.</p>
        </>
      )}

      {error && (
        <button className="permission-button secondary" onClick={handleUploadClick}>
          Upload a Photo Instead
        </button>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />
    </div>
  );
}

export default PermissionScreen;