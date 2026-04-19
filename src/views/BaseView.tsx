/**
 * Base View component for MVC pattern
 * Provides common functionality for all views
 */
import React, { useState, useCallback } from 'react';
import { Alert, AlertDescription } from '../components/ui/alert';
import { Loader2 } from 'lucide-react';

export interface BaseViewProps {
  className?: string;
  children?: React.ReactNode;
}

export interface ViewState {
  loading: boolean;
  error: string | null;
  success: string | null;
}

export const useViewState = () => {
  const [state, setState] = useState<ViewState>({
    loading: false,
    error: null,
    success: null
  });

  const setLoading = useCallback((loading: boolean) => {
    setState(prev => ({ ...prev, loading }));
  }, []);

  const setError = useCallback((error: string | null) => {
    setState(prev => ({ ...prev, error, success: null }));
  }, []);

  const setSuccess = useCallback((success: string | null) => {
    setState(prev => ({ ...prev, success, error: null }));
  }, []);

  const clearMessages = useCallback(() => {
    setState(prev => ({ ...prev, error: null, success: null }));
  }, []);

  const reset = useCallback(() => {
    setState({ loading: false, error: null, success: null });
  }, []);

  return {
    ...state,
    setLoading,
    setError,
    setSuccess,
    clearMessages,
    reset
  };
};

export const BaseView: React.FC<BaseViewProps> = ({ 
  className = '', 
  children 
}) => {
  return (
    <div className={`base-view ${className}`}>
      {children}
    </div>
  );
};

export const LoadingSpinner: React.FC<{ 
  size?: 'sm' | 'md' | 'lg';
  text?: string;
}> = ({ 
  size = 'md', 
  text = 'Carregando...' 
}) => {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-8 w-8'
  };

  return (
    <div className="flex items-center justify-center space-x-2">
      <Loader2 className={`animate-spin ${sizeClasses[size]}`} />
      {text && <span className="text-sm text-gray-600">{text}</span>}
    </div>
  );
};

export const ErrorMessage: React.FC<{ 
  message: string;
  onDismiss?: () => void;
}> = ({ message, onDismiss }) => {
  return (
    <Alert variant="destructive" className="mb-4">
      <AlertDescription className="flex items-center justify-between">
        <span>{message}</span>
        {onDismiss && (
          <button
            onClick={onDismiss}
            className="ml-2 text-red-600 hover:text-red-800"
            aria-label="Dismiss error"
          >
            ×
          </button>
        )}
      </AlertDescription>
    </Alert>
  );
};

export const SuccessMessage: React.FC<{ 
  message: string;
  onDismiss?: () => void;
}> = ({ message, onDismiss }) => {
  return (
    <Alert className="mb-4 border-green-200 bg-green-50">
      <AlertDescription className="flex items-center justify-between text-green-800">
        <span>{message}</span>
        {onDismiss && (
          <button
            onClick={onDismiss}
            className="ml-2 text-green-600 hover:text-green-800"
            aria-label="Dismiss success message"
          >
            ×
          </button>
        )}
      </AlertDescription>
    </Alert>
  );
};

export const ViewContainer: React.FC<{
  title?: string;
  subtitle?: string;
  loading?: boolean;
  error?: string | null;
  success?: string | null;
  onErrorDismiss?: () => void;
  onSuccessDismiss?: () => void;
  children: React.ReactNode;
  className?: string;
}> = ({
  title,
  subtitle,
  loading = false,
  error,
  success,
  onErrorDismiss,
  onSuccessDismiss,
  children,
  className = ''
}) => {
  return (
    <BaseView className={className}>
      {title && (
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
          {subtitle && (
            <p className="mt-1 text-sm text-gray-600">{subtitle}</p>
          )}
        </div>
      )}

      {error && (
        <ErrorMessage 
          message={error} 
          onDismiss={onErrorDismiss}
        />
      )}

      {success && (
        <SuccessMessage 
          message={success} 
          onDismiss={onSuccessDismiss}
        />
      )}

      {loading ? (
        <div className="flex justify-center py-8">
          <LoadingSpinner size="lg" />
        </div>
      ) : (
        children
      )}
    </BaseView>
  );
};

export const EmptyState: React.FC<{
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => {
  return (
    <div className="text-center py-12">
      {icon && (
        <div className="mx-auto h-12 w-12 text-gray-400 mb-4">
          {icon}
        </div>
      )}
      <h3 className="text-lg font-medium text-gray-900 mb-2">{title}</h3>
      {description && (
        <p className="text-gray-600 mb-4">{description}</p>
      )}
      {action && action}
    </div>
  );
};

export const ConfirmDialog: React.FC<{
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
  variant?: 'default' | 'destructive';
}> = ({
  isOpen,
  title,
  message,
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  onConfirm,
  onCancel,
  variant = 'default'
}) => {
  if (!isOpen) return null;

  const confirmButtonClass = variant === 'destructive' 
    ? 'bg-red-600 hover:bg-red-700 text-white'
    : 'bg-blue-600 hover:bg-blue-700 text-white';

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <h3 className="text-lg font-medium text-gray-900 mb-2">{title}</h3>
        <p className="text-gray-600 mb-6">{message}</p>
        <div className="flex space-x-3 justify-end">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            className={`px-4 py-2 rounded-md ${confirmButtonClass}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};