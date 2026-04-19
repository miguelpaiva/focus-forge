/**
 * Types and interfaces for the Pomodoro timer system
 */

export interface PomodoroSettings {
  workDuration: number; // in minutes
  shortBreakDuration: number; // in minutes
  longBreakDuration: number; // in minutes
  sessionsUntilLongBreak: number;
}

export interface PomodoroSession {
  id: string;
  type: 'work' | 'shortBreak' | 'longBreak';
  duration: number; // in minutes
  startTime: Date;
  endTime?: Date;
  completed: boolean;
  todoId?: string; // Associated todo item
  userId: string;
}

export interface PomodoroState {
  isActive: boolean;
  isPaused: boolean;
  currentSession: PomodoroSession | null;
  timeRemaining: number; // in seconds
  completedSessions: number;
  settings: PomodoroSettings;
}

export interface PomodoroStats {
  totalSessions: number;
  totalWorkTime: number; // in minutes
  totalBreakTime: number; // in minutes
  completedToday: number;
  streak: number;
  averageSessionsPerDay: number;
}

export const DEFAULT_POMODORO_SETTINGS: PomodoroSettings = {
  workDuration: 25,
  shortBreakDuration: 5,
  longBreakDuration: 15,
  sessionsUntilLongBreak: 4,
};