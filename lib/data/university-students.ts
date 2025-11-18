/**
 * SIMULACIÓN DE BASE DE DATOS UNIVERSITARIA - UPeU
 *
 * Este archivo simula el acceso a la BD de matrícula/registro académico de la universidad.
 * En producción, estos datos se obtendrían de una API real conectada a la BD institucional.
 *
 * @description Estudiantes de Ingeniería de Sistemas aptos para PPP (ciclo >= 6)
 * @version 1.0.0
 * @lastUpdate 2025-01-16
 */

export interface UniversityStudent {
  codigo_estudiante: string;
  dni: string;
  nombres: string;
  apellidos: string;
  ciclo: number; // 6-10 (solo estudiantes aptos para PPP)
  estado_academico: 'REGULAR' | 'IRREGULAR';
  carrera: string;
  especialidad?: string;
  fecha_ingreso: string; // ISO format
  promedio_ponderado: number; // 0-20
  creditos_aprobados: number;
  creditos_totales: number;
  telefono?: string;
  direccion?: string;
}

/**
 * Base de datos simulada de estudiantes UPeU
 * Todos son de Ingeniería de Sistemas, ciclo 6-10
 */
export const UNIVERSITY_STUDENTS_DB: UniversityStudent[] = [
  // === COHORTE 2018 (Ciclo 9-10) ===
  {
    codigo_estudiante: '2018100345',
    dni: '72345678',
    nombres: 'Juan Carlos',
    apellidos: 'Pérez Gómez',
    ciclo: 9,
    estado_academico: 'REGULAR',
    carrera: 'Ingeniería de Sistemas',
    especialidad: 'Desarrollo de Software',
    fecha_ingreso: '2018-03-01',
    promedio_ponderado: 15.8,
    creditos_aprobados: 180,
    creditos_totales: 220,
    telefono: '987654321',
    direccion: 'Av. Los Pinos 123, Lima',
  },
  {
    codigo_estudiante: '2018100567',
    dni: '71234567',
    nombres: 'María Alejandra',
    apellidos: 'López Torres',
    ciclo: 10,
    estado_academico: 'REGULAR',
    carrera: 'Ingeniería de Sistemas',
    especialidad: 'Redes y Telecomunicaciones',
    fecha_ingreso: '2018-03-01',
    promedio_ponderado: 17.2,
    creditos_aprobados: 210,
    creditos_totales: 220,
    telefono: '965432178',
    direccion: 'Jr. Las Flores 456, Lima',
  },
  {
    codigo_estudiante: '2018100892',
    dni: '70987654',
    nombres: 'Carlos Eduardo',
    apellidos: 'Ramírez Silva',
    ciclo: 9,
    estado_academico: 'IRREGULAR',
    carrera: 'Ingeniería de Sistemas',
    especialidad: 'Desarrollo de Software',
    fecha_ingreso: '2018-03-01',
    promedio_ponderado: 13.5,
    creditos_aprobados: 165,
    creditos_totales: 220,
    telefono: '912345678',
    direccion: 'Calle Los Olivos 789, Lima',
  },

  // === COHORTE 2019 (Ciclo 8-9) ===
  {
    codigo_estudiante: '2019100234',
    dni: '73456789',
    nombres: 'Ana Patricia',
    apellidos: 'García Mendoza',
    ciclo: 8,
    estado_academico: 'REGULAR',
    carrera: 'Ingeniería de Sistemas',
    especialidad: 'Gestión de Proyectos TI',
    fecha_ingreso: '2019-03-01',
    promedio_ponderado: 16.4,
    creditos_aprobados: 160,
    creditos_totales: 220,
    telefono: '998877665',
    direccion: 'Av. Central 234, Lima',
  },
  {
    codigo_estudiante: '2019100456',
    dni: '72567890',
    nombres: 'Luis Fernando',
    apellidos: 'Sánchez Rojas',
    ciclo: 9,
    estado_academico: 'REGULAR',
    carrera: 'Ingeniería de Sistemas',
    especialidad: 'Desarrollo de Software',
    fecha_ingreso: '2019-03-01',
    promedio_ponderado: 15.1,
    creditos_aprobados: 175,
    creditos_totales: 220,
    telefono: '945678901',
    direccion: 'Jr. San Martín 567, Lima',
  },
  {
    codigo_estudiante: '2019100678',
    dni: '71678901',
    nombres: 'Sofía Valentina',
    apellidos: 'Flores Castro',
    ciclo: 8,
    estado_academico: 'REGULAR',
    carrera: 'Ingeniería de Sistemas',
    especialidad: 'Redes y Telecomunicaciones',
    fecha_ingreso: '2019-03-01',
    promedio_ponderado: 17.8,
    creditos_aprobados: 165,
    creditos_totales: 220,
    telefono: '932109876',
    direccion: 'Av. Grau 890, Lima',
  },

  // === COHORTE 2020 (Ciclo 7-8) ===
  {
    codigo_estudiante: '2020100123',
    dni: '74567890',
    nombres: 'Diego Andrés',
    apellidos: 'Torres Vega',
    ciclo: 7,
    estado_academico: 'REGULAR',
    carrera: 'Ingeniería de Sistemas',
    especialidad: 'Desarrollo de Software',
    fecha_ingreso: '2020-03-01',
    promedio_ponderado: 14.9,
    creditos_aprobados: 140,
    creditos_totales: 220,
    telefono: '923456789',
    direccion: 'Calle Lima 123, Lima',
  },
  {
    codigo_estudiante: '2020100345',
    dni: '73678901',
    nombres: 'Camila Andrea',
    apellidos: 'Morales Díaz',
    ciclo: 8,
    estado_academico: 'REGULAR',
    carrera: 'Ingeniería de Sistemas',
    especialidad: 'Gestión de Proyectos TI',
    fecha_ingreso: '2020-03-01',
    promedio_ponderado: 16.7,
    creditos_aprobados: 155,
    creditos_totales: 220,
    telefono: '956789012',
    direccion: 'Av. Universidad 456, Lima',
  },
  {
    codigo_estudiante: '2020100567',
    dni: '72789012',
    nombres: 'Roberto Miguel',
    apellidos: 'Herrera Ortiz',
    ciclo: 7,
    estado_academico: 'IRREGULAR',
    carrera: 'Ingeniería de Sistemas',
    especialidad: 'Redes y Telecomunicaciones',
    fecha_ingreso: '2020-03-01',
    promedio_ponderado: 13.2,
    creditos_aprobados: 125,
    creditos_totales: 220,
    telefono: '910987654',
    direccion: 'Jr. Arequipa 789, Lima',
  },

  // === COHORTE 2021 (Ciclo 6-7) ===
  {
    codigo_estudiante: '2021100234',
    dni: '75678901',
    nombres: 'Valeria Isabel',
    apellidos: 'Cruz Paredes',
    ciclo: 6,
    estado_academico: 'REGULAR',
    carrera: 'Ingeniería de Sistemas',
    especialidad: 'Desarrollo de Software',
    fecha_ingreso: '2021-03-01',
    promedio_ponderado: 15.6,
    creditos_aprobados: 120,
    creditos_totales: 220,
    telefono: '934567890',
    direccion: 'Av. Pardo 234, Lima',
  },
  {
    codigo_estudiante: '2021100456',
    dni: '74789012',
    nombres: 'Javier Alonso',
    apellidos: 'Vargas Mejía',
    ciclo: 7,
    estado_academico: 'REGULAR',
    carrera: 'Ingeniería de Sistemas',
    especialidad: 'Redes y Telecomunicaciones',
    fecha_ingreso: '2021-03-01',
    promedio_ponderado: 16.3,
    creditos_aprobados: 135,
    creditos_totales: 220,
    telefono: '967890123',
    direccion: 'Calle Bolognesi 567, Lima',
  },
  {
    codigo_estudiante: '2021100678',
    dni: '73890123',
    nombres: 'Daniela Fernanda',
    apellidos: 'Quispe Ramos',
    ciclo: 6,
    estado_academico: 'REGULAR',
    carrera: 'Ingeniería de Sistemas',
    especialidad: 'Gestión de Proyectos TI',
    fecha_ingreso: '2021-03-01',
    promedio_ponderado: 17.1,
    creditos_aprobados: 125,
    creditos_totales: 220,
    telefono: '921098765',
    direccion: 'Jr. Tacna 890, Lima',
  },
  {
    codigo_estudiante: '2021100789',
    dni: '72901234',
    nombres: 'Fernando José',
    apellidos: 'Chávez Robles',
    ciclo: 6,
    estado_academico: 'IRREGULAR',
    carrera: 'Ingeniería de Sistemas',
    especialidad: 'Desarrollo de Software',
    fecha_ingreso: '2021-03-01',
    promedio_ponderado: 12.8,
    creditos_aprobados: 105,
    creditos_totales: 220,
    telefono: '954321098',
    direccion: 'Av. 28 de Julio 123, Lima',
  },

  // === MÁS ESTUDIANTES COHORTE 2021 (Ciclo 6) ===
  {
    codigo_estudiante: '2021100890',
    dni: '71012345',
    nombres: 'Luciana Gabriela',
    apellidos: 'Salazar Campos',
    ciclo: 6,
    estado_academico: 'REGULAR',
    carrera: 'Ingeniería de Sistemas',
    especialidad: 'Desarrollo de Software',
    fecha_ingreso: '2021-03-01',
    promedio_ponderado: 14.7,
    creditos_aprobados: 115,
    creditos_totales: 220,
    telefono: '938765432',
    direccion: 'Calle Cusco 456, Lima',
  },
  {
    codigo_estudiante: '2021101012',
    dni: '70123456',
    nombres: 'Sebastián Mateo',
    apellidos: 'Mendoza Lagos',
    ciclo: 6,
    estado_academico: 'REGULAR',
    carrera: 'Ingeniería de Sistemas',
    especialidad: 'Redes y Telecomunicaciones',
    fecha_ingreso: '2021-03-01',
    promedio_ponderado: 16.9,
    creditos_aprobados: 130,
    creditos_totales: 220,
    telefono: '971234567',
    direccion: 'Av. Benavides 789, Lima',
  },

  // === COHORTE 2020 (MÁS ESTUDIANTES) ===
  {
    codigo_estudiante: '2020100789',
    dni: '71890123',
    nombres: 'Gabriela Nicole',
    apellidos: 'Aguirre Fernández',
    ciclo: 7,
    estado_academico: 'REGULAR',
    carrera: 'Ingeniería de Sistemas',
    especialidad: 'Desarrollo de Software',
    fecha_ingreso: '2020-03-01',
    promedio_ponderado: 15.4,
    creditos_aprobados: 140,
    creditos_totales: 220,
    telefono: '942109876',
    direccion: 'Jr. Callao 234, Lima',
  },
  {
    codigo_estudiante: '2020100901',
    dni: '70901234',
    nombres: 'Mateo Alonso',
    apellidos: 'Reyes Gutiérrez',
    ciclo: 8,
    estado_academico: 'REGULAR',
    carrera: 'Ingeniería de Sistemas',
    especialidad: 'Gestión de Proyectos TI',
    fecha_ingreso: '2020-03-01',
    promedio_ponderado: 17.5,
    creditos_aprobados: 160,
    creditos_totales: 220,
    telefono: '965432109',
    direccion: 'Av. La Marina 567, Lima',
  },

  // === COHORTE 2019 (MÁS ESTUDIANTES) ===
  {
    codigo_estudiante: '2019100789',
    dni: '70789012',
    nombres: 'Isabella María',
    apellidos: 'Córdova Sandoval',
    ciclo: 8,
    estado_academico: 'IRREGULAR',
    carrera: 'Ingeniería de Sistemas',
    especialidad: 'Desarrollo de Software',
    fecha_ingreso: '2019-03-01',
    promedio_ponderado: 13.9,
    creditos_aprobados: 150,
    creditos_totales: 220,
    telefono: '918765432',
    direccion: 'Calle Puno 890, Lima',
  },
  {
    codigo_estudiante: '2019100890',
    dni: '69890123',
    nombres: 'Rodrigo Gabriel',
    apellidos: 'Navarro Espinoza',
    ciclo: 9,
    estado_academico: 'REGULAR',
    carrera: 'Ingeniería de Sistemas',
    especialidad: 'Redes y Telecomunicaciones',
    fecha_ingreso: '2019-03-01',
    promedio_ponderado: 16.1,
    creditos_aprobados: 180,
    creditos_totales: 220,
    telefono: '951234567',
    direccion: 'Av. Aviación 123, Lima',
  },
];

/**
 * Buscar estudiantes por prefijo de código
 * @param prefix - Primeros dígitos del código (ej: "201", "2018")
 * @param limit - Número máximo de resultados (default: 20)
 */
export function searchStudentsByCode(prefix: string, limit: number = 20): UniversityStudent[] {
  if (!prefix || prefix.length < 2) {
    return [];
  }

  return UNIVERSITY_STUDENTS_DB
    .filter(student => student.codigo_estudiante.startsWith(prefix))
    .slice(0, limit);
}

/**
 * Obtener estudiante por código completo
 * @param codigo - Código completo del estudiante
 */
export function getStudentByCode(codigo: string): UniversityStudent | null {
  return UNIVERSITY_STUDENTS_DB.find(student => student.codigo_estudiante === codigo) || null;
}

/**
 * Generar email institucional desde nombres y apellidos
 * @param nombres - Nombres del estudiante
 * @param apellidos - Apellidos del estudiante
 */
export function generateInstitutionalEmail(nombres: string, apellidos: string): string {
  const normalizarTexto = (texto: string): string => {
    return texto
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Remover acentos
      .replace(/[^a-z\s]/g, '') // Solo letras
      .trim();
  };

  const primerNombre = normalizarTexto(nombres.split(' ')[0]);
  const primerApellido = normalizarTexto(apellidos.split(' ')[0]);

  return `${primerNombre}.${primerApellido}@upeu.edu.pe`;
}

/**
 * Verificar si el estudiante es apto para PPP
 * @param ciclo - Ciclo académico del estudiante
 */
export function isEligibleForPPP(ciclo: number): boolean {
  return ciclo >= 6;
}
