/**
 * Settings context for global settings and feature toggle management
 */
import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import {
  Settings,
  FeatureFlags,
  PomodoroSettings,
  defaultSettings,
  defaultFeatureFlags,
  defaultPomodoroSettings,
} from '../types/settings';

interface SettingsContextType extends Settings {
  isInitialized: boolean;
  updateSettings: (updates: Partial<Settings>) => void;
  updateFeature: (feature: keyof FeatureFlags, enabled: boolean) => void;
  updatePomodoroSettings: (updates: Partial<PomodoroSettings>) => void;
  resetSettings: () => void;
  isFeatureEnabled: (feature: keyof FeatureFlags) => boolean;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

const SETTINGS_KEY = 'app_settings';

function getSettingsKey(userId?: string): string {
  return userId ? `${SETTINGS_KEY}_${userId}` : SETTINGS_KEY;
}

function loadSettings(userId?: string): Settings {
  try {
    const saved = localStorage.getItem(getSettingsKey(userId));
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        ...defaultSettings,
        ...parsed,
        features: {
          ...defaultFeatureFlags,
          ...parsed.features,
        },
        pomodoro: {
          ...defaultPomodoroSettings,
          ...parsed.pomodoro,
        },
      };
    }
  } catch (error) {
    console.error('Error loading settings:', error);
  }
  return defaultSettings;
}

function saveSettings(settings: Settings, userId?: string): void {
  try {
    localStorage.setItem(getSettingsKey(userId), JSON.stringify(settings));
  } catch (error) {
    console.error('Error saving settings:', error);
  }
}

export function SettingsProvider({
  children,
  userId,
}: {
  children: ReactNode;
  userId?: string;
}) {
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const loaded = loadSettings(userId);
    setSettings(loaded);
    setIsInitialized(true);
  }, [userId]);

  useEffect(() => {
    if (isInitialized) {
      saveSettings(settings, userId);
    }
  }, [settings, userId, isInitialized]);

  const updateSettings = useCallback((updates: Partial<Settings>) => {
    setSettings(prev => ({ ...prev, ...updates }));
  }, []);

  const updateFeature = useCallback((feature: keyof FeatureFlags, enabled: boolean) => {
    setSettings(prev => ({
      ...prev,
      features: { ...prev.features, [feature]: enabled },
    }));
  }, []);

  const updatePomodoroSettings = useCallback((updates: Partial<PomodoroSettings>) => {
    setSettings(prev => ({
      ...prev,
      pomodoro: { ...prev.pomodoro, ...updates },
    }));
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(defaultSettings);
  }, []);

  const isFeatureEnabled = useCallback(
    (feature: keyof FeatureFlags): boolean => {
      return settings.features[feature];
    },
    [settings.features]
  );

  return (
    <SettingsContext.Provider
      value={{
        ...settings,
        isInitialized,
        updateSettings,
        updateFeature,
        updatePomodoroSettings,
        resetSettings,
        isFeatureEnabled,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
}

export function useFeatureFlag(feature: keyof FeatureFlags): boolean {
  const { isFeatureEnabled } = useSettings();
  return isFeatureEnabled(feature);
}