import { useState } from 'react';
import logo from './assets/logoA.png';
import LandingScreen from './components/landing/LandingScreen';
import HubScreen from './components/hub/HubScreen';
import CameraFlow from './components/camera/CameraFlow';
import GalleryView from './components/gallery/GalleryView';
import './App.css';

/**
 * App Flow
 *
 * Landing
 *    ↓
 * Hub
 * ├── Camera
 * └── Gallery
 */

function App() {
  const [screen, setScreen] = useState('landing');

  if (screen === 'landing') {
    return (
      <LandingScreen
        onComplete={() => setScreen('hub')}
      />
    );
  }

  // Hub gets the same full-viewport treatment as Landing — its own
  // grid background and floating strips need the whole screen to
  // bleed into, not the header-and-max-width-boxed app-content area
  // that Camera/Gallery use.
  if (screen === 'hub') {
    return (
      <HubScreen
        onSelectCamera={() => setScreen('camera')}
        onSelectGallery={() => setScreen('gallery')}
      />
    );
  }

  return (
    <div className="app-shell">
      <div className="app-stage">

        <header className="app-header">
          <img src={logo} alt="" className="app-header-logo" />
          <h1>Momento</h1>
        </header>

        <main className="app-content">
          {screen === 'camera' && (
            <CameraFlow
              onBackToHub={() => setScreen('hub')}
              onViewGallery={() => setScreen('gallery')}
            />
          )}

          {screen === 'gallery' && (
            <GalleryView
              onBack={() => setScreen('hub')}
              onTakePhoto={() => setScreen('camera')}
            />
          )}
        </main>

      </div>
    </div>
  );
}

export default App;