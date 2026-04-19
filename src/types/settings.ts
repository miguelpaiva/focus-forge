/**
 * Types and interfaces for settings and feature toggles
 */

export interface FeatureFlags {
  projects: boolean;
  priorities: boolean;
  tags: boolean;
  dueDates: boolean;
  reminders: boolean;
  timeTracking: boolean;
  gamification: boolean;
  aiAssistance: boolean;
  keyboardShortcuts: boolean;
  undoRedo: boolean;
  dataExport: boolean;
  pwaSupport: boolean;
}

export interface PomodoroSettings {
  workDuration: number;
  shortBreakDuration: number;
  longBreakDuration: number;
  longBreakInterval: number;
  autoStartBreak: boolean;
  autoStartWork: boolean;
  soundEnabled: boolean;
}

export interface Settings {
  theme: 'light' | 'dark' | 'system';
  compactMode: boolean;
  showHints: boolean;
  notificationsEnabled: boolean;
  pomodoro: PomodoroSettings;
  features: FeatureFlags;
}

export const defaultFeatureFlags: FeatureFlags = {
  projects: false,
  priorities: false,
  tags: false,
  dueDates: false,
  reminders: false,
  timeTracking: false,
  gamification: false,
  aiAssistance: false,
  keyboardShortcuts: false,
  undoRedo: false,
  dataExport: false,
  pwaSupport: false,
};

export const defaultPomodoroSettings: PomodoroSettings = {
  workDuration: 25,
  shortBreakDuration: 5,
  longBreakDuration: 15,
  longBreakInterval: 4,
  autoStartBreak: false,
  autoStartWork: false,
  soundEnabled: true,
};

export const defaultSettings: Settings = {
  theme: 'system',
  compactMode: false,
  showHints: true,
  notificationsEnabled: false,
  pomodoro: defaultPomodoroSettings,
  features: defaultFeatureFlags,
};