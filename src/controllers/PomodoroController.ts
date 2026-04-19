/**
 * Pomodoro Controller - Handles Pomodoro timer business logic
 */
import { BaseController } from './BaseController';
import { PomodoroModel } from '../models/PomodoroModel';
import { 
  PomodoroSettings, 
  PomodoroSession, 
  PomodoroStats,
  CreateSessionData,
  UpdateSessionData
} from '../types/pomodoro';
import { User } from '../types/auth';

export class PomodoroController extends BaseController {
  private pomodoroModel: PomodoroModel;

  constructor() {
    const pomodoroModel = new PomodoroModel();
    super(pomodoroModel);
    this.pomodoroModel = pomodoroModel;
  }

  /**
   * Get user's Pomodoro settings
   */
  async getSettings(user: User): Promise<PomodoroSettings> {
    try {
      if (!user?.id) {
        throw new Error('User ID is required');
      }

      const settings = await this.pomodoroModel.getSettings(user.id);
      return settings;
    } catch (error) {
      this.handleError(error as Error, 'PomodoroController.getSettings');
      throw error;
    }
  }

  /**
   * Update user's Pomodoro settings
   */
  async updateSettings(user: User, settings: Partial<PomodoroSettings>): Promise<PomodoroSettings> {
    try {
      if (!user?.id) {
        throw new Error('User ID is required');
      }

      if (!this.validateSettings(settings)) {
        throw new Error('Invalid settings data');
      }

      const updatedSettings = await this.pomodoroModel.updateSettings(user.id, settings);
      return updatedSettings;
    } catch (error) {
      this.handleError(error as Error, 'PomodoroController.updateSettings');
      throw error;
    }
  }

  /**
   * Start a new Pomodoro session
   */
  async startSession(user: User, sessionData: CreateSessionData): Promise<PomodoroSession> {
    try {
      if (!user?.id) {
        throw new Error('User ID is required');
      }

      if (!this.validateSessionData(sessionData)) {
        throw new Error('Invalid session data');
      }

      // Check if there's already an active session
      const activeSession = await this.pomodoroModel.getActiveSession(user.id);
      if (activeSession) {
        throw new Error('There is already an active session');
      }

      const session = await this.pomodoroModel.createSession(user.id, sessionData);
      return session;
    } catch (error) {
      this.handleError(error as Error, 'PomodoroController.startSession');
      throw error;
    }
  }

  /**
   * Complete a Pomodoro session
   */
  async completeSession(user: User, sessionId: string, updates: UpdateSessionData): Promise<PomodoroSession> {
    try {
      if (!user?.id) {
        throw new Error('User ID is required');
      }

      if (!sessionId) {
        throw new Error('Session ID is required');
      }

      // Verify session belongs to user
      const existingSession = await this.pomodoroModel.getSessionById(sessionId);
      if (!existingSession || existingSession.userId !== user.id) {
        throw new Error('Session not found or access denied');
      }

      const completedSession = await this.pomodoroModel.updateSession(sessionId, {
        ...updates,
        completed: true,
        endTime: new Date()
      });

      return completedSession;
    } catch (error) {
      this.handleError(error as Error, 'PomodoroController.completeSession');
      throw error;
    }
  }

  /**
   * Cancel a Pomodoro session
   */
  async cancelSession(user: User, sessionId: string): Promise<void> {
    try {
      if (!user?.id) {
        throw new Error('User ID is required');
      }

      if (!sessionId) {
        throw new Error('Session ID is required');
      }

      // Verify session belongs to user
      const existingSession = await this.pomodoroModel.getSessionById(sessionId);
      if (!existingSession || existingSession.userId !== user.id) {
        throw new Error('Session not found or access denied');
      }

      await this.pomodoroModel.updateSession(sessionId, {
        completed: false,
        endTime: new Date()
      });
    } catch (error) {
      this.handleError(error as Error, 'PomodoroController.cancelSession');
      throw error;
    }
  }

  /**
   * Get user's Pomodoro sessions
   */
  async getSessions(user: User, limit?: number, offset?: number): Promise<PomodoroSession[]> {
    try {
      if (!user?.id) {
        throw new Error('User ID is required');
      }

      const sessions = await this.pomodoroModel.getSessions(user.id, limit, offset);
      return sessions;
    } catch (error) {
      this.handleError(error as Error, 'PomodoroController.getSessions');
      throw error;
    }
  }

  /**
   * Get active session
   */
  async getActiveSession(user: User): Promise<PomodoroSession | null> {
    try {
      if (!user?.id) {
        throw new Error('User ID is required');
      }

      const session = await this.pomodoroModel.getActiveSession(user.id);
      return session;
    } catch (error) {
      this.handleError(error as Error, 'PomodoroController.getActiveSession');
      return null;
    }
  }

  /**
   * Get user's Pomodoro statistics
   */
  async getStats(user: User, period?: 'day' | 'week' | 'month' | 'year'): Promise<PomodoroStats> {
    try {
      if (!user?.id) {
        throw new Error('User ID is required');
      }

      const stats = await this.pomodoroModel.getStats(user.id, period);
      return stats;
    } catch (error) {
      this.handleError(error as Error, 'PomodoroController.getStats');
      throw error;
    }
  }

  /**
   * Get sessions for a specific todo
   */
  async getSessionsForTodo(user: User, todoId: string): Promise<PomodoroSession[]> {
    try {
      if (!user?.id) {
        throw new Error('User ID is required');
      }

      if (!todoId) {
        throw new Error('Todo ID is required');
      }

      const sessions = await this.pomodoroModel.getSessionsForTodo(user.id, todoId);
      return sessions;
    } catch (error) {
      this.handleError(error as Error, 'PomodoroController.getSessionsForTodo');
      throw error;
    }
  }

  /**
   * Validate Pomodoro settings
   */
  private validateSettings(settings: Partial<PomodoroSettings>): boolean {
    if (settings.workDuration !== undefined) {
      if (settings.workDuration < 1 || settings.workDuration > 120) {
        return false;
      }
    }

    if (settings.shortBreakDuration !== undefined) {
      if (settings.shortBreakDuration < 1 || settings.shortBreakDuration > 60) {
        return false;
      }
    }

    if (settings.longBreakDuration !== undefined) {
      if (settings.longBreakDuration < 1 || settings.longBreakDuration > 120) {
        return false;
      }
    }

    if (settings.sessionsUntilLongBreak !== undefined) {
      if (settings.sessionsUntilLongBreak < 1 || settings.sessionsUntilLongBreak > 10) {
        return false;
      }
    }

    if (settings.soundVolume !== undefined) {
      if (settings.soundVolume < 0 || settings.soundVolume > 100) {
        return false;
      }
    }

    return true;
  }

  /**
   * Validate session data
   */
  private validateSessionData(data: CreateSessionData): boolean {
    if (!data.type) {
      return false;
    }

    const validTypes = ['work', 'shortBreak', 'longBreak'];
    if (!validTypes.includes(data.type)) {
      return false;
    }

    if (data.plannedDuration !== undefined) {
      if (data.plannedDuration < 1 || data.plannedDuration > 120) {
        return false;
      }
    }

    return true;
  }
}