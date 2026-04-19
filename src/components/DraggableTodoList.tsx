import React, { useState, memo, useMemo } from 'react';
import TodoItem from './TodoItem';
import { Todo } from '../types/todo';

interface DraggableTodoListProps {
  todos: Todo[];
  onReorder: (fromIndex: number, toIndex: number) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit?: (id: string, title: string) => void;
  onSelectForPomodoro?: (todoId: string) => void;
  selectedTodoIdForPomodoro?: string | null;
}

function DraggableTodoListBase({
  todos,
  onReorder,
  onToggle,
  onDelete,
  onEdit,
  onSelectForPomodoro,
  selectedTodoIdForPomodoro,
}: DraggableTodoListProps) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);

  const sortedTodos = useMemo(() => {
    const arr = [...todos];
    // Keep completed at end; otherwise stable by priority
    arr.sort((a, b) => {
      const prioRank = (p?: string) => (p === 'high' ? 0 : p === 'medium' ? 1 : 2);
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      const ar = prioRank(a.priority);
      const br = prioRank(b.priority);
      if (ar !== br) return ar - br;
      return (a.createdAt ?? 0) - (b.createdAt ?? 0);
    });
    return arr;
  }, [todos]);

  const handleDragStart = (index: number) => {
    setDragIndex(index);
  };

  const handleDragOver = (index: number, e: React.DragEvent) => {
    e.preventDefault();
    setOverIndex(index);
  };

  const handleDrop = (index: number) => {
    if (dragIndex !== null && index !== dragIndex) {
      onReorder(dragIndex, index);
    }
    setDragIndex(null);
    setOverIndex(null);
  };

  const handleDragEnd = () => {
    setDragIndex(null);
    setOverIndex(null);
  };

  if (!sortedTodos.length) {
    return (
      <div role="status" aria-live="polite" className="text-gray-500 text-sm p-4">
        Nenhuma tarefa encontrada.
      </div>
    );
  }

  return (
    <ul role="list" aria-label="Lista de tarefas reordenável" className="space-y-3">
      {sortedTodos.map((todo, index) => (
        <li
          key={todo.id}
          draggable
          onDragStart={() => handleDragStart(index)}
          onDragOver={(e) => handleDragOver(index, e)}
          onDrop={() => handleDrop(index)}
          onDragEnd={handleDragEnd}
          aria-dropeffect="move"
          aria-grabbed={dragIndex === index}
          className={`transition-shadow duration-200 ${
            dragIndex === index ? 'ring-2 ring-blue-300' : ''
          } ${overIndex === index ? 'shadow-md' : ''}`}
        >
          <TodoItem
            todo={todo}
            onToggle={onToggle}
            onDelete={onDelete}
            onEdit={onEdit}
            onSelectForPomodoro={onSelectForPomodoro}
            isSelectedForPomodoro={selectedTodoIdForPomodoro === todo.id}
          />
        </li>
      ))}
    </ul>
  );
}

const DraggableTodoList = memo(DraggableTodoListBase);
export default DraggableTodoList;