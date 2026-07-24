import { useEffect, useState } from 'react';
import logo from '../../assets/logo.png';
import stripA from '../../assets/placeholder-strip-a.png';
import stripB from '../../assets/placeholder-strip-b.png';
import './LandingScreen.css';

const MIN_DISPLAY_MS = 1800;

/**
 * LandingScreen
 * Initial splash screen shown whenever the app opens.
 * Provides branding while the app finishes loading,
 * then smoothly transitions to the Hub screen.
 */

function LandingScreen({ onComplete }) {
  const [isLeaving, setIsLeaving] = useState(false);

  useEffect(() => {
    const leaveTimer = setTimeout(() => {
      setIsLeaving(true);
    }, MIN_DISPLAY_MS);

    const completeTimer = setTimeout(() => {
      onComplete();
    }, MIN_DISPLAY_MS + 450);

    return () => {
      clearTimeout(leaveTimer);
      clearTimeout(completeTimer);
    };
  }, [onComplete]);

  return (
    <section
      className={`landing-screen ${
        isLeaving ? 'landing-screen--leaving' : ''
      }`}
    >
      {/* Decorative Background */}
      <div
        className="landing-backdrop"
        aria-hidden="true"
      >
        <div className="landing-strip landing-strip-left">
          <img
            src={stripA}
            alt=""
          />
        </div>

        <div className="landing-strip landing-strip-right">
          <img
            src={stripB}
            alt=""
          />
        </div>

        <div className="landing-glow" />
      </div>

      {/* Main Content */}
      <div className="landing-content">

        <img
          src={logo}
          alt="Photobooth logo"
          className="landing-logo"
          draggable="false"
        />

        <div className="landing-copy">

          <p className="landing-eyebrow">
            Welcome to
          </p>

          <h1 className="landing-title">
            Photobooth
          </h1>

          <p className="landing-tagline">
            Capture memories, one frame at a time.
          </p>

        </div>

        {/* Loading Indicator */}
        <div
          className="landing-loader"
          role="status"
          aria-label="Loading"
        >
          <span />
          <span />
          <span />
        </div>

      </div>

    </section>
  );
}

export default LandingScreen;