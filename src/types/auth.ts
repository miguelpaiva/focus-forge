/**
 * Types and interfaces for authentication system
 */

export interface User {
  id: string;
  username: string;
  email: string;
  createdAt: Date;
  token?: string;
  refreshToken?: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading?: boolean;
  sessionExpiry?: Date;
}

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  confirmPassword?: string;
}

// Enhanced security types
export interface UserSession {
  id: string;
  userId: string;
  token: string;
  refreshToken: string;
  expiresAt: Date;
  lastActivity: Date;
  deviceInfo?: string;
  ipAddress?: string;
  isActive: boolean;
}

export interface SecurityEvent {
  id: string;
  userId?: string;
  event: 'login_success' | 'login_failed' | 'logout' | 'password_change' | 'account_locked' | 'suspicious_activity' | 'token_refresh';
  timestamp: Date;
  details: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

export interface PasswordStrength {
  isValid: boolean;
  score: number; // 0-4 (for UI compatibility)
  errors: string[];
  suggestions?: string[];
}

export interface LoginAttempt {
  email: string;
  attempts: number;
  lastAttempt: Date;
  lockedUntil?: Date;
  ipAddress?: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  user?: User;
  token?: string;
  refreshToken?: string;
  expiresAt?: Date;
}

export interface PasswordChangeRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface TokenValidationResult {
  isValid: boolean;
  userId?: string;
  expiresAt?: Date;
  needsRefresh?: boolean;
}

// Security configuration
export interface SecurityConfig {
  passwordMinLength: number;
  requireUppercase: boolean;
  requireLowercase: boolean;
  requireNumbers: boolean;
  requireSpecialChars: boolean;
  maxLoginAttempts: number;
  lockoutDuration: number; // in milliseconds
  tokenExpiry: number; // in milliseconds
  refreshTokenExpiry: number; // in milliseconds
  sessionTimeout: number; // in milliseconds
}

// Two-factor authentication (for future implementation)
export interface TwoFactorAuth {
  enabled: boolean;
  method: 'sms' | 'email' | 'authenticator';
  backupCodes?: string[];
  lastUsed?: Date;
}

export interface UserProfile extends User {
  twoFactorAuth?: TwoFactorAuth;
  lastLogin?: Date;
  loginCount: number;
  accountStatus: 'active' | 'suspended' | 'locked' | 'pending_verification';
  preferences?: {
    theme: 'light' | 'dark' | 'auto';
    language: string;
    notifications: boolean;
    sessionTimeout: number;
  };
}
