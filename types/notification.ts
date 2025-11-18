/**
 * Tipos de notificaciones del sistema
 */
export type NotificationType =
  | 'solicitud_creada'
  | 'solicitud_aprobada'
  | 'solicitud_rechazada'
  | 'solicitud_observada'
  | 'solicitud_actualizada'
  | 'practica_iniciada'
  | 'informe_pendiente'
  | 'resolucion_emitida'
  | 'evaluacion_disponible'
  | 'mensaje_sistema';

/**
 * Nivel de prioridad de la notificación
 */
export type NotificationPriority = 'baja' | 'media' | 'alta';

/**
 * Referencia a una entidad relacionada
 */
export interface NotificationReference {
  modelo: 'Solicitud' | 'Practica' | 'Evaluacion' | 'Resolucion';
  id: string;
}

/**
 * Interfaz para notificaciones del sistema
 */
export interface Notification {
  _id: string;
  usuario: string;
  tipo: NotificationType;
  titulo: string;
  mensaje: string;
  referencia?: NotificationReference;
  leida: boolean;
  fecha_lectura?: string;
  prioridad: NotificationPriority;
  metadata?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
  tiempoTranscurrido?: string;
}

/**
 * Respuesta de la API para paginación de notificaciones
 */
export interface NotificationsResponse {
  success: boolean;
  data: Notification[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

/**
 * Respuesta de la API para contador de no leídas
 */
export interface UnreadCountResponse {
  success: boolean;
  data: {
    count: number;
  };
}

/**
 * Parámetros para obtener notificaciones
 */
export interface GetNotificationsParams {
  page?: number;
  limit?: number;
  leida?: boolean;
}
