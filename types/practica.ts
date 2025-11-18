// types/practica.ts
// ⚠️ SINCRONIZADO CON CONTEXT_SHARED.md - NO MODIFICAR SIN REVISAR BACKEND

import type { User } from './auth';
import type { Empresa } from './empresa';
import type { Solicitud } from './solicitud';

export interface Practica {
  _id: string;
  solicitud: string | Solicitud;   // ObjectId o populado
  estudiante: string | User;
  empresa: string | Empresa;
  fecha_inicio: Date;
  fecha_fin: Date;
  horas_totales_requeridas: number; // 240-960 (mínimo 3 meses)
  horas_acumuladas: number;
  asistencias: Asistencia[];
  documentos: DocumentoPractica[];
  estado: 'activa' | 'suspendida' | 'finalizada' | 'cancelada';  // ⚠️ Minúsculas según backend
  // Nuevos campos para documentos finales
  documentos_finales?: DocumentoFinal[];
  documentos_finales_estado?: 'pendiente' | 'en_revision' | 'aprobado' | 'rechazado';
  documentos_finales_enviados?: boolean;
  fecha_envio_documentos?: Date;
  documentos_revisado_por?: string | User;
  fecha_revision_documentos?: Date;
  observaciones_documentos?: string;
  resolucion_generada?: boolean;
  resolucion_url?: string;
  fecha_resolucion?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface Asistencia {
  fecha: Date;
  horas_trabajadas: number;         // 1-12 por día
  actividades_realizadas: string;
  observaciones?: string;
}

export interface DocumentoPractica {
  tipo: 'PLAN_TRABAJO' | 'INFORME_PARCIAL' | 'INFORME_FINAL' | 'CERTIFICADO';
  url: string;
  fecha_subida: Date;
  estado: 'PENDIENTE_REVISION' | 'APROBADO' | 'RECHAZADO';
  observaciones?: string;
}

export interface DocumentoFinal {
  tipo: 'PLAN_TRABAJO' | 'INFORME_PARCIAL' | 'INFORME_FINAL' | 'CERTIFICADO';
  nombre_original: string;
  url: string;
  fecha_subida: Date;
}

export interface CreatePracticaData {
  solicitud: string;                // ID de solicitud aprobada
  fecha_inicio: string | Date;
  fecha_fin: string | Date;
  horas_totales_requeridas: number;
}

export interface UpdatePracticaData extends Partial<CreatePracticaData> {}

export interface RegistrarAsistenciaData {
  fecha: string | Date;
  horas_trabajadas: number;
  actividades_realizadas: string;
  observaciones?: string;
}

export interface SubirDocumentoData {
  tipo: DocumentoPractica['tipo'];
  // El archivo se sube como FormData
}

// Tipos auxiliares para el frontend
export type EstadoPractica = Practica['estado'];
export type TipoDocumento = DocumentoPractica['tipo'];
export type EstadoDocumento = DocumentoPractica['estado'];
export type EstadoDocumentosFinales = NonNullable<Practica['documentos_finales_estado']>;
