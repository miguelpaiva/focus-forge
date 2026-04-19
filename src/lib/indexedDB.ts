/**
 * IndexedDB utility functions for todo management
 */

import type { Todo } from '../types/todo';

const DB_NAME = 'TodoApp';
const DB_VERSION = 1;
const STORE_NAME = 'todos';

// Simple schema validation (minimal, avoids writes corruptas)
function validateTodo(todo: any): asserts todo is Todo {
  if (!todo || typeof todo !== 'object') throw new Error('Invalid todo object');
  if (!todo.id || typeof todo.id !== 'string') throw new Error('Todo.id missing');
  if (!todo.title || typeof todo.title !== 'string') throw new Error('Todo.title missing');
  if (typeof todo.completed !== 'boolean') throw new Error('Todo.completed invalid');
}

/**
 * Initialize the IndexedDB database
 */
export const initDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('IndexedDB upgrade blocked. Close other tabs.'));
    request.onupgradeneeded = () => {
      const db = request.result;
      try {
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: ['userId', 'id'] });
          store.createIndex('userId', 'userId', { unique: false });
        }
      } catch (e) {
        reject(e as Error);
      }
    };
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => {
        // Close db to allow upgrade in other tabs
        db.close();
      };
      resolve(db);
    };
  });
};

/**
 * Get todos for a specific user
 */
export const getTodos = (db: IDBDatabase, userId: string): Promise<any[]> => {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readonly');
    transaction.onabort = () => reject(transaction.error || new Error('Transaction aborted'));
    transaction.onerror = () => reject(transaction.error || new Error('Transaction error'));

    const store = transaction.objectStore(STORE_NAME);
    const index = store.index('userId');
    const request = index.getAll(userId);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
};

/**
 * Add a new todo for a user
 */
export const addTodo = (db: IDBDatabase, userId: string, todo: any): Promise<void> => {
  return new Promise((resolve, reject) => {
    try {
      validateTodo(todo);
    } catch (e) {
      return reject(e as Error);
    }

    const transaction = db.transaction([STORE_NAME], 'readwrite');
    transaction.onabort = () => reject(transaction.error || new Error('Transaction aborted'));
    transaction.onerror = () => reject(transaction.error || new Error('Transaction error'));
    transaction.oncomplete = () => resolve();

    const store = transaction.objectStore(STORE_NAME);
    const request = store.add({ ...todo, userId });
    request.onerror = () => reject(request.error);
  });
};

/**
 * Update an existing todo
 */
export const updateTodo = (db: IDBDatabase, userId: string, id: string, updates: any): Promise<void> => {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    transaction.onabort = () => reject(transaction.error || new Error('Transaction aborted'));
    transaction.onerror = () => reject(transaction.error || new Error('Transaction error'));
    transaction.oncomplete = () => resolve();

    const store = transaction.objectStore(STORE_NAME);
    const getRequest = store.get([userId, id]);

    getRequest.onerror = () => reject(getRequest.error);
    getRequest.onsuccess = () => {
      const data = getRequest.result;
      if (!data) {
        transaction.abort();
        return reject(new Error('Todo not found'));
      }
      const updatedTodo = { ...data, ...updates };
      try {
        validateTodo(updatedTodo);
      } catch (e) {
        transaction.abort();
        return reject(e as Error);
      }
      const putRequest = store.put(updatedTodo);
      putRequest.onerror = () => reject(putRequest.error);
    };
  });
};

/**
 * Delete a todo
 */
export const deleteTodo = (db: IDBDatabase, userId: string, id: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    transaction.onabort = () => reject(transaction.error || new Error('Transaction aborted'));
    transaction.onerror = () => reject(transaction.error || new Error('Transaction error'));
    transaction.oncomplete = () => resolve();

    const store = transaction.objectStore(STORE_NAME);
    const request = store.delete([userId, id]);
    request.onerror = () => reject(request.error);
  });
};
