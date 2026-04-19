import React, { memo, useMemo } from 'react';
import TodoItem from './TodoItem';
import { Todo } from '../types/todo';

interface TodoListProps {
  todos: Todo[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit?: (id: string, title: string) => void;
  onSelectForPomodoro?: (todoId: string) => void;
  selectedTodoIdForPomodoro?: string | null;
}

function TodoListBase({
  todos,
  onToggle,
  onDelete,
  onEdit,
  onSelectForPomodoro,
  selectedTodoIdForPomodoro,
}: TodoListProps) {
  const sortedTodos = useMemo(() => {
    // Keep order stable; if priority exists, sort high->low while preserving completed at end
    const arr = [...todos];
    arr.sort((a, b) => {
      const prioRank = (p?: string) => (p === 'high' ? 0 : p === 'medium' ? 1 : 2);
      const aRank = prioRank(a.priority);
      const bRank = prioRank(b.priority);
      // completed items always at the end
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      // then by priority
      if (aRank !== bRank) return aRank - bRank;
      // fallback by creation time if available
      const at = a.createdAt ?? 0;
      const bt = b.createdAt ?? 0;
      return at - bt;
    });
    return arr;
  }, [todos]);

  if (!sortedTodos.length) {
    return (
      <div role="status" aria-live="polite" className="text-gray-500 text-sm p-4">
        Nenhuma tarefa encontrada.
      </div>
    );
  }

  return (
    <div role="list" aria-label="Lista de tarefas" className="space-y-3">
      {sortedTodos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          onToggle={onToggle}
          onDelete={onDelete}
          onEdit={onEdit}
          onSelectForPomodoro={onSelectForPomodoro}
          isSelectedForPomodoro={selectedTodoIdForPomodoro === todo.id}
        />
      ))}
    </div>
  );
}

const TodoList = memo(TodoListBase);
export default TodoList;