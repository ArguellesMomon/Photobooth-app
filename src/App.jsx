import { useState } from 'react';
import logo from './assets/logoA.png';
import LandingScreen from './components/landing/LandingScreen';
import HubScreen from './components/hub/HubScreen';
import CameraFlow from './components/camera/CameraFlow';
import GalleryView from './components/gallery/GalleryView';
import AboutScreen from './components/about/AboutScreen';
import TermsScreen from './components/legal/TermsScreen';
import './App.css';

/**
 * App Flow
 *
 * Landing
 *    ↓
 * Hub
 * ├── Camera
 * ├── Gallery
 * ├── About
 * └── Terms & Conditions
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
        onSelectAbout={() => setScreen('about')}
        onSelectTerms={() => setScreen('terms')}
      />
    );
  }

  // About and Terms get the same full-viewport treatment as Hub — they
  // manage their own back navigation and scroll region rather than
  // sitting inside the header-and-max-width-boxed app-content area.
  if (screen === 'about') {
    return (
      <AboutScreen
        onBack={() => setScreen('hub')}
        onSelectTerms={() => setScreen('terms')}
      />
    );
  }

  if (screen === 'terms') {
    return (
      <TermsScreen
        onBack={() => setScreen('hub')}
        onSelectAbout={() => setScreen('about')}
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