/**
 * Database types and interfaces for the optimized schema
 */

// Core entity interfaces
export interface DatabaseUser {
  id: string;
  username: string;
  email: string;
  password_hash: string;
  first_name?: string;
  last_name?: string;
  avatar_url?: string;
  timezone: string;
  created_at: Date;
  updated_at: Date;
  last_login_at?: Date;
  is_active: boolean;
  email_verified: boolean;
}

export interface Category {
  id: string;
  user_id: string;
  name: string;
  color: string;
  icon?: string;
  description?: string;
  created_at: Date;
  updated_at: Date;
}

export interface DatabaseTodo {
  id: string;
  user_id: string;
  category_id?: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  due_date?: Date;
  completed_at?: Date;
  estimated_pomodoros: number;
  actual_pomodoros: number;
  order_index: number;
  tags: string[];
  created_at: Date;
  updated_at: Date;
  
  // Relations
  category?: Category;
}

export interface DatabasePomodoroSettings {
  id: string;
  user_id: string;
  work_duration: number;
  short_break_duration: number;
  long_break_duration: number;
  sessions_until_long_break: number;
  auto_start_breaks: boolean;
  auto_start_work: boolean;
  sound_enabled: boolean;
  sound_volume: number;
  created_at: Date;
  updated_at: Date;
}

export interface DatabasePomodoroSession {
  id: string;
  user_id: string;
  todo_id?: string;
  session_type: 'work' | 'short_break' | 'long_break';
  planned_duration: number;
  actual_duration?: number;
  start_time: Date;
  end_time?: Date;
  completed: boolean;
  interrupted: boolean;
  notes?: string;
  created_at: Date;
  
  // Relations
  todo?: DatabaseTodo;
}

export interface UserSession {
  id: string;
  user_id: string;
  session_token: string;
  refresh_token?: string;
  expires_at: Date;
  created_at: Date;
  last_accessed_at: Date;
  ip_address?: string;
  user_agent?: string;
  is_active: boolean;
}

export interface ActivityLog {
  id: string;
  user_id: string;
  action: string;
  entity_type?: string;
  entity_id?: string;
  metadata?: Record<string, any>;
  created_at: Date;
}

// Analytics and stats interfaces
export interface UserProductivityStats {
  user_id: string;
  username: string;
  total_todos: number;
  completed_todos: number;
  total_pomodoro_sessions: number;
  completed_work_sessions: number;
  total_work_minutes: number;
  avg_session_duration: number;
}

export interface DailyProductivity {
  user_id: string;
  session_date: Date;
  total_sessions: number;
  completed_work_sessions: number;
  total_work_minutes: number;
  unique_todos_worked_on: number;
}

export interface WeeklyStats {
  user_id: string;
  week_start: Date;
  work_sessions: number;
  total_minutes: number;
  unique_todos: number;
}

// API request/response types
export interface CreateTodoRequest {
  title: string;
  description?: string;
  priority?: 'low' | 'medium' | 'high';
  due_date?: Date;
  estimated_pomodoros?: number;
  category_id?: string;
  tags?: string[];
}

export interface UpdateTodoRequest {
  title?: string;
  description?: string;
  completed?: boolean;
  priority?: 'low' | 'medium' | 'high';
  due_date?: Date;
  estimated_pomodoros?: number;
  category_id?: string;
  tags?: string[];
  order_index?: number;
}

export interface CreateCategoryRequest {
  name: string;
  color?: string;
  icon?: string;
  description?: string;
}

export interface CreatePomodoroSessionRequest {
  todo_id?: string;
  session_type: 'work' | 'short_break' | 'long_break';
  planned_duration: number;
}

export interface UpdatePomodoroSessionRequest {
  actual_duration?: number;
  end_time?: Date;
  completed?: boolean;
  interrupted?: boolean;
  notes?: string;
}

export interface UpdatePomodoroSettingsRequest {
  work_duration?: number;
  short_break_duration?: number;
  long_break_duration?: number;
  sessions_until_long_break?: number;
  auto_start_breaks?: boolean;
  auto_start_work?: boolean;
  sound_enabled?: boolean;
  sound_volume?: number;
}

// Query filters and pagination
export interface TodoFilters {
  completed?: boolean;
  priority?: 'low' | 'medium' | 'high';
  category_id?: string;
  tags?: string[];
  due_before?: Date;
  due_after?: Date;
  search?: string;
}

export interface PomodoroSessionFilters {
  session_type?: 'work' | 'short_break' | 'long_break';
  completed?: boolean;
  todo_id?: string;
  start_date?: Date;
  end_date?: Date;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
    has_next: boolean;
    has_prev: boolean;
  };
}

// Database connection and configuration
export interface DatabaseConfig {
  host: string;
  port: number;
  database: string;
  username: string;
  password: string;
  ssl?: boolean;
  pool_size?: number;
  connection_timeout?: number;
}

// Migration types
export interface Migration {
  id: string;
  name: string;
  up: string;
  down: string;
  created_at: Date;
  executed_at?: Date;
}

export interface MigrationStatus {
  current_version: string;
  pending_migrations: Migration[];
  executed_migrations: Migration[];
}

// Error types
export interface DatabaseError {
  code: string;
  message: string;
  details?: Record<string, any>;
}

export interface ValidationError {
  field: string;
  message: string;
  value?: any;
}

// Utility types for transforming between database and application models
export type TodoWithRelations = DatabaseTodo & {
  category?: Category;
  pomodoro_sessions?: DatabasePomodoroSession[];
};

export type PomodoroSessionWithRelations = DatabasePomodoroSession & {
  todo?: DatabaseTodo;
};

export type UserWithStats = DatabaseUser & {
  productivity_stats?: UserProductivityStats;
  recent_activity?: ActivityLog[];
};

// Type guards
export const isDatabaseTodo = (obj: any): obj is DatabaseTodo => {
  return obj && typeof obj.id === 'string' && typeof obj.title === 'string';
};

export const isDatabasePomodoroSession = (obj: any): obj is DatabasePomodoroSession => {
  return obj && typeof obj.id === 'string' && ['work', 'short_break', 'long_break'].includes(obj.session_type);
};

export const isCategory = (obj: any): obj is Category => {
  return obj && typeof obj.id === 'string' && typeof obj.name === 'string';
};