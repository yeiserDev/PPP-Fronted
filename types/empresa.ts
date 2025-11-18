// types/empresa.ts
// ⚠️ SINCRONIZADO CON CONTEXT_SHARED.md - NO MODIFICAR SIN REVISAR BACKEND

export interface Empresa {
  _id: string;
  razon_social: string;           // requerido
  ruc: string;                    // requerido, único, 11 dígitos
  direccion: string;              // requerido
  distrito: string;               // requerido
  provincia: string;              // requerido
  departamento: string;           // requerido
  telefono?: string;              // 7-9 dígitos
  email?: string;                 // lowercase
  representante_legal: {          // requerido
    nombres: string;              // requerido
    apellidos: string;            // requerido
    dni: string;                  // requerido, 8 dígitos
    cargo: string;                // requerido
    email?: string;               // lowercase
    telefono?: string;
    nombre_completo?: string;     // Virtual (calculado en backend)
  };
  rubro: 'Tecnología' | 'Construcción' | 'Educación' | 'Salud' | 'Manufactura' | 'Servicios' | 'Comercio' | 'Otro'; // requerido
  sitio_web?: string;
  activo: boolean;                // default: true
  verificado_sunat: boolean;      // default: false
  fecha_verificacion_sunat?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateEmpresaData {
  ruc: string;
  razon_social: string;
  rubro: 'Tecnología' | 'Construcción' | 'Educación' | 'Salud' | 'Manufactura' | 'Servicios' | 'Comercio' | 'Otro';
  direccion: string;
  distrito: string;
  provincia: string;
  departamento: string;
  telefono?: string;
  email?: string;
  sitio_web?: string;
  representante_legal: {
    nombres: string;
    apellidos: string;
    dni: string;
    cargo: string;
    email?: string;
    telefono?: string;
  };
}

export interface UpdateEmpresaData extends Partial<CreateEmpresaData> {}

// Tipo auxiliar para el enum de rubros
export type RubroEmpresa = Empresa['rubro'];
