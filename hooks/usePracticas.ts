'use client';

import { useState, useCallback } from 'react';
import { Practica, CreateSeguimientoData, CreateEvaluacionData, EmitirResolucionData } from '@/types/practica';
import { ApiResponse, PaginatedResponse } from '@/types/api';
import { apiClient } from '@/lib/api';
import { API_ENDPOINTS } from '@/lib/constants';

export function usePracticas() {
  const [practicas, setPracticas] = useState<Practica[]>([]);
  const [currentPractica, setCurrentPractica] = useState<Practica | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPracticas = useCallback(async (params?: any) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient.get<ApiResponse<PaginatedResponse<Practica>>>(
        API_ENDPOINTS.PRACTICAS.BASE,
        { ...params }
      );
      setPracticas(response.data.data);
      return response.data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error al cargar prácticas';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchPractica = useCallback(async (id: string) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient.get<ApiResponse<Practica>>(
        API_ENDPOINTS.PRACTICAS.GET(id)
      );
      setCurrentPractica(response.data);
      return response.data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error al cargar práctica';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createSeguimiento = useCallback(async (practicaId: string, data: CreateSeguimientoData) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient.post<ApiResponse<Practica>>(
        API_ENDPOINTS.PRACTICAS.SEGUIMIENTO(practicaId),
        data
      );
      setCurrentPractica(response.data);
      return response.data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error al crear seguimiento';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createEvaluacion = useCallback(async (practicaId: string, data: CreateEvaluacionData) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient.post<ApiResponse<Practica>>(
        API_ENDPOINTS.PRACTICAS.EVALUACION(practicaId),
        data
      );
      setCurrentPractica(response.data);
      return response.data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error al crear evaluación';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const emitirResolucion = useCallback(async (practicaId: string, data: EmitirResolucionData) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient.post<ApiResponse<Practica>>(
        API_ENDPOINTS.PRACTICAS.UPDATE(practicaId),
        data
      );
      setCurrentPractica(response.data);
      return response.data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error al emitir resolución';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    practicas,
    currentPractica,
    isLoading,
    error,
    fetchPracticas,
    fetchPractica,
    createSeguimiento,
    createEvaluacion,
    emitirResolucion,
  };
}
