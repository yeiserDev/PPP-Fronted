'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface Resolucion {
  _id: string;
  numero_resolucion: string;
  tipo: string;
  asunto: string;
  descripcion: string;
  estado: string;
  fecha_emision: string;
  fecha_vigencia: string;
  estudiantes_afectados: Array<{
    _id: string;
    nombres: string;
    apellidos: string;
    codigo_estudiante: string;
  }>;
  emitido_por: {
    nombres: string;
    apellidos: string;
  };
}

export default function ResolucionesPage() {
  const router = useRouter();
  const [resoluciones, setResoluciones] = useState<Resolucion[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    tipo: '',
    estado: ''
  });
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    fetchResoluciones();
  }, [filters]);

  const fetchResoluciones = async () => {
    try {
      const token = localStorage.getItem('token');
      const params = new URLSearchParams();
      if (filters.tipo) params.append('tipo', filters.tipo);
      if (filters.estado) params.append('estado', filters.estado);

      const response = await fetch(`http://localhost:5000/api/resoluciones?${params}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      if (data.success) {
        setResoluciones(data.data);
      }
    } catch (error) {
      console.error('Error al obtener resoluciones:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePublicar = async (id: string) => {
    if (!confirm('¿Está seguro de publicar esta resolución?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/resoluciones/${id}/publicar`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      if (data.success) {
        alert('Resolución publicada exitosamente');
        fetchResoluciones();
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error('Error al publicar resolución:', error);
      alert('Error al publicar resolución');
    }
  };

  const handleAnular = async (id: string) => {
    const motivo = prompt('Ingrese el motivo de anulación:');
    if (!motivo) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/resoluciones/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ motivo })
      });

      const data = await response.json();
      if (data.success) {
        alert('Resolución anulada exitosamente');
        fetchResoluciones();
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error('Error al anular resolución:', error);
      alert('Error al anular resolución');
    }
  };

  const getTipoLabel = (tipo: string) => {
    const tipos: Record<string, string> = {
      'aprobacion_ppp': 'Aprobación de PPP',
      'designacion_tutor': 'Designación de Tutor',
      'modificacion_practica': 'Modificación de Práctica',
      'culminacion_practica': 'Culminación de Práctica'
    };
    return tipos[tipo] || tipo;
  };

  const getEstadoBadge = (estado: string) => {
    const badges: Record<string, string> = {
      'borrador': 'bg-gray-100 text-gray-800',
      'publicada': 'bg-green-100 text-green-800',
      'anulada': 'bg-red-100 text-red-800'
    };
    return badges[estado] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Resoluciones</h1>
              <p className="mt-1 text-sm text-gray-600">
                Gestiona las resoluciones de prácticas pre-profesionales
              </p>
            </div>
            <button
              onClick={() => router.push('/dashboard/coordinador')}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <i className="fas fa-arrow-left mr-2"></i>
              Volver al Dashboard
            </button>
          </div>

          {/* Filters */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tipo de Resolución
              </label>
              <select
                value={filters.tipo}
                onChange={(e) => setFilters({ ...filters, tipo: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Todos los tipos</option>
                <option value="aprobacion_ppp">Aprobación de PPP</option>
                <option value="designacion_tutor">Designación de Tutor</option>
                <option value="modificacion_practica">Modificación de Práctica</option>
                <option value="culminacion_practica">Culminación de Práctica</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Estado
              </label>
              <select
                value={filters.estado}
                onChange={(e) => setFilters({ ...filters, estado: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Todos los estados</option>
                <option value="borrador">Borrador</option>
                <option value="publicada">Publicada</option>
                <option value="anulada">Anulada</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Resoluciones List */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {resoluciones.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <i className="fas fa-file-text text-6xl text-gray-300 mb-4"></i>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No hay resoluciones
            </h3>
            <p className="text-gray-600">
              Las resoluciones se generarán automáticamente al aprobar solicitudes.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {resoluciones.map((resolucion) => (
              <div
                key={resolucion._id}
                className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow p-6"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        Resolución N° {resolucion.numero_resolucion}-{new Date(resolucion.fecha_emision).getFullYear()}
                      </h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getEstadoBadge(resolucion.estado)}`}>
                        {resolucion.estado.toUpperCase()}
                      </span>
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {getTipoLabel(resolucion.tipo)}
                      </span>
                    </div>

                    <p className="text-gray-900 font-medium mb-2">{resolucion.asunto}</p>
                    <p className="text-sm text-gray-600 mb-3">{resolucion.descripcion}</p>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">Emitido por:</span>
                        <p className="font-medium text-gray-900">
                          {resolucion.emitido_por?.nombres} {resolucion.emitido_por?.apellidos}
                        </p>
                      </div>
                      <div>
                        <span className="text-gray-500">Fecha de Emisión:</span>
                        <p className="font-medium text-gray-900">
                          {new Date(resolucion.fecha_emision).toLocaleDateString('es-PE')}
                        </p>
                      </div>
                      <div>
                        <span className="text-gray-500">Estudiantes Afectados:</span>
                        <p className="font-medium text-gray-900">
                          {resolucion.estudiantes_afectados.length} estudiante(s)
                        </p>
                      </div>
                    </div>

                    {resolucion.estudiantes_afectados.length > 0 && (
                      <div className="mt-3">
                        <div className="flex flex-wrap gap-2">
                          {resolucion.estudiantes_afectados.map((estudiante) => (
                            <span
                              key={estudiante._id}
                              className="inline-flex items-center px-3 py-1 rounded-full text-xs bg-gray-100 text-gray-700"
                            >
                              <i className="fas fa-user-graduate mr-2"></i>
                              {estudiante.nombres} {estudiante.apellidos} ({estudiante.codigo_estudiante})
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="ml-4 flex flex-col gap-2">
                    <button
                      onClick={() => router.push(`/dashboard/coordinador/resoluciones/${resolucion._id}`)}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                    >
                      <i className="fas fa-eye mr-2"></i>
                      Ver Detalle
                    </button>

                    {resolucion.estado === 'borrador' && (
                      <button
                        onClick={() => handlePublicar(resolucion._id)}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                      >
                        <i className="fas fa-check mr-2"></i>
                        Publicar
                      </button>
                    )}

                    {resolucion.estado === 'publicada' && (
                      <button
                        onClick={() => handleAnular(resolucion._id)}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
                      >
                        <i className="fas fa-ban mr-2"></i>
                        Anular
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
