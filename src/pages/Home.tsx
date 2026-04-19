/**
 * Main home page with authentication, todo application, and Pomodoro timer
 * Updated to use MVC pattern
 */
import React, { useState } from 'react';
import { ListTodo, Calendar, BarChart3, Settings } from 'lucide-react';
import LoginForm from '../components/LoginForm';
import Header from '../components/Header';
import PomodoroTimer from '../components/PomodoroTimer';
import { TodoListView } from '../views/TodoListView';
import { TodoController } from '../controllers/TodoController';
import { PomodoroController } from '../controllers/PomodoroController';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';

export default function Home() {
  const { isAuthenticated, user } = useAuth();
  const [selectedTodoForPomodoro, setSelectedTodoForPomodoro] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('todos');
  
  const todoController = new TodoController();
  const pomodoroController = new PomodoroController();

  const handleSelectTodoForPomodoro = (todoId: string) => {
    setSelectedTodoForPomodoro(selectedTodoForPomodoro === todoId ? null : todoId);
  };

  const handlePomodoroSessionComplete = async (sessionType: string, todoId?: string) => {
    if (sessionType === 'work' && todoId && user) {
      try {
        // Update the todo to increment pomodoro sessions
        const todo = await todoController.getTodo(todoId);
        if (todo) {
          await todoController.updateTodo(todoId, {
            pomodoroSessions: (todo.pomodoroSessions || 0) + 1,
          });
        }
      } catch (error) {
        console.error('Error updating todo pomodoro sessions:', error);
      }
    }
  };

  // If not authenticated, show login form
  if (!isAuthenticated) {
    return <LoginForm />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-3 p-4 bg-white rounded-2xl shadow-lg mb-4">
              <ListTodo className="w-8 h-8 text-blue-600" />
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Sistema de Produtividade
              </h1>
            </div>
            <p className="text-gray-600 text-lg">
              Gerencie suas tarefas e aumente sua produtividade com a técnica Pomodoro
            </p>
            <p className="text-sm text-gray-500 mt-2">
              💡 Arquitetura MVC | 🔒 Autenticação Segura | 🍅 Técnica Pomodoro
            </p>
          </div>

          {/* User Header */}
          <Header />

          {/* Main Content with Tabs */}
          <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-3 bg-gray-50 p-1 m-4 rounded-xl">
                <TabsTrigger 
                  value="todos" 
                  className="flex items-center space-x-2 data-[state=active]:bg-white data-[state=active]:shadow-sm"
                >
                  <ListTodo className="h-4 w-4" />
                  <span>Tarefas</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="pomodoro" 
                  className="flex items-center space-x-2 data-[state=active]:bg-white data-[state=active]:shadow-sm"
                >
                  <Calendar className="h-4 w-4" />
                  <span>Pomodoro</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="analytics" 
                  className="flex items-center space-x-2 data-[state=active]:bg-white data-[state=active]:shadow-sm"
                >
                  <BarChart3 className="h-4 w-4" />
                  <span>Estatísticas</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="todos" className="p-6 pt-0">
                <TodoListView />
              </TabsContent>

              <TabsContent value="pomodoro" className="p-6 pt-0">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div>
                    <h2 className="text-xl font-semibold mb-4">Timer Pomodoro</h2>
                    <PomodoroTimer
                      selectedTodoId={selectedTodoForPomodoro || undefined}
                      onSessionComplete={handlePomodoroSessionComplete}
                    />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold mb-4">Configurações</h2>
                    <div className="bg-gray-50 rounded-xl p-6">
                      <p className="text-gray-600 mb-4">
                        Configure seu timer Pomodoro para maximizar sua produtividade.
                      </p>
                      <Button variant="outline" className="w-full">
                        <Settings className="h-4 w-4 mr-2" />
                        Configurar Timer
                      </Button>
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="analytics" className="p-6 pt-0">
                <div className="text-center py-12">
                  <BarChart3 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Estatísticas em Desenvolvimento
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Em breve você poderá visualizar suas estatísticas de produtividade.
                  </p>
                  <Button variant="outline">
                    Ver Progresso
                  </Button>
                </div>
              </TabsContent>
            </Tabs>
          </div>

          {/* Footer */}
          <div className="text-center mt-8 text-gray-500">
            <p>✨ Arquitetura MVC implementada | 🔒 Sistema de autenticação seguro | 🍅 Técnica Pomodoro integrada</p>
          </div>
        </div>
      </div>
    </div>
  );
}