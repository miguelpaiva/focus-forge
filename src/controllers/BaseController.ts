/**
 * Base Controller class for MVC pattern
 * Provides common functionality for all controllers
 */

export abstract class BaseController {
  protected model: any;
  protected view: any;

  constructor(model: any, view?: any) {
    this.model = model;
    this.view = view;
  }

  /**
   * Handle errors consistently across controllers
   */
  protected handleError(error: Error, context: string): void {
    console.error(`Error in ${context}:`, error);
    
    // Log to security events if it's a security-related error
    if (this.isSecurityError(error)) {
      this.logSecurityEvent(error, context);
    }
  }

  /**
   * Check if error is security-related
   */
  private isSecurityError(error: Error): boolean {
    const securityKeywords = ['auth', 'permission', 'unauthorized', 'forbidden', 'token'];
    return securityKeywords.some(keyword => 
      error.message.toLowerCase().includes(keyword)
    );
  }

  /**
   * Log security events
   */
  private logSecurityEvent(error: Error, context: string): void {
    // This would integrate with the security logging system
    console.warn(`Security event in ${context}:`, error.message);
  }

  /**
   * Validate input data
   */
  protected validateInput(data: any, schema: any): boolean {
    // Basic validation - could be enhanced with a validation library
    if (!data || typeof data !== 'object') {
      return false;
    }
    return true;
  }

  /**
   * Log user activity for audit and analytics
   */
  protected logActivity(userId: string, action: string, metadata?: any): void {
    try {
      const activityLog = {
        userId,
        action,
        metadata,
        timestamp: new Date().toISOString(),
        userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'Unknown',
        sessionId: this.generateSessionId()
      };

      // Log to console for development
      console.log('Activity Log:', activityLog);

      // In production, this would send to analytics service
      this.sendToAnalytics(activityLog);
    } catch (error) {
      console.error('Failed to log activity:', error);
    }
  }

  /**
   * Generate a session ID for tracking
   */
  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Send activity data to analytics service
   */
  private sendToAnalytics(activityLog: any): void {
    // In a real application, this would send to an analytics service
    // For now, we'll store in localStorage for development
    try {
      const existingLogs = JSON.parse(localStorage.getItem('activityLogs') || '[]');
      existingLogs.push(activityLog);
      
      // Keep only last 100 logs to prevent storage overflow
      if (existingLogs.length > 100) {
        existingLogs.splice(0, existingLogs.length - 100);
      }
      
      localStorage.setItem('activityLogs', JSON.stringify(existingLogs));
    } catch (error) {
      console.error('Failed to store activity log:', error);
    }
  }

  /**
   * Format response data consistently
   */
  protected formatResponse(data: any, success: boolean = true, message?: string) {
    return {
      success,
      data,
      message,
      timestamp: new Date().toISOString()
    };
  }
}