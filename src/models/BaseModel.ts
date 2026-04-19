/**
 * Base Model class for MVC pattern
 * Provides common data access functionality
 */
import { DatabaseService } from '../services/database';

export abstract class BaseModel {
  protected db: DatabaseService;

  constructor() {
    this.db = DatabaseService.getInstance();
  }

  /**
   * Generate a unique ID
   */
  protected generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Get current timestamp
   */
  protected getCurrentTimestamp(): Date {
    return new Date();
  }

  /**
   * Validate required fields
   */
  protected validateRequired(data: any, requiredFields: string[]): boolean {
    for (const field of requiredFields) {
      if (!data[field] && data[field] !== 0 && data[field] !== false) {
        return false;
      }
    }
    return true;
  }

  /**
   * Validate data structure and types
   */
  protected validateData(data: any): any {
    if (!data || typeof data !== 'object') {
      throw new Error('Invalid data: must be an object');
    }

    // Basic validation - can be overridden in child classes
    const validated = { ...data };
    
    // Trim string values
    Object.keys(validated).forEach(key => {
      if (typeof validated[key] === 'string') {
        validated[key] = validated[key].trim();
      }
    });

    return validated;
  }

  /**
   * Sanitize data by removing undefined values
   */
  protected sanitizeData(data: any): any {
    const sanitized: any = {};
    for (const [key, value] of Object.entries(data)) {
      if (value !== undefined) {
        sanitized[key] = value;
      }
    }
    return sanitized;
  }

  /**
   * Handle database errors consistently
   */
  protected handleDbError(error: Error, operation: string): never {
    console.error(`Database error in ${operation}:`, error);
    throw new Error(`Database operation failed: ${operation}`);
  }

  /**
   * Create audit log entry
   */
  protected async createAuditLog(
    userId: string, 
    action: string, 
    entityType: string, 
    entityId: string, 
    changes?: any
  ): Promise<void> {
    try {
      // This would integrate with the audit logging system
      console.log(`Audit: User ${userId} performed ${action} on ${entityType} ${entityId}`, changes);
    } catch (error) {
      // Don't throw on audit log failures
      console.warn('Failed to create audit log:', error);
    }
  }

  /**
   * Log audit activity (simplified version)
   */
  protected logAudit(action: string, entityType: string, entityId: string, data?: any): void {
    try {
      const timestamp = new Date().toISOString();
      console.log(`[${timestamp}] ${action} ${entityType} ${entityId}`, data);
    } catch (error) {
      console.warn('Failed to log audit:', error);
    }
  }

  /**
   * Paginate results
   */
  protected paginateResults<T>(
    items: T[], 
    page: number = 1, 
    limit: number = 10
  ): { items: T[]; total: number; page: number; totalPages: number } {
    const offset = (page - 1) * limit;
    const paginatedItems = items.slice(offset, offset + limit);
    
    return {
      items: paginatedItems,
      total: items.length,
      page,
      totalPages: Math.ceil(items.length / limit)
    };
  }

  /**
   * Sort items by field
   */
  protected sortItems<T>(
    items: T[], 
    field: keyof T, 
    direction: 'asc' | 'desc' = 'asc'
  ): T[] {
    return items.sort((a, b) => {
      const aVal = a[field];
      const bVal = b[field];
      
      if (aVal < bVal) return direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return direction === 'asc' ? 1 : -1;
      return 0;
    });
  }

  /**
   * Filter items by criteria
   */
  protected filterItems<T>(
    items: T[], 
    criteria: Partial<T>
  ): T[] {
    return items.filter(item => {
      for (const [key, value] of Object.entries(criteria)) {
        if (item[key as keyof T] !== value) {
          return false;
        }
      }
      return true;
    });
  }
}