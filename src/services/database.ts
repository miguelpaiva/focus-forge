/**
 * Database service layer for handling all database operations
 * This service abstracts the database implementation and provides a clean API
 */

import {
  DatabaseTodo,
  DatabasePomodoroSession,
  DatabasePomodoroSettings,
  Category,
  CreateTodoRequest,
  UpdateTodoRequest,
  CreateCategoryRequest,
  CreatePomodoroSessionRequest,
  UpdatePomodoroSessionRequest,
  UpdatePomodoroSettingsRequest,
  TodoFilters,
  PomodoroSessionFilters,
  PaginationParams,
  PaginatedResponse,
  UserProductivityStats,
  DailyProductivity,
  WeeklyStats,
} from '../types/database';

// Database interface - can be implemented for different databases
export interface DatabaseAdapter {
  // User operations
  getUserById(id: string): Promise<any>;
  createUser(userData: any): Promise<any>;
  updateUser(id: string, updates: any): Promise<any>;
  
  // Todo operations
  getTodos(userId: string, filters?: TodoFilters, pagination?: PaginationParams): Promise<PaginatedResponse<DatabaseTodo>>;
  getTodoById(id: string, userId: string): Promise<DatabaseTodo | null>;
  createTodo(userId: string, todoData: CreateTodoRequest): Promise<DatabaseTodo>;
  updateTodo(id: string, userId: string, updates: UpdateTodoRequest): Promise<DatabaseTodo>;
  deleteTodo(id: string, userId: string): Promise<void>;
  reorderTodos(userId: string, todoIds: string[]): Promise<void>;
  
  // Category operations
  getCategories(userId: string): Promise<Category[]>;
  createCategory(userId: string, categoryData: CreateCategoryRequest): Promise<Category>;
  updateCategory(id: string, userId: string, updates: Partial<CreateCategoryRequest>): Promise<Category>;
  deleteCategory(id: string, userId: string): Promise<void>;
  
  // Pomodoro session operations
  getPomodoroSessions(userId: string, filters?: PomodoroSessionFilters, pagination?: PaginationParams): Promise<PaginatedResponse<DatabasePomodoroSession>>;
  createPomodoroSession(userId: string, sessionData: CreatePomodoroSessionRequest): Promise<DatabasePomodoroSession>;
  updatePomodoroSession(id: string, userId: string, updates: UpdatePomodoroSessionRequest): Promise<DatabasePomodoroSession>;
  deletePomodoroSession(id: string, userId: string): Promise<void>;
  
  // Pomodoro settings operations
  getPomodoroSettings(userId: string): Promise<DatabasePomodoroSettings | null>;
  updatePomodoroSettings(userId: string, settings: UpdatePomodoroSettingsRequest): Promise<DatabasePomodoroSettings>;
  
  // Analytics operations
  getUserProductivityStats(userId: string): Promise<UserProductivityStats>;
  getDailyProductivity(userId: string, days?: number): Promise<DailyProductivity[]>;
  getWeeklyStats(userId: string, weeks?: number): Promise<WeeklyStats[]>;
}

// IndexedDB adapter for local storage (current implementation)
export class IndexedDBAdapter implements DatabaseAdapter {
  private dbName = 'TodoAppV2';
  private dbVersion = 1;
  private db: IDBDatabase | null = null;

  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = () => {
        const db = request.result;
        
        // Create object stores
        if (!db.objectStoreNames.contains('todos')) {
          const todoStore = db.createObjectStore('todos', { keyPath: 'id' });
          todoStore.createIndex('userId', 'user_id', { unique: false });
          todoStore.createIndex('completed', 'completed', { unique: false });
          todoStore.createIndex('priority', 'priority', { unique: false });
          todoStore.createIndex('categoryId', 'category_id', { unique: false });
        }

        if (!db.objectStoreNames.contains('categories')) {
          const categoryStore = db.createObjectStore('categories', { keyPath: 'id' });
          categoryStore.createIndex('userId', 'user_id', { unique: false });
        }

        if (!db.objectStoreNames.contains('pomodoro_sessions')) {
          const sessionStore = db.createObjectStore('pomodoro_sessions', { keyPath: 'id' });
          sessionStore.createIndex('userId', 'user_id', { unique: false });
          sessionStore.createIndex('todoId', 'todo_id', { unique: false });
          sessionStore.createIndex('sessionType', 'session_type', { unique: false });
        }

        if (!db.objectStoreNames.contains('pomodoro_settings')) {
          const settingsStore = db.createObjectStore('pomodoro_settings', { keyPath: 'user_id' });
        }
      };
    });
  }

  private generateId(): string {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  }

  private async getStore(storeName: string, mode: IDBTransactionMode = 'readonly'): Promise<IDBObjectStore> {
    if (!this.db) {
      await this.init();
    }
    const transaction = this.db!.transaction([storeName], mode);
    return transaction.objectStore(storeName);
  }

  // User operations
  async getUserById(id: string): Promise<any> {
    try {
      const usersJson = localStorage.getItem('users');
      const users = usersJson ? JSON.parse(usersJson) : [];
      return users.find((user: any) => user.id === id) || null;
    } catch (error) {
      console.error('Error getting user by ID:', error);
      return null;
    }
  }

  async createUser(userData: any): Promise<any> {
    try {
      const usersJson = localStorage.getItem('users');
      const users = usersJson ? JSON.parse(usersJson) : [];
      
      const newUser = {
        id: this.generateId(),
        ...userData,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      users.push(newUser);
      localStorage.setItem('users', JSON.stringify(users));
      
      return newUser;
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  }

  async updateUser(id: string, updates: any): Promise<any> {
    try {
      const usersJson = localStorage.getItem('users');
      const users = usersJson ? JSON.parse(usersJson) : [];
      
      const userIndex = users.findIndex((user: any) => user.id === id);
      if (userIndex === -1) {
        throw new Error('User not found');
      }
      
      users[userIndex] = {
        ...users[userIndex],
        ...updates,
        updatedAt: new Date()
      };
      
      localStorage.setItem('users', JSON.stringify(users));
      
      return users[userIndex];
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  }

  // Todo operations
  async getTodos(userId: string, filters?: TodoFilters, pagination?: PaginationParams): Promise<PaginatedResponse<DatabaseTodo>> {
    const store = await this.getStore('todos');
    const index = store.index('userId');
    
    return new Promise((resolve, reject) => {
      const request = index.getAll(userId);
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        let todos = request.result as DatabaseTodo[];
        
        // Apply filters
        if (filters) {
          if (filters.completed !== undefined) {
            todos = todos.filter(todo => todo.completed === filters.completed);
          }
          if (filters.priority) {
            todos = todos.filter(todo => todo.priority === filters.priority);
          }
          if (filters.category_id) {
            todos = todos.filter(todo => todo.category_id === filters.category_id);
          }
          if (filters.search) {
            const searchLower = filters.search.toLowerCase();
            todos = todos.filter(todo => 
              todo.title.toLowerCase().includes(searchLower) ||
              (todo.description && todo.description.toLowerCase().includes(searchLower))
            );
          }
        }

        // Apply sorting
        todos.sort((a, b) => a.order_index - b.order_index);

        // Apply pagination
        const page = pagination?.page || 1;
        const limit = pagination?.limit || 50;
        const offset = (page - 1) * limit;
        const paginatedTodos = todos.slice(offset, offset + limit);

        resolve({
          data: paginatedTodos,
          pagination: {
            page,
            limit,
            total: todos.length,
            total_pages: Math.ceil(todos.length / limit),
            has_next: offset + limit < todos.length,
            has_prev: page > 1,
          },
        });
      };
    });
  }

  async getTodoById(id: string, userId: string): Promise<DatabaseTodo | null> {
    const store = await this.getStore('todos');
    
    return new Promise((resolve, reject) => {
      const request = store.get(id);
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const todo = request.result as DatabaseTodo;
        if (todo && todo.user_id === userId) {
          resolve(todo);
        } else {
          resolve(null);
        }
      };
    });
  }

  async createTodo(userId: string, todoData: CreateTodoRequest): Promise<DatabaseTodo> {
    const store = await this.getStore('todos', 'readwrite');
    
    const todo: DatabaseTodo = {
      id: this.generateId(),
      user_id: userId,
      title: todoData.title,
      description: todoData.description,
      completed: false,
      priority: todoData.priority || 'medium',
      due_date: todoData.due_date,
      estimated_pomodoros: todoData.estimated_pomodoros || 1,
      actual_pomodoros: 0,
      order_index: Date.now(), // Simple ordering
      tags: todoData.tags || [],
      category_id: todoData.category_id,
      created_at: new Date(),
      updated_at: new Date(),
    };

    return new Promise((resolve, reject) => {
      const request = store.add(todo);
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(todo);
    });
  }

  async updateTodo(id: string, userId: string, updates: UpdateTodoRequest): Promise<DatabaseTodo> {
    const store = await this.getStore('todos', 'readwrite');
    
    return new Promise((resolve, reject) => {
      const getRequest = store.get(id);
      
      getRequest.onerror = () => reject(getRequest.error);
      getRequest.onsuccess = () => {
        const todo = getRequest.result as DatabaseTodo;
        
        if (!todo || todo.user_id !== userId) {
          reject(new Error('Todo not found'));
          return;
        }

        const updatedTodo: DatabaseTodo = {
          ...todo,
          ...updates,
          updated_at: new Date(),
          completed_at: updates.completed && !todo.completed ? new Date() : 
                       !updates.completed && todo.completed ? undefined : todo.completed_at,
        };

        const putRequest = store.put(updatedTodo);
        putRequest.onerror = () => reject(putRequest.error);
        putRequest.onsuccess = () => resolve(updatedTodo);
      };
    });
  }

  async deleteTodo(id: string, userId: string): Promise<void> {
    const todo = await this.getTodoById(id, userId);
    if (!todo) {
      throw new Error('Todo not found');
    }

    const store = await this.getStore('todos', 'readwrite');
    
    return new Promise((resolve, reject) => {
      const request = store.delete(id);
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  async reorderTodos(userId: string, todoIds: string[]): Promise<void> {
    const store = await this.getStore('todos', 'readwrite');
    
    const promises = todoIds.map((id, index) => {
      return new Promise<void>((resolve, reject) => {
        const getRequest = store.get(id);
        
        getRequest.onerror = () => reject(getRequest.error);
        getRequest.onsuccess = () => {
          const todo = getRequest.result as DatabaseTodo;
          
          if (todo && todo.user_id === userId) {
            todo.order_index = index;
            todo.updated_at = new Date();
            
            const putRequest = store.put(todo);
            putRequest.onerror = () => reject(putRequest.error);
            putRequest.onsuccess = () => resolve();
          } else {
            resolve(); // Skip if not found or not owned by user
          }
        };
      });
    });

    await Promise.all(promises);
  }

  // Category operations
  async getCategories(userId: string): Promise<Category[]> {
    const store = await this.getStore('categories');
    const index = store.index('userId');
    
    return new Promise((resolve, reject) => {
      const request = index.getAll(userId);
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result as Category[]);
    });
  }

  async createCategory(userId: string, categoryData: CreateCategoryRequest): Promise<Category> {
    const store = await this.getStore('categories', 'readwrite');
    
    const category: Category = {
      id: this.generateId(),
      user_id: userId,
      name: categoryData.name,
      color: categoryData.color || '#3B82F6',
      icon: categoryData.icon,
      description: categoryData.description,
      created_at: new Date(),
      updated_at: new Date(),
    };

    return new Promise((resolve, reject) => {
      const request = store.add(category);
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(category);
    });
  }

  async updateCategory(id: string, userId: string, updates: Partial<CreateCategoryRequest>): Promise<Category> {
    const store = await this.getStore('categories', 'readwrite');
    
    return new Promise((resolve, reject) => {
      const getRequest = store.get(id);
      
      getRequest.onerror = () => reject(getRequest.error);
      getRequest.onsuccess = () => {
        const category = getRequest.result as Category;
        
        if (!category || category.user_id !== userId) {
          reject(new Error('Category not found'));
          return;
        }

        const updatedCategory: Category = {
          ...category,
          ...updates,
          updated_at: new Date(),
        };

        const putRequest = store.put(updatedCategory);
        putRequest.onerror = () => reject(putRequest.error);
        putRequest.onsuccess = () => resolve(updatedCategory);
      };
    });
  }

  async deleteCategory(id: string, userId: string): Promise<void> {
    const store = await this.getStore('categories', 'readwrite');
    
    return new Promise((resolve, reject) => {
      const getRequest = store.get(id);
      
      getRequest.onerror = () => reject(getRequest.error);
      getRequest.onsuccess = () => {
        const category = getRequest.result as Category;
        
        if (!category || category.user_id !== userId) {
          reject(new Error('Category not found'));
          return;
        }

        const deleteRequest = store.delete(id);
        deleteRequest.onerror = () => reject(deleteRequest.error);
        deleteRequest.onsuccess = () => resolve();
      };
    });
  }

  // Pomodoro session operations
  async getPomodoroSessions(userId: string, filters?: PomodoroSessionFilters, pagination?: PaginationParams): Promise<PaginatedResponse<DatabasePomodoroSession>> {
    const store = await this.getStore('pomodoro_sessions');
    const index = store.index('userId');
    
    return new Promise((resolve, reject) => {
      const request = index.getAll(userId);
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        let sessions = request.result as DatabasePomodoroSession[];
        
        // Apply filters
        if (filters) {
          if (filters.session_type) {
            sessions = sessions.filter(session => session.session_type === filters.session_type);
          }
          if (filters.completed !== undefined) {
            sessions = sessions.filter(session => session.completed === filters.completed);
          }
          if (filters.todo_id) {
            sessions = sessions.filter(session => session.todo_id === filters.todo_id);
          }
          if (filters.start_date) {
            sessions = sessions.filter(session => session.start_time >= filters.start_date!);
          }
          if (filters.end_date) {
            sessions = sessions.filter(session => session.start_time <= filters.end_date!);
          }
        }

        // Sort by start time (newest first)
        sessions.sort((a, b) => b.start_time.getTime() - a.start_time.getTime());

        // Apply pagination
        const page = pagination?.page || 1;
        const limit = pagination?.limit || 50;
        const offset = (page - 1) * limit;
        const paginatedSessions = sessions.slice(offset, offset + limit);

        resolve({
          data: paginatedSessions,
          pagination: {
            page,
            limit,
            total: sessions.length,
            total_pages: Math.ceil(sessions.length / limit),
            has_next: offset + limit < sessions.length,
            has_prev: page > 1,
          },
        });
      };
    });
  }

  async createPomodoroSession(userId: string, sessionData: CreatePomodoroSessionRequest): Promise<DatabasePomodoroSession> {
    const store = await this.getStore('pomodoro_sessions', 'readwrite');
    
    const session: DatabasePomodoroSession = {
      id: this.generateId(),
      user_id: userId,
      todo_id: sessionData.todo_id,
      session_type: sessionData.session_type,
      planned_duration: sessionData.planned_duration,
      start_time: new Date(),
      completed: false,
      interrupted: false,
      created_at: new Date(),
    };

    return new Promise((resolve, reject) => {
      const request = store.add(session);
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(session);
    });
  }

  async updatePomodoroSession(id: string, userId: string, updates: UpdatePomodoroSessionRequest): Promise<DatabasePomodoroSession> {
    const store = await this.getStore('pomodoro_sessions', 'readwrite');
    
    return new Promise((resolve, reject) => {
      const getRequest = store.get(id);
      
      getRequest.onerror = () => reject(getRequest.error);
      getRequest.onsuccess = () => {
        const session = getRequest.result as DatabasePomodoroSession;
        
        if (!session || session.user_id !== userId) {
          reject(new Error('Session not found'));
          return;
        }

        const updatedSession: DatabasePomodoroSession = {
          ...session,
          ...updates,
        };

        const putRequest = store.put(updatedSession);
        putRequest.onerror = () => reject(putRequest.error);
        putRequest.onsuccess = () => resolve(updatedSession);
      };
    });
  }

  async deletePomodoroSession(id: string, userId: string): Promise<void> {
    const store = await this.getStore('pomodoro_sessions', 'readwrite');
    
    return new Promise((resolve, reject) => {
      const getRequest = store.get(id);
      
      getRequest.onerror = () => reject(getRequest.error);
      getRequest.onsuccess = () => {
        const session = getRequest.result as DatabasePomodoroSession;
        
        if (!session || session.user_id !== userId) {
          reject(new Error('Session not found'));
          return;
        }

        const deleteRequest = store.delete(id);
        deleteRequest.onerror = () => reject(deleteRequest.error);
        deleteRequest.onsuccess = () => resolve();
      };
    });
  }

  // Pomodoro settings operations
  async getPomodoroSettings(userId: string): Promise<DatabasePomodoroSettings | null> {
    const store = await this.getStore('pomodoro_settings');
    
    return new Promise((resolve, reject) => {
      const request = store.get(userId);
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result || null);
    });
  }

  async updatePomodoroSettings(userId: string, settings: UpdatePomodoroSettingsRequest): Promise<DatabasePomodoroSettings> {
    const store = await this.getStore('pomodoro_settings', 'readwrite');
    
    return new Promise((resolve, reject) => {
      const getRequest = store.get(userId);
      
      getRequest.onerror = () => reject(getRequest.error);
      getRequest.onsuccess = () => {
        const existingSettings = getRequest.result as DatabasePomodoroSettings;
        
        const updatedSettings: DatabasePomodoroSettings = existingSettings ? {
          ...existingSettings,
          ...settings,
          updated_at: new Date(),
        } : {
          id: this.generateId(),
          user_id: userId,
          work_duration: 25,
          short_break_duration: 5,
          long_break_duration: 15,
          sessions_until_long_break: 4,
          auto_start_breaks: false,
          auto_start_work: false,
          sound_enabled: true,
          sound_volume: 50,
          created_at: new Date(),
          updated_at: new Date(),
          ...settings,
        };

        const putRequest = store.put(updatedSettings);
        putRequest.onerror = () => reject(putRequest.error);
        putRequest.onsuccess = () => resolve(updatedSettings);
      };
    });
  }

  // Analytics operations (simplified for IndexedDB)
  async getUserProductivityStats(userId: string): Promise<UserProductivityStats> {
    const [todos, sessions] = await Promise.all([
      this.getTodos(userId),
      this.getPomodoroSessions(userId),
    ]);

    const completedTodos = todos.data.filter(todo => todo.completed).length;
    const workSessions = sessions.data.filter(session => session.session_type === 'work');
    const completedWorkSessions = workSessions.filter(session => session.completed);
    const totalWorkMinutes = completedWorkSessions.reduce((sum, session) => sum + (session.actual_duration || 0), 0);

    return {
      user_id: userId,
      username: 'User', // Would be fetched from user service
      total_todos: todos.data.length,
      completed_todos: completedTodos,
      total_pomodoro_sessions: sessions.data.length,
      completed_work_sessions: completedWorkSessions.length,
      total_work_minutes: totalWorkMinutes,
      avg_session_duration: completedWorkSessions.length > 0 ? totalWorkMinutes / completedWorkSessions.length : 0,
    };
  }

  async getDailyProductivity(userId: string, days: number = 30): Promise<DailyProductivity[]> {
    const sessions = await this.getPomodoroSessions(userId);
    const dailyStats = new Map<string, DailyProductivity>();

    sessions.data.forEach(session => {
      const dateKey = session.start_time.toISOString().split('T')[0];
      
      if (!dailyStats.has(dateKey)) {
        dailyStats.set(dateKey, {
          user_id: userId,
          session_date: new Date(dateKey),
          total_sessions: 0,
          completed_work_sessions: 0,
          total_work_minutes: 0,
          unique_todos_worked_on: 0,
        });
      }

      const dayStats = dailyStats.get(dateKey)!;
      dayStats.total_sessions++;

      if (session.completed && session.session_type === 'work') {
        dayStats.completed_work_sessions++;
        dayStats.total_work_minutes += session.actual_duration || 0;
      }
    });

    return Array.from(dailyStats.values()).sort((a, b) => b.session_date.getTime() - a.session_date.getTime());
  }

  async getWeeklyStats(userId: string, weeks: number = 12): Promise<WeeklyStats[]> {
    const sessions = await this.getPomodoroSessions(userId);
    const weeklyStats = new Map<string, WeeklyStats>();

    sessions.data.forEach(session => {
      const weekStart = new Date(session.start_time);
      weekStart.setDate(weekStart.getDate() - weekStart.getDay());
      const weekKey = weekStart.toISOString().split('T')[0];
      
      if (!weeklyStats.has(weekKey)) {
        weeklyStats.set(weekKey, {
          user_id: userId,
          week_start: new Date(weekKey),
          work_sessions: 0,
          total_minutes: 0,
          unique_todos: 0,
        });
      }

      const weekStats = weeklyStats.get(weekKey)!;
      
      if (session.completed && session.session_type === 'work') {
        weekStats.work_sessions++;
        weekStats.total_minutes += session.actual_duration || 0;
      }
    });

    return Array.from(weeklyStats.values()).sort((a, b) => b.week_start.getTime() - a.week_start.getTime());
  }
}

// Database service singleton
export class DatabaseService {
  private static instance: DatabaseService;
  private adapter: DatabaseAdapter;

  private constructor() {
    // Initialize with IndexedDB adapter for now
    this.adapter = new IndexedDBAdapter();
  }

  public static getInstance(): DatabaseService {
    if (!DatabaseService.instance) {
      DatabaseService.instance = new DatabaseService();
    }
    return DatabaseService.instance;
  }

  public async init(): Promise<void> {
    if (this.adapter instanceof IndexedDBAdapter) {
      await this.adapter.init();
    }
  }

  public setAdapter(adapter: DatabaseAdapter): void {
    this.adapter = adapter;
  }

  // Expose all database operations
  public get todos() {
    return {
      getAll: (userId: string, filters?: TodoFilters, pagination?: PaginationParams) => 
        this.adapter.getTodos(userId, filters, pagination),
      getById: (id: string, userId: string) => 
        this.adapter.getTodoById(id, userId),
      create: (userId: string, todoData: CreateTodoRequest) => 
        this.adapter.createTodo(userId, todoData),
      update: (id: string, userId: string, updates: UpdateTodoRequest) => 
        this.adapter.updateTodo(id, userId, updates),
      delete: (id: string, userId: string) => 
        this.adapter.deleteTodo(id, userId),
      reorder: (userId: string, todoIds: string[]) => 
        this.adapter.reorderTodos(userId, todoIds),
    };
  }

  public get categories() {
    return {
      getAll: (userId: string) => 
        this.adapter.getCategories(userId),
      create: (userId: string, categoryData: CreateCategoryRequest) => 
        this.adapter.createCategory(userId, categoryData),
      update: (id: string, userId: string, updates: Partial<CreateCategoryRequest>) => 
        this.adapter.updateCategory(id, userId, updates),
      delete: (id: string, userId: string) => 
        this.adapter.deleteCategory(id, userId),
    };
  }

  public get pomodoroSessions() {
    return {
      getAll: (userId: string, filters?: PomodoroSessionFilters, pagination?: PaginationParams) => 
        this.adapter.getPomodoroSessions(userId, filters, pagination),
      create: (userId: string, sessionData: CreatePomodoroSessionRequest) => 
        this.adapter.createPomodoroSession(userId, sessionData),
      update: (id: string, userId: string, updates: UpdatePomodoroSessionRequest) => 
        this.adapter.updatePomodoroSession(id, userId, updates),
      delete: (id: string, userId: string) => 
        this.adapter.deletePomodoroSession(id, userId),
    };
  }

  public get pomodoroSettings() {
    return {
      get: (userId: string) => 
        this.adapter.getPomodoroSettings(userId),
      update: (userId: string, settings: UpdatePomodoroSettingsRequest) => 
        this.adapter.updatePomodoroSettings(userId, settings),
    };
  }

  public get analytics() {
    return {
      getUserStats: (userId: string) => 
        this.adapter.getUserProductivityStats(userId),
      getDailyProductivity: (userId: string, days?: number) => 
        this.adapter.getDailyProductivity(userId, days),
      getWeeklyStats: (userId: string, weeks?: number) => 
        this.adapter.getWeeklyStats(userId, weeks),
    };
  }
}

// Export singleton instance
export const db = DatabaseService.getInstance();