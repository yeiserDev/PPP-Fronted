// Tipos ajustados para coincidir con el backend
export interface User {
  id: string; // MongoDB ObjectId (el backend lo retorna como 'id')
  _id?: string; // Alias opcional para compatibilidad
  nombres: string; // NO "nombre"
  apellidos: string; // NO "apellido"
  email: string;
  dni: string; // NO "documento"
  rol: 'estudiante' | 'coordinador' | 'supervisor' | 'administrador';
  codigo_estudiante?: string; // Solo para estudiantes
  telefono?: string;
  foto?: string;
  programa?: string;
  semestre?: number;

  // ⚠️ NUEVOS CAMPOS - Datos Académicos (solo estudiantes)
  ciclo?: number; // Ciclo académico actual (1-10)
  estado_academico?: 'REGULAR' | 'IRREGULAR'; // Estado del estudiante
  carrera?: string; // Ej: "Ingeniería de Sistemas"
  especialidad?: string; // Ej: "Redes y Telecomunicaciones"
  fecha_ingreso?: Date; // Fecha de ingreso a la universidad
  promedio_ponderado?: number; // Promedio académico (0-20)
  creditos_aprobados?: number; // Créditos aprobados acumulados
  creditos_totales?: number; // Total de créditos de la carrera

  // Campos de seguridad y metadata
  activo?: boolean;
  verificado?: boolean;
  ultimo_acceso?: Date | null;
  intentos_fallidos?: number;
  bloqueado_hasta?: Date | null;

  createdAt: Date;
  updatedAt: Date;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  nombres: string;
  apellidos: string;
  dni: string;
  telefono?: string;
  programa?: string;
}

// Respuesta del backend en /api/auth/login
export interface AuthResponse {
  success: true;
  token: string;
  user: User;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}
