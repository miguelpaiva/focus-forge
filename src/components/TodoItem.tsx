/**
 * Individual todo item component with edit functionality and Pomodoro integration
 */
import React, { useState, useRef, useEffect, memo } from 'react';
import { Check, Trash2, Edit, Save, X, Timer, Target, Clock } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Todo } from '../types/todo';

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit?: (id: string, title: string) => void;
  onSelectForPomodoro?: (todoId: string) => void;
  isSelectedForPomodoro?: boolean;
}

function TodoItemBase({ 
  todo, 
  onToggle, 
  onDelete, 
  onEdit, 
  onSelectForPomodoro,
  isSelectedForPomodoro = false 
}: TodoItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(todo.title);
  const inputRef = useRef<HTMLInputElement>(null);

  /**
   * Focus input when editing starts
   */
  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  /**
   * Handle double click to start editing
   */
  const handleDoubleClick = () => {
    setIsEditing(true);
    setEditTitle(todo.title);
  };

  /**
   * Save edited todo
   */
  const handleSave = () => {
    if (editTitle.trim() && editTitle !== todo.title) {
      onEdit?.(todo.id, editTitle.trim());
    }
    setIsEditing(false);
  };

  /**
   * Cancel editing
   */
  const handleCancel = () => {
    setEditTitle(todo.title);
    setIsEditing(false);
  };

  /**
   * Handle key press in edit mode
   */
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      handleCancel();
    }
  };

  if (isEditing) {
    return (
      <div className="flex items-center gap-3 p-4 rounded-xl border border-blue-300 bg-blue-50 transition-all duration-200" role="group" aria-label="Editar tarefa">
        <Input
          ref={inputRef}
          value={editTitle}
          onChange={(e) => setEditTitle(e.target.value)}
          onKeyDown={handleKeyPress}
          className="flex-1"
          onBlur={handleSave}
          aria-label="Título da tarefa"
        />
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleSave}
            className="w-8 h-8 p-0 text-green-600 hover:text-green-800 hover:bg-green-50 rounded-full"
            aria-label="Salvar"
          >
            <Save className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCancel}
            className="w-8 h-8 p-0 text-gray-600 hover:text-gray-800 hover:bg-gray-50 rounded-full"
            aria-label="Cancelar edição"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div 
      className={`
        flex items-center gap-3 p-4 rounded-xl border transition-all duration-200
        ${todo.completed 
          ? 'bg-green-50 border-green-200 opacity-75' 
          : isSelectedForPomodoro
            ? 'bg-purple-50 border-purple-300 ring-2 ring-purple-200'
            : 'bg-white border-gray-200 hover:border-gray-300 hover:shadow-md'
        }
      `}
      onDoubleClick={handleDoubleClick}
      role="listitem"
      aria-label={`Tarefa: ${todo.title}`}
    >
      <Button
        variant="ghost"
        size="sm"
        onClick={() => onToggle(todo.id)}
        className={`
          w-8 h-8 rounded-full border-2 p-0 transition-all duration-200
          ${todo.completed 
            ? 'bg-green-500 border-green-500 text-white' 
            : 'border-gray-300 hover:border-green-400 hover:bg-green-50'
          }
        `}
        aria-label={todo.completed ? 'Tarefa concluída' : 'Concluir tarefa'}
        aria-pressed={todo.completed}
      >
        {todo.completed && <Check className="w-4 h-4" />}
      </Button>
      
      <div className="flex-1">
        <span className={`
          text-base transition-all duration-200 cursor-text block
          ${todo.completed 
            ? 'text-gray-500 line-through' 
            : 'text-gray-900'
          }
        `}>
          {todo.title}
        </span>
        {todo.description && (
          <p className={`mt-1 text-sm ${todo.completed ? 'text-gray-400' : 'text-gray-600'}`}>
            {todo.description}
          </p>
        )}
        
        {/* Pomodoro Progress */}
        {(todo.pomodoroSessions || todo.estimatedPomodoros) && (
          <div className="flex items-center gap-2 mt-1">
            <Clock className="w-3 h-3 text-purple-500" />
            <span className="text-xs text-purple-600">
              {todo.pomodoroSessions || 0}/{todo.estimatedPomodoros || 0} pomodoros
            </span>
            {todo.pomodoroSessions && todo.estimatedPomodoros && (
              <div className="flex-1 max-w-20 bg-gray-200 rounded-full h-1" role="progressbar" aria-valuemin={0} aria-valuemax={todo.estimatedPomodoros} aria-valuenow={Math.min(todo.pomodoroSessions, todo.estimatedPomodoros)} aria-label="Progresso de pomodoro">
                <div
                  className="bg-purple-500 h-1 rounded-full transition-all duration-300"
                  style={{ 
                    width: `${Math.min((todo.pomodoroSessions / todo.estimatedPomodoros) * 100, 100)}%` 
                  }}
                />
              </div>
            )}
          </div>
        )}
        
        {/* Priority */}
        <div className="flex items-center gap-2 mt-1">
          {todo.priority && (
            <span className={`
              text-xs px-2 py-0.5 rounded-full font-medium
              ${todo.priority === 'high' 
                ? 'bg-red-100 text-red-700' 
                : todo.priority === 'medium'
                  ? 'bg-yellow-100 text-yellow-700'
                  : 'bg-gray-100 text-gray-700'
              }
            `}>
              {todo.priority === 'high' ? 'Alta' : todo.priority === 'medium' ? 'Média' : 'Baixa'}
            </span>
          )}
        </div>
      </div>
      
      <div className="flex gap-1">
        {/* Pomodoro Selection Button */}
        {onSelectForPomodoro && !todo.completed && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onSelectForPomodoro(todo.id)}
            className={`
              w-8 h-8 p-0 rounded-full transition-all duration-200
              ${isSelectedForPomodoro
                ? 'bg-purple-500 text-white hover:bg-purple-600'
                : 'text-purple-500 hover:text-purple-700 hover:bg-purple-50'
              }
            `}
            title={isSelectedForPomodoro ? 'Selecionado para Pomodoro' : 'Selecionar para Pomodoro'}
            aria-label={isSelectedForPomodoro ? 'Selecionado para Pomodoro' : 'Selecionar para Pomodoro'}
            aria-pressed={isSelectedForPomodoro}
          >
            <Timer className="w-4 h-4" />
          </Button>
        )}
        
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsEditing(true)}
          className="w-8 h-8 p-0 text-blue-500 hover:text-blue-700 hover:bg-blue-50 rounded-full"
          aria-label="Editar tarefa"
        >
          <Edit className="w-4 h-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onDelete(todo.id)}
          className="w-8 h-8 p-0 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-full"
          aria-label="Excluir tarefa"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}

const TodoItem = memo(TodoItemBase, (prev, next) => {
  // Shallow compare key props to avoid unnecessary re-renders
  const p = prev.todo;
  const n = next.todo;
  const sameTodo = p.id === n.id && p.title === n.title && p.description === n.description && p.completed === n.completed && p.priority === n.priority && p.pomodoroSessions === n.pomodoroSessions && p.estimatedPomodoros === n.estimatedPomodoros;
  const sameSelection = prev.isSelectedForPomodoro === next.isSelectedForPomodoro;
  return sameTodo && sameSelection;
});

export default TodoItem;