/**
 * Custom hook for managing todos with IndexedDB persistence
 */
import { useState, useEffect, useCallback } from 'react';
import { Todo, FilterType } from '../types/todo';
import { initDB, getTodos, addTodo as dbAddTodo, updateTodo as dbUpdateTodo, deleteTodo as dbDeleteTodo } from '../lib/indexedDB';

export default function useTodos() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [filter, setFilter] = useState<FilterType>('all');
  const [currentUser, setCurrentUser] = useState<any>(null);

  /**
   * Load current user and todos on mount
   */
  useEffect(() => {
    const loadUserAndTodos = async () => {
      try {
        const userJson = localStorage.getItem('currentUser');
        if (userJson) {
          const user = JSON.parse(userJson);
          setCurrentUser(user);
          
          const db = await initDB();
          const userTodos = await getTodos(db, user.id);
          setTodos(userTodos);
        }
      } catch (error) {
        console.error('Error loading todos:', error);
      }
    };

    loadUserAndTodos();
  }, []);

  /**
   * Add a new todo
   */
  const addTodo = useCallback(async (title: string, description?: string) => {
    if (!currentUser) return;

    const newTodo: Todo = {
      id: Date.now().toString(),
      title,
      description,
      completed: false,
      createdAt: new Date(),
      updatedAt: new Date(),
      userId: currentUser.id,
      order: todos.length, // Add order for drag & drop
    };

    try {
      const db = await initDB();
      await dbAddTodo(db, currentUser.id, newTodo);
      setTodos(prev => [newTodo, ...prev]);
    } catch (error) {
      console.error('Error adding todo:', error);
    }
  }, [currentUser, todos.length]);

  /**
   * Update an existing todo
   */
  const updateTodo = useCallback(async (id: string, updates: Partial<Todo>) => {
    if (!currentUser) return;

    try {
      const db = await initDB();
      await dbUpdateTodo(db, currentUser.id, id, updates);
      setTodos(prev => prev.map(todo => 
        todo.id === id ? { ...todo, ...updates } : todo
      ));
    } catch (error) {
      console.error('Error updating todo:', error);
    }
  }, [currentUser]);

  /**
   * Toggle todo completion status
   */
  const toggleTodo = useCallback(async (id: string) => {
    if (!currentUser) return;

    const todo = todos.find(t => t.id === id);
    if (!todo) return;

    try {
      const db = await initDB();
      await dbUpdateTodo(db, currentUser.id, id, { completed: !todo.completed });
      setTodos(prev => prev.map(t => 
        t.id === id ? { ...t, completed: !t.completed } : t
      ));
    } catch (error) {
      console.error('Error toggling todo:', error);
    }
  }, [currentUser, todos]);

  /**
   * Delete a todo
   */
  const deleteTodo = useCallback(async (id: string) => {
    if (!currentUser) return;

    try {
      const db = await initDB();
      await dbDeleteTodo(db, currentUser.id, id);
      setTodos(prev => prev.filter(todo => todo.id !== id));
    } catch (error) {
      console.error('Error deleting todo:', error);
    }
  }, [currentUser]);

  /**
   * Reorder todos (for drag & drop)
   */
  const reorderTodos = useCallback(async (fromIndex: number, toIndex: number) => {
    if (!currentUser) return;

    const newTodos = [...todos];
    const [movedTodo] = newTodos.splice(fromIndex, 1);
    newTodos.splice(toIndex, 0, movedTodo);

    // Update order property for all todos
    const todosWithOrder = newTodos.map((todo, index) => ({
      ...todo,
      order: index
    }));

    try {
      const db = await initDB();
      // Update all todos with new order
      for (const todo of todosWithOrder) {
        await dbUpdateTodo(db, currentUser.id, todo.id, { order: todo.order });
      }
      setTodos(todosWithOrder);
    } catch (error) {
      console.error('Error reordering todos:', error);
    }
  }, [currentUser, todos]);

  /**
   * Filter todos based on current filter
   */
  const filteredTodos = todos.filter(todo => {
    if (filter === 'pending') return !todo.completed;
    if (filter === 'completed') return todo.completed;
    return true;
  });

  /**
   * Calculate counts for each filter
   */
  const counts = {
    all: todos.length,
    pending: todos.filter(todo => !todo.completed).length,
    completed: todos.filter(todo => todo.completed).length,
  };

  return {
    todos: filteredTodos,
    filter,
    counts,
    addTodo,
    updateTodo, // ✅ Added update function
    toggleTodo,
    deleteTodo,
    reorderTodos, // ✅ Added reorder function
    setFilter,
  };
}