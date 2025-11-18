'use client';

import { useState, useCallback } from 'react';
import { Empresa, CreateEmpresaData } from '@/types/empresa';
import { ApiResponse } from '@/types/api';
import { apiClient } from '@/lib/api';
import { API_ENDPOINTS } from '@/lib/constants';

export function useEmpresas() {
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchEmpresas = useCallback(async (params?: any) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient.get<any>(
        API_ENDPOINTS.EMPRESAS.BASE,
        params
      );
      if (response.success && Array.isArray(response.data)) {
        setEmpresas(response.data);
      }
      return response;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error al cargar empresas';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createEmpresa = useCallback(async (data: CreateEmpresaData) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient.post<ApiResponse<Empresa>>(
        API_ENDPOINTS.EMPRESAS.BASE,
        data
      );
      return response.data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error al crear empresa';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const validarRuc = useCallback(async (ruc: string) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient.post<any>(
        `${API_ENDPOINTS.EMPRESAS.BASE}/validar-ruc`,
        { ruc }
      );
      return response.data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error al validar RUC';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    empresas,
    isLoading,
    error,
    fetchEmpresas,
    createEmpresa,
    validarRuc,
  };
}
