import RoomSky from './components/canvas/art/RoomSky';
import { useState, Suspense, useCallback, lazy } from 'react';
import { AudioProvider } from './context/AudioProvider';
import { SceneProvider } from './context/SceneProvider';
import { PerformanceProvider } from './context/PerformanceProvider';
import { AchievementsProvider } from './context/AchievementsProvider';
import { SecretsProvider } from './context/SecretsProvider';
import { usePerformance } from './context/PerformanceContext';
import { useSecrets } from './context/SecretsContext';
import { ArtworkLoader } from './components/canvas/ArtworkLoader';
import { Canvas, useLoader } from '@react-three/fiber';
import { useTexture, PerformanceMonitor } from '@react-three/drei';
import { initialArtwork, initialTextures, printArt } from './config/texturePreloadList';

import Preloader from './components/dom/Preloader';
import PaperTransition from './components/dom/PaperTransition';
import NavigationUI from './components/ui/NavigationUI';
import GlobalOverlay from './components/ui/GlobalOverlay';
import ScreenReaderOverlay from './components/ui/ScreenReaderOverlay';
import CustomCursor from './components/ui/CustomCursor';
import './styles/main.scss';

// Lazy load the heavy 3D experience
const Experience = lazy(() => import('./components/canvas/Experience'));

initialTextures.forEach(path => useTexture.preload(path));
initialArtwork.forEach(path => useLoader.preload(ArtworkLoader, path));

const BlueprintSceneOverlay = ({ active }) => (
  <div className={`blueprint-scene-overlay ${active ? 'active' : ''}`} aria-hidden="true">
    <div className="blueprint-grid-layer" />
    <div className="blueprint-scan-layer" />
  </div>
);

function AppContent() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const { isBlueprintActive } = useSecrets();

  // Use Performance Context
  const { settings, downgradeTier } = usePerformance();

  const handleSceneReady = useCallback(() => setSceneReady(true), []);
  const handleLoaded = useCallback(() => setIsLoaded(true), []);

  return (
    <AudioProvider>
      <SceneProvider>
        <div className={`app ${printArt ? 'print-tour' : ''} ${isBlueprintActive ? 'blueprint-active' : ''}`}>
          {/* Full screen 3D Canvas */}
          <div className="canvas-wrapper">
            <Canvas
              camera={{
                position: [0, 0.2, 28],
                fov: 60,
                near: 0.1,
                far: 150
              }}
              gl={{
                antialias: settings.antialias,
                alpha: false,
                powerPreference: settings.powerPreference,
                localClippingEnabled: true,
                failIfMajorPerformanceCaveat: true
              }}
              dpr={settings.dpr}
              shadows={settings.shadows}
            >
              <RoomSky blueprint={isBlueprintActive} />

              {/* Drei counts sustained high FPS toward flipflops too. In the
                  print edition only actual declines should lower quality. */}
              <PerformanceMonitor
                onDecline={() => downgradeTier()}
                flipflops={printArt ? Infinity : 3}
                onFallback={() => downgradeTier()}
              />

              <Suspense fallback={null}>
                <Experience onSceneReady={handleSceneReady} entranceReady={isLoaded} />
              </Suspense>
            </Canvas>
          </div>
          <BlueprintSceneOverlay active={isBlueprintActive} />

          {/* Navigation UI - Hamburger, Map, Back, Audio */}
          {isLoaded && (
            <>
              <CustomCursor />
              <NavigationUI />
              <GlobalOverlay />
              <PaperTransition />
              <ScreenReaderOverlay />
            </>
          )}

          {/* 2D Preloader */}
          {!isLoaded && <Preloader ready={sceneReady} onComplete={handleLoaded} />}
        </div>
      </SceneProvider>
    </AudioProvider>
  );
}


export default function App() {
  return (
    <PerformanceProvider>
      <AchievementsProvider>
        <SecretsProvider>
          <AppContent />
        </SecretsProvider>
      </AchievementsProvider>
    </PerformanceProvider>
  );
}
