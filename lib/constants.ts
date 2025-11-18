// lib/constants.ts
// ⚠️ SINCRONIZADO CON CONTEXT_SHARED.md - NO MODIFICAR SIN REVISAR BACKEND

// Roles de usuario
export const ROLES = {
  ADMINISTRADOR: 'administrador',
  ESTUDIANTE: 'estudiante',
  COORDINADOR: 'coordinador',
  SUPERVISOR: 'supervisor',
} as const;

export type Role = typeof ROLES[keyof typeof ROLES];

// Estados de usuario
export const ESTADOS_USUARIO = {
  ACTIVO: 'ACTIVO',          // ⚠️ MAYÚSCULAS
  INACTIVO: 'INACTIVO',      // ⚠️ MAYÚSCULAS
} as const;

export type EstadoUsuario = typeof ESTADOS_USUARIO[keyof typeof ESTADOS_USUARIO];

// Estados de solicitud (⚠️ lowercase según backend real)
export const ESTADOS_SOLICITUD = {
  BORRADOR: 'borrador',
  PENDIENTE: 'pendiente',
  EN_REVISION: 'en_revision',
  OBSERVADO: 'observado',
  APROBADO: 'aprobado',
  RECHAZADO: 'rechazado',
  CANCELADO: 'cancelado',
} as const;

export type EstadoSolicitud = typeof ESTADOS_SOLICITUD[keyof typeof ESTADOS_SOLICITUD];

// Modalidades de práctica (⚠️ PascalCase según backend real)
export const MODALIDADES = {
  PRESENCIAL: 'Presencial',
  REMOTO: 'Remoto',
  HIBRIDO: 'Híbrido',
} as const;

export type Modalidad = typeof MODALIDADES[keyof typeof MODALIDADES];

// Tipos de práctica
export const TIPOS_PRACTICA = {
  PPP_I: 'PPP I',
  PPP_II: 'PPP II',
  PPP_III: 'PPP III',
} as const;

export type TipoPractica = typeof TIPOS_PRACTICA[keyof typeof TIPOS_PRACTICA];

// Rubros de empresa
export const RUBROS_EMPRESA = {
  TECNOLOGIA: 'Tecnología',
  CONSTRUCCION: 'Construcción',
  EDUCACION: 'Educación',
  SALUD: 'Salud',
  MANUFACTURA: 'Manufactura',
  SERVICIOS: 'Servicios',
  COMERCIO: 'Comercio',
  OTRO: 'Otro',
} as const;

export type RubroEmpresa = typeof RUBROS_EMPRESA[keyof typeof RUBROS_EMPRESA];

// Estados de práctica
export const ESTADOS_PRACTICA = {
  EN_PROCESO: 'EN_PROCESO',  // ⚠️ MAYÚSCULAS
  FINALIZADA: 'FINALIZADA',
  CANCELADA: 'CANCELADA',
} as const;

export type EstadoPractica = typeof ESTADOS_PRACTICA[keyof typeof ESTADOS_PRACTICA];

// Tipos de documento de práctica
export const TIPOS_DOCUMENTO_PRACTICA = {
  PLAN_TRABAJO: 'PLAN_TRABAJO',
  INFORME_PARCIAL: 'INFORME_PARCIAL',
  INFORME_FINAL: 'INFORME_FINAL',
  CERTIFICADO: 'CERTIFICADO',
} as const;

export type TipoDocumentoPractica = typeof TIPOS_DOCUMENTO_PRACTICA[keyof typeof TIPOS_DOCUMENTO_PRACTICA];

// Estados de documento
export const ESTADOS_DOCUMENTO = {
  PENDIENTE_REVISION: 'PENDIENTE_REVISION',
  APROBADO: 'APROBADO',
  RECHAZADO: 'RECHAZADO',
} as const;

export type EstadoDocumento = typeof ESTADOS_DOCUMENTO[keyof typeof ESTADOS_DOCUMENTO];

// Tipos de evaluación
export const TIPOS_EVALUACION = {
  EMPRESA: 'EMPRESA',
  ACADEMICO: 'ACADEMICO',
} as const;

export type TipoEvaluacion = typeof TIPOS_EVALUACION[keyof typeof TIPOS_EVALUACION];

// Estados de evaluación
export const ESTADOS_EVALUACION = {
  PENDIENTE: 'PENDIENTE',
  COMPLETADA: 'COMPLETADA',
} as const;

export type EstadoEvaluacion = typeof ESTADOS_EVALUACION[keyof typeof ESTADOS_EVALUACION];

// Rutas por rol
export const RUTAS_POR_ROL: Record<string, string> = {
  administrador: '/admin/usuarios',
  estudiante: '/estudiante/solicitudes',
  coordinador: '/coordinador/validaciones',
  supervisor: '/supervisor/evaluaciones',
};

// API endpoints - ⚠️ Sincronizados con backend
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/api/auth/login',
    REGISTER: '/api/auth/register',
    CHANGE_PASSWORD: '/api/auth/change-password',
    FORGOT_PASSWORD: '/api/auth/forgot-password',
    RESET_PASSWORD: '/api/auth/reset-password',
  },
  USERS: {
    BASE: '/api/users',
    BY_ID: (id: string) => `/api/users/${id}`,
    BULK: '/api/users/bulk',
    VALIDATE_DNI: (dni: string) => `/api/users/validate-dni/${dni}`,
    SEARCH: '/api/users/search',
  },
  EMPRESAS: {
    BASE: '/api/empresas',
    BY_ID: (id: string) => `/api/empresas/${id}`,
    BY_RUC: (ruc: string) => `/api/empresas/ruc/${ruc}`,
  },
  SOLICITUDES: {
    BASE: '/api/solicitudes',
    BY_ID: (id: string) => `/api/solicitudes/${id}`,
    VALIDAR: (id: string) => `/api/solicitudes/${id}/validar`,
    OBSERVAR: (id: string) => `/api/solicitudes/${id}/observar`,
    CARTA: (id: string) => `/api/solicitudes/${id}/carta`,
  },
  PRACTICAS: {
    BASE: '/api/practicas',
    BY_ID: (id: string) => `/api/practicas/${id}`,
    ASISTENCIAS: (id: string) => `/api/practicas/${id}/asistencias`,
    DOCUMENTOS: (id: string) => `/api/practicas/${id}/documentos`,
    FINALIZAR: (id: string) => `/api/practicas/${id}/finalizar`,
  },
  EVALUACIONES: {
    BASE: '/api/evaluaciones',
    BY_ID: (id: string) => `/api/evaluaciones/${id}`,
    COMPLETAR: (id: string) => `/api/evaluaciones/${id}/completar`,
  },
  NOTIFICATIONS: {
    BASE: '/api/notifications',
    UNREAD_COUNT: '/api/notifications/unread-count',
    MARK_AS_READ: (id: string) => `/api/notifications/${id}/read`,
    MARK_ALL_AS_READ: '/api/notifications/read-all',
    DELETE: (id: string) => `/api/notifications/${id}`,
    TEST: '/api/notifications/test',
  },
} as const;

// Mensajes de error
export const ERROR_MESSAGES = {
  UNAUTHORIZED: 'No estás autorizado para realizar esta acción',
  NOT_FOUND: 'El recurso solicitado no fue encontrado',
  VALIDATION_ERROR: 'Error de validación en los datos',
  SERVER_ERROR: 'Error en el servidor. Por favor, intenta de nuevo',
  NETWORK_ERROR: 'Error de conexión. Verifica tu conexión a internet',
  SESSION_EXPIRED: 'Sesión expirada. Por favor, inicia sesión nuevamente',
  ACCOUNT_LOCKED: 'Cuenta bloqueada temporalmente',
} as const;

// Configuración de paginación
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  PAGE_SIZE_OPTIONS: [10, 25, 50, 100],
} as const;

// Validaciones (rangos del backend)
export const VALIDATIONS = {
  DNI_LENGTH: 8,
  RUC_LENGTH: 11,
  PHONE_LENGTH: 9,
  PASSWORD_MIN_LENGTH: 6,
  HORAS_SEMANALES: { min: 1, max: 48 },
  HORAS_POR_DIA: { min: 1, max: 12 },
  HORAS_TOTALES: { min: 240, max: 960 },
} as const;
