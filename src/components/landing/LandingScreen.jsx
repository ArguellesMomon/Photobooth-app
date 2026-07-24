import { useEffect, useState } from 'react';
import logo from '../../assets/logo.png';
import './LandingScreen.css';

const MIN_DISPLAY_MS = 1800; // brief branded pause, not just a flash

/**
 * LandingScreen
 * The very first thing shown on open — logo + catchphrase on the
 * sunburst backdrop, doubling as a loading screen while the app
 * finishes initializing. Auto-advances after a short fixed pause;
 * shown every time the app opens, not just the first visit.
 */
function LandingScreen({ onComplete }) {
  const [isLeaving, setIsLeaving] = useState(false);

  useEffect(() => {
    const leaveTimer = setTimeout(() => setIsLeaving(true), MIN_DISPLAY_MS);
    const completeTimer = setTimeout(onComplete, MIN_DISPLAY_MS + 400); // matches CSS fade-out duration
    return () => {
      clearTimeout(leaveTimer);
      clearTimeout(completeTimer);
    };
  }, [onComplete]);

  return (
    <div className={`landing-screen ${isLeaving ? 'leaving' : ''}`}>
      <img src={logo} alt="Photobooth" className="landing-logo" />
      <p className="landing-tagline">Smile. Snap. Keep the moment forever.</p>
    </div>
  );
}

export default LandingScreen;
