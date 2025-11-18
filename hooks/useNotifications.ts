'use client';

import { useState, useEffect, useCallback } from 'react';
import { apiClient } from '@/lib/api';
import { API_ENDPOINTS } from '@/lib/constants';
import type {
  Notification,
  NotificationsResponse,
  UnreadCountResponse,
  GetNotificationsParams,
} from '@/types/notification';

export function useNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    pages: 0,
  });

  /**
   * Obtiene las notificaciones del usuario
   */
  const fetchNotifications = useCallback(async (params: GetNotificationsParams = {}) => {
    try {
      setIsLoading(true);
      setError(null);

      const queryParams = new URLSearchParams();
      if (params.page) queryParams.set('page', params.page.toString());
      if (params.limit) queryParams.set('limit', params.limit.toString());
      if (params.leida !== undefined) queryParams.set('leida', params.leida.toString());

      const url = `${API_ENDPOINTS.NOTIFICATIONS.BASE}?${queryParams.toString()}`;
      const response = await apiClient.get<NotificationsResponse>(url);

      if (response.success) {
        setNotifications(response.data);
        setPagination(response.pagination);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al cargar notificaciones';
      setError(errorMessage);
      console.error('Error fetching notifications:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Obtiene el conteo de notificaciones no leídas
   */
  const fetchUnreadCount = useCallback(async () => {
    try {
      const response = await apiClient.get<UnreadCountResponse>(
        API_ENDPOINTS.NOTIFICATIONS.UNREAD_COUNT
      );

      if (response.success) {
        setUnreadCount(response.data.count);
      }
    } catch (err) {
      console.error('Error fetching unread count:', err);
    }
  }, []);

  /**
   * Marca una notificación como leída
   */
  const markAsRead = useCallback(async (notificationId: string) => {
    try {
      await apiClient.patch(API_ENDPOINTS.NOTIFICATIONS.MARK_AS_READ(notificationId));

      // Actualizar localmente
      setNotifications((prev) =>
        prev.map((notif) =>
          notif._id === notificationId
            ? { ...notif, leida: true, fecha_lectura: new Date().toISOString() }
            : notif
        )
      );

      // Actualizar contador
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.error('Error marking notification as read:', err);
      throw err;
    }
  }, []);

  /**
   * Marca todas las notificaciones como leídas
   */
  const markAllAsRead = useCallback(async () => {
    try {
      await apiClient.patch(API_ENDPOINTS.NOTIFICATIONS.MARK_ALL_AS_READ);

      // Actualizar localmente
      setNotifications((prev) =>
        prev.map((notif) => ({
          ...notif,
          leida: true,
          fecha_lectura: new Date().toISOString(),
        }))
      );

      // Resetear contador
      setUnreadCount(0);
    } catch (err) {
      console.error('Error marking all as read:', err);
      throw err;
    }
  }, []);

  /**
   * Elimina una notificación
   */
  const deleteNotification = useCallback(async (notificationId: string) => {
    try {
      await apiClient.delete(API_ENDPOINTS.NOTIFICATIONS.DELETE(notificationId));

      // Remover localmente
      setNotifications((prev) => prev.filter((notif) => notif._id !== notificationId));

      // Actualizar contador si era no leída
      const notification = notifications.find((n) => n._id === notificationId);
      if (notification && !notification.leida) {
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }
    } catch (err) {
      console.error('Error deleting notification:', err);
      throw err;
    }
  }, [notifications]);

  /**
   * Crea una notificación de prueba (solo desarrollo)
   */
  const createTestNotification = useCallback(async () => {
    try {
      await apiClient.post(API_ENDPOINTS.NOTIFICATIONS.TEST, {
        tipo: 'mensaje_sistema',
        titulo: 'Notificación de Prueba',
        mensaje: 'Esta es una notificación de prueba del sistema',
        prioridad: 'media',
      });

      // Recargar notificaciones
      await fetchNotifications();
      await fetchUnreadCount();
    } catch (err) {
      console.error('Error creating test notification:', err);
      throw err;
    }
  }, [fetchNotifications, fetchUnreadCount]);

  /**
   * Obtiene solo las notificaciones no leídas
   */
  const fetchUnreadNotifications = useCallback(async () => {
    await fetchNotifications({ leida: false });
  }, [fetchNotifications]);

  /**
   * Carga inicial: obtener notificaciones y contador
   */
  useEffect(() => {
    fetchNotifications();
    fetchUnreadCount();

    // Opcional: Polling cada 30 segundos para nuevas notificaciones
    const interval = setInterval(() => {
      fetchUnreadCount();
    }, 30000);

    return () => clearInterval(interval);
  }, [fetchNotifications, fetchUnreadCount]);

  return {
    notifications,
    unreadCount,
    isLoading,
    error,
    pagination,
    fetchNotifications,
    fetchUnreadCount,
    fetchUnreadNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    createTestNotification,
  };
}
