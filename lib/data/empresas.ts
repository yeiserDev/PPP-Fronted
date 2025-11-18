// lib/data/empresas.ts
// ⚠️ LIBRERÍA LOCAL DE EMPRESAS - Proyecto académico sin APIs de SUNAT
// Datos preestablecidos para autocomplete de RUC en formulario de solicitudes

export interface EmpresaLocal {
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
}

export const EMPRESAS_LOCALES: EmpresaLocal[] = [
  // TECNOLOGÍA
  {
    ruc: '20123456789',
    razon_social: 'Tech Solutions S.A.C.',
    rubro: 'Tecnología',
    direccion: 'Av. Javier Prado 5000',
    distrito: 'San Isidro',
    provincia: 'Lima',
    departamento: 'Lima',
    telefono: '014567890',
    email: 'contacto@techsolutions.com.pe',
    sitio_web: 'https://techsolutions.com.pe',
  },
  {
    ruc: '20987654321',
    razon_social: 'Digital Innovation Peru S.A.',
    rubro: 'Tecnología',
    direccion: 'Calle Los Platinos 234',
    distrito: 'Surco',
    provincia: 'Lima',
    departamento: 'Lima',
    telefono: '013456789',
    email: 'info@digitalinnovation.pe',
    sitio_web: 'https://digitalinnovation.pe',
  },
  {
    ruc: '20111222333',
    razon_social: 'Software Factory Lima S.A.C.',
    rubro: 'Tecnología',
    direccion: 'Av. Primavera 1200',
    distrito: 'Surco',
    provincia: 'Lima',
    departamento: 'Lima',
    telefono: '012345678',
    email: 'contacto@softwarefactory.pe',
  },
  {
    ruc: '20222333444',
    razon_social: 'Cloud Services Peru S.A.',
    rubro: 'Tecnología',
    direccion: 'Av. República de Panamá 3000',
    distrito: 'San Isidro',
    provincia: 'Lima',
    departamento: 'Lima',
    telefono: '014568901',
    email: 'ventas@cloudservices.pe',
    sitio_web: 'https://cloudservices.pe',
  },
  {
    ruc: '20333444555',
    razon_social: 'Cybersec Solutions S.A.C.',
    rubro: 'Tecnología',
    direccion: 'Calle Las Begonias 450',
    distrito: 'San Isidro',
    provincia: 'Lima',
    departamento: 'Lima',
    telefono: '016789012',
    email: 'info@cybersec.pe',
  },

  // CONSTRUCCIÓN
  {
    ruc: '20567890123',
    razon_social: 'Constructora Lima S.A.',
    rubro: 'Construcción',
    direccion: 'Av. Universitaria 1801',
    distrito: 'Los Olivos',
    provincia: 'Lima',
    departamento: 'Lima',
    telefono: '015678901',
    email: 'proyectos@constructoralima.pe',
    sitio_web: 'https://constructoralima.pe',
  },
  {
    ruc: '20444555666',
    razon_social: 'Inmobiliaria Perú Edificaciones S.A.',
    rubro: 'Construcción',
    direccion: 'Av. La Marina 2000',
    distrito: 'San Miguel',
    provincia: 'Lima',
    departamento: 'Lima',
    telefono: '014561234',
    email: 'ventas@peruedificaciones.pe',
  },
  {
    ruc: '20555666777',
    razon_social: 'Obras y Proyectos S.A.C.',
    rubro: 'Construcción',
    direccion: 'Calle Los Tulipanes 234',
    distrito: 'Miraflores',
    provincia: 'Lima',
    departamento: 'Lima',
    telefono: '017890123',
  },

  // EDUCACIÓN
  {
    ruc: '20666777888',
    razon_social: 'Universidad Nacional de Ingeniería',
    rubro: 'Educación',
    direccion: 'Av. Túpac Amaru 210',
    distrito: 'Rímac',
    provincia: 'Lima',
    departamento: 'Lima',
    telefono: '014815050',
    email: 'contacto@uni.edu.pe',
    sitio_web: 'https://uni.edu.pe',
  },
  {
    ruc: '20777888999',
    razon_social: 'Instituto Tecnológico del Perú',
    rubro: 'Educación',
    direccion: 'Av. Arequipa 3100',
    distrito: 'San Isidro',
    provincia: 'Lima',
    departamento: 'Lima',
    telefono: '016305050',
    email: 'informes@itp.edu.pe',
    sitio_web: 'https://itp.edu.pe',
  },
  {
    ruc: '20888999000',
    razon_social: 'Colegio Particular San Agustín',
    rubro: 'Educación',
    direccion: 'Av. Javier Prado Este 4200',
    distrito: 'Surco',
    provincia: 'Lima',
    departamento: 'Lima',
    telefono: '013456700',
  },

  // SALUD
  {
    ruc: '20999000111',
    razon_social: 'Hospital San José',
    rubro: 'Salud',
    direccion: 'Av. Grau 1234',
    distrito: 'Callao',
    provincia: 'Callao',
    departamento: 'Callao',
    telefono: '014291000',
    email: 'informes@hospitalsanjose.pe',
    sitio_web: 'https://hospitalsanjose.pe',
  },
  {
    ruc: '20101010101',
    razon_social: 'Clínica Internacional S.A.',
    rubro: 'Salud',
    direccion: 'Av. Garcilaso de la Vega 1420',
    distrito: 'Lima',
    provincia: 'Lima',
    departamento: 'Lima',
    telefono: '016196161',
    email: 'contacto@clinicainternacional.pe',
    sitio_web: 'https://clinicainternacional.pe',
  },
  {
    ruc: '20202020202',
    razon_social: 'Centro Médico San Borja',
    rubro: 'Salud',
    direccion: 'Av. Guardia Civil 337',
    distrito: 'San Borja',
    provincia: 'Lima',
    departamento: 'Lima',
    telefono: '014757474',
  },

  // MANUFACTURA
  {
    ruc: '20303030303',
    razon_social: 'Industrias Textiles del Perú S.A.',
    rubro: 'Manufactura',
    direccion: 'Av. Argentina 3000',
    distrito: 'Callao',
    provincia: 'Callao',
    departamento: 'Callao',
    telefono: '014201200',
    email: 'ventas@textilesperu.pe',
  },
  {
    ruc: '20404040404',
    razon_social: 'Metalmecánica Lima S.A.C.',
    rubro: 'Manufactura',
    direccion: 'Av. Colonial 1500',
    distrito: 'Callao',
    provincia: 'Callao',
    departamento: 'Callao',
    telefono: '014298888',
  },
  {
    ruc: '20505050505',
    razon_social: 'Plásticos Industriales S.A.',
    rubro: 'Manufactura',
    direccion: 'Av. Venezuela 2500',
    distrito: 'Lima',
    provincia: 'Lima',
    departamento: 'Lima',
    telefono: '014267890',
  },

  // SERVICIOS
  {
    ruc: '20606060606',
    razon_social: 'Consultoría & Auditoría Lima S.A.C.',
    rubro: 'Servicios',
    direccion: 'Calle Los Sauces 123',
    distrito: 'San Isidro',
    provincia: 'Lima',
    departamento: 'Lima',
    telefono: '014221100',
    email: 'contacto@consultorialima.pe',
  },
  {
    ruc: '20707070707',
    razon_social: 'Servicios Logísticos Express S.A.',
    rubro: 'Servicios',
    direccion: 'Av. Naranjal 1200',
    distrito: 'Los Olivos',
    provincia: 'Lima',
    departamento: 'Lima',
    telefono: '015332211',
    email: 'operaciones@logisticaexpress.pe',
  },
  {
    ruc: '20808080808',
    razon_social: 'Limpieza y Mantenimiento Total S.A.C.',
    rubro: 'Servicios',
    direccion: 'Av. Universitaria 4500',
    distrito: 'Los Olivos',
    provincia: 'Lima',
    departamento: 'Lima',
    telefono: '015331122',
  },

  // COMERCIO
  {
    ruc: '20909090909',
    razon_social: 'Comercial El Sol S.A.C.',
    rubro: 'Comercio',
    direccion: 'Av. Abancay 800',
    distrito: 'Lima',
    provincia: 'Lima',
    departamento: 'Lima',
    telefono: '014265555',
    email: 'ventas@comercialelsol.pe',
  },
  {
    ruc: '20010101010',
    razon_social: 'Supermercados Peruanos S.A.',
    rubro: 'Comercio',
    direccion: 'Av. Aviación 2405',
    distrito: 'San Borja',
    provincia: 'Lima',
    departamento: 'Lima',
    telefono: '016306000',
    email: 'contacto@supermercados.pe',
    sitio_web: 'https://supermercados.pe',
  },
  {
    ruc: '20020202020',
    razon_social: 'Importaciones y Exportaciones Lima S.A.',
    rubro: 'Comercio',
    direccion: 'Av. Colonial 2000',
    distrito: 'Callao',
    provincia: 'Callao',
    departamento: 'Callao',
    telefono: '014298765',
  },

  // OTROS
  {
    ruc: '20030303030',
    razon_social: 'ONG Desarrollo Social Perú',
    rubro: 'Otro',
    direccion: 'Calle San Martín 456',
    distrito: 'Miraflores',
    provincia: 'Lima',
    departamento: 'Lima',
    telefono: '014470000',
    email: 'contacto@desarrollosocial.org.pe',
  },
];

// Función de búsqueda por RUC
export function buscarEmpresaPorRuc(ruc: string): EmpresaLocal | undefined {
  return EMPRESAS_LOCALES.find(empresa => empresa.ruc === ruc);
}

// Función de búsqueda por texto (razón social o RUC)
export function buscarEmpresas(query: string): EmpresaLocal[] {
  const queryLower = query.toLowerCase().trim();

  if (!queryLower) {
    return EMPRESAS_LOCALES;
  }

  return EMPRESAS_LOCALES.filter(empresa =>
    empresa.ruc.includes(queryLower) ||
    empresa.razon_social.toLowerCase().includes(queryLower)
  );
}

// Función para obtener empresas por rubro
export function obtenerEmpresasPorRubro(rubro: EmpresaLocal['rubro']): EmpresaLocal[] {
  return EMPRESAS_LOCALES.filter(empresa => empresa.rubro === rubro);
}
