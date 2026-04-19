/**
 * Authentication Controller - Handles auth business logic
 */
import { BaseController } from './BaseController';
import { AuthModel } from '../models/AuthModel';
import { authService } from '../services/auth';
import { 
  User, 
  LoginCredentials, 
  RegisterData, 
  AuthResponse,
  PasswordChangeRequest,
  UserSession,
  SecurityEvent,
  PasswordStrength
} from '../types/auth';

export class AuthController extends BaseController {
  private authModel: AuthModel;

  constructor() {
    const authModel = new AuthModel();
    super(authModel);
    this.authModel = authModel;
  }

  /**
   * Handle user login
   */
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      if (!this.validateLoginCredentials(credentials)) {
        return this.formatResponse(null, false, 'Invalid credentials format') as AuthResponse;
      }

      const response = await authService.login(credentials);
      
      if (response.success && response.user) {
        await this.authModel.updateLastLogin(response.user.id);
      }

      return response;
    } catch (error) {
      this.handleError(error as Error, 'AuthController.login');
      return this.formatResponse(null, false, 'Login failed') as AuthResponse;
    }
  }

  /**
   * Handle user registration
   */
  async register(userData: RegisterData): Promise<AuthResponse> {
    try {
      if (!this.validateRegistrationData(userData)) {
        return this.formatResponse(null, false, 'Invalid registration data') as AuthResponse;
      }

      // Check password strength
      const passwordStrength = this.checkPasswordStrength(userData.password);
      if (!passwordStrength.isValid) {
        return this.formatResponse(
          null, 
          false, 
          `Password requirements: ${passwordStrength.errors.join(', ')}`
        ) as AuthResponse;
      }

      const response = await authService.register(userData);
      return response;
    } catch (error) {
      this.handleError(error as Error, 'AuthController.register');
      return this.formatResponse(null, false, 'Registration failed') as AuthResponse;
    }
  }

  /**
   * Handle user logout
   */
  async logout(token: string): Promise<void> {
    try {
      if (!token) {
        throw new Error('Token is required');
      }

      // Get session to find userId
      const session = authService.validateSession(token);
      if (session.isValid && session.userId) {
        authService.logout(token);
        await this.authModel.clearUserSession(session.userId);
      } else {
        throw new Error('Invalid session');
      }
    } catch (error) {
      this.handleError(error as Error, 'AuthController.logout');
      throw error;
    }
  }

  /**
   * Refresh authentication token
   */
  async refreshToken(refreshToken: string): Promise<AuthResponse> {
    try {
      if (!refreshToken) {
        return this.formatResponse(null, false, 'Refresh token is required') as AuthResponse;
      }

      const response = await authService.refreshToken(refreshToken);
      return response;
    } catch (error) {
      this.handleError(error as Error, 'AuthController.refreshToken');
      return this.formatResponse(null, false, 'Token refresh failed') as AuthResponse;
    }
  }

  /**
   * Change user password
   */
  async changePassword(userId: string, request: PasswordChangeRequest): Promise<AuthResponse> {
    try {
      if (!userId) {
        return this.formatResponse(null, false, 'User ID is required') as AuthResponse;
      }

      if (!this.validatePasswordChangeRequest(request)) {
        return this.formatResponse(null, false, 'Invalid password change request') as AuthResponse;
      }

      // Check new password strength
      const passwordStrength = this.checkPasswordStrength(request.newPassword);
      if (!passwordStrength.isValid) {
        return this.formatResponse(
          null, 
          false, 
          `Password requirements: ${passwordStrength.errors.join(', ')}`
        ) as AuthResponse;
      }

      const response = await authService.changePassword(userId, request);
      return response;
    } catch (error) {
      this.handleError(error as Error, 'AuthController.changePassword');
      return this.formatResponse(null, false, 'Password change failed') as AuthResponse;
    }
  }

  /**
   * Validate user session
   */
  async validateSession(token: string): Promise<User | null> {
    try {
      if (!token) {
        return null;
      }

      const user = await authService.validateSession(token);
      return user;
    } catch (error) {
      this.handleError(error as Error, 'AuthController.validateSession');
      return null;
    }
  }

  /**
   * Get user sessions
   */
  async getUserSessions(userId: string): Promise<UserSession[]> {
    try {
      if (!userId) {
        throw new Error('User ID is required');
      }

      const sessions = await authService.getUserSessions(userId);
      return sessions;
    } catch (error) {
      this.handleError(error as Error, 'AuthController.getUserSessions');
      return [];
    }
  }

  /**
   * Get security events
   */
  async getSecurityEvents(userId: string): Promise<SecurityEvent[]> {
    try {
      if (!userId) {
        throw new Error('User ID is required');
      }

      const events = await authService.getSecurityEvents(userId);
      return events;
    } catch (error) {
      this.handleError(error as Error, 'AuthController.getSecurityEvents');
      return [];
    }
  }

  /**
   * Logout from all sessions
   */
  async logoutAllSessions(userId: string): Promise<void> {
    try {
      if (!userId) {
        throw new Error('User ID is required');
      }

      await authService.logoutAllSessions(userId);
      await this.authModel.clearAllUserSessions(userId);
    } catch (error) {
      this.handleError(error as Error, 'AuthController.logoutAllSessions');
      throw error;
    }
  }

  /**
   * Check password strength
   */
  checkPasswordStrength(password: string): PasswordStrength {
    return authService.checkPasswordStrength(password);
  }

  /**
   * Validate login credentials
   */
  private validateLoginCredentials(credentials: LoginCredentials): boolean {
    if (!credentials.email || !credentials.password) {
      return false;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(credentials.email)) {
      return false;
    }

    return true;
  }

  /**
   * Validate registration data
   */
  private validateRegistrationData(data: RegisterData): boolean {
    if (!data.username || !data.email || !data.password) {
      return false;
    }

    // Username validation
    if (data.username.length < 3 || data.username.length > 30) {
      return false;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email)) {
      return false;
    }

    // Password confirmation validation
    if (data.confirmPassword && data.password !== data.confirmPassword) {
      return false;
    }

    return true;
  }

  /**
   * Validate password change request
   */
  private validatePasswordChangeRequest(request: PasswordChangeRequest): boolean {
    if (!request.currentPassword || !request.newPassword) {
      return false;
    }

    if (request.confirmPassword && request.newPassword !== request.confirmPassword) {
      return false;
    }

    return true;
  }
}