/**
 * Custom hook for managing Pomodoro timer functionality
 */
import { useState, useEffect, useCallback, useRef } from 'react';
import { PomodoroState, PomodoroSession, PomodoroSettings, PomodoroStats, DEFAULT_POMODORO_SETTINGS } from '../types/pomodoro';
import { useAuth } from '../contexts/AuthContext';

export default function usePomodoro() {
  const { user } = useAuth();
  const [state, setState] = useState<PomodoroState>({
    isActive: false,
    isPaused: false,
    currentSession: null,
    timeRemaining: DEFAULT_POMODORO_SETTINGS.workDuration * 60,
    completedSessions: 0,
    settings: DEFAULT_POMODORO_SETTINGS,
  });

  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  // Anchor for end-time to correct drift precisely
  const endAtRef = useRef<number | null>(null);

  /**
   * Load settings from localStorage
   */
  useEffect(() => {
    if (user) {
      const savedSettings = localStorage.getItem(`pomodoro_settings_${user.id}`);
      if (savedSettings) {
        const settings = JSON.parse(savedSettings);
        setState(prev => ({
          ...prev,
          settings,
          timeRemaining: settings.workDuration * 60,
        }));
      }
    }
  }, [user]);

  /**
   * Timer logic with drift correction
   */
  useEffect(() => {
    if (state.isActive && !state.isPaused && state.timeRemaining > 0) {
      if (endAtRef.current == null) {
        endAtRef.current = performance.now() + state.timeRemaining * 1000;
      }
      intervalRef.current = setInterval(() => {
        if (endAtRef.current == null) return;
        const remainingMs = endAtRef.current - performance.now();
        const nextSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
        setState(prev => ({
          ...prev,
          timeRemaining: nextSeconds,
        }));
      }, 500);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      // freeze endAtRef when paused or inactive
      if (!state.isActive || state.isPaused) {
        endAtRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [state.isActive, state.isPaused, state.timeRemaining]);

  /**
   * Handle session completion
   */
  useEffect(() => {
    if (state.isActive && state.timeRemaining === 0) {
      completeCurrentSession();
    }
  }, [state.timeRemaining, state.isActive]);

  const playNotificationSound = useCallback(() => {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    oscillator.frequency.value = 800;
    oscillator.type = 'sine';
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 1);
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 1);
  }, []);

  const completeCurrentSession = useCallback(() => {
    if (!state.currentSession || !user) return;

    const completedSession: PomodoroSession = {
      ...state.currentSession,
      endTime: new Date(),
      completed: true,
    };

    const sessionsKey = `pomodoro_sessions_${user.id}`;
    const existingSessions = JSON.parse(localStorage.getItem(sessionsKey) || '[]');
    existingSessions.push(completedSession);
    localStorage.setItem(sessionsKey, JSON.stringify(existingSessions));

    playNotificationSound();

    const newCompletedSessions = state.completedSessions + 1;
    let nextSessionType: 'work' | 'shortBreak' | 'longBreak' = 'work';
    let nextDuration = state.settings.workDuration;

    if (state.currentSession.type === 'work') {
      if (newCompletedSessions % state.settings.sessionsUntilLongBreak === 0) {
        nextSessionType = 'longBreak';
        nextDuration = state.settings.longBreakDuration;
      } else {
        nextSessionType = 'shortBreak';
        nextDuration = state.settings.shortBreakDuration;
      }
    } else {
      nextSessionType = 'work';
      nextDuration = state.settings.workDuration;
    }

    setState(prev => ({
      ...prev,
      isActive: false,
      isPaused: false,
      currentSession: null,
      timeRemaining: nextDuration * 60,
      completedSessions: nextSessionType === 'work' ? newCompletedSessions : prev.completedSessions,
    }));
    endAtRef.current = null;

    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('Pomodoro Timer', {
        body: `${state.currentSession.type === 'work' ? 'Work' : 'Break'} session completed! Time for a ${nextSessionType === 'work' ? 'work session' : 'break'}.`,
        icon: '/favicon.ico',
      });
    }
  }, [state.currentSession, state.completedSessions, state.settings, user, playNotificationSound]);

  const startSession = useCallback((type: 'work' | 'shortBreak' | 'longBreak', todoId?: string) => {
    if (!user) return;

    const duration = type === 'work' 
      ? state.settings.workDuration 
      : type === 'shortBreak' 
        ? state.settings.shortBreakDuration 
        : state.settings.longBreakDuration;

    const newSession: PomodoroSession = {
      id: Date.now().toString(),
      type,
      duration,
      startTime: new Date(),
      completed: false,
      todoId,
      userId: user.id,
    };

    setState(prev => ({
      ...prev,
      isActive: true,
      isPaused: false,
      currentSession: newSession,
      timeRemaining: duration * 60,
    }));
    endAtRef.current = performance.now() + duration * 60 * 1000;

    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, [user, state.settings]);

  const pauseSession = useCallback(() => {
    setState(prev => ({
      ...prev,
      isPaused: !prev.isPaused,
    }));
    // Update anchor when toggling pause/resume
    setTimeout(() => {
      if (!state.isPaused && state.isActive) {
        endAtRef.current = performance.now() + state.timeRemaining * 1000;
      } else {
        endAtRef.current = null;
      }
    }, 0);
  }, [state.isPaused, state.isActive, state.timeRemaining]);

  const stopSession = useCallback(() => {
    setState(prev => ({
      ...prev,
      isActive: false,
      isPaused: false,
      currentSession: null,
      timeRemaining: prev.settings.workDuration * 60,
    }));
    endAtRef.current = null;
  }, []);

  const updateSettings = useCallback((newSettings: PomodoroSettings) => {
    if (!user) return;

    setState(prev => ({
      ...prev,
      settings: newSettings,
      timeRemaining: prev.isActive ? prev.timeRemaining : newSettings.workDuration * 60,
    }));

    localStorage.setItem(`pomodoro_settings_${user.id}`, JSON.stringify(newSettings));
    // Re-anchor end time if session is active
    if (state.isActive && !state.isPaused && endAtRef.current != null) {
      endAtRef.current = performance.now() + state.timeRemaining * 1000;
    }
  }, [user, state.isActive, state.isPaused, state.timeRemaining]);

  const getStats = useCallback((): PomodoroStats => {
    if (!user) {
      return {
        totalSessions: 0,
        totalWorkTime: 0,
        totalBreakTime: 0,
        completedToday: 0,
        streak: 0,
        averageSessionsPerDay: 0,
      };
    }

    const sessionsKey = `pomodoro_sessions_${user.id}`;
    const sessions: PomodoroSession[] = JSON.parse(localStorage.getItem(sessionsKey) || '[]');
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todaySessions = sessions.filter(session => {
      const sessionDate = new Date(session.startTime);
      sessionDate.setHours(0, 0, 0, 0);
      return sessionDate.getTime() === today.getTime() && session.completed;
    });

    const totalWorkTime = sessions
      .filter(s => s.type === 'work' && s.completed)
      .reduce((total, s) => total + s.duration, 0);

    const totalBreakTime = sessions
      .filter(s => s.type !== 'work' && s.completed)
      .reduce((total, s) => total + s.duration, 0);

    return {
      totalSessions: sessions.filter(s => s.completed).length,
      totalWorkTime,
      totalBreakTime,
      completedToday: todaySessions.length,
      streak: calculateStreak(sessions),
      averageSessionsPerDay: calculateAverageSessionsPerDay(sessions),
    };
  }, [user]);

  const calculateStreak = (sessions: PomodoroSession[]): number => {
    const workSessions = sessions
      .filter(s => s.type === 'work' && s.completed)
      .sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime());

    let streak = 0;
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);

    for (const session of workSessions) {
      const sessionDate = new Date(session.startTime);
      sessionDate.setHours(0, 0, 0, 0);

      if (sessionDate.getTime() === currentDate.getTime()) {
        streak++;
        currentDate.setDate(currentDate.getDate() - 1);
      } else if (sessionDate.getTime() < currentDate.getTime()) {
        break;
      }
    }

    return streak;
  };

  const calculateAverageSessionsPerDay = (sessions: PomodoroSession[]): number => {
    if (sessions.length === 0) return 0;

    const workSessions = sessions.filter(s => s.type === 'work' && s.completed);
    if (workSessions.length === 0) return 0;

    const firstSession = new Date(workSessions[workSessions.length - 1].startTime);
    const lastSession = new Date(workSessions[0].startTime);
    const daysDiff = Math.ceil((lastSession.getTime() - firstSession.getTime()) / (1000 * 60 * 60 * 24)) + 1;

    return workSessions.length / daysDiff;
  };

  const formatTime = useCallback((seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  }, []);

  return {
    ...state,
    startSession,
    pauseSession,
    stopSession,
    updateSettings,
    getStats,
    formatTime,
  };
}