import { Camera, Images } from 'lucide-react';
import { useGallery } from '../../hooks/useGallery';
import stripA from '../../assets/placeholder-strip-a.png';
import stripB from '../../assets/placeholder-strip-b.png';
import HubPhotoStrip from './HubPhotoStrip';
import './HubScreen.css';

/**
 * HubScreen
 * Main navigation screen shown after the landing page.
 */

function HubScreen({ onSelectCamera, onSelectGallery, onSelectAbout, onSelectTerms }) {
  // items is already newest-first by default sort order, so the first
  // two are exactly the two most recent saves.
  const { items, allCount } = useGallery();
  const [recentLeft, recentRight] = items;

  return (
    <section className="hub-screen">

      {/* Decorative Background — real recent photos when there are any */}
      <div className="hub-backdrop">
        <HubPhotoStrip
          item={recentLeft}
          fallbackSrc={stripA}
          className="hub-strip-left"
          onOpenGallery={onSelectGallery}
        />

        <HubPhotoStrip
          item={recentRight}
          fallbackSrc={stripB}
          className="hub-strip-right"
          onOpenGallery={onSelectGallery}
        />
      </div>

      {/* Main Content */}
      <div className="hub-content">

        <div className="hub-heading">
          <p className="hub-eyebrow">Welcome to</p>

          <h2 className="hub-title">
            Momento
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

          {allCount > 0 && (
            <p className="hub-gallery-stat">
              {allCount} {allCount === 1 ? 'photo' : 'photos'} saved
            </p>
          )}

        </div>

        <div className="hub-footer-links">
          <button
            className="hub-footer-link"
            onClick={onSelectAbout}
          >
            About
          </button>

          <span className="hub-footer-divider" aria-hidden="true">•</span>

          <button
            className="hub-footer-link"
            onClick={onSelectTerms}
          >
            Terms &amp; Conditions
          </button>
        </div>

      </div>

    </section>
  );
}

export default HubScreen;