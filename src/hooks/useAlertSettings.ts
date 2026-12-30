// Alert Settings Hook for COMUNIDAD EX SOS
// Manages user preferences for alert sounds stored in localStorage

import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'mats-alert-settings';

const DEFAULT_ARRIVAL_RADIUS_M = 300;

interface AlertSettings {
  helpRequestSounds: boolean;
  arrivalRadiusMeters: number;
}

const DEFAULT_SETTINGS: AlertSettings = {
  helpRequestSounds: true,
  arrivalRadiusMeters: DEFAULT_ARRIVAL_RADIUS_M,
};

export function useAlertSettings() {
  const [settings, setSettings] = useState<AlertSettings>(DEFAULT_SETTINGS);
  const [loaded, setLoaded] = useState(false);

  // Load settings from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setSettings({ ...DEFAULT_SETTINGS, ...parsed });
      }
    } catch (e) {
      console.warn('Error loading alert settings:', e);
    }
    setLoaded(true);
  }, []);

  // Save settings to localStorage
  const saveSettings = useCallback((newSettings: Partial<AlertSettings>) => {
    setSettings(prev => {
      const updated = { ...prev, ...newSettings };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch (e) {
        console.warn('Error saving alert settings:', e);
      }
      return updated;
    });
  }, []);

  const setHelpRequestSounds = useCallback((enabled: boolean) => {
    saveSettings({ helpRequestSounds: enabled });
  }, [saveSettings]);

  const setArrivalRadiusMeters = useCallback((meters: number) => {
    // Clamp between 100 and 500 meters
    const clamped = Math.max(100, Math.min(500, Math.round(meters)));
    saveSettings({ arrivalRadiusMeters: clamped });
  }, [saveSettings]);

  return {
    ...settings,
    loaded,
    setHelpRequestSounds,
    setArrivalRadiusMeters,
  };
}

// Standalone function to check if help sounds are enabled (for use outside React)
export function areHelpSoundsEnabled(): boolean {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed.helpRequestSounds ?? true;
    }
  } catch (e) {
    // Ignore
  }
  return true;
}

// Standalone function to get arrival detection radius in meters
export function getArrivalRadiusMeters(): number {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      const value = parsed.arrivalRadiusMeters;
      if (typeof value === 'number' && isFinite(value)) {
        return Math.max(100, Math.min(500, value));
      }
    }
  } catch (e) {
    // Ignore
  }
  return DEFAULT_ARRIVAL_RADIUS_M;
}
