const PERMISSION_KEY = 'photobooth-camera-permission-granted';

/**
 * Tracked in sessionStorage (not localStorage) so the "only ask once"
 * behavior applies for the current browser session/tab — a fresh
 * session still gets the explainer screen, rather than an old grant
 * silently persisting forever even if the person later revokes access
 * in browser settings.
 */
export function hasGrantedCameraPermission() {
  return sessionStorage.getItem(PERMISSION_KEY) === 'true';
}

export function markCameraPermissionGranted() {
  sessionStorage.setItem(PERMISSION_KEY, 'true');
}
