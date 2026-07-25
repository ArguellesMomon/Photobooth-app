import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/theme.css';
import './styles/global.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Start fetching the Polaroid/Black caption calligraphy font right away.
// It's only ever used inside canvas ctx.font, never in real DOM/CSS
// text, so the browser wouldn't otherwise fetch it until the moment
// applyFrame first needs it — this just gets a head start so it's
// already cached by the time the user reaches the frame picker.
if (typeof document !== 'undefined' && document.fonts) {
  document.fonts.load("52px 'Great Vibes'").catch(() => {});
}

// Register the service worker for offline support (Phase 3).
// Wrapped in a check so it never breaks local dev without HTTPS.
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Silently ignore — offline support is a nice-to-have, not critical
    });
  });
}