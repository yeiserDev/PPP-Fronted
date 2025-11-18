'use client';

import { useState } from 'react';
import { useNotifications } from '@/hooks/useNotifications';
import type { Notification as NotificationType } from '@/types/notification';

type UINotificationType = 'success' | 'info' | 'warning' | 'error';

export default function NotificationsPanel() {
  const {
    notifications,
    unreadCount,
    isLoading,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  } = useNotifications();

  const [showAll, setShowAll] = useState(false);

  const displayedNotifications = showAll ? notifications : notifications.slice(0, 3);

  // Mapea los tipos de notificación del backend a tipos de UI
  const mapNotificationTypeToUI = (tipo: NotificationType['tipo']): UINotificationType => {
    switch (tipo) {
      case 'solicitud_aprobada':
      case 'practica_iniciada':
        return 'success';
      case 'solicitud_rechazada':
        return 'error';
      case 'solicitud_observada':
      case 'informe_pendiente':
        return 'warning';
      default:
        return 'info';
    }
  };

  const getIconAndColor = (tipo: NotificationType['tipo']) => {
    const uiType = mapNotificationTypeToUI(tipo);

    switch (uiType) {
      case 'success':
        return { icon: 'fa-check-circle', color: 'text-green-500', bg: 'bg-green-50' };
      case 'info':
        return { icon: 'fa-info-circle', color: 'text-blue-500', bg: 'bg-blue-50' };
      case 'warning':
        return { icon: 'fa-exclamation-triangle', color: 'text-yellow-500', bg: 'bg-yellow-50' };
      case 'error':
        return { icon: 'fa-times-circle', color: 'text-red-500', bg: 'bg-red-50' };
      default:
        return { icon: 'fa-bell', color: 'text-gray-500', bg: 'bg-gray-50' };
    }
  };

  const handleMarkAsRead = async (id: string) => {
    try {
      await markAsRead(id);
    } catch (error) {
      console.error('Error al marcar como leída:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsRead();
    } catch (error) {
      console.error('Error al marcar todas como leídas:', error);
    }
  };

  const handleDeleteNotification = async (id: string) => {
    try {
      await deleteNotification(id);
    } catch (error) {
      console.error('Error al eliminar notificación:', error);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#003465] to-[#004a8f] p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="relative">
              <i className="fas fa-bell text-white text-lg"></i>
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </div>
            <h3 className="text-white font-bold text-sm">Notificaciones</h3>
          </div>
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllAsRead}
              className="text-white/80 hover:text-white text-xs font-medium transition"
              disabled={isLoading}
            >
              Marcar todas
            </button>
          )}
        </div>
      </div>

      {/* Lista de notificaciones */}
      <div className="divide-y divide-gray-100 max-h-96 overflow-y-auto">
        {isLoading && notifications.length === 0 ? (
          // Estado de carga
          <div className="p-6 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3 animate-pulse">
              <i className="fas fa-spinner fa-spin text-gray-400 text-2xl"></i>
            </div>
            <p className="text-sm font-medium text-gray-600">Cargando notificaciones...</p>
          </div>
        ) : notifications.length === 0 ? (
          // Estado vacío
          <div className="p-6 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <i className="fas fa-bell-slash text-gray-300 text-2xl"></i>
            </div>
            <p className="text-sm font-medium text-gray-600 mb-1">
              No hay notificaciones
            </p>
            <p className="text-xs text-gray-400">
              Te notificaremos cuando haya novedades
            </p>
          </div>
        ) : (
          <>
            {displayedNotifications.map((notification) => {
              const { icon, color, bg } = getIconAndColor(notification.tipo);

              return (
                <div
                  key={notification._id}
                  className={`p-3 hover:bg-gray-50 transition cursor-pointer relative ${
                    !notification.leida ? 'bg-blue-50/30' : ''
                  }`}
                  onClick={() => handleMarkAsRead(notification._id)}
                >
                  <div className="flex items-start space-x-3">
                    {/* Icono */}
                    <div className={`flex-shrink-0 w-8 h-8 ${bg} rounded-lg flex items-center justify-center`}>
                      <i className={`fas ${icon} ${color} text-sm`}></i>
                    </div>

                    {/* Contenido */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between mb-1">
                        <p className={`text-xs font-bold text-gray-800 ${!notification.leida ? 'font-extrabold' : ''}`}>
                          {notification.titulo}
                        </p>
                        <div className="flex items-center gap-2">
                          {!notification.leida && (
                            <span className="flex-shrink-0 w-2 h-2 bg-[#003465] rounded-full"></span>
                          )}
                        </div>
                      </div>
                      <p className="text-xs text-gray-600 line-clamp-2 mb-1">
                        {notification.mensaje}
                      </p>
                      <p className="text-[10px] text-gray-400 flex items-center space-x-1">
                        <i className="far fa-clock"></i>
                        <span>{notification.tiempoTranscurrido || 'Ahora'}</span>
                      </p>
                    </div>

                    {/* Botón X para eliminar - esquina superior derecha */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteNotification(notification._id);
                      }}
                      className="absolute top-2 right-2 w-6 h-6 flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                      title="Eliminar notificación"
                    >
                      <i className="fas fa-times text-xs"></i>
                    </button>
                  </div>
                </div>
              );
            })}

            {/* Botón ver todas */}
            {notifications.length > 3 && (
              <button
                onClick={() => setShowAll(!showAll)}
                className="w-full p-3 text-center text-xs font-semibold text-[#003465] hover:bg-gray-50 transition"
              >
                {showAll ? (
                  <>
                    <i className="fas fa-chevron-up mr-1"></i>
                    Ver menos
                  </>
                ) : (
                  <>
                    <i className="fas fa-chevron-down mr-1"></i>
                    Ver todas ({notifications.length})
                  </>
                )}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
