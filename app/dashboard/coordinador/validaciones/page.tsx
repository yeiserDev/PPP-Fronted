'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import { 
  CheckCircle2, 
  XCircle, 
  Eye, 
  Calendar, 
  Building2, 
  Clock,
  FileText,
  User,
  AlertCircle,
  Filter,
  Search
} from 'lucide-react';
import type { Solicitud } from '@/types/solicitud';

// ⚠️ Estados según CONTEXT_SHARED.md línea 283
const ESTADOS_COLOR = {
  borrador: 'bg-gray-100 text-gray-800 border-gray-200',
  pendiente: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  en_revision: 'bg-blue-100 text-blue-800 border-blue-200',
  observado: 'bg-orange-100 text-orange-800 border-orange-200',
  aprobado: 'bg-green-100 text-green-800 border-green-200',
  rechazado: 'bg-red-100 text-red-800 border-red-200',
  cancelado: 'bg-gray-100 text-gray-800 border-gray-200',
};

const ESTADOS_ICON = {
  borrador: FileText,
  pendiente: Clock,
  en_revision: AlertCircle,
  observado: Eye,
  aprobado: CheckCircle2,
  rechazado: XCircle,
  cancelado: XCircle,
};

export default function ValidacionesPage() {
  const router = useRouter();
  const [solicitudes, setSolicitudes] = useState<Solicitud[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtroEstado, setFiltroEstado] = useState<string>('pendiente');
  const [busqueda, setBusqueda] = useState('');
  const [selectedSolicitud, setSelectedSolicitud] = useState<Solicitud | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [accion, setAccion] = useState<'aprobar' | 'rechazar' | null>(null);
  const [observacion, setObservacion] = useState('');
  const [procesando, setProcesando] = useState(false);

  useEffect(() => {
    cargarSolicitudes();
  }, []);

  const cargarSolicitudes = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/api/solicitudes') as any;
      
      if (response.success) {
        setSolicitudes(response.data);
      }
    } catch (error: any) {
      console.error('Error al cargar solicitudes:', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleValidar = async () => {
    if (!selectedSolicitud || !accion) return;

    try {
      setProcesando(true);

      // ⚠️ Usar endpoint correcto según CONTEXT_SHARED.md
      const endpoint = `/api/solicitudes/${selectedSolicitud._id}/validar`;

      const response = await apiClient.post(endpoint, {
        aprobado: accion === 'aprobar',
        observaciones: observacion || undefined,
      }) as any;

      if (response.success) {
        console.log(`Solicitud ${accion === 'aprobar' ? 'aprobada' : 'rechazada'} exitosamente`);
        setShowModal(false);
        setSelectedSolicitud(null);
        setObservacion('');
        setAccion(null);
        cargarSolicitudes();
      }
    } catch (error: any) {
      console.error('Error al validar solicitud:', error.message);
      alert(error.message || 'Error al procesar la solicitud');
    } finally {
      setProcesando(false);
    }
  };

  const solicitudesFiltradas = solicitudes
    .filter(s => filtroEstado === '' || s.estado === filtroEstado)
    .filter(s => {
      if (!busqueda) return true;
      const searchLower = busqueda.toLowerCase();
      const estudianteNombre = typeof s.estudiante === 'object' 
        ? `${s.estudiante.nombres} ${s.estudiante.apellidos}`.toLowerCase()
        : '';
      const empresaNombre = typeof s.empresa === 'object'
        ? s.empresa.razon_social.toLowerCase()
        : '';
      return estudianteNombre.includes(searchLower) || empresaNombre.includes(searchLower);
    });

  const formatearFecha = (fecha: string | Date) => {
    return new Date(fecha).toLocaleDateString('es-PE', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const obtenerEstudianteNombre = (estudiante: string | any) => {
    if (typeof estudiante === 'string') return 'Estudiante';
    return `${estudiante?.nombres || ''} ${estudiante?.apellidos || ''}`.trim();
  };

  const obtenerEmpresaNombre = (empresa: string | any) => {
    if (typeof empresa === 'string') return 'Empresa';
    return empresa?.razon_social || 'Empresa';
  };

  const menuItems = [
    { icon: 'fas fa-check-circle', label: 'Validar Solicitudes', href: '/dashboard/coordinador/validaciones' },
    { icon: 'fas fa-briefcase', label: 'Prácticas en Curso', href: '/dashboard/coordinador/practicas' },
    { icon: 'fas fa-building', label: 'Empresas', href: '/dashboard/coordinador/empresas' },
    { icon: 'fas fa-chart-bar', label: 'Reportes', href: '/dashboard/coordinador/reportes' },
  ];

  if (loading) {
    return (
      <DashboardLayout role="coordinador" menuItems={menuItems}>
        <div className="flex justify-center items-center h-64">
          <LoadingSpinner size="lg" />
        </div>
      </DashboardLayout>
    );
  }

  const estadisticas = {
    pendientes: solicitudes.filter(s => s.estado === 'pendiente').length,
    enRevision: solicitudes.filter(s => s.estado === 'en_revision').length,
    aprobadas: solicitudes.filter(s => s.estado === 'aprobado').length,
    rechazadas: solicitudes.filter(s => s.estado === 'rechazado').length,
    total: solicitudes.length,
  };

  return (
    <DashboardLayout role="coordinador" menuItems={menuItems}>
      <div className="space-y-6">
        {/* Header Moderno */}
        <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-700 rounded-2xl p-8 shadow-lg">
          <div className="absolute inset-0 bg-black/5"></div>
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2"></div>
          
          <div className="relative z-10">
            <div className="flex items-center space-x-2 mb-2">
              <div className="w-1 h-8 bg-white rounded-full"></div>
              <p className="text-blue-100 text-sm font-medium tracking-wide uppercase">
                Panel de Validación
              </p>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Validar Solicitudes</h1>
            <p className="text-blue-100 text-lg">
              Revisa y aprueba las solicitudes de práctica pre-profesional
            </p>
          </div>
        </div>

        {/* Estadísticas */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-yellow-50 border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">Pendientes</p>
                  <h3 className="text-3xl font-bold text-yellow-700">{estadisticas.pendientes}</h3>
                </div>
                <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
                  <Clock className="w-6 h-6 text-yellow-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-blue-50 border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">En Revisión</p>
                  <h3 className="text-3xl font-bold text-blue-700">{estadisticas.enRevision}</h3>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <AlertCircle className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-green-50 border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">Aprobadas</p>
                  <h3 className="text-3xl font-bold text-green-700">{estadisticas.aprobadas}</h3>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-blue-50 border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">Total</p>
                  <h3 className="text-3xl font-bold text-blue-700">{estadisticas.total}</h3>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <FileText className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filtros y Búsqueda */}
        <Card className="shadow-sm border-gray-200">
          <CardHeader className="border-b border-gray-100 bg-gray-50/50">
            <CardTitle className="text-sm font-semibold text-gray-700 uppercase tracking-wide flex items-center">
              <Filter className="w-4 h-4 mr-2" />
              Filtros
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="space-y-4">
              {/* Búsqueda */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Buscar por estudiante o empresa..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Filtro por estado */}
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setFiltroEstado('')}
                  className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                    filtroEstado === '' 
                      ? 'bg-[#003465] text-white shadow-md' 
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Todas ({solicitudes.length})
                </button>
                {Object.keys(ESTADOS_COLOR).map((estado) => {
                  const count = solicitudes.filter(s => s.estado === estado).length;
                  if (count === 0) return null;
                  const estadoColor = ESTADOS_COLOR[estado as keyof typeof ESTADOS_COLOR];
                  
                  return (
                    <button
                      key={estado}
                      onClick={() => setFiltroEstado(estado)}
                      className={`px-4 py-2 rounded-lg font-medium text-sm transition-all border-2 ${
                        filtroEstado === estado 
                          ? estadoColor + ' shadow-md'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border-gray-200'
                      }`}
                    >
                      {estado.replace(/_/g, ' ')} ({count})
                    </button>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Lista de Solicitudes */}
        {solicitudesFiltradas.length === 0 ? (
          <Card>
            <CardContent className="pt-12 pb-12">
              <div className="text-center">
                <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No hay solicitudes con los filtros seleccionados
                </h3>
                <p className="text-gray-600">
                  Ajusta los filtros para ver otras solicitudes
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {solicitudesFiltradas.map((solicitud) => {
              const EstadoIcon = ESTADOS_ICON[solicitud.estado as keyof typeof ESTADOS_ICON];
              const estadoColor = ESTADOS_COLOR[solicitud.estado as keyof typeof ESTADOS_COLOR];
              
              return (
                <Card key={solicitud._id} className="border-gray-200 hover:shadow-lg hover:border-blue-300 transition-all duration-200">
                  <CardContent className="p-6">
                    {/* Header de la card */}
                    <div className="flex items-center justify-between mb-5 pb-4 border-b border-gray-100">
                      <div className="flex items-center space-x-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center border-2 ${estadoColor}`}>
                          <EstadoIcon className="w-5 h-5" />
                        </div>
                        <div>
                          <span className={`px-3 py-1 rounded-full text-xs font-bold border-2 ${estadoColor}`}>
                            {solicitud.estado.replace(/_/g, ' ')}
                          </span>
                          <p className="text-xs text-gray-500 mt-1">
                            ID: {solicitud._id.slice(-8)}
                          </p>
                        </div>
                      </div>
                      
                      {/* Botones de acción */}
                      <div className="flex items-center space-x-2">
                        {solicitud.estado === 'pendiente' && (
                          <>
                            <button
                              onClick={() => {
                                setSelectedSolicitud(solicitud);
                                setAccion('aprobar');
                                setShowModal(true);
                              }}
                              className="px-4 py-2 bg-green-50 text-green-700 hover:bg-green-100 rounded-lg font-semibold text-sm transition-colors flex items-center space-x-2"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Aprobar</span>
                            </button>
                            <button
                              onClick={() => {
                                setSelectedSolicitud(solicitud);
                                setAccion('rechazar');
                                setShowModal(true);
                              }}
                              className="px-4 py-2 bg-red-50 text-red-700 hover:bg-red-100 rounded-lg font-semibold text-sm transition-colors flex items-center space-x-2"
                            >
                              <XCircle className="w-4 h-4" />
                              <span>Rechazar</span>
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => router.push(`/dashboard/coordinador/validaciones/${solicitud._id}`)}
                          className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
                          title="Ver detalles"
                        >
                          <Eye className="w-5 h-5" />
                        </button>
                      </div>
                    </div>

                    {/* Información principal */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="flex items-start space-x-3">
                        <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center flex-shrink-0">
                          <User className="w-5 h-5 text-indigo-600" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs text-gray-500 mb-1 uppercase font-medium">Estudiante</p>
                          <p className="font-semibold text-gray-900 truncate">{obtenerEstudianteNombre(solicitud.estudiante)}</p>
                        </div>
                      </div>

                      <div className="flex items-start space-x-3">
                        <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0">
                          <Building2 className="w-5 h-5 text-blue-600" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs text-gray-500 mb-1 uppercase font-medium">Empresa</p>
                          <p className="font-semibold text-gray-900 truncate">{obtenerEmpresaNombre(solicitud.empresa)}</p>
                        </div>
                      </div>

                      <div className="flex items-start space-x-3">
                        <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center flex-shrink-0">
                          <Calendar className="w-5 h-5 text-emerald-600" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs text-gray-500 mb-1 uppercase font-medium">Período</p>
                          <p className="font-semibold text-gray-900 text-sm">
                            {formatearFecha(solicitud.fecha_inicio)}
                          </p>
                          <p className="text-xs text-gray-500">
                            hasta {formatearFecha(solicitud.fecha_fin)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start space-x-3">
                        <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center flex-shrink-0">
                          <Clock className="w-5 h-5 text-purple-600" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs text-gray-500 mb-1 uppercase font-medium">Modalidad</p>
                          <p className="font-semibold text-gray-900">{solicitud.modalidad}</p>
                          <p className="text-xs text-gray-500">{solicitud.tipo_practica}</p>
                        </div>
                      </div>
                    </div>

                    {/* Funciones */}
                    {solicitud.funciones && (
                      <div className="mt-4 p-4 bg-gray-50 rounded-xl border border-gray-100">
                        <p className="text-xs text-gray-500 mb-2 uppercase font-medium">Funciones:</p>
                        <p className="text-gray-800 text-sm line-clamp-2">
                          {solicitud.funciones}
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal de Validación */}
      {showModal && selectedSolicitud && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                accion === 'aprobar' ? 'bg-green-100' : 'bg-red-100'
              }`}>
                {accion === 'aprobar' ? (
                  <CheckCircle2 className="w-6 h-6 text-green-600" />
                ) : (
                  <XCircle className="w-6 h-6 text-red-600" />
                )}
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">
                  {accion === 'aprobar' ? 'Aprobar Solicitud' : 'Rechazar Solicitud'}
                </h3>
                <p className="text-sm text-gray-500">
                  {obtenerEstudianteNombre(selectedSolicitud.estudiante)}
                </p>
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Observación {accion === 'rechazar' && '(obligatoria)'}
              </label>
              <textarea
                value={observacion}
                onChange={(e) => setObservacion(e.target.value)}
                rows={4}
                placeholder={accion === 'aprobar' 
                  ? 'Agrega un comentario opcional...'
                  : 'Explica el motivo del rechazo...'
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex space-x-3">
              <button
                onClick={() => {
                  setShowModal(false);
                  setSelectedSolicitud(null);
                  setObservacion('');
                  setAccion(null);
                }}
                disabled={procesando}
                className="flex-1 px-4 py-2 border-2 border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleValidar}
                disabled={procesando || (accion === 'rechazar' && !observacion)}
                className={`flex-1 px-4 py-2 font-bold rounded-xl transition-all ${
                  accion === 'aprobar'
                    ? 'bg-green-600 hover:bg-green-700 text-white'
                    : 'bg-red-600 hover:bg-red-700 text-white'
                } disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2`}
              >
                {procesando ? (
                  <>
                    <LoadingSpinner size="sm" />
                    <span>Procesando...</span>
                  </>
                ) : (
                  <span>{accion === 'aprobar' ? 'Aprobar' : 'Rechazar'}</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

