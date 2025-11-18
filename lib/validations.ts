import { z } from 'zod';

// ⚠️ SINCRONIZADO CON CONTEXT_SHARED.md - NO MODIFICAR SIN REVISAR BACKEND

// Validaciones comunes
const emailSchema = z.string().email('Email inválido');
const passwordSchema = z.string().min(6, 'La contraseña debe tener al menos 6 caracteres');
const dniSchema = z.string().regex(/^\d{8}$/, 'DNI debe tener 8 dígitos');  // ⚠️ DNI, NO documento
const phoneSchema = z.string().regex(/^\d{9}$/, 'Teléfono debe tener 9 dígitos');  // ⚠️ 9 dígitos
const rucSchema = z.string().regex(/^\d{11}$/, 'RUC debe tener 11 dígitos');

// Auth schemas
export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Contraseña requerida'),
});

export const registerSchema = z.object({
  nombres: z.string().min(2, 'Nombres requeridos'),      // ⚠️ PLURAL
  apellidos: z.string().min(2, 'Apellidos requeridos'),  // ⚠️ PLURAL
  email: emailSchema,
  password: passwordSchema,
  confirmPassword: z.string(),
  dni: dniSchema.optional(),                             // ⚠️ DNI
  telefono: phoneSchema.optional(),
  codigo_estudiante: z.string().optional(),              // ⚠️ codigo_estudiante
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Las contraseñas no coinciden',
  path: ['confirmPassword'],
});

// Solicitud schemas
export const solicitudSchema = z.object({
  empresa: z.string().min(1, 'Empresa es requerida'),  // ID de empresa
  tipo_practica: z.enum(['Inicial', 'Intermedio', 'Avanzado']),
  modalidad: z.enum(['Presencial', 'Remoto', 'Híbrido']),  // ⚠️ PascalCase
  area_practica: z.string().min(2, 'Área de práctica requerida'),
  funciones: z.string().min(10, 'Describe las funciones (mínimo 10 caracteres)'),
  fecha_inicio: z.string().min(1, 'Fecha de inicio requerida'),
  fecha_fin: z.string().min(1, 'Fecha de fin requerida'),
  horas_semanales: z.number().min(1).max(48, 'Debe estar entre 1 y 48 horas semanales'),
  supervisor_empresa: z.object({
    nombres: z.string().min(2, 'Nombres del supervisor requeridos'),
    apellidos: z.string().min(2, 'Apellidos del supervisor requeridos'),
    cargo: z.string().min(2, 'Cargo del supervisor requerido'),
    email: z.string().email('Email del supervisor inválido'),
    telefono: z.string().min(9, 'Teléfono del supervisor requerido (9 dígitos)'),
  }),
  gerente_empresa: z.object({
    nombres: z.string().min(2, 'Nombres del gerente requeridos'),
    apellidos: z.string().min(2, 'Apellidos del gerente requeridos'),
    cargo: z.string().min(2, 'Cargo del gerente requerido'),
    email: z.string().email('Email del gerente inválido'),
    telefono: z.string().min(9, 'Teléfono del gerente requerido (9 dígitos)'),
  }),
});

export const validarSolicitudSchema = z.object({
  aprobado: z.boolean(),
  observaciones: z.string().optional(),
});

// Empresa schemas
export const empresaSchema = z.object({
  ruc: rucSchema,
  razon_social: z.string().min(2, 'Razón social requerida'),
  rubro: z.enum(['Tecnología', 'Construcción', 'Educación', 'Salud', 'Manufactura', 'Servicios', 'Comercio', 'Otro']),
  direccion: z.string().min(5, 'Dirección requerida'),
  distrito: z.string().min(2, 'Distrito requerido'),
  provincia: z.string().min(2, 'Provincia requerida'),
  departamento: z.string().min(2, 'Departamento requerido'),
  telefono: z.string().regex(/^\d{7,9}$/, 'Teléfono debe tener 7-9 dígitos').optional(),
  email: emailSchema.optional(),
  sitio_web: z.string().url('URL inválida').optional(),
  representante_legal: z.object({
    nombres: z.string().min(2, 'Nombres requeridos'),
    apellidos: z.string().min(2, 'Apellidos requeridos'),
    dni: dniSchema,
    cargo: z.string().min(2, 'Cargo requerido'),
    email: emailSchema.optional(),
    telefono: phoneSchema.optional(),
  }),
});

// Seguimiento schemas
export const seguimientoSchema = z.object({
  descripcion: z.string().min(10, 'Descripción muy corta (mínimo 10 caracteres)'),
  observaciones: z.string().optional(),
  horasReportadas: z.number().min(0.5).max(12, 'Máximo 12 horas por día'),
});

// Evaluación schemas
export const competenciaSchema = z.object({
  nombre: z.string(),
  calificacion: z.number().min(0).max(5),
  peso: z.number().min(0).max(100),
});

export const evaluacionSchema = z.object({
  tipo: z.enum(['parcial', 'final']),
  calificacion: z.number().min(0).max(5),
  competencias: z.array(competenciaSchema).min(1, 'Debe evaluar al menos una competencia'),
  observaciones: z.string().optional(),
}).refine((data) => {
  const totalPeso = data.competencias.reduce((sum, c) => sum + c.peso, 0);
  return Math.abs(totalPeso - 100) < 0.01;
}, {
  message: 'El peso total de las competencias debe sumar 100%',
  path: ['competencias'],
});

export const resolucionSchema = z.object({
  resolucion: z.string().min(10, 'La resolución debe tener al menos 10 caracteres'),
});

// Usuario schemas
export const updateUserSchema = z.object({
  nombres: z.string().min(2).optional(),     // ⚠️ PLURAL
  apellidos: z.string().min(2).optional(),   // ⚠️ PLURAL
  telefono: phoneSchema.optional(),
  direccion: z.string().optional(),
});

// Validación de archivo
export const fileSchema = z.object({
  name: z.string(),
  size: z.number().max(5 * 1024 * 1024, 'El archivo no debe superar 5MB'),
  type: z.string(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type SolicitudInput = z.infer<typeof solicitudSchema>;
export type ValidarSolicitudInput = z.infer<typeof validarSolicitudSchema>;
export type SeguimientoInput = z.infer<typeof seguimientoSchema>;
export type EvaluacionInput = z.infer<typeof evaluacionSchema>;
export type ResolucionInput = z.infer<typeof resolucionSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
