/**
 * Login form component
 */
import React, { useState } from 'react';
import { LogIn, Mail, Lock, User } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { useAuth } from '../contexts/AuthContext';
import { LoginCredentials, RegisterData } from '../types/auth';

export default function LoginForm() {
  const { login, register, checkPasswordStrength, isLoading } = useAuth();
  const [loginData, setLoginData] = useState<LoginCredentials>({
    email: '',
    password: '',
    rememberMe: false,
  });
  const [registerData, setRegisterData] = useState<RegisterData>({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState<{ isValid: boolean; score: number; errors: string[] } | null>(null);

  /**
   * Handle login submission
   */
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage(null);
    
    try {
      const result = await login(loginData);
      setMessage({ text: result.message, type: result.success ? 'success' : 'error' });
      
      if (result.success) {
        // Clear form on success
        setLoginData({ email: '', password: '', rememberMe: false });
      }
    } catch (error) {
      setMessage({ text: 'Login failed. Please try again.', type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * Handle registration submission
   */
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage(null);

    // Validate password confirmation
    if (registerData.password !== registerData.confirmPassword) {
      setMessage({ text: 'Passwords do not match', type: 'error' });
      setIsSubmitting(false);
      return;
    }

    // Check password strength
    const strength = checkPasswordStrength(registerData.password);
    if (!strength.isValid) {
      setMessage({ text: `Password requirements: ${strength.errors.join(', ')}`, type: 'error' });
      setIsSubmitting(false);
      return;
    }
    
    try {
      const result = await register(registerData);
      setMessage({ text: result.message, type: result.success ? 'success' : 'error' });
      
      if (result.success) {
        // Clear form on success
        setRegisterData({ username: '', email: '', password: '', confirmPassword: '' });
        setPasswordStrength(null);
      }
    } catch (error) {
      setMessage({ text: 'Registration failed. Please try again.', type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * Handle password change for strength checking
   */
  const handlePasswordChange = (password: string) => {
    setRegisterData({ ...registerData, password });
    
    if (password.length > 0) {
      const strength = checkPasswordStrength(password);
      setPasswordStrength(strength);
    } else {
      setPasswordStrength(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="inline-flex items-center gap-3 p-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl mb-4">
            <LogIn className="w-8 h-8 text-white" />
            <CardTitle className="text-2xl font-bold text-white">
              Sistema de Tarefas
            </CardTitle>
          </div>
          <p className="text-gray-600">
            Entre ou cadastre-se para gerenciar suas tarefas
          </p>
        </CardHeader>
        
        <CardContent>
          {message && (
            <div className={`mb-4 p-3 rounded-lg text-sm ${
              message.type === 'success' 
                ? 'bg-green-100 text-green-700 border border-green-200' 
                : 'bg-red-100 text-red-700 border border-red-200'
            }`}>
              {message.text}
            </div>
          )}

          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="login">Entrar</TabsTrigger>
              <TabsTrigger value="register">Cadastrar</TabsTrigger>
            </TabsList>
            
            <TabsContent value="login">
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    type="email"
                    placeholder="Email"
                    value={loginData.email}
                    onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                    className="pl-10"
                    required
                  />
                </div>
                
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    type="password"
                    placeholder="Senha"
                    value={loginData.password}
                    onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                    className="pl-10"
                    required
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="rememberMe"
                    checked={loginData.rememberMe}
                    onChange={(e) => setLoginData({ ...loginData, rememberMe: e.target.checked })}
                    className="rounded border-gray-300"
                  />
                  <label htmlFor="rememberMe" className="text-sm text-gray-600">
                    Lembrar de mim
                  </label>
                </div>
                
                <Button 
                  type="submit" 
                  disabled={isSubmitting || isLoading}
                  className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:opacity-50"
                >
                  {isSubmitting ? 'Entrando...' : 'Entrar'}
                </Button>
              </form>
            </TabsContent>
            
            <TabsContent value="register">
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    type="text"
                    placeholder="Nome de usuário"
                    value={registerData.username}
                    onChange={(e) => setRegisterData({ ...registerData, username: e.target.value })}
                    className="pl-10"
                    required
                  />
                </div>
                
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    type="email"
                    placeholder="Email"
                    value={registerData.email}
                    onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })}
                    className="pl-10"
                    required
                  />
                </div>
                
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    type="password"
                    placeholder="Senha"
                    value={registerData.password}
                    onChange={(e) => handlePasswordChange(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>

                {passwordStrength && (
                  <div className="text-xs space-y-2">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">Força da senha:</span>
                        <span className={`text-xs font-medium ${
                          passwordStrength.score === 0 ? 'text-red-600' :
                          passwordStrength.score === 1 ? 'text-red-500' :
                          passwordStrength.score === 2 ? 'text-orange-500' :
                          passwordStrength.score === 3 ? 'text-yellow-500' : 'text-green-500'
                        }`}>
                          {passwordStrength.score === 0 ? 'Muito Fraca' :
                           passwordStrength.score === 1 ? 'Fraca' :
                           passwordStrength.score === 2 ? 'Regular' :
                           passwordStrength.score === 3 ? 'Boa' : 'Forte'}
                        </span>
                      </div>
                      <div className="flex-1 bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full transition-all duration-300 ${
                            passwordStrength.score === 0 ? 'bg-red-600' :
                            passwordStrength.score === 1 ? 'bg-red-500' :
                            passwordStrength.score === 2 ? 'bg-orange-500' :
                            passwordStrength.score === 3 ? 'bg-yellow-500' : 'bg-green-500'
                          }`}
                          style={{ width: `${Math.max((passwordStrength.score / 4) * 100, 10)}%` }}
                        />
                      </div>
                    </div>
                    {passwordStrength.errors.length > 0 && (
                      <div className="bg-red-50 border border-red-200 rounded-md p-2">
                        <p className="text-red-700 text-xs font-medium mb-1">Requisitos pendentes:</p>
                        <ul className="text-red-600 text-xs space-y-0.5">
                          {passwordStrength.errors.map((error, index) => (
                            <li key={index} className="flex items-start gap-1">
                              <span className="text-red-500 mt-0.5">•</span>
                              <span>{error}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    type="password"
                    placeholder="Confirmar senha"
                    value={registerData.confirmPassword}
                    onChange={(e) => setRegisterData({ ...registerData, confirmPassword: e.target.value })}
                    className="pl-10"
                    required
                  />
                </div>
                
                <Button 
                  type="submit" 
                  disabled={isSubmitting || isLoading}
                  className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:opacity-50"
                >
                  {isSubmitting ? 'Cadastrando...' : 'Cadastrar'}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}