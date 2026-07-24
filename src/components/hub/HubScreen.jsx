import { Camera, Images } from 'lucide-react';
import stripA from '../../assets/placeholder-strip-a.png';
import stripB from '../../assets/placeholder-strip-b.png';
import './HubScreen.css';

/**
 * HubScreen
 * The choice screen right after landing — Camera or Gallery. A couple
 * of photo strips peek in from the edges behind the content, like
 * prints pinned to the wall of a real photobooth shop. (Placeholder
 * art for now — swap `placeholder-strip-a/b.png` for real photos
 * whenever you have them, same file names.)
 */
function HubScreen({ onSelectCamera, onSelectGallery }) {
  return (
    <div className="hub-screen">
      <div className="hub-backdrop" aria-hidden="true">
        <div className="hub-strip hub-strip-left">
          <img src={stripA} alt="" />
        </div>
        <div className="hub-strip hub-strip-right">
          <img src={stripB} alt="" />
        </div>
      </div>

      <div className="hub-content">
        <p className="hub-eyebrow">Welcome to</p>
        <h2 className="hub-title">Photobooth</h2>
        <p className="hub-tagline">Choose your next move.</p>

        <div className="hub-options">
          <button className="hub-option" onClick={onSelectCamera}>
            <Camera size={28} strokeWidth={1.75} />
            <span>Take a Photo</span>
          </button>
          <button className="hub-option" onClick={onSelectGallery}>
            <Images size={28} strokeWidth={1.75} />
            <span>View Gallery</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default HubScreen;
