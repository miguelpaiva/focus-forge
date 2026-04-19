/**
 * Todo Controller - Handles todo business logic
 */
import { BaseController } from './BaseController';
import { TodoModel } from '../models/TodoModel';
import { Todo, CreateTodoData, UpdateTodoData } from '../types/todo';
import { User } from '../types/auth';

export class TodoController extends BaseController {
  private todoModel: TodoModel;

  constructor() {
    const todoModel = new TodoModel();
    super(todoModel);
    this.todoModel = todoModel;
  }

  /**
   * Get all todos for a user
   */
  async getTodos(user: User): Promise<Todo[]> {
    try {
      if (!user?.id) {
        throw new Error('User ID is required');
      }

      const todos = await this.todoModel.getAllByUserId(user.id);
      return todos;
    } catch (error) {
      this.handleError(error as Error, 'TodoController.getTodos');
      throw error;
    }
  }

  /**
   * Get all todos for a user (alias for getTodos)
   */
  async getAllTodos(userId: string): Promise<Todo[]> {
    try {
      if (!userId) {
        throw new Error('User ID is required');
      }

      const todos = await this.todoModel.getAllByUserId(userId);
      return todos;
    } catch (error) {
      this.handleError(error as Error, 'TodoController.getAllTodos');
      throw error;
    }
  }

  /**
   * Get active todos for a user
   */
  async getActiveTodos(userId: string): Promise<Todo[]> {
    try {
      if (!userId) {
        throw new Error('User ID is required');
      }

      const todos = await this.todoModel.getActiveByUserId(userId);
      return todos;
    } catch (error) {
      this.handleError(error as Error, 'TodoController.getActiveTodos');
      throw error;
    }
  }

  /**
   * Get completed todos for a user
   */
  async getCompletedTodos(userId: string): Promise<Todo[]> {
    try {
      if (!userId) {
        throw new Error('User ID is required');
      }

      const todos = await this.todoModel.getCompletedByUserId(userId);
      return todos;
    } catch (error) {
      this.handleError(error as Error, 'TodoController.getCompletedTodos');
      throw error;
    }
  }

  /**
   * Get overdue todos for a user
   */
  async getOverdueTodos(userId: string): Promise<Todo[]> {
    try {
      if (!userId) {
        throw new Error('User ID is required');
      }

      const todos = await this.todoModel.getOverdueByUserId(userId);
      return todos;
    } catch (error) {
      this.handleError(error as Error, 'TodoController.getOverdueTodos');
      throw error;
    }
  }

  /**
   * Get todos due today for a user
   */
  async getTodosDueToday(userId: string): Promise<Todo[]> {
    try {
      if (!userId) {
        throw new Error('User ID is required');
      }

      const todos = await this.todoModel.getTodosDueToday(userId);
      return todos;
    } catch (error) {
      this.handleError(error as Error, 'TodoController.getTodosDueToday');
      throw error;
    }
  }

  /**
   * Create a new todo
   */
  async createTodo(user: User, todoData: CreateTodoData): Promise<Todo> {
    try {
      if (!user?.id) {
        throw new Error('User authentication required');
      }

      if (!this.validateTodoData(todoData)) {
        throw new Error('Invalid todo data provided');
      }

      // Convert CreateTodoData to the format expected by TodoModel
      const todoForModel = {
        title: todoData.title,
        description: todoData.description || '',
        completed: false,
        priority: todoData.priority || 'medium',
        dueDate: todoData.dueDate,
        categoryId: todoData.categoryId,
        tags: todoData.tags || [],
        pomodoroSessions: 0,
        estimatedPomodoros: todoData.estimatedPomodoros || 1,
      };

      const todo = await this.todoModel.create(user.id, todoForModel);
      
      this.logActivity(user.id, 'create_todo', {
        todoId: todo.id,
        title: todo.title
      });

      return todo;
    } catch (error) {
      this.handleError(error as Error, 'TodoController.createTodo');
      throw error;
    }
  }

  /**
   * Update a todo
   */
  async updateTodo(user: User, todoId: string, updates: UpdateTodoData): Promise<Todo> {
    try {
      if (!user?.id) {
        throw new Error('User authentication required');
      }

      if (!todoId) {
        throw new Error('Todo ID is required');
      }

      // Validate that the todo belongs to the user
      const existingTodo = await this.todoModel.getById(todoId, user.id);
      if (!existingTodo) {
        throw new Error('Todo not found or access denied');
      }

      const updatedTodo = await this.todoModel.update(todoId, user.id, updates);
      
      this.logActivity(user.id, 'update_todo', {
        todoId: updatedTodo.id,
        changes: updates
      });

      return updatedTodo;
    } catch (error) {
      this.handleError(error as Error, 'TodoController.updateTodo');
      throw error;
    }
  }

  /**
   * Delete a todo
   */
  async deleteTodo(user: User, todoId: string): Promise<void> {
    try {
      if (!user?.id) {
        throw new Error('User authentication required');
      }

      if (!todoId) {
        throw new Error('Todo ID is required');
      }

      // Validate that the todo belongs to the user
      const existingTodo = await this.todoModel.getById(todoId, user.id);
      if (!existingTodo) {
        throw new Error('Todo not found or access denied');
      }

      await this.todoModel.delete(todoId, user.id);
      
      this.logActivity(user.id, 'delete_todo', {
        todoId: todoId,
        title: existingTodo.title
      });
    } catch (error) {
      this.handleError(error as Error, 'TodoController.deleteTodo');
      throw error;
    }
  }

  /**
   * Toggle todo completion status
   */
  async toggleTodo(user: User, todoId: string): Promise<Todo> {
    try {
      if (!user?.id) {
        throw new Error('User authentication required');
      }

      if (!todoId) {
        throw new Error('Todo ID is required');
      }

      // Get the current todo to check its status
      const existingTodo = await this.todoModel.getById(todoId, user.id);
      if (!existingTodo) {
        throw new Error('Todo not found or access denied');
      }

      // Toggle the completion status
      const updatedTodo = await this.todoModel.update(todoId, user.id, {
        completed: !existingTodo.completed
      });

      this.logActivity(user.id, 'toggle_todo', {
        todoId: updatedTodo.id,
        completed: updatedTodo.completed
      });

      return updatedTodo;
    } catch (error) {
      this.handleError(error as Error, 'TodoController.toggleTodo');
      throw error;
    }
  }

  /**
   * Reorder todos
   */
  async reorderTodos(user: User, todoIds: string[]): Promise<void> {
    try {
      if (!user?.id) {
        throw new Error('User authentication required');
      }

      if (!Array.isArray(todoIds) || todoIds.length === 0) {
        throw new Error('Valid todo IDs array is required');
      }

      await this.todoModel.reorder(user.id, todoIds);
      
      this.logActivity(user.id, 'reorder_todos', {
        todoCount: todoIds.length
      });
    } catch (error) {
      this.handleError(error as Error, 'TodoController.reorderTodos');
      throw error;
    }
  }

  /**
   * Get filtered todos
   */
  async getFilteredTodos(user: User, filter: string): Promise<Todo[]> {
    try {
      const todos = await this.getTodos(user);
      
      switch (filter) {
        case 'active':
          return todos.filter(todo => !todo.completed);
        case 'completed':
          return todos.filter(todo => todo.completed);
        case 'high':
          return todos.filter(todo => todo.priority === 'high');
        case 'medium':
          return todos.filter(todo => todo.priority === 'medium');
        case 'low':
          return todos.filter(todo => todo.priority === 'low');
        default:
          return todos;
      }
    } catch (error) {
      this.handleError(error as Error, 'TodoController.getFilteredTodos');
      throw error;
    }
  }

  /**
   * Validate todo data
   */
  private validateTodoData(data: CreateTodoData): boolean {
    if (!data.title || data.title.trim().length === 0) {
      return false;
    }

    if (data.title.length > 200) {
      return false;
    }

    if (data.description && data.description.length > 1000) {
      return false;
    }

    const validPriorities = ['low', 'medium', 'high'];
    if (data.priority && !validPriorities.includes(data.priority)) {
      return false;
    }

    return true;
  }
}