import { Camera, Images } from 'lucide-react';
import stripA from '../../assets/placeholder-strip-a.png';
import stripB from '../../assets/placeholder-strip-b.png';
import './HubScreen.css';

/**
 * HubScreen
 * Main navigation screen shown after the landing page.
 */

function HubScreen({ onSelectCamera, onSelectGallery }) {
  return (
    <section className="hub-screen">

      {/* Decorative Background */}
      <div className="hub-backdrop" aria-hidden="true">
        <div className="hub-strip hub-strip-left">
          <img src={stripA} alt="" />
        </div>

        <div className="hub-strip hub-strip-right">
          <img src={stripB} alt="" />
        </div>
      </div>

      {/* Main Content */}
      <div className="hub-content">

        <div className="hub-heading">
          <p className="hub-eyebrow">Welcome to</p>

          <h2 className="hub-title">
            Photobooth
          </h2>

          <p className="hub-tagline">
            Capture moments. Keep memories.
          </p>
        </div>

        <div className="hub-options">

          <button
            className="hub-option hub-option-primary"
            onClick={onSelectCamera}
            aria-label="Take a new photo"
          >
            <span className="hub-option-icon">
              <Camera
                size={24}
                strokeWidth={2}
              />
            </span>

            <span className="hub-option-label">
              Take a Photo
            </span>
          </button>

          <button
            className="hub-option hub-option-secondary"
            onClick={onSelectGallery}
            aria-label="Open gallery"
          >
            <span className="hub-option-icon">
              <Images
                size={24}
                strokeWidth={2}
              />
            </span>

            <span className="hub-option-label">
              View Gallery
            </span>
          </button>

        </div>

      </div>

    </section>
  );
}

export default HubScreen;