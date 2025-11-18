// types/evaluacion.ts
// ⚠️ SINCRONIZADO CON CONTEXT_SHARED.md - NO MODIFICAR SIN REVISAR BACKEND

import type { User } from './auth';
import type { Practica } from './practica';

export interface Evaluacion {
  _id: string;
  practica: string | Practica;    // ObjectId populated
  estudiante: string | User;
  evaluador: string | User;       // Coordinador o Supervisor
  tipo: 'EMPRESA' | 'ACADEMICO';
  criterios: Array<{
    nombre: string;
    descripcion: string;
    peso: number;                 // Porcentaje (debe sumar 100)
    puntaje: number;              // 0-20
  }>;
  nota_final: number;             // 0-20 (calculado automáticamente)
  observaciones?: string;
  estado: 'PENDIENTE' | 'COMPLETADA';
  fecha_evaluacion?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateEvaluacionData {
  practica: string;               // ObjectId
  tipo: 'EMPRESA' | 'ACADEMICO';
  criterios: Array<{
    nombre: string;
    descripcion: string;
    peso: number;                 // Suma total debe ser 100
    puntaje: number;              // 0-20
  }>;
}

export interface UpdateEvaluacionData extends Partial<CreateEvaluacionData> {}

export interface CompletarEvaluacionData {
  criterios: Array<{
    nombre: string;
    puntaje: number;              // 0-20
  }>;
  observaciones?: string;
}

// Tipos auxiliares para el frontend
export type TipoEvaluacion = Evaluacion['tipo'];
export type EstadoEvaluacion = Evaluacion['estado'];
export type CriterioEvaluacion = Evaluacion['criterios'][0];
