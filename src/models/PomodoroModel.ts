import { BaseModel } from './BaseModel';

export interface PomodoroSettings {
  id: string;
  userId: string;
  workDuration: number; // in minutes
  shortBreakDuration: number; // in minutes
  longBreakDuration: number; // in minutes
  sessionsUntilLongBreak: number;
  autoStartBreaks: boolean;
  autoStartPomodoros: boolean;
  soundEnabled: boolean;
  notificationsEnabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface PomodoroSession {
  id: string;
  userId: string;
  todoId?: string;
  type: 'work' | 'short-break' | 'long-break';
  duration: number; // in minutes
  completed: boolean;
  startedAt: Date;
  completedAt?: Date;
  canceledAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface PomodoroStats {
  totalSessions: number;
  completedSessions: number;
  totalWorkTime: number; // in minutes
  totalBreakTime: number; // in minutes
  averageSessionLength: number; // in minutes
  streakDays: number;
  todaysSessions: number;
  weekSessions: number;
  monthSessions: number;
}

export class PomodoroModel extends BaseModel {
  private static instance: PomodoroModel;

  public static getInstance(): PomodoroModel {
    if (!PomodoroModel.instance) {
      PomodoroModel.instance = new PomodoroModel();
    }
    return PomodoroModel.instance;
  }

  // Settings methods
  async getSettings(userId: string): Promise<PomodoroSettings> {
    try {
      this.validateInput({ userId }, ['userId']);
      
      const settings = await this.getFromStorage<PomodoroSettings>(`pomodoro_settings_${userId}`);
      
      if (!settings) {
        // Return default settings
        const defaultSettings: PomodoroSettings = {
          id: this.generateId(),
          userId,
          workDuration: 25,
          shortBreakDuration: 5,
          longBreakDuration: 15,
          sessionsUntilLongBreak: 4,
          autoStartBreaks: false,
          autoStartPomodoros: false,
          soundEnabled: true,
          notificationsEnabled: true,
          createdAt: new Date(),
          updatedAt: new Date()
        };
        
        await this.saveToStorage(`pomodoro_settings_${userId}`, defaultSettings);
        return defaultSettings;
      }
      
      return settings;
    } catch (error) {
      this.handleError('Failed to get Pomodoro settings', error);
      throw error;
    }
  }

  async updateSettings(userId: string, updates: Partial<Omit<PomodoroSettings, 'id' | 'userId' | 'createdAt' | 'updatedAt'>>): Promise<PomodoroSettings> {
    try {
      this.validateInput({ userId }, ['userId']);
      
      const currentSettings = await this.getSettings(userId);
      const updatedSettings: PomodoroSettings = {
        ...currentSettings,
        ...updates,
        updatedAt: new Date()
      };
      
      await this.saveToStorage(`pomodoro_settings_${userId}`, updatedSettings);
      
      this.logAudit('pomodoro_settings_updated', {
        userId,
        settingsId: updatedSettings.id,
        changes: updates
      });
      
      return updatedSettings;
    } catch (error) {
      this.handleError('Failed to update Pomodoro settings', error);
      throw error;
    }
  }

  // Session methods
  async createSession(userId: string, sessionData: Omit<PomodoroSession, 'id' | 'createdAt' | 'updatedAt'>): Promise<PomodoroSession> {
    try {
      this.validateInput({ userId }, ['userId']);
      
      const session: PomodoroSession = {
        ...sessionData,
        id: this.generateId(),
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const sessions = await this.getSessions(userId);
      sessions.push(session);
      await this.saveToStorage(`pomodoro_sessions_${userId}`, sessions);
      
      this.logAudit('pomodoro_session_created', {
        userId,
        sessionId: session.id,
        type: session.type,
        duration: session.duration
      });
      
      return session;
    } catch (error) {
      this.handleError('Failed to create Pomodoro session', error);
      throw error;
    }
  }

  async getSessions(userId: string, limit?: number): Promise<PomodoroSession[]> {
    try {
      this.validateInput({ userId }, ['userId']);
      
      const sessions = await this.getFromStorage<PomodoroSession[]>(`pomodoro_sessions_${userId}`) || [];
      
      // Sort by creation date (newest first)
      const sortedSessions = sessions.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      
      return limit ? sortedSessions.slice(0, limit) : sortedSessions;
    } catch (error) {
      this.handleError('Failed to get Pomodoro sessions', error);
      throw error;
    }
  }

  async getSessionById(userId: string, sessionId: string): Promise<PomodoroSession | null> {
    try {
      this.validateInput({ userId, sessionId }, ['userId', 'sessionId']);
      
      const sessions = await this.getSessions(userId);
      return sessions.find(session => session.id === sessionId) || null;
    } catch (error) {
      this.handleError('Failed to get Pomodoro session', error);
      throw error;
    }
  }

  async updateSession(userId: string, sessionId: string, updates: Partial<Omit<PomodoroSession, 'id' | 'userId' | 'createdAt'>>): Promise<PomodoroSession> {
    try {
      this.validateInput({ userId, sessionId }, ['userId', 'sessionId']);
      
      const sessions = await this.getSessions(userId);
      const sessionIndex = sessions.findIndex(session => session.id === sessionId);
      
      if (sessionIndex === -1) {
        throw new Error('Session not found');
      }
      
      const updatedSession: PomodoroSession = {
        ...sessions[sessionIndex],
        ...updates,
        updatedAt: new Date()
      };
      
      sessions[sessionIndex] = updatedSession;
      await this.saveToStorage(`pomodoro_sessions_${userId}`, sessions);
      
      this.logAudit('pomodoro_session_updated', {
        userId,
        sessionId,
        changes: updates
      });
      
      return updatedSession;
    } catch (error) {
      this.handleError('Failed to update Pomodoro session', error);
      throw error;
    }
  }

  async completeSession(userId: string, sessionId: string): Promise<PomodoroSession> {
    try {
      return await this.updateSession(userId, sessionId, {
        completed: true,
        completedAt: new Date()
      });
    } catch (error) {
      this.handleError('Failed to complete Pomodoro session', error);
      throw error;
    }
  }

  async cancelSession(userId: string, sessionId: string): Promise<PomodoroSession> {
    try {
      return await this.updateSession(userId, sessionId, {
        completed: false,
        canceledAt: new Date()
      });
    } catch (error) {
      this.handleError('Failed to cancel Pomodoro session', error);
      throw error;
    }
  }

  // Statistics methods
  async getStats(userId: string): Promise<PomodoroStats> {
    try {
      this.validateInput({ userId }, ['userId']);
      
      const sessions = await this.getSessions(userId);
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const weekStart = new Date(today.getTime() - (today.getDay() * 24 * 60 * 60 * 1000));
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      
      const completedSessions = sessions.filter(s => s.completed);
      const todaysSessions = sessions.filter(s => 
        new Date(s.createdAt) >= today && s.completed
      );
      const weekSessions = sessions.filter(s => 
        new Date(s.createdAt) >= weekStart && s.completed
      );
      const monthSessions = sessions.filter(s => 
        new Date(s.createdAt) >= monthStart && s.completed
      );
      
      const totalWorkTime = completedSessions
        .filter(s => s.type === 'work')
        .reduce((total, s) => total + s.duration, 0);
      
      const totalBreakTime = completedSessions
        .filter(s => s.type !== 'work')
        .reduce((total, s) => total + s.duration, 0);
      
      const averageSessionLength = completedSessions.length > 0
        ? completedSessions.reduce((total, s) => total + s.duration, 0) / completedSessions.length
        : 0;
      
      // Calculate streak (consecutive days with at least one completed session)
      let streakDays = 0;
      let currentDate = new Date(today);
      
      while (true) {
        const dayStart = new Date(currentDate);
        const dayEnd = new Date(currentDate.getTime() + 24 * 60 * 60 * 1000);
        
        const dayHasSessions = sessions.some(s => 
          s.completed && 
          new Date(s.createdAt) >= dayStart && 
          new Date(s.createdAt) < dayEnd
        );
        
        if (!dayHasSessions) break;
        
        streakDays++;
        currentDate.setDate(currentDate.getDate() - 1);
        
        // Limit streak calculation to prevent infinite loops
        if (streakDays > 365) break;
      }
      
      return {
        totalSessions: sessions.length,
        completedSessions: completedSessions.length,
        totalWorkTime,
        totalBreakTime,
        averageSessionLength,
        streakDays,
        todaysSessions: todaysSessions.length,
        weekSessions: weekSessions.length,
        monthSessions: monthSessions.length
      };
    } catch (error) {
      this.handleError('Failed to get Pomodoro statistics', error);
      throw error;
    }
  }

  async getSessionsByDateRange(userId: string, startDate: Date, endDate: Date): Promise<PomodoroSession[]> {
    try {
      this.validateInput({ userId }, ['userId']);
      
      const sessions = await this.getSessions(userId);
      
      return sessions.filter(session => {
        const sessionDate = new Date(session.createdAt);
        return sessionDate >= startDate && sessionDate <= endDate;
      });
    } catch (error) {
      this.handleError('Failed to get sessions by date range', error);
      throw error;
    }
  }

  async getSessionsByTodo(userId: string, todoId: string): Promise<PomodoroSession[]> {
    try {
      this.validateInput({ userId, todoId }, ['userId', 'todoId']);
      
      const sessions = await this.getSessions(userId);
      
      return sessions.filter(session => session.todoId === todoId);
    } catch (error) {
      this.handleError('Failed to get sessions by todo', error);
      throw error;
    }
  }

  // Helper methods
  private async getFromStorage<T>(key: string): Promise<T | null> {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Failed to get from storage:', error);
      return null;
    }
  }

  private async saveToStorage<T>(key: string, data: T): Promise<void> {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.error('Failed to save to storage:', error);
      throw error;
    }
  }
}