/**
 * Filter buttons component for todo list
 */
import React from 'react';
import { Button } from './ui/button';
import { FilterType } from '../types/todo';

interface TodoFiltersProps {
  currentFilter: FilterType;
  onFilterChange: (filter: FilterType) => void;
  counts: {
    all: number;
    pending: number;
    completed: number;
  };
}

export default function TodoFilters({ currentFilter, onFilterChange, counts }: TodoFiltersProps) {
  const filters: { key: FilterType; label: string; count: number }[] = [
    { key: 'all', label: 'Todas', count: counts.all },
    { key: 'pending', label: 'Pendentes', count: counts.pending },
    { key: 'completed', label: 'Concluídas', count: counts.completed },
  ];

  return (
    <div className="flex gap-2 mb-6">
      {filters.map(({ key, label, count }) => (
        <Button
          key={key}
          variant={currentFilter === key ? "default" : "outline"}
          onClick={() => onFilterChange(key)}
          className={`
            transition-all duration-200
            ${currentFilter === key 
              ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-md' 
              : 'hover:bg-gray-50 hover:border-gray-300'
            }
          `}
        >
          {label} ({count})
        </Button>
      ))}
    </div>
  );
}