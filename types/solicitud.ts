// types/solicitud.ts
// ⚠️ SINCRONIZADO CON CONTEXT_SHARED.md - NO MODIFICAR SIN REVISAR BACKEND

import type { User } from './auth';
import type { Empresa } from './empresa';

export interface Solicitud {
  _id: string;
  estudiante: string | User;          // ObjectId populated, requerido
  empresa: string | Empresa;          // ObjectId populated, requerido
  tipo_practica: 'PPP I' | 'PPP II' | 'PPP III'; // requerido
  modalidad: 'Presencial' | 'Remoto' | 'Híbrido'; // ⚠️ PascalCase, requerido
  fecha_inicio: Date;                 // requerido
  fecha_fin: Date;                    // requerido, debe ser > fecha_inicio
  horas_semanales: number;            // requerido, min: 20, max: 48
  area_practica: string;              // requerido
  funciones: string;                  // requerido (descripción de funciones)
  supervisor_empresa: {               // ⚠️ NUEVO - Jefe inmediato (requerido)
    nombres: string;
    apellidos: string;
    cargo: string;
    email: string;
    telefono: string;
  };
  gerente_empresa: {                  // ⚠️ NUEVO - Gerente de la empresa (requerido)
    nombres: string;
    apellidos: string;
    cargo: string;
    email: string;
    telefono: string;
  };
  estado: 'borrador' | 'pendiente' | 'en_revision' | 'observado' | 'aprobado' | 'rechazado' | 'cancelado'; // default: 'borrador'
  observaciones: Array<{              // Historial de observaciones
    usuario: string | User;           // ObjectId
    comentario: string;
    fecha: Date;                      // default: Date.now
  }>;
  documentos_adjuntos: Array<{
    tipo: 'carta_presentacion' | 'carta_aceptacion' | 'plan_trabajo' | 'otro';
    nombre: string;
    url: string;
    fecha_subida: Date;               // default: Date.now
  }>;
  revisado_por?: string | User;       // ObjectId del coordinador
  fecha_revision?: Date;
  aprobado_por?: string | User;       // ObjectId del coordinador
  fecha_aprobacion?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateSolicitudData {
  empresa: string;                  // ID de empresa
  tipo_practica: 'PPP I' | 'PPP II' | 'PPP III';
  modalidad: 'Presencial' | 'Remoto' | 'Híbrido';
  fecha_inicio: string | Date;      // ISO date o Date
  fecha_fin: string | Date;
  horas_semanales: number;          // 20-48
  area_practica: string;
  funciones: string;                // Descripción de funciones a realizar
  supervisor_empresa: {             // ⚠️ NUEVO - Jefe inmediato (requerido)
    nombres: string;
    apellidos: string;
    cargo: string;
    email: string;
    telefono: string;
  };
  gerente_empresa: {                // ⚠️ NUEVO - Gerente de la empresa (requerido)
    nombres: string;
    apellidos: string;
    cargo: string;
    email: string;
    telefono: string;
  };
}

export interface UpdateSolicitudData extends Partial<CreateSolicitudData> {}

export interface ValidarSolicitudData {
  aprobado: boolean;
  observaciones?: string;
}

export interface AgregarObservacionData {
  comentario: string;
}

// Tipos auxiliares para el frontend
export type EstadoSolicitud = Solicitud['estado'];
export type ModalidadSolicitud = Solicitud['modalidad'];
export type TipoPractica = Solicitud['tipo_practica'];
export type TipoDocumentoAdjunto = Solicitud['documentos_adjuntos'][0]['tipo'];
