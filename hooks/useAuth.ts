'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { User, LoginCredentials, AuthResponse } from '@/types/auth';
import { apiClient } from '@/lib/api';
import { API_ENDPOINTS, RUTAS_POR_ROL } from '@/lib/constants';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const router = useRouter();

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        apiClient.setAuthToken(token);
        const userData = JSON.parse(localStorage.getItem('user') || 'null');
        if (userData) {
          setUser(userData);
          setIsAuthenticated(true);
        }
      }
    } catch (error) {
      console.error('Error checking auth:', error);
      logout();
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (credentials: LoginCredentials) => {
    try {
      setIsLoading(true);
      const response = await apiClient.post<AuthResponse>(
        API_ENDPOINTS.AUTH.LOGIN,
        credentials
      );

      // El backend retorna { success: true, data: { token, user } }
      // Extraer de response.data si existe, sino usar response directamente
      const responseData = (response as any).data || response;
      const { user, token } = responseData;

      if (!token || !user) {
        throw new Error('Respuesta de login inválida');
      }

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      apiClient.setAuthToken(token);

      setUser(user);
      setIsAuthenticated(true);

      // Redirigir según el rol
      const dashboardRoute = RUTAS_POR_ROL[user.rol];
      router.push(dashboardRoute);

      return { success: true };
    } catch (error) {
      console.error('Login error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Error al iniciar sesión'
      };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    apiClient.clearAuthToken();
    setUser(null);
    setIsAuthenticated(false);
    router.push('/login');
  };

  const updateUser = (userData: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...userData };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
    }
  };

  return {
    user,
    isLoading,
    isAuthenticated,
    login,
    logout,
    updateUser,
  };
}
