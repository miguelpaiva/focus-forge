/**
 * TodoListView - Main view for displaying and managing todos
 */
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  ViewContainer, 
  useViewState, 
  EmptyState, 
  ConfirmDialog 
} from './BaseView';
import { TodoController } from '../controllers/TodoController';
import { useAuth } from '../contexts/AuthContext';
import { Todo, CreateTodoData, UpdateTodoData } from '../types/todo';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { 
  Plus, 
  Search, 
  Filter, 
  CheckCircle2, 
  Circle, 
  Trash2, 
  Edit3,
  Calendar,
  AlertCircle,
  Star
} from 'lucide-react';

interface TodoListViewProps {
  className?: string;
}

type FilterType = 'all' | 'active' | 'completed' | 'overdue' | 'today';
type SortType = 'createdAt' | 'dueDate' | 'priority' | 'title';

export const TodoListView: React.FC<TodoListViewProps> = ({ className = '' }) => {
  const { user } = useAuth();
  const { loading, error, success, setLoading, setError, setSuccess, clearMessages } = useViewState();
  
  const [todos, setTodos] = useState<Todo[]>([]);
  const [filteredTodos, setFilteredTodos] = useState<Todo[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');
  const [sortBy, setSortBy] = useState<SortType>('createdAt');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [deletingTodo, setDeletingTodo] = useState<Todo | null>(null);
  const [newTodo, setNewTodo] = useState<CreateTodoData>({
    title: '',
    description: '',
    priority: 'medium',
    dueDate: undefined
  });

  const todoController = useMemo(() => new TodoController(), []);

  // Load todos
  const loadTodos = useCallback(async () => {
    if (!user) return;

    try {
      setLoading(true);
      clearMessages();
      
      let todosData: Todo[];
      
      switch (filter) {
        case 'active':
          todosData = await todoController.getActiveTodos(user.id);
          break;
        case 'completed':
          todosData = await todoController.getCompletedTodos(user.id);
          break;
        case 'overdue':
          todosData = await todoController.getOverdueTodos(user.id);
          break;
        case 'today':
          todosData = await todoController.getTodosDueToday(user.id);
          break;
        default:
          todosData = await todoController.getAllTodos(user.id);
      }

      setTodos(todosData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar tarefas');
    } finally {
      setLoading(false);
    }
  }, [user, filter, todoController, setLoading, setError, clearMessages]);

  // Filter and search todos
  useEffect(() => {
    let filtered = [...todos];

    // Apply search
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(todo =>
        todo.title.toLowerCase().includes(query) ||
        (todo.description && todo.description.toLowerCase().includes(query))
      );
    }

    // Sort todos
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'dueDate':
          if (!a.dueDate && !b.dueDate) return 0;
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
        case 'priority':
          const priorityOrder = { high: 3, medium: 2, low: 1 };
          return priorityOrder[b.priority] - priorityOrder[a.priority];
        case 'title':
          return a.title.localeCompare(b.title);
        default:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });

    setFilteredTodos(filtered);
  }, [todos, searchQuery, sortBy]);

  // Load todos on mount and filter change
  useEffect(() => {
    loadTodos();
  }, [loadTodos]);

  // Handle create todo
  const handleCreateTodo = async () => {
    if (!user || !newTodo.title.trim()) return;

    try {
      setLoading(true);
      await todoController.createTodo(user, newTodo);
      setSuccess('Tarefa criada com sucesso!');
      setNewTodo({ title: '', description: '', priority: 'medium', dueDate: undefined });
      setShowAddForm(false);
      await loadTodos();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar tarefa');
    } finally {
      setLoading(false);
    }
  };

  // Handle toggle todo
  const handleToggleTodo = async (todo: Todo) => {
    try {
      await todoController.toggleTodo(user!, todo.id);
      setSuccess(todo.completed ? 'Tarefa marcada como pendente' : 'Tarefa concluída!');
      await loadTodos();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao atualizar tarefa');
    }
  };

  // Handle update todo
  const handleUpdateTodo = async (todoId: string, updates: UpdateTodoData) => {
    try {
      await todoController.updateTodo(user!, todoId, updates);
      setSuccess('Tarefa atualizada com sucesso!');
      setEditingTodo(null);
      await loadTodos();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao atualizar tarefa');
    }
  };

  // Handle delete todo
  const handleDeleteTodo = async () => {
    if (!deletingTodo) return;

    try {
      await todoController.deleteTodo(user!, deletingTodo.id);
      setSuccess('Tarefa excluída com sucesso!');
      setDeletingTodo(null);
      await loadTodos();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao excluir tarefa');
    }
  };

  // Get priority icon
  const getPriorityIcon = (priority: Todo['priority']) => {
    switch (priority) {
      case 'high':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      case 'medium':
        return <Star className="h-4 w-4 text-yellow-500" />;
      case 'low':
        return <Circle className="h-4 w-4 text-green-500" />;
    }
  };

  // Format date
  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString('pt-BR');
  };

  // Check if todo is overdue
  const isOverdue = (todo: Todo) => {
    if (!todo.dueDate || todo.completed) return false;
    return new Date(todo.dueDate) < new Date();
  };

  if (!user) {
    return (
      <ViewContainer title="Minhas Tarefas">
        <EmptyState
          title="Acesso negado"
          description="Você precisa estar logado para ver suas tarefas."
        />
      </ViewContainer>
    );
  }

  return (
    <ViewContainer
      title="Minhas Tarefas"
      subtitle={`${filteredTodos.length} tarefa(s) encontrada(s)`}
      loading={loading}
      error={error}
      success={success}
      onErrorDismiss={clearMessages}
      onSuccessDismiss={clearMessages}
      className={className}
    >
      {/* Controls */}
      <div className="mb-6 space-y-4">
        {/* Search and Add */}
        <div className="flex space-x-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Buscar tarefas..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button
            onClick={() => setShowAddForm(true)}
            className="flex items-center space-x-2"
          >
            <Plus className="h-4 w-4" />
            <span>Nova Tarefa</span>
          </Button>
        </div>

        {/* Filters and Sort */}
        <div className="flex space-x-4">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as FilterType)}
            className="px-3 py-2 border border-gray-300 rounded-md"
          >
            <option value="all">Todas</option>
            <option value="active">Pendentes</option>
            <option value="completed">Concluídas</option>
            <option value="overdue">Atrasadas</option>
            <option value="today">Hoje</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortType)}
            className="px-3 py-2 border border-gray-300 rounded-md"
          >
            <option value="createdAt">Data de Criação</option>
            <option value="dueDate">Data de Vencimento</option>
            <option value="priority">Prioridade</option>
            <option value="title">Título</option>
          </select>
        </div>
      </div>

      {/* Add Todo Form */}
      {showAddForm && (
        <div className="mb-6 p-4 border border-gray-200 rounded-lg bg-gray-50">
          <h3 className="text-lg font-medium mb-4">Nova Tarefa</h3>
          <div className="space-y-4">
            <Input
              placeholder="Título da tarefa"
              value={newTodo.title}
              onChange={(e) => setNewTodo({ ...newTodo, title: e.target.value })}
            />
            <Input
              placeholder="Descrição (opcional)"
              value={newTodo.description}
              onChange={(e) => setNewTodo({ ...newTodo, description: e.target.value })}
            />
            <div className="flex space-x-4">
              <select
                value={newTodo.priority}
                onChange={(e) => setNewTodo({ ...newTodo, priority: e.target.value as Todo['priority'] })}
                className="px-3 py-2 border border-gray-300 rounded-md"
              >
                <option value="low">Baixa</option>
                <option value="medium">Média</option>
                <option value="high">Alta</option>
              </select>
              <Input
                type="date"
                value={newTodo.dueDate ? new Date(newTodo.dueDate).toISOString().split('T')[0] : ''}
                onChange={(e) => setNewTodo({ 
                  ...newTodo, 
                  dueDate: e.target.value ? new Date(e.target.value) : undefined 
                })}
              />
            </div>
            <div className="flex space-x-2">
              <Button onClick={handleCreateTodo} disabled={!newTodo.title.trim()}>
                Criar Tarefa
              </Button>
              <Button variant="outline" onClick={() => setShowAddForm(false)}>
                Cancelar
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Todo List */}
      {filteredTodos.length === 0 ? (
        <EmptyState
          icon={<CheckCircle2 />}
          title="Nenhuma tarefa encontrada"
          description={searchQuery ? "Tente ajustar sua busca" : "Que tal criar sua primeira tarefa?"}
          action={
            !searchQuery && (
              <Button onClick={() => setShowAddForm(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Nova Tarefa
              </Button>
            )
          }
        />
      ) : (
        <div className="space-y-2">
          {filteredTodos.map((todo) => (
            <div
              key={todo.id}
              className={`p-4 border rounded-lg transition-colors ${
                todo.completed 
                  ? 'bg-gray-50 border-gray-200' 
                  : isOverdue(todo)
                  ? 'bg-red-50 border-red-200'
                  : 'bg-white border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-start space-x-3">
                <button
                  onClick={() => handleToggleTodo(todo)}
                  className="mt-1 flex-shrink-0"
                >
                  {todo.completed ? (
                    <CheckCircle2 className="h-5 w-5 text-green-500" />
                  ) : (
                    <Circle className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                  )}
                </button>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2">
                    {getPriorityIcon(todo.priority)}
                    <h3 className={`font-medium ${todo.completed ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                      {todo.title}
                    </h3>
                  </div>
                  
                  {todo.description && (
                    <p className={`mt-1 text-sm ${todo.completed ? 'text-gray-400' : 'text-gray-600'}`}>
                      {todo.description}
                    </p>
                  )}
                  
                  <div className="mt-2 flex items-center space-x-4 text-xs text-gray-500">
                    {todo.dueDate && (
                      <div className={`flex items-center space-x-1 ${isOverdue(todo) ? 'text-red-600' : ''}`}>
                        <Calendar className="h-3 w-3" />
                        <span>{formatDate(todo.dueDate)}</span>
                      </div>
                    )}
                    <span>Criada em {formatDate(todo.createdAt)}</span>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setEditingTodo(todo)}
                  >
                    <Edit3 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDeletingTodo(todo)}
                    className="text-red-600 hover:text-red-800"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!deletingTodo}
        title="Excluir Tarefa"
        message={`Tem certeza que deseja excluir a tarefa "${deletingTodo?.title}"?`}
        confirmText="Excluir"
        cancelText="Cancelar"
        variant="destructive"
        onConfirm={handleDeleteTodo}
        onCancel={() => setDeletingTodo(null)}
      />
    </ViewContainer>
  );
};