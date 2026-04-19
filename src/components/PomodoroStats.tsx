/**
 * Pomodoro Statistics Modal Component
 */
import React from 'react';
import { X, Clock, Target, TrendingUp, Calendar, Award, BarChart3 } from 'lucide-react';
import { PomodoroStats as PomodoroStatsType } from '../types/pomodoro';

interface PomodoroStatsProps {
  stats: PomodoroStatsType;
  onClose: () => void;
}

export default function PomodoroStats({ stats, onClose }: PomodoroStatsProps) {
  const formatTime = (minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    
    if (hours > 0) {
      return `${hours}h ${remainingMinutes}min`;
    }
    return `${remainingMinutes}min`;
  };

  const getProductivityLevel = (): { level: string; color: string; description: string } => {
    if (stats.completedToday >= 8) {
      return {
        level: 'Excelente',
        color: 'text-green-600 bg-green-100',
        description: 'Você está tendo um dia muito produtivo!'
      };
    } else if (stats.completedToday >= 4) {
      return {
        level: 'Bom',
        color: 'text-blue-600 bg-blue-100',
        description: 'Bom ritmo de trabalho hoje!'
      };
    } else if (stats.completedToday >= 2) {
      return {
        level: 'Moderado',
        color: 'text-yellow-600 bg-yellow-100',
        description: 'Continue assim, você pode fazer mais!'
      };
    } else {
      return {
        level: 'Baixo',
        color: 'text-red-600 bg-red-100',
        description: 'Que tal começar uma sessão de trabalho?'
      };
    }
  };

  const productivity = getProductivityLevel();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <BarChart3 className="w-6 h-6 text-purple-600" />
            <h2 className="text-xl font-bold text-gray-800">Estatísticas do Pomodoro</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Productivity Level */}
        <div className={`rounded-xl p-4 mb-6 ${productivity.color.split(' ')[1]}`}>
          <div className="flex items-center gap-3 mb-2">
            <Award className={`w-6 h-6 ${productivity.color.split(' ')[0]}`} />
            <h3 className={`text-lg font-bold ${productivity.color.split(' ')[0]}`}>
              Produtividade: {productivity.level}
            </h3>
          </div>
          <p className={`${productivity.color.split(' ')[0]} opacity-80`}>
            {productivity.description}
          </p>
        </div>

        {/* Main Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-xl p-4 text-center">
            <Target className="w-8 h-8 text-red-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-red-700">{stats.totalSessions}</div>
            <div className="text-sm text-red-600">Sessões Totais</div>
          </div>

          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4 text-center">
            <Clock className="w-8 h-8 text-blue-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-blue-700">{formatTime(stats.totalWorkTime)}</div>
            <div className="text-sm text-blue-600">Tempo Trabalhado</div>
          </div>

          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-4 text-center">
            <Calendar className="w-8 h-8 text-green-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-green-700">{stats.completedToday}</div>
            <div className="text-sm text-green-600">Hoje</div>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-4 text-center">
            <TrendingUp className="w-8 h-8 text-purple-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-purple-700">{stats.streak}</div>
            <div className="text-sm text-purple-600">Sequência (dias)</div>
          </div>
        </div>

        {/* Detailed Stats */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Estatísticas Detalhadas</h3>
          
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="font-medium text-gray-700 mb-2">Tempo de Trabalho</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total:</span>
                    <span className="font-semibold">{formatTime(stats.totalWorkTime)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Média por dia:</span>
                    <span className="font-semibold">
                      {formatTime(Math.round(stats.averageSessionsPerDay * 25))}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-medium text-gray-700 mb-2">Tempo de Descanso</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total:</span>
                    <span className="font-semibold">{formatTime(stats.totalBreakTime)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Proporção:</span>
                    <span className="font-semibold">
                      {stats.totalWorkTime > 0 
                        ? `${Math.round((stats.totalBreakTime / stats.totalWorkTime) * 100)}%`
                        : '0%'
                      }
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Progress Bars */}
          <div className="bg-gray-50 rounded-xl p-4">
            <h4 className="font-medium text-gray-700 mb-4">Progresso de Hoje</h4>
            
            {/* Daily Goal Progress */}
            <div className="mb-4">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-600">Meta diária (8 sessões)</span>
                <span className="font-semibold">{stats.completedToday}/8</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-gradient-to-r from-purple-500 to-purple-600 h-3 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min((stats.completedToday / 8) * 100, 100)}%` }}
                />
              </div>
            </div>

            {/* Work/Break Balance */}
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-600">Equilíbrio Trabalho/Descanso</span>
                <span className="font-semibold">
                  {stats.totalWorkTime > 0 && stats.totalBreakTime > 0
                    ? `${Math.round(stats.totalWorkTime / (stats.totalWorkTime + stats.totalBreakTime) * 100)}% / ${Math.round(stats.totalBreakTime / (stats.totalWorkTime + stats.totalBreakTime) * 100)}%`
                    : 'N/A'
                  }
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3 flex overflow-hidden">
                <div
                  className="bg-red-500 h-3 transition-all duration-500"
                  style={{ 
                    width: stats.totalWorkTime > 0 
                      ? `${(stats.totalWorkTime / (stats.totalWorkTime + stats.totalBreakTime)) * 100}%`
                      : '0%'
                  }}
                />
                <div
                  className="bg-green-500 h-3 transition-all duration-500"
                  style={{ 
                    width: stats.totalBreakTime > 0 
                      ? `${(stats.totalBreakTime / (stats.totalWorkTime + stats.totalBreakTime)) * 100}%`
                      : '0%'
                  }}
                />
              </div>
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>Trabalho</span>
                <span>Descanso</span>
              </div>
            </div>
          </div>

          {/* Achievements */}
          {stats.totalSessions > 0 && (
            <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl p-4">
              <h4 className="font-medium text-gray-700 mb-3">🏆 Conquistas</h4>
              <div className="space-y-2">
                {stats.totalSessions >= 1 && (
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-yellow-600">🥉</span>
                    <span>Primeira sessão completada!</span>
                  </div>
                )}
                {stats.totalSessions >= 10 && (
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-gray-400">🥈</span>
                    <span>10 sessões completadas!</span>
                  </div>
                )}
                {stats.totalSessions >= 50 && (
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-yellow-500">🥇</span>
                    <span>50 sessões completadas!</span>
                  </div>
                )}
                {stats.streak >= 7 && (
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-purple-600">🔥</span>
                    <span>Sequência de 7 dias!</span>
                  </div>
                )}
                {stats.completedToday >= 8 && (
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-green-600">⭐</span>
                    <span>Meta diária alcançada!</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Close Button */}
        <div className="mt-6 pt-4 border-t border-gray-200">
          <button
            onClick={onClose}
            className="w-full bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}