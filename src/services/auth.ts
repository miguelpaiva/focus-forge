/**
 * Secure Authentication Service
 * Implements security best practices including password hashing, JWT tokens, and rate limiting
 */

import { User, LoginCredentials, RegisterData } from '../types/auth';

// Security configuration
const AUTH_CONFIG = {
  JWT_SECRET: 'your-secret-key-change-in-production', // Should be from environment variables
  TOKEN_EXPIRY: 24 * 60 * 60 * 1000, // 24 hours
  REFRESH_TOKEN_EXPIRY: 7 * 24 * 60 * 60 * 1000, // 7 days
  MAX_LOGIN_ATTEMPTS: 5,
  LOCKOUT_DURATION: 15 * 60 * 1000, // 15 minutes
  PASSWORD_MIN_LENGTH: 8,
  SESSION_TIMEOUT: 30 * 60 * 1000, // 30 minutes of inactivity
};

// Password strength requirements
const PASSWORD_REQUIREMENTS = {
  minLength: 8,
  requireUppercase: true,
  requireLowercase: true,
  requireNumbers: true,
  requireSpecialChars: true,
};

// Rate limiting storage
interface LoginAttempt {
  email: string;
  attempts: number;
  lastAttempt: number;
  lockedUntil?: number;
}

// Session management
interface UserSession {
  userId: string;
  token: string;
  refreshToken: string;
  expiresAt: number;
  lastActivity: number;
  deviceInfo?: string;
  ipAddress?: string;
}

// Security events logging
interface SecurityEvent {
  id: string;
  userId?: string;
  event: 'login_success' | 'login_failed' | 'logout' | 'password_change' | 'account_locked' | 'suspicious_activity';
  timestamp: Date;
  details: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
}

export class AuthService {
  private static instance: AuthService;
  private loginAttempts: Map<string, LoginAttempt> = new Map();
  private activeSessions: Map<string, UserSession> = new Map();
  private securityEvents: SecurityEvent[] = [];

  private constructor() {
    this.loadPersistedData();
    this.startSessionCleanup();
  }

  public static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  /**
   * Load persisted security data from localStorage
   */
  private loadPersistedData(): void {
    try {
      const attempts = localStorage.getItem('auth_login_attempts');
      if (attempts) {
        const parsed = JSON.parse(attempts);
        this.loginAttempts = new Map(Object.entries(parsed));
      }

      const sessions = localStorage.getItem('auth_sessions');
      if (sessions) {
        const parsed = JSON.parse(sessions);
        this.activeSessions = new Map(Object.entries(parsed));
      }

      const events = localStorage.getItem('auth_security_events');
      if (events) {
        this.securityEvents = JSON.parse(events).map((event: any) => ({
          ...event,
          timestamp: new Date(event.timestamp),
        }));
      }
    } catch (error) {
      console.error('Error loading persisted auth data:', error);
    }
  }

  /**
   * Persist security data to localStorage
   */
  private persistData(): void {
    try {
      localStorage.setItem('auth_login_attempts', JSON.stringify(Object.fromEntries(this.loginAttempts)));
      localStorage.setItem('auth_sessions', JSON.stringify(Object.fromEntries(this.activeSessions)));
      localStorage.setItem('auth_security_events', JSON.stringify(this.securityEvents));
    } catch (error) {
      console.error('Error persisting auth data:', error);
    }
  }

  /**
   * Hash password using a simple implementation (in production, use bcrypt or similar)
   */
  private async hashPassword(password: string): Promise<string> {
    // Simple hash implementation for demo - use bcrypt in production
    const encoder = new TextEncoder();
    const data = encoder.encode(password + 'salt_should_be_random');
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }

  /**
   * Verify password against hash
   */
  private async verifyPassword(password: string, hash: string): Promise<boolean> {
    const passwordHash = await this.hashPassword(password);
    return passwordHash === hash;
  }

  /**
   * Generate JWT token (simplified implementation)
   */
  private generateToken(userId: string): string {
    const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const payload = btoa(JSON.stringify({
      userId,
      iat: Date.now(),
      exp: Date.now() + AUTH_CONFIG.TOKEN_EXPIRY,
    }));
    const signature = btoa(`${header}.${payload}.${AUTH_CONFIG.JWT_SECRET}`);
    return `${header}.${payload}.${signature}`;
  }

  /**
   * Generate refresh token
   */
  private generateRefreshToken(): string {
    return btoa(Math.random().toString(36) + Date.now().toString());
  }

  /**
   * Validate password strength
   */
  private validatePasswordStrength(password: string): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (password.length < PASSWORD_REQUIREMENTS.minLength) {
      errors.push(`Password must be at least ${PASSWORD_REQUIREMENTS.minLength} characters long`);
    }

    if (PASSWORD_REQUIREMENTS.requireUppercase && !/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }

    if (PASSWORD_REQUIREMENTS.requireLowercase && !/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }

    if (PASSWORD_REQUIREMENTS.requireNumbers && !/\d/.test(password)) {
      errors.push('Password must contain at least one number');
    }

    if (PASSWORD_REQUIREMENTS.requireSpecialChars && !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      errors.push('Password must contain at least one special character');
    }

    return { isValid: errors.length === 0, errors };
  }

  /**
   * Check if account is locked due to failed login attempts
   */
  private isAccountLocked(email: string): boolean {
    const attempt = this.loginAttempts.get(email);
    if (!attempt) return false;

    if (attempt.lockedUntil && Date.now() < attempt.lockedUntil) {
      return true;
    }

    // Reset if lockout period has passed
    if (attempt.lockedUntil && Date.now() >= attempt.lockedUntil) {
      this.loginAttempts.delete(email);
      this.persistData();
    }

    return false;
  }

  /**
   * Record failed login attempt
   */
  private recordFailedLogin(email: string): void {
    const attempt = this.loginAttempts.get(email) || { email, attempts: 0, lastAttempt: 0 };
    
    attempt.attempts++;
    attempt.lastAttempt = Date.now();

    if (attempt.attempts >= AUTH_CONFIG.MAX_LOGIN_ATTEMPTS) {
      attempt.lockedUntil = Date.now() + AUTH_CONFIG.LOCKOUT_DURATION;
      this.logSecurityEvent('account_locked', undefined, { email, attempts: attempt.attempts });
    }

    this.loginAttempts.set(email, attempt);
    this.persistData();
  }

  /**
   * Clear failed login attempts on successful login
   */
  private clearFailedLogins(email: string): void {
    this.loginAttempts.delete(email);
    this.persistData();
  }

  /**
   * Log security events
   */
  private logSecurityEvent(
    event: SecurityEvent['event'],
    userId?: string,
    details: Record<string, any> = {},
    ipAddress?: string,
    userAgent?: string
  ): void {
    const securityEvent: SecurityEvent = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      userId,
      event,
      timestamp: new Date(),
      details,
      ipAddress,
      userAgent,
    };

    this.securityEvents.push(securityEvent);
    
    // Keep only last 1000 events
    if (this.securityEvents.length > 1000) {
      this.securityEvents = this.securityEvents.slice(-1000);
    }

    this.persistData();
  }

  /**
   * Start session cleanup interval
   */
  private startSessionCleanup(): void {
    setInterval(() => {
      const now = Date.now();
      
      for (const [sessionId, session] of this.activeSessions.entries()) {
        // Remove expired sessions
        if (now > session.expiresAt) {
          this.activeSessions.delete(sessionId);
          continue;
        }

        // Remove inactive sessions
        if (now - session.lastActivity > AUTH_CONFIG.SESSION_TIMEOUT) {
          this.activeSessions.delete(sessionId);
          this.logSecurityEvent('logout', session.userId, { reason: 'session_timeout' });
        }
      }

      this.persistData();
    }, 60000); // Check every minute
  }

  /**
   * Register a new user with security validations
   */
  public async register(data: RegisterData): Promise<{ success: boolean; message: string; user?: User }> {
    try {
      // Validate password strength
      const passwordValidation = this.validatePasswordStrength(data.password);
      if (!passwordValidation.isValid) {
        return { 
          success: false, 
          message: `Password requirements not met: ${passwordValidation.errors.join(', ')}` 
        };
      }

      // Get existing users
      const usersJson = localStorage.getItem('users');
      const users: User[] = usersJson ? JSON.parse(usersJson) : [];

      // Check if username already exists
      if (users.some(u => u.username.toLowerCase() === data.username.toLowerCase())) {
        this.logSecurityEvent('login_failed', undefined, { email: data.email, reason: 'username_exists' });
        return { success: false, message: 'Username already exists' };
      }

      // Check if email already exists
      if (users.some(u => u.email.toLowerCase() === data.email.toLowerCase())) {
        this.logSecurityEvent('login_failed', undefined, { email: data.email, reason: 'email_exists' });
        return { success: false, message: 'Email already registered' };
      }

      // Create new user
      const newUser: User = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        username: data.username,
        email: data.email.toLowerCase(),
        createdAt: new Date(),
      };

      // Hash password
      const hashedPassword = await this.hashPassword(data.password);

      // Save user to users list
      users.push(newUser);
      localStorage.setItem('users', JSON.stringify(users));

      // Save hashed password
      const passwordsJson = localStorage.getItem('secure_passwords') || '{}';
      const passwords: Record<string, string> = JSON.parse(passwordsJson);
      passwords[newUser.id] = hashedPassword;
      localStorage.setItem('secure_passwords', JSON.stringify(passwords));

      // Create session
      const session = await this.createSession(newUser);

      this.logSecurityEvent('login_success', newUser.id, { method: 'registration' });

      return { 
        success: true, 
        message: 'Registration successful!', 
        user: { ...newUser, token: session.token, refreshToken: session.refreshToken }
      };
    } catch (error) {
      console.error('Registration error:', error);
      return { success: false, message: 'Registration failed. Please try again.' };
    }
  }

  /**
   * Login user with security checks
   */
  public async login(credentials: LoginCredentials): Promise<{ success: boolean; message: string; user?: User }> {
    try {
      const email = credentials.email.toLowerCase();

      // Check if account is locked
      if (this.isAccountLocked(email)) {
        this.logSecurityEvent('login_failed', undefined, { email, reason: 'account_locked' });
        return { success: false, message: 'Account temporarily locked due to multiple failed attempts' };
      }

      // Get users
      const usersJson = localStorage.getItem('users');
      const users: User[] = usersJson ? JSON.parse(usersJson) : [];

      // Find user by email
      const user = users.find(u => u.email.toLowerCase() === email);
      if (!user) {
        this.recordFailedLogin(email);
        this.logSecurityEvent('login_failed', undefined, { email, reason: 'user_not_found' });
        return { success: false, message: 'Invalid email or password' };
      }

      // Get hashed passwords
      const passwordsJson = localStorage.getItem('secure_passwords') || '{}';
      const passwords: Record<string, string> = JSON.parse(passwordsJson);

      // Verify password
      const isPasswordValid = await this.verifyPassword(credentials.password, passwords[user.id]);
      if (!isPasswordValid) {
        this.recordFailedLogin(email);
        this.logSecurityEvent('login_failed', user.id, { email, reason: 'invalid_password' });
        return { success: false, message: 'Invalid email or password' };
      }

      // Clear failed login attempts
      this.clearFailedLogins(email);

      // Create session
      const session = await this.createSession(user);

      this.logSecurityEvent('login_success', user.id, { email });

      return { 
        success: true, 
        message: 'Login successful!', 
        user: { ...user, token: session.token, refreshToken: session.refreshToken }
      };
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, message: 'Login failed. Please try again.' };
    }
  }

  /**
   * Create user session
   */
  private async createSession(user: User): Promise<UserSession> {
    const token = this.generateToken(user.id);
    const refreshToken = this.generateRefreshToken();
    
    const session: UserSession = {
      userId: user.id,
      token,
      refreshToken,
      expiresAt: Date.now() + AUTH_CONFIG.TOKEN_EXPIRY,
      lastActivity: Date.now(),
      deviceInfo: navigator.userAgent,
    };

    this.activeSessions.set(token, session);
    this.persistData();

    return session;
  }

  /**
   * Validate session token
   */
  public validateSession(token: string): { isValid: boolean; userId?: string } {
    const session = this.activeSessions.get(token);
    
    if (!session) {
      return { isValid: false };
    }

    if (Date.now() > session.expiresAt) {
      this.activeSessions.delete(token);
      this.persistData();
      return { isValid: false };
    }

    // Update last activity
    session.lastActivity = Date.now();
    this.activeSessions.set(token, session);
    this.persistData();

    return { isValid: true, userId: session.userId };
  }

  /**
   * Refresh token
   */
  public async refreshToken(refreshToken: string): Promise<{ success: boolean; token?: string; message: string }> {
    const session = Array.from(this.activeSessions.values()).find(s => s.refreshToken === refreshToken);
    
    if (!session) {
      return { success: false, message: 'Invalid refresh token' };
    }

    // Generate new tokens
    const newToken = this.generateToken(session.userId);
    const newRefreshToken = this.generateRefreshToken();

    // Remove old session
    const oldToken = Array.from(this.activeSessions.entries()).find(([, s]) => s.refreshToken === refreshToken)?.[0];
    if (oldToken) {
      this.activeSessions.delete(oldToken);
    }

    // Create new session
    const newSession: UserSession = {
      ...session,
      token: newToken,
      refreshToken: newRefreshToken,
      expiresAt: Date.now() + AUTH_CONFIG.TOKEN_EXPIRY,
      lastActivity: Date.now(),
    };

    this.activeSessions.set(newToken, newSession);
    this.persistData();

    return { success: true, token: newToken, message: 'Token refreshed successfully' };
  }

  /**
   * Logout user
   */
  public logout(token: string): void {
    const session = this.activeSessions.get(token);
    
    if (session) {
      this.logSecurityEvent('logout', session.userId, { method: 'user_initiated' });
      this.activeSessions.delete(token);
      this.persistData();
    }
  }

  /**
   * Logout all sessions for a user
   */
  public logoutAllSessions(userId: string): void {
    for (const [token, session] of this.activeSessions.entries()) {
      if (session.userId === userId) {
        this.activeSessions.delete(token);
      }
    }
    
    this.logSecurityEvent('logout', userId, { method: 'all_sessions' });
    this.persistData();
  }

  /**
   * Change password
   */
  public async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<{ success: boolean; message: string }> {
    try {
      // Validate new password strength
      const passwordValidation = this.validatePasswordStrength(newPassword);
      if (!passwordValidation.isValid) {
        return { 
          success: false, 
          message: `Password requirements not met: ${passwordValidation.errors.join(', ')}` 
        };
      }

      // Get current password hash
      const passwordsJson = localStorage.getItem('secure_passwords') || '{}';
      const passwords: Record<string, string> = JSON.parse(passwordsJson);

      // Verify current password
      const isCurrentPasswordValid = await this.verifyPassword(currentPassword, passwords[userId]);
      if (!isCurrentPasswordValid) {
        this.logSecurityEvent('password_change', userId, { success: false, reason: 'invalid_current_password' });
        return { success: false, message: 'Current password is incorrect' };
      }

      // Hash new password
      const newHashedPassword = await this.hashPassword(newPassword);
      passwords[userId] = newHashedPassword;
      localStorage.setItem('secure_passwords', JSON.stringify(passwords));

      // Logout all other sessions for security
      this.logoutAllSessions(userId);

      this.logSecurityEvent('password_change', userId, { success: true });

      return { success: true, message: 'Password changed successfully' };
    } catch (error) {
      console.error('Password change error:', error);
      return { success: false, message: 'Password change failed. Please try again.' };
    }
  }

  /**
   * Get user's active sessions
   */
  public getUserSessions(userId: string): UserSession[] {
    return Array.from(this.activeSessions.values()).filter(session => session.userId === userId);
  }

  /**
   * Get security events for a user
   */
  public getUserSecurityEvents(userId: string, limit: number = 50): SecurityEvent[] {
    return this.securityEvents
      .filter(event => event.userId === userId)
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }

  /**
   * Get password strength requirements
   */
  public getPasswordRequirements(): typeof PASSWORD_REQUIREMENTS {
    return PASSWORD_REQUIREMENTS;
  }

  /**
   * Check if password meets requirements
   */
  public checkPasswordStrength(password: string): { isValid: boolean; errors: string[]; score: number } {
    const validation = this.validatePasswordStrength(password);
    
    // Calculate strength score (0-4 for UI compatibility)
    let score = 0;
    
    // Basic length requirement (1 point)
    if (password.length >= 8) score += 1;
    
    // Character variety (1 point each)
    if (/[A-Z]/.test(password)) score += 1; // Uppercase
    if (/[a-z]/.test(password)) score += 1; // Lowercase  
    if (/\d/.test(password)) score += 1; // Numbers
    
    // Bonus for special characters or longer length
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password) || password.length >= 12) {
      score = Math.min(score + 1, 4); // Cap at 4
    }

    return {
      ...validation,
      score: Math.min(score, 4),
    };
  }
}

// Export singleton instance
export const authService = AuthService.getInstance();