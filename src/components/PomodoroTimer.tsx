/**
 * Pomodoro Timer Component with customizable settings and progress tracking
 */
import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Square, Settings, BarChart3, Timer, Coffee, Brain } from 'lucide-react';
import usePomodoro from '../hooks/usePomodoro';
import PomodoroSettings from './PomodoroSettings';
import PomodoroStats from './PomodoroStats';

interface PomodoroTimerProps {
  selectedTodoId?: string;
  onSessionComplete?: (sessionType: string, todoId?: string) => void;
}

export default function PomodoroTimer({ selectedTodoId, onSessionComplete }: PomodoroTimerProps) {
  const {
    isActive,
    isPaused,
    currentSession,
    timeRemaining,
    completedSessions,
    settings,
    startSession,
    pauseSession,
    stopSession,
    updateSettings,
    getStats,
    formatTime,
  } = usePomodoro();

  const [showSettings, setShowSettings] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const pauseBtnRef = useRef<HTMLButtonElement>(null);
  const startWorkBtnRef = useRef<HTMLButtonElement>(null);
  const stopBtnRef = useRef<HTMLButtonElement>(null);

  const progress = currentSession 
    ? ((currentSession.duration * 60 - timeRemaining) / (currentSession.duration * 60)) * 100
    : 0;

  const getSessionTypeInfo = (type: string) => {
    switch (type) {
      case 'work':
        return { icon: Brain, color: 'text-red-500', bgColor: 'bg-red-50', label: 'Trabalho' };
      case 'shortBreak':
        return { icon: Coffee, color: 'text-green-500', bgColor: 'bg-green-50', label: 'Pausa Curta' };
      case 'longBreak':
        return { icon: Coffee, color: 'text-blue-500', bgColor: 'bg-blue-50', label: 'Pausa Longa' };
      default:
        return { icon: Timer, color: 'text-gray-500', bgColor: 'bg-gray-50', label: 'Timer' };
    }
  };

  const currentSessionInfo = currentSession 
    ? getSessionTypeInfo(currentSession.type)
    : getSessionTypeInfo('work');

  const handleStartWork = () => {
    startSession('work', selectedTodoId);
  };

  const handleStartShortBreak = () => {
    startSession('shortBreak');
  };

  const handleStartLongBreak = () => {
    startSession('longBreak');
  };

  const handleSessionComplete = () => {
    if (onSessionComplete && currentSession) {
      onSessionComplete(currentSession.type, currentSession.todoId);
    }
  };

  React.useEffect(() => {
    if (!isActive && timeRemaining === 0) {
      handleSessionComplete();
    }
  }, [isActive, timeRemaining]);

  useEffect(() => {
    // Move focus to the most relevant control when session state changes
    if (isActive) {
      pauseBtnRef.current?.focus();
    } else if (!isActive && !isPaused) {
      startWorkBtnRef.current?.focus();
    }
  }, [isActive, isPaused]);

  // Live region for session changes
  const liveAnnouncement = currentSession
    ? `Sessão ativa: ${currentSession.type === 'work' ? 'Trabalho' : currentSession.type === 'shortBreak' ? 'Pausa Curta' : 'Pausa Longa'}. Tempo restante ${formatTime(timeRemaining)}.`
    : 'Nenhuma sessão ativa.';

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 mb-6" aria-label="Pomodoro Timer" aria-describedby="pomodoro-desc">
      <div id="pomodoro-desc" className="sr-only">Controle de ciclos Pomodoro com botões de iniciar, pausar e parar.</div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Timer className="w-6 h-6 text-purple-600" aria-hidden="true" />
          <h2 className="text-xl font-bold text-gray-800" id="pomodoro-title">Pomodoro Timer</h2>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowStats(true)}
            className="p-2 text-gray-600 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-purple-400"
            title="Estatísticas"
            aria-label="Abrir estatísticas"
          >
            <BarChart3 className="w-5 h-5" aria-hidden="true" />
          </button>
          <button
            onClick={() => setShowSettings(true)}
            className="p-2 text-gray-600 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-purple-400"
            title="Configurações"
            aria-label="Abrir configurações"
          >
            <Settings className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Live region for announcements */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">{liveAnnouncement}</div>

      {/* Timer Display */}
      <div className={`text-center p-8 rounded-xl ${currentSessionInfo.bgColor} mb-6`} aria-labelledby="pomodoro-title" role="group">
        <div className="flex items-center justify-center gap-3 mb-4">
          <currentSessionInfo.icon className={`w-8 h-8 ${currentSessionInfo.color}`} aria-hidden="true" />
          <h3 className={`text-2xl font-bold ${currentSessionInfo.color}`}>
            {currentSessionInfo.label}
          </h3>
        </div>
        
        <div className="text-6xl font-mono font-bold text-gray-800 mb-4" role="timer" aria-live="polite" aria-atomic="true">
          {formatTime(timeRemaining)}
        </div>

        {/* Progress Bar */}
        {isActive && (
          <div className="w-full bg-gray-200 rounded-full h-3 mb-4" role="progressbar" aria-valuemin={0} aria-valuemax={currentSession ? currentSession.duration * 60 : 0} aria-valuenow={currentSession ? (currentSession.duration * 60 - timeRemaining) : 0} aria-label="Progresso da sessão">
            <div
              className={`h-3 rounded-full transition-all duration-1000 ${
                currentSession?.type === 'work' 
                  ? 'bg-red-500' 
                  : currentSession?.type === 'shortBreak'
                    ? 'bg-green-500'
                    : 'bg-blue-500'
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
        )}

        {/* Session Counter */}
        <div className="text-sm text-gray-600">
          Sessões completadas hoje: <span className="font-semibold">{completedSessions}</span>
        </div>
      </div>

      {/* Control Buttons */}
      <div className="grid grid-cols-2 gap-3 mb-4" role="group" aria-label="Controles do timer">
        {!isActive ? (
          <>
            <button
              ref={startWorkBtnRef}
              onClick={handleStartWork}
              className="flex items-center justify-center gap-2 bg-red-500 hover:bg-red-600 text-white px-4 py-3 rounded-lg font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-red-400"
              aria-label={`Iniciar trabalho de ${settings.workDuration} minutos`}
            >
              <Brain className="w-5 h-5" aria-hidden="true" />
              Trabalho ({settings.workDuration}min)
            </button>
            <button
              onClick={handleStartShortBreak}
              className="flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white px-4 py-3 rounded-lg font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-green-400"
              aria-label={`Iniciar pausa curta de ${settings.shortBreakDuration} minutos`}
            >
              <Coffee className="w-5 h-5" aria-hidden="true" />
              Pausa ({settings.shortBreakDuration}min)
            </button>
          </>
        ) : (
          <>
            <button
              ref={pauseBtnRef}
              onClick={pauseSession}
              className={`flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-semibold transition-colors focus:outline-none focus:ring-2 ${
                isPaused
                  ? 'bg-green-500 hover:bg-green-600 text-white focus:ring-green-400'
                  : 'bg-yellow-500 hover:bg-yellow-600 text-white focus:ring-yellow-400'
              }`}
              aria-label={isPaused ? 'Continuar sessão' : 'Pausar sessão'}
              aria-pressed={isPaused}
            >
              {isPaused ? <Play className="w-5 h-5" aria-hidden="true" /> : <Pause className="w-5 h-5" aria-hidden="true" />}
              {isPaused ? 'Continuar' : 'Pausar'}
            </button>
            <button
              ref={stopBtnRef}
              onClick={stopSession}
              className="flex items-center justify-center gap-2 bg-gray-500 hover:bg-gray-600 text-white px-4 py-3 rounded-lg font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-gray-400"
              aria-label="Parar sessão"
            >
              <Square className="w-5 h-5" aria-hidden="true" />
              Parar
            </button>
          </>
        )}
      </div>

      {/* Long Break Button */}
      {!isActive && (
        <button
          onClick={handleStartLongBreak}
          className="w-full flex items-center justify-center gap-2 bg-blue-500 hover:bg-blue-600 text-white px-4 py-3 rounded-lg font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-blue-400"
          aria-label={`Iniciar pausa longa de ${settings.longBreakDuration} minutos`}
        >
          <Coffee className="w-5 h-5" aria-hidden="true" />
          Pausa Longa ({settings.longBreakDuration}min)
        </button>
      )}

      {/* Selected Todo Info */}
      {selectedTodoId && (
        <div className="mt-4 p-3 bg-purple-50 rounded-lg" role="note" aria-label="Tarefa selecionada para o Pomodoro">
          <p className="text-sm text-purple-700">
            <span className="font-semibold">Trabalhando em:</span> Tarefa selecionada
          </p>
        </div>
      )}

      {/* Settings Modal */}
      {showSettings && (
        <PomodoroSettings
          settings={settings}
          onSave={updateSettings}
          onClose={() => setShowSettings(false)}
        />
      )}

      {/* Stats Modal */}
      {showStats && (
        <PomodoroStats
          stats={getStats()}
          onClose={() => setShowStats(false)}
        />
      )}
    </div>
  );
}