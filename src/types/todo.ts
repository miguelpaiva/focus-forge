/**
 * Types and interfaces for the Todo application
 */

export interface Todo {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  createdAt: Date;
  updatedAt: Date;
  userId: string;
  order?: number; // For drag & drop functionality
  pomodoroSessions?: number; // Number of completed pomodoro sessions
  estimatedPomodoros?: number; // Estimated number of pomodoros needed
  priority?: 'low' | 'medium' | 'high';
  categoryId?: string;
  tags?: string[];
  dueDate?: Date;
}

export interface CreateTodoData {
  title: string;
  description?: string;
  priority?: 'low' | 'medium' | 'high';
  dueDate?: Date;
  estimatedPomodoros?: number;
  categoryId?: string;
  tags?: string[];
}

export interface UpdateTodoData {
  title?: string;
  description?: string;
  completed?: boolean;
  priority?: 'low' | 'medium' | 'high';
  dueDate?: Date;
  estimatedPomodoros?: number;
  categoryId?: string;
  tags?: string[];
  order?: number;
}

export type FilterType = 'all' | 'pending' | 'completed';