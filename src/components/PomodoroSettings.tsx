/**
 * Pomodoro Settings Modal Component
 */
import React, { useState } from 'react';
import { X, Save, RotateCcw } from 'lucide-react';
import { PomodoroSettings as PomodoroSettingsType, DEFAULT_POMODORO_SETTINGS } from '../types/pomodoro';

interface PomodoroSettingsProps {
  settings: PomodoroSettingsType;
  onSave: (settings: PomodoroSettingsType) => void;
  onClose: () => void;
}

export default function PomodoroSettings({ settings, onSave, onClose }: PomodoroSettingsProps) {
  const [formData, setFormData] = useState<PomodoroSettingsType>(settings);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  const handleReset = () => {
    setFormData(DEFAULT_POMODORO_SETTINGS);
  };

  const handleChange = (field: keyof PomodoroSettingsType, value: number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md mx-4">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-800">Configurações do Pomodoro</h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Work Duration */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Duração do Trabalho (minutos)
            </label>
            <div className="relative">
              <input
                type="number"
                min="1"
                max="60"
                value={formData.workDuration}
                onChange={(e) => handleChange('workDuration', parseInt(e.target.value) || 25)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
              <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                <span className="text-gray-500 text-sm">min</span>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Recomendado: 25 minutos (técnica Pomodoro tradicional)
            </p>
          </div>

          {/* Short Break Duration */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Duração da Pausa Curta (minutos)
            </label>
            <div className="relative">
              <input
                type="number"
                min="1"
                max="30"
                value={formData.shortBreakDuration}
                onChange={(e) => handleChange('shortBreakDuration', parseInt(e.target.value) || 5)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
              <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                <span className="text-gray-500 text-sm">min</span>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Recomendado: 5 minutos para relaxar entre sessões
            </p>
          </div>

          {/* Long Break Duration */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Duração da Pausa Longa (minutos)
            </label>
            <div className="relative">
              <input
                type="number"
                min="10"
                max="60"
                value={formData.longBreakDuration}
                onChange={(e) => handleChange('longBreakDuration', parseInt(e.target.value) || 15)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
              <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                <span className="text-gray-500 text-sm">min</span>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Recomendado: 15-30 minutos para descanso prolongado
            </p>
          </div>

          {/* Sessions Until Long Break */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sessões até Pausa Longa
            </label>
            <input
              type="number"
              min="2"
              max="8"
              value={formData.sessionsUntilLongBreak}
              onChange={(e) => handleChange('sessionsUntilLongBreak', parseInt(e.target.value) || 4)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
            <p className="text-xs text-gray-500 mt-1">
              Quantas sessões de trabalho antes de uma pausa longa
            </p>
          </div>

          {/* Preview */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-sm font-medium text-gray-700 mb-2">Resumo da Configuração:</h3>
            <div className="text-sm text-gray-600 space-y-1">
              <div>• Trabalho: {formData.workDuration} minutos</div>
              <div>• Pausa curta: {formData.shortBreakDuration} minutos</div>
              <div>• Pausa longa: {formData.longBreakDuration} minutos (a cada {formData.sessionsUntilLongBreak} sessões)</div>
              <div className="pt-2 border-t border-gray-200 mt-2">
                <strong>Ciclo completo: {(formData.workDuration * formData.sessionsUntilLongBreak) + (formData.shortBreakDuration * (formData.sessionsUntilLongBreak - 1)) + formData.longBreakDuration} minutos</strong>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center justify-center gap-2 px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Restaurar Padrão
            </button>
            <button
              type="submit"
              className="flex-1 flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
            >
              <Save className="w-4 h-4" />
              Salvar Configurações
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}