import { PerformanceContext } from './PerformanceContext';
import { useState, useSyncExternalStore } from 'react';
import { getSceneMotion } from '../utils/sceneMotion';

const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const readPreference = () => motionPreference.matches;
function subscribePreference(notify) {
  motionPreference.addEventListener('change', notify);
  return () => motionPreference.removeEventListener('change', notify);
}

// Performance Tiers
const TIERS = {
  HIGH: "HIGH",
  MEDIUM: "MEDIUM",
  LOW: "LOW",
};

// Settings for each tier
const SETTINGS = {
  [TIERS.HIGH]: {
    dpr: [1, 2], // Allow up to 2x pixel density
    shadows: true, // Enable shadows
    antialias: true,
    powerPreference: "high-performance",
  },
  [TIERS.MEDIUM]: {
    dpr: [1, 1.5], // Cap at 1.5x on mobile to balance quality and GPU fillrate
    shadows: false, // Disable shadows for better mobile performance
    antialias: true,
    powerPreference: "default",
  },
  [TIERS.LOW]: {
    dpr: [0.8, 1], // Minimum 0.8x pixel density to avoid extreme pixelation
    shadows: false, // Disable shadows completely
    antialias: false, // Disable AA to maximize FPS
    powerPreference: "low-power",
  },
};

function detectTier() {
  if (navigator.deviceMemory && navigator.deviceMemory <= 4) return TIERS.LOW;
  const mobile = window.matchMedia('(pointer: coarse)').matches || /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
  if (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) {
    return mobile ? TIERS.LOW : TIERS.MEDIUM;
  }
  return mobile ? TIERS.MEDIUM : TIERS.HIGH;
}

export const PerformanceProvider = ({ children }) => {
  const [tier, setTier] = useState(detectTier);
  const reducedMotion = useSyncExternalStore(subscribePreference, readPreference);

  // Function to manually downgrade tier (called by PerformanceMonitor)
  const downgradeTier = () => {
    setTier((current) => {
      if (current === TIERS.HIGH) return TIERS.MEDIUM;
      if (current === TIERS.MEDIUM) return TIERS.LOW;
      return TIERS.LOW;
    });
  };

  const value = {
    tier,
    settings: SETTINGS[tier],
    reducedMotion,
    motion: getSceneMotion(tier, reducedMotion),
    downgradeTier,
  };

  return (
    <PerformanceContext.Provider value={value}>
      {children}
    </PerformanceContext.Provider>
  );
};
