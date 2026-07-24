import { useState } from 'react';
import LandingScreen from './components/landing/LandingScreen';
import HubScreen from './components/hub/HubScreen';
import CameraFlow from './components/camera/CameraFlow';
import GalleryView from './components/gallery/GalleryView';
import './App.css';

/**
 * Screen flow: landing -> hub -> camera | gallery
 * (each of camera/gallery can navigate back to hub)
 */
function App() {
  const [screen, setScreen] = useState('landing');

  if (screen === 'landing') {
    return <LandingScreen onComplete={() => setScreen('hub')} />;
  }

  return (
    <div className="app-shell">
      <div className="app-stage">
        <header className="app-header">
          <h1>Photobooth</h1>
        </header>

        <main className="app-content">
          {screen === 'hub' && (
            <HubScreen
              onSelectCamera={() => setScreen('camera')}
              onSelectGallery={() => setScreen('gallery')}
            />
          )}
          {screen === 'camera' && (
            <CameraFlow
              onBackToHub={() => setScreen('hub')}
              onViewGallery={() => setScreen('gallery')}
            />
          )}
          {screen === 'gallery' && <GalleryView onBack={() => setScreen('hub')} />}
        </main>
      </div>
    </div>
  );
}

export default App;
