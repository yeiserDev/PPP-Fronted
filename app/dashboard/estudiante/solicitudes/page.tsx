'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Plus,
  FileText,
  Calendar,
  Building2,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Eye,
  Trash2,
  ArrowLeft,
  Download,
  Upload,
  X,
  MapPin,
  Briefcase,
} from 'lucide-react';

interface Documento {
  nombre: string;
  url: string;
  fecha_subida: string;
}

interface Solicitud {
  _id: string;
  estudiante: any;
  empresa: any;
  tipo_practica: string;
  modalidad: string;
  area_practica: string;
  descripcion_actividades?: string;
  estado: string;
  fecha_inicio: string;
  fecha_fin: string;
  horas_semanales: number;
  documentos?: Documento[];
  observaciones?: any[];
  createdAt: string;
  updatedAt: string;
}

const ESTADOS_CONFIG = {
  PENDIENTE: {
    label: 'Pendiente',
    color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    icon: Clock,
    iconColor: 'text-yellow-600',
  },
  PLAZA_APROBADA: {
    label: 'Plaza Aprobada',
    color: 'bg-green-100 text-green-800 border-green-200',
    icon: CheckCircle2,
    iconColor: 'text-green-600',
  },
  PLAZA_RECHAZADA: {
    label: 'Plaza Rechazada',
    color: 'bg-red-100 text-red-800 border-red-200',
    icon: XCircle,
    iconColor: 'text-red-600',
  },
  DOCS_INICIALES_SUBIDOS: {
    label: 'Documentos Subidos',
    color: 'bg-blue-100 text-blue-800 border-blue-200',
    icon: FileText,
    iconColor: 'text-blue-600',
  },
  EN_PROCESO: {
    label: 'En Proceso',
    color: 'bg-purple-100 text-purple-800 border-purple-200',
    icon: AlertCircle,
    iconColor: 'text-purple-600',
  },
  FINALIZADA: {
    label: 'Finalizada',
    color: 'bg-gray-100 text-gray-800 border-gray-200',
    icon: CheckCircle2,
    iconColor: 'text-gray-600',
  },
};

export default function SolicitudesPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { showToast, ToastContainer } = useToast();
  const [solicitudes, setSolicitudes] = useState<Solicitud[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtroEstado, setFiltroEstado] = useState<string>('TODOS');
  const [selectedSolicitud, setSelectedSolicitud] = useState<Solicitud | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [showUploadModal, setShowUploadModal] = useState(false);

  useEffect(() => {
    fetchSolicitudes();
  }, []);

  const fetchSolicitudes = async () => {
    try {
      setLoading(true);
      const response: any = await apiClient.get('/api/solicitudes');
      setSolicitudes(response.data || []);
    } catch (error: any) {
      console.error('Error al cargar solicitudes:', error);
      if (error.message.includes('Token') || error.message.includes('sesión')) {
        router.push('/login');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás seguro de eliminar esta solicitud?')) return;

    try {
      await apiClient.delete(`/api/solicitudes/${id}`);
      setSolicitudes(solicitudes.filter((s) => s._id !== id));
      showToast('Solicitud eliminada correctamente', 'success');
    } catch (error: any) {
      showToast(`Error al eliminar: ${error.message}`, 'error');
    }
  };

  const handleVerDetalle = async (solicitud: Solicitud) => {
    try {
      // Cargar datos completos de la solicitud
      const response = await apiClient.get(`/api/solicitudes/${solicitud._id}`) as any;
      if (response.success) {
        setSelectedSolicitud(response.data);
        setShowModal(true);
      }
    } catch (error: any) {
      showToast('Error al cargar los detalles', 'error');
    }
  };

  const descargarDocumento = async (documentoIndex: number, nombreArchivo: string) => {
    if (!selectedSolicitud) return;

    try {
      const response = await apiClient.get(
        `/api/solicitudes/${selectedSolicitud._id}/documentos/${documentoIndex}`,
        { responseType: 'blob' }
      ) as any;

      const url = window.URL.createObjectURL(new Blob([response]));
      const a = document.createElement('a');
      a.href = url;
      a.download = nombreArchivo;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      showToast('Documento descargado correctamente', 'success');
    } catch (error: any) {
      console.error('Error al descargar:', error);
      showToast(`Error al descargar: ${error.message}`, 'error');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!selectedSolicitud) return;

    const files = Array.from(e.target.files || []);

    if (files.length + (selectedSolicitud?.documentos?.length || 0) > 3) {
      showToast('Solo puedes tener un máximo de 3 documentos', 'warning');
      return;
    }

    const filesInvalidos = files.filter(f => f.size > 5 * 1024 * 1024);
    if (filesInvalidos.length > 0) {
      showToast('Algunos archivos superan el tamaño máximo de 5MB', 'error');
      return;
    }

    setSelectedFiles(files);
  };

  const subirNuevosDocumentos = async () => {
    if (!selectedSolicitud || selectedFiles.length === 0) {
      showToast('Selecciona al menos un documento', 'warning');
      return;
    }

    try {
      setUploading(true);

      const formData = new FormData();
      selectedFiles.forEach(file => {
        formData.append('documentos', file);
      });

      await apiClient.post(`/api/solicitudes/${selectedSolicitud._id}/documentos`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      showToast('Documentos subidos exitosamente', 'success');
      setShowUploadModal(false);
      setSelectedFiles([]);

      // Recargar solicitud
      const response = await apiClient.get(`/api/solicitudes/${selectedSolicitud._id}`) as any;
      if (response.success) {
        setSelectedSolicitud(response.data);
        // Actualizar también en la lista
        setSolicitudes(solicitudes.map(s =>
          s._id === response.data._id ? response.data : s
        ));
      }
    } catch (error: any) {
      console.error('Error al subir documentos:', error);
      showToast(`Error: ${error.message}`, 'error');
    } finally {
      setUploading(false);
    }
  };

  const eliminarDocumento = async (documentoIndex: number) => {
    if (!selectedSolicitud || !confirm('¿Estás seguro de eliminar este documento?')) return;

    try {
      await apiClient.delete(`/api/solicitudes/${selectedSolicitud._id}/documentos/${documentoIndex}`);
      showToast('Documento eliminado correctamente', 'success');

      // Recargar solicitud
      const response = await apiClient.get(`/api/solicitudes/${selectedSolicitud._id}`) as any;
      if (response.success) {
        setSelectedSolicitud(response.data);
        setSolicitudes(solicitudes.map(s =>
          s._id === response.data._id ? response.data : s
        ));
      }
    } catch (error: any) {
      console.error('Error al eliminar:', error);
      showToast(`Error: ${error.message}`, 'error');
    }
  };

  const formatearFecha = (fecha: string | Date) => {
    return new Date(fecha).toLocaleDateString('es-PE', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const solicitudesFiltradas = filtroEstado === 'TODOS'
    ? solicitudes
    : solicitudes.filter((s) => s.estado === filtroEstado);

  const menuItems = [
    { icon: 'fas fa-home', label: 'Inicio', href: '/dashboard/estudiante' },
    { icon: 'fas fa-file-alt', label: 'Mis Solicitudes', href: '/dashboard/estudiante/solicitudes' },
    { icon: 'fas fa-briefcase', label: 'Mis Prácticas', href: '/dashboard/estudiante/practicas' },
    { icon: 'fas fa-user', label: 'Mi Perfil', href: '/dashboard/estudiante' },
  ];

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-PE', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <DashboardLayout role="estudiante" menuItems={menuItems}>
      <ToastContainer />
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Mis Solicitudes</h1>
            <p className="text-gray-600 mt-1">
              Gestiona tus solicitudes de práctica pre-profesional
            </p>
          </div>
          <button
            onClick={() => router.push('/dashboard/estudiante/solicitudes/nueva')}
            className="px-4 py-2.5 bg-[#003465] hover:bg-[#002850] text-white font-semibold rounded-lg transition-all flex items-center gap-2 shadow-md hover:shadow-lg"
          >
            <Plus className="w-5 h-5" />
            Nueva Solicitud
          </button>
        </div>

        {/* Filtros */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFiltroEstado('TODOS')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              filtroEstado === 'TODOS'
                ? 'bg-[#003465] text-white shadow-md'
                : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            Todas ({solicitudes.length})
          </button>
          {Object.entries(ESTADOS_CONFIG).map(([key, config]) => {
            const count = solicitudes.filter((s) => s.estado === key).length;
            return (
              <button
                key={key}
                onClick={() => setFiltroEstado(key)}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  filtroEstado === key
                    ? config.color + ' shadow-md'
                    : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
                }`}
              >
                {config.label} ({count})
              </button>
            );
          })}
        </div>

        {/* Contenido */}
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#003465] border-t-transparent"></div>
          </div>
        ) : solicitudesFiltradas.length === 0 ? (
          <Card className="border-2 border-dashed border-gray-300">
            <CardContent className="py-16 text-center">
              <div className="w-20 h-20 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <FileText className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {filtroEstado === 'TODOS' ? 'No tienes solicitudes' : 'No hay solicitudes con este estado'}
              </h3>
              <p className="text-gray-600 mb-6">
                {filtroEstado === 'TODOS'
                  ? 'Crea tu primera solicitud de práctica pre-profesional'
                  : 'Cambia el filtro para ver otras solicitudes'}
              </p>
              {filtroEstado === 'TODOS' && (
                <button
                  onClick={() => router.push('/dashboard/estudiante/solicitudes/nueva')}
                  className="px-6 py-3 bg-[#003465] hover:bg-[#002850] text-white font-semibold rounded-lg transition-all inline-flex items-center gap-2"
                >
                  <Plus className="w-5 h-5" />
                  Nueva Solicitud
                </button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {solicitudesFiltradas.map((solicitud) => {
              const estadoConfig = ESTADOS_CONFIG[solicitud.estado as keyof typeof ESTADOS_CONFIG] || ESTADOS_CONFIG.PENDIENTE;
              const Icon = estadoConfig.icon;

              return (
                <Card key={solicitud._id} className="border-2 border-gray-100 shadow-md hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                      {/* Info principal */}
                      <div className="flex-1 space-y-3">
                        <div className="flex items-start gap-3">
                          <div className="w-12 h-12 rounded-xl bg-[#003465]/10 flex items-center justify-center flex-shrink-0">
                            <Building2 className="w-6 h-6 text-[#003465]" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="text-lg font-bold text-gray-900 mb-1 truncate">
                              {solicitud.empresa?.razon_social || 'Empresa no disponible'}
                            </h3>
                            <div className="flex flex-wrap items-center gap-2 text-sm text-gray-600">
                              <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-md font-medium">
                                {solicitud.tipo_practica}
                              </span>
                              <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded-md font-medium">
                                {solicitud.modalidad}
                              </span>
                              <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded-md font-medium">
                                {solicitud.area_practica}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                          <div className="flex items-center gap-2 text-gray-600">
                            <Calendar className="w-4 h-4 text-gray-400" />
                            <span>
                              {formatDate(solicitud.fecha_inicio)} - {formatDate(solicitud.fecha_fin)}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-gray-600">
                            <Clock className="w-4 h-4 text-gray-400" />
                            <span>{solicitud.horas_semanales} horas/semana</span>
                          </div>
                        </div>

                        {/* Estado */}
                        <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border ${estadoConfig.color} font-medium text-sm`}>
                          <Icon className={`w-4 h-4 ${estadoConfig.iconColor}`} />
                          {estadoConfig.label}
                        </div>
                      </div>

                      {/* Acciones */}
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleVerDetalle(solicitud)}
                          className="px-4 py-2 bg-white border-2 border-gray-200 hover:border-[#003465] hover:bg-[#003465]/5 text-gray-700 font-medium rounded-lg transition-all flex items-center gap-2"
                        >
                          <Eye className="w-4 h-4" />
                          Ver
                        </button>
                        {solicitud.estado === 'PENDIENTE' && (
                          <button
                            onClick={() => handleDelete(solicitud._id)}
                            className="px-4 py-2 bg-white border-2 border-red-200 hover:border-red-500 hover:bg-red-50 text-red-600 font-medium rounded-lg transition-all flex items-center gap-2"
                          >
                            <Trash2 className="w-4 h-4" />
                            Eliminar
                          </button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal de Detalle de Solicitud */}
      {showModal && selectedSolicitud && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl max-w-5xl w-full my-8 overflow-hidden animate-slide-in-right">
            {/* Header del Modal */}
            <div className="bg-gradient-to-r from-[#003D76] to-[#0052a3] px-6 py-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-white/20 backdrop-blur-xl rounded-xl flex items-center justify-center">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">Detalle de Solicitud</h2>
                  <p className="text-white/80 text-sm">
                    {selectedSolicitud.empresa?.razon_social || 'Empresa'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowModal(false);
                  setSelectedSolicitud(null);
                }}
                className="w-10 h-10 bg-white/20 hover:bg-white/30 rounded-xl flex items-center justify-center transition-all"
              >
                <X className="w-5 h-5 text-white" />
              </button>
            </div>

            {/* Contenido del Modal */}
            <div className="p-6 max-h-[calc(100vh-200px)] overflow-y-auto">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Columna Principal (2/3) */}
                <div className="lg:col-span-2 space-y-6">
                  {/* Información de la Empresa */}
                  <div className="bg-gradient-to-br from-gray-50 to-white border-2 border-gray-100 rounded-2xl p-5">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 bg-[#003D76]/10 rounded-xl flex items-center justify-center">
                        <Building2 className="w-5 h-5 text-[#003D76]" />
                      </div>
                      <h3 className="text-lg font-bold text-gray-900">Información de la Empresa</h3>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-gray-500 font-medium mb-1">Razón Social</p>
                        <p className="text-sm font-semibold text-gray-900">
                          {selectedSolicitud.empresa?.razon_social || 'No disponible'}
                        </p>
                      </div>
                      {selectedSolicitud.empresa?.ruc && (
                        <div>
                          <p className="text-xs text-gray-500 font-medium mb-1">RUC</p>
                          <p className="text-sm font-semibold text-gray-900">{selectedSolicitud.empresa.ruc}</p>
                        </div>
                      )}
                      {selectedSolicitud.empresa?.direccion && (
                        <div className="col-span-2">
                          <p className="text-xs text-gray-500 font-medium mb-1">Dirección</p>
                          <p className="text-sm text-gray-700">{selectedSolicitud.empresa.direccion}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Detalles de la Práctica */}
                  <div className="bg-gradient-to-br from-blue-50 to-white border-2 border-blue-100 rounded-2xl p-5">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center">
                        <Briefcase className="w-5 h-5 text-blue-600" />
                      </div>
                      <h3 className="text-lg font-bold text-gray-900">Detalles de la Práctica</h3>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="bg-white rounded-xl p-3">
                        <p className="text-xs text-gray-500 font-medium mb-1">Tipo</p>
                        <p className="text-sm font-semibold text-gray-900">{selectedSolicitud.tipo_practica}</p>
                      </div>
                      <div className="bg-white rounded-xl p-3">
                        <p className="text-xs text-gray-500 font-medium mb-1">Modalidad</p>
                        <p className="text-sm font-semibold text-gray-900">{selectedSolicitud.modalidad}</p>
                      </div>
                      <div className="bg-white rounded-xl p-3">
                        <p className="text-xs text-gray-500 font-medium mb-1">Área</p>
                        <p className="text-sm font-semibold text-gray-900">{selectedSolicitud.area_practica}</p>
                      </div>
                      <div className="bg-white rounded-xl p-3">
                        <p className="text-xs text-gray-500 font-medium mb-1">Horas/Semana</p>
                        <p className="text-sm font-semibold text-gray-900">{selectedSolicitud.horas_semanales}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex items-center gap-3 bg-white rounded-xl p-3">
                        <Calendar className="w-5 h-5 text-blue-600" />
                        <div>
                          <p className="text-xs text-blue-600 font-medium">Inicio</p>
                          <p className="text-sm font-semibold text-gray-900">
                            {formatearFecha(selectedSolicitud.fecha_inicio)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 bg-white rounded-xl p-3">
                        <Calendar className="w-5 h-5 text-purple-600" />
                        <div>
                          <p className="text-xs text-purple-600 font-medium">Fin</p>
                          <p className="text-sm font-semibold text-gray-900">
                            {formatearFecha(selectedSolicitud.fecha_fin)}
                          </p>
                        </div>
                      </div>
                    </div>

                    {selectedSolicitud.descripcion_actividades && (
                      <div className="mt-4 pt-4 border-t border-blue-200">
                        <p className="text-xs text-gray-500 font-medium mb-2">Descripción de Actividades</p>
                        <p className="text-sm text-gray-700 leading-relaxed bg-white rounded-xl p-3">
                          {selectedSolicitud.descripcion_actividades}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Observaciones */}
                  {selectedSolicitud.observaciones && selectedSolicitud.observaciones.length > 0 && (
                    <div className="bg-gradient-to-br from-yellow-50 to-orange-50 border-2 border-yellow-200 rounded-2xl p-5">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 bg-yellow-500 rounded-xl flex items-center justify-center">
                          <AlertCircle className="w-5 h-5 text-white" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900">Observaciones del Coordinador</h3>
                      </div>
                      <div className="space-y-2">
                        {selectedSolicitud.observaciones.map((obs: any, index: number) => (
                          <div key={index} className="bg-white rounded-xl border border-yellow-300 p-3">
                            <p className="text-sm text-gray-800">{obs.comentario}</p>
                            {obs.fecha && (
                              <p className="text-xs text-gray-500 mt-1">{formatearFecha(obs.fecha)}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Columna de Documentos (1/3) */}
                <div className="space-y-4">
                  <div className="bg-gradient-to-br from-[#F8A400] to-[#fdb63d] rounded-2xl p-5 text-white">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 bg-white/20 backdrop-blur-xl rounded-xl flex items-center justify-center">
                        <FileText className="w-5 h-5 text-white" />
                      </div>
                      <h3 className="text-lg font-bold">Documentos</h3>
                    </div>

                    {selectedSolicitud.documentos && selectedSolicitud.documentos.length > 0 ? (
                      <div className="space-y-3 mb-4">
                        {selectedSolicitud.documentos.map((doc, index) => (
                          <div key={index} className="bg-white/20 backdrop-blur-xl border border-white/30 rounded-xl p-3">
                            <div className="flex items-center gap-2 mb-2">
                              <FileText className="w-4 h-4 text-white flex-shrink-0" />
                              <span className="text-sm font-medium text-white truncate flex-1">
                                {doc.nombre}
                              </span>
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => descargarDocumento(index, doc.nombre)}
                                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-white hover:bg-white/90 text-[#F8A400] rounded-lg text-xs font-semibold transition-all"
                              >
                                <Download className="w-3.5 h-3.5" />
                                Descargar
                              </button>

                              {selectedSolicitud.estado.toLowerCase() === 'pendiente' && (
                                <button
                                  onClick={() => eliminarDocumento(index)}
                                  className="px-3 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-all"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>

                            <p className="text-xs text-white/70 mt-2">
                              {formatearFecha(doc.fecha_subida)}
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-6 mb-4">
                        <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3">
                          <FileText className="w-8 h-8 text-white" />
                        </div>
                        <p className="text-sm text-white/90">No hay documentos</p>
                      </div>
                    )}

                    {selectedSolicitud.estado.toLowerCase() === 'pendiente' &&
                      (selectedSolicitud.documentos?.length || 0) < 3 && (
                        <button
                          onClick={() => setShowUploadModal(true)}
                          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-white hover:bg-white/90 text-[#F8A400] rounded-xl font-bold transition-all shadow-lg"
                        >
                          <Upload className="w-4 h-4" />
                          Agregar Documentos
                        </button>
                      )}

                    {selectedSolicitud.estado.toLowerCase() !== 'pendiente' && (
                      <div className="bg-white/20 border border-white/30 rounded-xl p-3">
                        <p className="text-xs text-white text-center">
                          No puedes editar documentos en este estado
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal para subir documentos */}
      {showUploadModal && selectedSolicitud && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
            <div className="bg-gradient-to-r from-[#F8A400] to-[#fdb63d] px-6 py-4">
              <h3 className="text-xl font-bold text-white">Subir Documentos</h3>
            </div>

            <div className="p-6">
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Selecciona documentos (máx. {3 - (selectedSolicitud.documentos?.length || 0)})
                </label>
                <input
                  type="file"
                  multiple
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                  onChange={handleFileChange}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[#F8A400] file:text-white hover:file:bg-[#e69500] cursor-pointer"
                />
                <p className="text-xs text-gray-500 mt-2">
                  Formatos: PDF, DOC, DOCX, JPG, PNG (máx. 5MB)
                </p>
              </div>

              {selectedFiles.length > 0 && (
                <div className="mb-6 space-y-2">
                  <p className="text-sm font-medium text-gray-700">Archivos seleccionados:</p>
                  {selectedFiles.map((file, index) => (
                    <div key={index} className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 rounded-lg p-2">
                      <FileText className="w-4 h-4" />
                      <span className="flex-1 truncate">{file.name}</span>
                      <span className="text-xs text-gray-500">
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowUploadModal(false);
                    setSelectedFiles([]);
                  }}
                  className="flex-1 px-4 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold rounded-xl transition-all"
                  disabled={uploading}
                >
                  Cancelar
                </button>
                <button
                  onClick={subirNuevosDocumentos}
                  disabled={uploading || selectedFiles.length === 0}
                  className="flex-1 px-4 py-2.5 bg-gradient-to-r from-[#003D76] to-[#0052a3] hover:from-[#002855] hover:to-[#003D76] text-white font-semibold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {uploading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Subiendo...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4" />
                      Subir
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
