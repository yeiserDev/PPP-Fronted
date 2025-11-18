// lib/data/personas.ts
// ⚠️ LIBRERÍA LOCAL DE PERSONAS - Proyecto académico sin APIs de RENIEC
// Datos preestablecidos para autocomplete de DNI en formularios

export interface PersonaLocal {
  dni: string;
  nombres: string;
  apellidos: string;
  email?: string;
  telefono?: string;
  cargo?: string;
}

export const PERSONAS_LOCALES: PersonaLocal[] = [
  // Gerentes y Supervisores de Tecnología
  {
    dni: '12345678',
    nombres: 'Carlos Alberto',
    apellidos: 'García Pérez',
    email: 'carlos.garcia@techsolutions.com.pe',
    telefono: '987654321',
    cargo: 'Gerente General',
  },
  {
    dni: '23456789',
    nombres: 'María Elena',
    apellidos: 'López Rodríguez',
    email: 'maria.lopez@techsolutions.com.pe',
    telefono: '987654322',
    cargo: 'Jefe de Desarrollo',
  },
  {
    dni: '34567890',
    nombres: 'José Luis',
    apellidos: 'Martínez Flores',
    email: 'jose.martinez@digitalinnovation.pe',
    telefono: '987654323',
    cargo: 'Gerente de Tecnología',
  },
  {
    dni: '45678901',
    nombres: 'Ana Patricia',
    apellidos: 'Fernández Vega',
    email: 'ana.fernandez@digitalinnovation.pe',
    telefono: '987654324',
    cargo: 'Jefe de Proyectos',
  },
  {
    dni: '56789012',
    nombres: 'Roberto Carlos',
    apellidos: 'Sánchez Torres',
    email: 'roberto.sanchez@softwarefactory.pe',
    telefono: '987654325',
    cargo: 'Gerente de Operaciones',
  },
  {
    dni: '67890123',
    nombres: 'Diana Carolina',
    apellidos: 'Ramírez Castro',
    email: 'diana.ramirez@softwarefactory.pe',
    telefono: '987654326',
    cargo: 'Jefe de Calidad',
  },
  {
    dni: '78901234',
    nombres: 'Luis Fernando',
    apellidos: 'Gutiérrez Ramos',
    email: 'luis.gutierrez@cloudservices.pe',
    telefono: '987654327',
    cargo: 'Gerente de Infraestructura',
  },
  {
    dni: '89012345',
    nombres: 'Carmen Rosa',
    apellidos: 'Vargas Mendoza',
    email: 'carmen.vargas@cloudservices.pe',
    telefono: '987654328',
    cargo: 'Jefe de Soporte',
  },

  // Gerentes y Supervisores de Construcción
  {
    dni: '90123456',
    nombres: 'Pedro Antonio',
    apellidos: 'Morales Silva',
    email: 'pedro.morales@constructoralima.pe',
    telefono: '987654329',
    cargo: 'Gerente de Obras',
  },
  {
    dni: '01234567',
    nombres: 'Lucía Isabel',
    apellidos: 'Herrera Campos',
    email: 'lucia.herrera@constructoralima.pe',
    telefono: '987654330',
    cargo: 'Jefe de Supervisión',
  },
  {
    dni: '11111111',
    nombres: 'Miguel Ángel',
    apellidos: 'Castro Rojas',
    email: 'miguel.castro@peruedificaciones.pe',
    telefono: '987654331',
    cargo: 'Gerente General',
  },
  {
    dni: '22222222',
    nombres: 'Rosa María',
    apellidos: 'Jiménez Ortiz',
    email: 'rosa.jimenez@peruedificaciones.pe',
    telefono: '987654332',
    cargo: 'Jefe de Proyectos',
  },

  // Gerentes y Supervisores de Educación
  {
    dni: '33333333',
    nombres: 'Eduardo Manuel',
    apellidos: 'Paredes Luna',
    email: 'eduardo.paredes@uni.edu.pe',
    telefono: '987654333',
    cargo: 'Jefe de Investigación',
  },
  {
    dni: '44444444',
    nombres: 'Patricia Violeta',
    apellidos: 'Quispe Huamán',
    email: 'patricia.quispe@uni.edu.pe',
    telefono: '987654334',
    cargo: 'Directora Académica',
  },
  {
    dni: '55555555',
    nombres: 'Javier Alejandro',
    apellidos: 'Delgado Núñez',
    email: 'javier.delgado@itp.edu.pe',
    telefono: '987654335',
    cargo: 'Gerente Académico',
  },
  {
    dni: '66666666',
    nombres: 'Sofía Gabriela',
    apellidos: 'Medina Chávez',
    email: 'sofia.medina@itp.edu.pe',
    telefono: '987654336',
    cargo: 'Jefe de Prácticas',
  },

  // Gerentes y Supervisores de Salud
  {
    dni: '77777777',
    nombres: 'Alberto Enrique',
    apellidos: 'Torres Mejía',
    email: 'alberto.torres@hospitalsanjose.pe',
    telefono: '987654337',
    cargo: 'Director Médico',
  },
  {
    dni: '88888888',
    nombres: 'Mónica Elena',
    apellidos: 'Reyes Salas',
    email: 'monica.reyes@hospitalsanjose.pe',
    telefono: '987654338',
    cargo: 'Jefe de Enfermería',
  },
  {
    dni: '99999999',
    nombres: 'Ricardo Martín',
    apellidos: 'Velásquez Cruz',
    email: 'ricardo.velasquez@clinicainternacional.pe',
    telefono: '987654339',
    cargo: 'Gerente de Operaciones',
  },
  {
    dni: '10101010',
    nombres: 'Claudia Beatriz',
    apellidos: 'Navarro Pineda',
    email: 'claudia.navarro@clinicainternacional.pe',
    telefono: '987654340',
    cargo: 'Jefe de Calidad',
  },

  // Gerentes y Supervisores de Manufactura
  {
    dni: '20202020',
    nombres: 'Fernando José',
    apellidos: 'Rojas Alarcón',
    email: 'fernando.rojas@textilesperu.pe',
    telefono: '987654341',
    cargo: 'Gerente de Producción',
  },
  {
    dni: '30303030',
    nombres: 'Vanessa Paola',
    apellidos: 'Muñoz Ríos',
    email: 'vanessa.munoz@textilesperu.pe',
    telefono: '987654342',
    cargo: 'Jefe de Calidad',
  },
  {
    dni: '40404040',
    nombres: 'Sergio Daniel',
    apellidos: 'Ponce Vilca',
    email: 'sergio.ponce@metalmecanica.pe',
    telefono: '987654343',
    cargo: 'Gerente de Planta',
  },
  {
    dni: '50505050',
    nombres: 'Julia Andrea',
    apellidos: 'Salazar Gómez',
    email: 'julia.salazar@metalmecanica.pe',
    telefono: '987654344',
    cargo: 'Jefe de Mantenimiento',
  },

  // Gerentes y Supervisores de Servicios
  {
    dni: '60606060',
    nombres: 'Andrés Felipe',
    apellidos: 'Carrillo Mendoza',
    email: 'andres.carrillo@consultorialima.pe',
    telefono: '987654345',
    cargo: 'Gerente Consultor',
  },
  {
    dni: '70707070',
    nombres: 'Gabriela Cecilia',
    apellidos: 'Bustamante Espinoza',
    email: 'gabriela.bustamante@consultorialima.pe',
    telefono: '987654346',
    cargo: 'Jefe de Auditoría',
  },
  {
    dni: '80808080',
    nombres: 'Martín Ricardo',
    apellidos: 'Acosta Peña',
    email: 'martin.acosta@logisticaexpress.pe',
    telefono: '987654347',
    cargo: 'Gerente de Logística',
  },
  {
    dni: '90909090',
    nombres: 'Daniela Lucía',
    apellidos: 'Solís Paredes',
    email: 'daniela.solis@logisticaexpress.pe',
    telefono: '987654348',
    cargo: 'Jefe de Operaciones',
  },

  // Gerentes y Supervisores de Comercio
  {
    dni: '12121212',
    nombres: 'Oscar Iván',
    apellidos: 'Huamán Contreras',
    email: 'oscar.huaman@comercialelsol.pe',
    telefono: '987654349',
    cargo: 'Gerente Comercial',
  },
  {
    dni: '13131313',
    nombres: 'Melissa Roxana',
    apellidos: 'Cordova Pacheco',
    email: 'melissa.cordova@comercialelsol.pe',
    telefono: '987654350',
    cargo: 'Jefe de Ventas',
  },
  {
    dni: '14141414',
    nombres: 'Gustavo Adolfo',
    apellidos: 'Palomino Aguilar',
    email: 'gustavo.palomino@supermercados.pe',
    telefono: '987654351',
    cargo: 'Gerente de Tienda',
  },
  {
    dni: '15151515',
    nombres: 'Sandra Milena',
    apellidos: 'Villanueva Tapia',
    email: 'sandra.villanueva@supermercados.pe',
    telefono: '987654352',
    cargo: 'Jefe de Recursos Humanos',
  },
];

// Función de búsqueda por DNI
export function buscarPersonaPorDni(dni: string): PersonaLocal | undefined {
  return PERSONAS_LOCALES.find(persona => persona.dni === dni);
}

// Función de búsqueda por texto (nombres, apellidos o DNI)
export function buscarPersonas(query: string): PersonaLocal[] {
  const queryLower = query.toLowerCase().trim();

  if (!queryLower) {
    return PERSONAS_LOCALES;
  }

  return PERSONAS_LOCALES.filter(persona =>
    persona.dni.includes(queryLower) ||
    persona.nombres.toLowerCase().includes(queryLower) ||
    persona.apellidos.toLowerCase().includes(queryLower)
  );
}

// Función para obtener nombre completo
export function obtenerNombreCompleto(persona: PersonaLocal): string {
  return `${persona.nombres} ${persona.apellidos}`;
}

// Función para validar DNI peruano (8 dígitos)
export function validarDni(dni: string): boolean {
  return /^\d{8}$/.test(dni);
}
