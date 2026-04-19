/**
 * Authentication Model - Handles auth data operations
 */
import { BaseModel } from './BaseModel';
import { User, UserSession } from '../types/auth';

export class AuthModel extends BaseModel {
  private readonly ENTITY_TYPE = 'auth';

  /**
   * Update user's last login timestamp
   */
  async updateLastLogin(userId: string): Promise<void> {
    try {
      const user = await this.db.users.getById(userId);
      if (user) {
        await this.db.users.update(userId, {
          ...user,
          lastLoginAt: new Date(),
        });
        this.logAudit('UPDATE', 'User', userId, { action: 'last_login_update' });
      }
    } catch (error) {
      this.handleDbError(error as Error, 'AuthModel.updateLastLogin');
      throw error;
    }
  }

  /**
   * Clear user session
   */
  async clearUserSession(userId: string): Promise<void> {
    try {
      // Clear session data from localStorage/sessionStorage
      if (typeof window !== 'undefined') {
        localStorage.removeItem('currentUser');
        sessionStorage.removeItem('userSession');
      }
      
      this.logAudit('DELETE', 'Session', userId, { action: 'session_cleared' });
    } catch (error) {
      this.handleDbError(error as Error, 'AuthModel.clearUserSession');
      throw error;
    }
  }

  /**
   * Clear all user sessions
   */
  async clearAllUserSessions(userId: string): Promise<void> {
    try {
      // Clear all session data
      if (typeof window !== 'undefined') {
        localStorage.removeItem('currentUser');
        sessionStorage.removeItem('userSession');
        
        // Clear any other auth-related storage
        const keys = Object.keys(localStorage);
        keys.forEach(key => {
          if (key.startsWith('auth_') || key.startsWith('session_')) {
            localStorage.removeItem(key);
          }
        });
      }
      
      this.logAudit('DELETE', 'AllSessions', userId, { action: 'all_sessions_cleared' });
    } catch (error) {
      this.handleDbError(error as Error, 'AuthModel.clearAllUserSessions');
      throw error;
    }
  }

  /**
   * Get user by email
   */
  async getUserByEmail(email: string): Promise<User | null> {
    try {
      const users = await this.db.users.getAll();
      const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
      return user || null;
    } catch (error) {
      this.handleDbError(error as Error, 'AuthModel.getUserByEmail');
      throw error;
    }
  }

  /**
   * Create new user
   */
  async createUser(userData: Omit<User, 'id' | 'createdAt'>): Promise<User> {
    try {
      const newUser = await this.db.users.create({
        ...userData,
        createdAt: new Date(),
      });
      
      this.logAudit('CREATE', 'User', newUser.id, newUser);
      return newUser;
    } catch (error) {
      this.handleDbError(error as Error, 'AuthModel.createUser');
      throw error;
    }
  }

  /**
   * Update user data
   */
  async updateUser(userId: string, updates: Partial<User>): Promise<User> {
    try {
      const updatedUser = await this.db.users.update(userId, updates);
      this.logAudit('UPDATE', 'User', userId, updates);
      return updatedUser;
    } catch (error) {
      this.handleDbError(error as Error, 'AuthModel.updateUser');
      throw error;
    }
  }

  /**
   * Check if email exists
   */
  async emailExists(email: string): Promise<boolean> {
    try {
      const user = await this.getUserByEmail(email);
      return user !== null;
    } catch (error) {
      this.handleDbError(error as Error, 'AuthModel.emailExists');
      return false;
    }
  }

  /**
   * Check if username exists
   */
  async usernameExists(username: string): Promise<boolean> {
    try {
      const users = await this.db.users.getAll();
      const user = users.find(u => u.username.toLowerCase() === username.toLowerCase());
      return user !== null;
    } catch (error) {
      this.handleDbError(error as Error, 'AuthModel.usernameExists');
      return false;
    }
  }
}