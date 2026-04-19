/**
 * User Model - Handles user data operations
 */
import { BaseModel } from './BaseModel';
import { User, UserProfile, UserSession, SecurityEvent } from '../types/auth';

export class UserModel extends BaseModel {
  private readonly ENTITY_TYPE = 'user';

  /**
   * Get user by ID
   */
  async getById(userId: string): Promise<User | null> {
    try {
      const user = await this.db.getUserById(userId);
      return user;
    } catch (error) {
      this.handleDbError(error as Error, 'UserModel.getById');
    }
  }

  /**
   * Get user by email
   */
  async getByEmail(email: string): Promise<User | null> {
    try {
      const user = await this.db.getUserByEmail(email);
      return user;
    } catch (error) {
      this.handleDbError(error as Error, 'UserModel.getByEmail');
    }
  }

  /**
   * Create a new user
   */
  async create(userData: {
    username: string;
    email: string;
    passwordHash: string;
    salt: string;
  }): Promise<User> {
    try {
      if (!this.validateRequired(userData, ['username', 'email', 'passwordHash', 'salt'])) {
        throw new Error('All user fields are required');
      }

      const now = this.getCurrentTimestamp();
      const user: User = {
        id: this.generateId(),
        username: userData.username.trim(),
        email: userData.email.toLowerCase().trim(),
        passwordHash: userData.passwordHash,
        salt: userData.salt,
        isActive: true,
        emailVerified: false,
        lastLogin: undefined,
        failedLoginAttempts: 0,
        lockedUntil: undefined,
        twoFactorEnabled: false,
        twoFactorSecret: undefined,
        createdAt: now,
        updatedAt: now,
        profile: {
          firstName: '',
          lastName: '',
          avatar: '',
          timezone: 'UTC',
          language: 'en',
          theme: 'light',
          notifications: {
            email: true,
            push: true,
            desktop: true
          }
        },
        preferences: {
          pomodoroSettings: {
            workDuration: 25,
            shortBreakDuration: 5,
            longBreakDuration: 15,
            sessionsUntilLongBreak: 4,
            autoStartBreaks: false,
            autoStartPomodoros: false,
            soundEnabled: true,
            volume: 0.5
          },
          todoSettings: {
            defaultPriority: 'medium',
            showCompletedTodos: true,
            autoDeleteCompleted: false,
            sortBy: 'createdAt',
            sortOrder: 'desc'
          }
        }
      };

      const createdUser = await this.db.addUser(user);
      
      // Create audit log
      await this.createAuditLog(
        user.id, 
        'create', 
        this.ENTITY_TYPE, 
        user.id, 
        { username: user.username, email: user.email }
      );

      return createdUser;
    } catch (error) {
      this.handleDbError(error as Error, 'UserModel.create');
    }
  }

  /**
   * Update user
   */
  async update(userId: string, updates: Partial<User>): Promise<User> {
    try {
      const existingUser = await this.getById(userId);
      if (!existingUser) {
        throw new Error('User not found');
      }

      const sanitizedUpdates = this.sanitizeData(updates);
      const updatedUser: User = {
        ...existingUser,
        ...sanitizedUpdates,
        updatedAt: this.getCurrentTimestamp()
      };

      const result = await this.db.updateUser(userId, updatedUser);
      
      // Create audit log
      await this.createAuditLog(
        userId, 
        'update', 
        this.ENTITY_TYPE, 
        userId, 
        sanitizedUpdates
      );

      return result;
    } catch (error) {
      this.handleDbError(error as Error, 'UserModel.update');
    }
  }

  /**
   * Update user profile
   */
  async updateProfile(userId: string, profileUpdates: Partial<UserProfile>): Promise<User> {
    try {
      const existingUser = await this.getById(userId);
      if (!existingUser) {
        throw new Error('User not found');
      }

      const updatedProfile = {
        ...existingUser.profile,
        ...this.sanitizeData(profileUpdates)
      };

      return await this.update(userId, { profile: updatedProfile });
    } catch (error) {
      this.handleDbError(error as Error, 'UserModel.updateProfile');
    }
  }

  /**
   * Update user preferences
   */
  async updatePreferences(userId: string, preferences: Partial<User['preferences']>): Promise<User> {
    try {
      const existingUser = await this.getById(userId);
      if (!existingUser) {
        throw new Error('User not found');
      }

      const updatedPreferences = {
        ...existingUser.preferences,
        ...this.sanitizeData(preferences)
      };

      return await this.update(userId, { preferences: updatedPreferences });
    } catch (error) {
      this.handleDbError(error as Error, 'UserModel.updatePreferences');
    }
  }

  /**
   * Update password
   */
  async updatePassword(userId: string, passwordHash: string, salt: string): Promise<User> {
    try {
      const updatedUser = await this.update(userId, { 
        passwordHash, 
        salt,
        failedLoginAttempts: 0,
        lockedUntil: undefined
      });

      // Create audit log
      await this.createAuditLog(
        userId, 
        'password_change', 
        this.ENTITY_TYPE, 
        userId
      );

      return updatedUser;
    } catch (error) {
      this.handleDbError(error as Error, 'UserModel.updatePassword');
    }
  }

  /**
   * Record login attempt
   */
  async recordLoginAttempt(userId: string, success: boolean, ipAddress?: string): Promise<void> {
    try {
      const user = await this.getById(userId);
      if (!user) return;

      if (success) {
        await this.update(userId, {
          lastLogin: this.getCurrentTimestamp(),
          failedLoginAttempts: 0,
          lockedUntil: undefined
        });

        await this.createAuditLog(
          userId, 
          'login_success', 
          this.ENTITY_TYPE, 
          userId, 
          { ipAddress }
        );
      } else {
        const failedAttempts = (user.failedLoginAttempts || 0) + 1;
        const updates: Partial<User> = { failedLoginAttempts: failedAttempts };

        // Lock account after 5 failed attempts for 30 minutes
        if (failedAttempts >= 5) {
          const lockUntil = new Date();
          lockUntil.setMinutes(lockUntil.getMinutes() + 30);
          updates.lockedUntil = lockUntil;
        }

        await this.update(userId, updates);

        await this.createAuditLog(
          userId, 
          'login_failed', 
          this.ENTITY_TYPE, 
          userId, 
          { ipAddress, failedAttempts }
        );
      }
    } catch (error) {
      this.handleDbError(error as Error, 'UserModel.recordLoginAttempt');
    }
  }

  /**
   * Check if user is locked
   */
  async isLocked(userId: string): Promise<boolean> {
    try {
      const user = await this.getById(userId);
      if (!user || !user.lockedUntil) return false;

      const now = new Date();
      if (now >= user.lockedUntil) {
        // Unlock the user
        await this.update(userId, { 
          lockedUntil: undefined, 
          failedLoginAttempts: 0 
        });
        return false;
      }

      return true;
    } catch (error) {
      this.handleDbError(error as Error, 'UserModel.isLocked');
    }
  }

  /**
   * Verify email
   */
  async verifyEmail(userId: string): Promise<User> {
    try {
      const updatedUser = await this.update(userId, { emailVerified: true });

      await this.createAuditLog(
        userId, 
        'email_verified', 
        this.ENTITY_TYPE, 
        userId
      );

      return updatedUser;
    } catch (error) {
      this.handleDbError(error as Error, 'UserModel.verifyEmail');
    }
  }

  /**
   * Enable/disable two-factor authentication
   */
  async updateTwoFactor(userId: string, enabled: boolean, secret?: string): Promise<User> {
    try {
      const updates: Partial<User> = { 
        twoFactorEnabled: enabled,
        twoFactorSecret: enabled ? secret : undefined
      };

      const updatedUser = await this.update(userId, updates);

      await this.createAuditLog(
        userId, 
        enabled ? 'two_factor_enabled' : 'two_factor_disabled', 
        this.ENTITY_TYPE, 
        userId
      );

      return updatedUser;
    } catch (error) {
      this.handleDbError(error as Error, 'UserModel.updateTwoFactor');
    }
  }

  /**
   * Deactivate user
   */
  async deactivate(userId: string): Promise<User> {
    try {
      const updatedUser = await this.update(userId, { isActive: false });

      await this.createAuditLog(
        userId, 
        'deactivate', 
        this.ENTITY_TYPE, 
        userId
      );

      return updatedUser;
    } catch (error) {
      this.handleDbError(error as Error, 'UserModel.deactivate');
    }
  }

  /**
   * Get user sessions
   */
  async getSessions(userId: string): Promise<UserSession[]> {
    try {
      // This would integrate with session storage
      // For now, return empty array as sessions are handled by AuthService
      return [];
    } catch (error) {
      this.handleDbError(error as Error, 'UserModel.getSessions');
    }
  }

  /**
   * Get security events for user
   */
  async getSecurityEvents(userId: string, limit: number = 50): Promise<SecurityEvent[]> {
    try {
      // This would integrate with security event logging
      // For now, return empty array as events are handled by AuthService
      return [];
    } catch (error) {
      this.handleDbError(error as Error, 'UserModel.getSecurityEvents');
    }
  }

  /**
   * Search users (admin function)
   */
  async search(query: string, limit: number = 20): Promise<User[]> {
    try {
      // This would be an admin-only function
      // Implementation would depend on database capabilities
      return [];
    } catch (error) {
      this.handleDbError(error as Error, 'UserModel.search');
    }
  }
}