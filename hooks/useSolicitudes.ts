'use client';

import { useState, useCallback } from 'react';
import { Solicitud, CreateSolicitudData, ValidarSolicitudData } from '@/types/solicitud';
import { ApiResponse, PaginatedResponse } from '@/types/api';
import { apiClient } from '@/lib/api';
import { API_ENDPOINTS } from '@/lib/constants';

export function useSolicitudes() {
  const [solicitudes, setSolicitudes] = useState<Solicitud[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSolicitudes = useCallback(async (params?: any) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient.get<any>(
        API_ENDPOINTS.SOLICITUDES.BASE,
        params
      );
      // El backend devuelve { success: true, data: [...], pagination: {...} }
      if (response.success && Array.isArray(response.data)) {
        setSolicitudes(response.data);
      } else if (response.success && response.data) {
        setSolicitudes([response.data]);
      }
      return response;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error al cargar solicitudes';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createSolicitud = useCallback(async (data: CreateSolicitudData) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient.post<ApiResponse<Solicitud>>(
        API_ENDPOINTS.SOLICITUDES.BASE,
        data
      );
      return response.data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error al crear solicitud';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateSolicitud = useCallback(async (id: string, data: Partial<CreateSolicitudData>) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient.put<ApiResponse<Solicitud>>(
        API_ENDPOINTS.SOLICITUDES.BY_ID(id),
        data
      );
      return response.data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error al actualizar solicitud';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const validarSolicitud = useCallback(async (id: string, data: ValidarSolicitudData) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient.post<ApiResponse<Solicitud>>(
        API_ENDPOINTS.SOLICITUDES.VALIDAR(id),
        data
      );
      return response.data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error al validar solicitud';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const deleteSolicitud = useCallback(async (id: string) => {
    try {
      setIsLoading(true);
      setError(null);
      await apiClient.delete(API_ENDPOINTS.SOLICITUDES.BY_ID(id));
      setSolicitudes(prev => prev.filter(s => s._id !== id));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error al eliminar solicitud';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    solicitudes,
    isLoading,
    error,
    fetchSolicitudes,
    createSolicitud,
    updateSolicitud,
    validarSolicitud,
    deleteSolicitud,
  };
}
