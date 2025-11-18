// lib/data/empresas-contactos.ts
// Simulación de datos de SUNAT - Relación entre empresas y sus contactos

export interface ContactoEmpresa {
  ruc: string;
  supervisor: {
    nombres: string;
    apellidos: string;
    cargo: string;
    email: string;
    telefono: string;
  };
  gerente: {
    nombres: string;
    apellidos: string;
    cargo: string;
    email: string;
    telefono: string;
  };
}

// Datos simulados que "vendrian de SUNAT" al seleccionar una empresa
export const EMPRESAS_CONTACTOS: ContactoEmpresa[] = [
  {
    ruc: '20123456789',
    supervisor: {
      nombres: 'María Elena',
      apellidos: 'López Rodríguez',
      cargo: 'Jefe de Desarrollo',
      email: 'maria.lopez@techsolutions.com.pe',
      telefono: '987654322'
    },
    gerente: {
      nombres: 'Carlos Alberto',
      apellidos: 'García Pérez',
      cargo: 'Gerente General',
      email: 'carlos.garcia@techsolutions.com.pe',
      telefono: '987654321'
    }
  },
  {
    ruc: '20987654321',
    supervisor: {
      nombres: 'Ana Patricia',
      apellidos: 'Fernández Vega',
      cargo: 'Jefe de Proyectos',
      email: 'ana.fernandez@digitalinnovation.pe',
      telefono: '987654324'
    },
    gerente: {
      nombres: 'José Luis',
      apellidos: 'Martínez Flores',
      cargo: 'Gerente de Tecnología',
      email: 'jose.martinez@digitalinnovation.pe',
      telefono: '987654323'
    }
  },
  {
    ruc: '20111222333',
    supervisor: {
      nombres: 'Diana Carolina',
      apellidos: 'Ramírez Castro',
      cargo: 'Jefe de Calidad',
      email: 'diana.ramirez@softwarefactory.pe',
      telefono: '987654326'
    },
    gerente: {
      nombres: 'Roberto Carlos',
      apellidos: 'Sánchez Torres',
      cargo: 'Gerente de Operaciones',
      email: 'roberto.sanchez@softwarefactory.pe',
      telefono: '987654325'
    }
  },
  {
    ruc: '20222333444',
    supervisor: {
      nombres: 'Carmen Rosa',
      apellidos: 'Vargas Mendoza',
      cargo: 'Jefe de Soporte',
      email: 'carmen.vargas@cloudservices.pe',
      telefono: '987654328'
    },
    gerente: {
      nombres: 'Luis Fernando',
      apellidos: 'Gutiérrez Ramos',
      cargo: 'Gerente de Infraestructura',
      email: 'luis.gutierrez@cloudservices.pe',
      telefono: '987654327'
    }
  },
  {
    ruc: '20333444555',
    supervisor: {
      nombres: 'Andrea Sofía',
      apellidos: 'Mendoza Ríos',
      cargo: 'Jefe de Seguridad',
      email: 'andrea.mendoza@cybersec.pe',
      telefono: '987654360'
    },
    gerente: {
      nombres: 'Miguel Ángel',
      apellidos: 'Torres Salazar',
      cargo: 'Gerente General',
      email: 'miguel.torres@cybersec.pe',
      telefono: '987654359'
    }
  },
  {
    ruc: '20567890123',
    supervisor: {
      nombres: 'Lucía Isabel',
      apellidos: 'Herrera Campos',
      cargo: 'Jefe de Supervisión',
      email: 'lucia.herrera@constructoralima.pe',
      telefono: '987654330'
    },
    gerente: {
      nombres: 'Pedro Antonio',
      apellidos: 'Morales Silva',
      cargo: 'Gerente de Obras',
      email: 'pedro.morales@constructoralima.pe',
      telefono: '987654329'
    }
  },
  {
    ruc: '20444555666',
    supervisor: {
      nombres: 'Rosa María',
      apellidos: 'Jiménez Ortiz',
      cargo: 'Jefe de Proyectos',
      email: 'rosa.jimenez@peruedificaciones.pe',
      telefono: '987654332'
    },
    gerente: {
      nombres: 'Miguel Ángel',
      apellidos: 'Castro Rojas',
      cargo: 'Gerente General',
      email: 'miguel.castro@peruedificaciones.pe',
      telefono: '987654331'
    }
  },
  {
    ruc: '20666777888',
    supervisor: {
      nombres: 'Patricia Violeta',
      apellidos: 'Quispe Huamán',
      cargo: 'Directora Académica',
      email: 'patricia.quispe@uni.edu.pe',
      telefono: '987654334'
    },
    gerente: {
      nombres: 'Eduardo Manuel',
      apellidos: 'Paredes Luna',
      cargo: 'Jefe de Investigación',
      email: 'eduardo.paredes@uni.edu.pe',
      telefono: '987654333'
    }
  },
  {
    ruc: '20777888999',
    supervisor: {
      nombres: 'Sofía Gabriela',
      apellidos: 'Medina Chávez',
      cargo: 'Jefe de Prácticas',
      email: 'sofia.medina@itp.edu.pe',
      telefono: '987654336'
    },
    gerente: {
      nombres: 'Javier Alejandro',
      apellidos: 'Delgado Núñez',
      cargo: 'Gerente Académico',
      email: 'javier.delgado@itp.edu.pe',
      telefono: '987654335'
    }
  },
  {
    ruc: '20999000111',
    supervisor: {
      nombres: 'Mónica Elena',
      apellidos: 'Reyes Salas',
      cargo: 'Jefe de Enfermería',
      email: 'monica.reyes@hospitalsanjose.pe',
      telefono: '987654338'
    },
    gerente: {
      nombres: 'Alberto Enrique',
      apellidos: 'Torres Mejía',
      cargo: 'Director Médico',
      email: 'alberto.torres@hospitalsanjose.pe',
      telefono: '987654337'
    }
  }
];

// Función para obtener contactos de una empresa por RUC
export function obtenerContactosPorRuc(ruc: string): ContactoEmpresa | undefined {
  return EMPRESAS_CONTACTOS.find(contacto => contacto.ruc === ruc);
}

// Función para obtener contactos de una empresa por ID de MongoDB
export function obtenerContactosPorEmpresaId(_id: string, empresas: any[]): ContactoEmpresa | undefined {
  const empresa = empresas.find(e => e._id === _id);
  if (empresa && empresa.ruc) {
    return obtenerContactosPorRuc(empresa.ruc);
  }
  return undefined;
}

