'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { apiClient } from '@/lib/api';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import {
  ArrowLeft,
  Building2,
  Calendar,
  Clock,
  FileText,
  Download,
  Upload,
  Trash2,
  CheckCircle2,
  XCircle,
  AlertCircle,
  MapPin,
  Briefcase,
  User,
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
  fecha_inicio: string;
  fecha_fin: string;
  horas_semanales: number;
  estado: string;
  documentos_adjuntos?: Documento[];
  observaciones?: any[];
  createdAt: string;
  updatedAt: string;
}

export default function DetalleSolicitudPage() {
  const router = useRouter();
  const params = useParams();
  const { user } = useAuth();
  const { showToast, ToastContainer } = useToast();
  const solicitudId = params.id as string;

  const [loading, setLoading] = useState(true);
  const [solicitud, setSolicitud] = useState<Solicitud | null>(null);
  const [uploading, setUploading] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [showUploadModal, setShowUploadModal] = useState(false);

  const menuItems = [
    { icon: 'fas fa-home', label: 'Inicio', href: '/dashboard/estudiante' },
    { icon: 'fas fa-file-alt', label: 'Mis Solicitudes', href: '/dashboard/estudiante/solicitudes' },
    { icon: 'fas fa-briefcase', label: 'Mis Prácticas', href: '/dashboard/estudiante/practicas' },
    { icon: 'fas fa-user', label: 'Mi Perfil', href: '/dashboard/estudiante' },
  ];

  useEffect(() => {
    if (solicitudId) {
      fetchSolicitud();
    }
  }, [solicitudId]);

  const fetchSolicitud = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get(`/api/solicitudes/${solicitudId}`) as any;

      if (response.success) {
        setSolicitud(response.data);
      }
    } catch (error) {
      console.error('Error al cargar solicitud:', error);
      showToast('Error al cargar la solicitud', 'error');
      router.push('/dashboard/estudiante/solicitudes');
    } finally {
      setLoading(false);
    }
  };

  const descargarDocumento = async (documentoIndex: number, nombreArchivo: string) => {
    try {
      const response = await apiClient.get(
        `/api/solicitudes/${solicitudId}/documentos/${documentoIndex}`,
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
    const files = Array.from(e.target.files || []);

    if (files.length + (solicitud?.documentos_adjuntos?.length || 0) > 3) {
      showToast('Solo puedes tener un máximo de 3 documentos', 'warning');
      return;
    }

    // Validar tamaño (máx 5MB por archivo)
    const filesInvalidos = files.filter(f => f.size > 5 * 1024 * 1024);
    if (filesInvalidos.length > 0) {
      showToast('Algunos archivos superan el tamaño máximo de 5MB', 'error');
      return;
    }

    setSelectedFiles(files);
  };

  const subirNuevosDocumentos = async () => {
    if (selectedFiles.length === 0) {
      showToast('Selecciona al menos un documento', 'warning');
      return;
    }

    try {
      setUploading(true);

      const formData = new FormData();
      selectedFiles.forEach(file => {
        formData.append('documentos', file);
      });

      await apiClient.post(`/api/solicitudes/${solicitudId}/documentos`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      showToast('Documentos subidos exitosamente', 'success');
      setShowUploadModal(false);
      setSelectedFiles([]);
      fetchSolicitud(); // Recargar datos
    } catch (error: any) {
      console.error('Error al subir documentos:', error);
      showToast(`Error: ${error.message}`, 'error');
    } finally {
      setUploading(false);
    }
  };

  const eliminarDocumento = async (documentoIndex: number) => {
    if (!confirm('¿Estás seguro de eliminar este documento?')) return;

    try {
      await apiClient.delete(`/api/solicitudes/${solicitudId}/documentos/${documentoIndex}`);
      showToast('Documento eliminado correctamente', 'success');
      fetchSolicitud();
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

  const obtenerEstadoConfig = (estado: string) => {
    const configs: any = {
      pendiente: {
        label: 'Pendiente',
        color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
        icon: Clock,
        iconColor: 'text-yellow-600',
      },
      en_revision: {
        label: 'En Revisión',
        color: 'bg-blue-100 text-blue-800 border-blue-200',
        icon: AlertCircle,
        iconColor: 'text-blue-600',
      },
      aprobado: {
        label: 'Aprobada',
        color: 'bg-green-100 text-green-800 border-green-200',
        icon: CheckCircle2,
        iconColor: 'text-green-600',
      },
      rechazado: {
        label: 'Rechazada',
        color: 'bg-red-100 text-red-800 border-red-200',
        icon: XCircle,
        iconColor: 'text-red-600',
      },
    };

    return configs[estado.toLowerCase()] || configs.pendiente;
  };

  if (loading) {
    return (
      <ProtectedRoute allowedRoles={['estudiante']}>
        <DashboardLayout role="estudiante" menuItems={menuItems}>
          <LoadingSpinner />
        </DashboardLayout>
      </ProtectedRoute>
    );
  }

  if (!solicitud) {
    return (
      <ProtectedRoute allowedRoles={['estudiante']}>
        <DashboardLayout role="estudiante" menuItems={menuItems}>
          <div className="text-center py-20">
            <p className="text-gray-600">Solicitud no encontrada</p>
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    );
  }

  const empresaData = typeof solicitud.empresa === 'object' ? solicitud.empresa : null;
  const estadoConfig = obtenerEstadoConfig(solicitud.estado);
  const puedeEditar = solicitud.estado.toLowerCase() === 'pendiente';
  const Icon = estadoConfig.icon;

  return (
    <ProtectedRoute allowedRoles={['estudiante']}>
      <ToastContainer />
      <DashboardLayout role="estudiante" menuItems={menuItems}>
        {/* Header con botón volver */}
        <div className="mb-6">
          <button
            onClick={() => router.push('/dashboard/estudiante/solicitudes')}
            className="flex items-center space-x-2 text-gray-600 hover:text-[#003D76] transition-colors mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium">Volver a Solicitudes</span>
          </button>

          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Detalle de Solicitud</h1>
              <p className="text-gray-600 mt-1">Revisa y gestiona tu solicitud de práctica</p>
            </div>

            {/* Estado Badge */}
            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border-2 ${estadoConfig.color} font-semibold text-sm`}>
              <Icon className={`w-5 h-5 ${estadoConfig.iconColor}`} />
              {estadoConfig.label}
            </div>
          </div>
        </div>

        {/* Layout de 3 columnas */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Columna principal (2/3) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Card de Empresa */}
            <div className="bg-white rounded-2xl border-2 border-gray-100 shadow-md overflow-hidden">
              <div className="bg-gradient-to-r from-[#003D76] to-[#0052a3] px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white/20 backdrop-blur-xl rounded-xl flex items-center justify-center">
                    <Building2 className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white">
                      {empresaData?.razon_social || 'Empresa no disponible'}
                    </h2>
                    {empresaData?.ruc && (
                      <p className="text-white/80 text-sm">RUC: {empresaData.ruc}</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-6 space-y-4">
                {empresaData?.direccion && (
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-xs text-gray-500 font-medium mb-1">Dirección</p>
                      <p className="text-sm text-gray-900">{empresaData.direccion}</p>
                    </div>
                  </div>
                )}

                {empresaData?.telefono && (
                  <div className="flex items-start gap-3">
                    <User className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-xs text-gray-500 font-medium mb-1">Contacto</p>
                      <p className="text-sm text-gray-900">{empresaData.telefono}</p>
                      {empresaData.email && (
                        <p className="text-sm text-gray-600">{empresaData.email}</p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Card de Detalles de Práctica */}
            <div className="bg-white rounded-2xl border-2 border-gray-100 shadow-md p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-[#F8A400]/10 rounded-xl flex items-center justify-center">
                  <Briefcase className="w-5 h-5 text-[#F8A400]" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">Detalles de la Práctica</h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-xs text-gray-500 font-medium mb-2">Tipo de Práctica</p>
                  <p className="text-sm font-semibold text-gray-900">{solicitud.tipo_practica}</p>
                </div>

                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-xs text-gray-500 font-medium mb-2">Modalidad</p>
                  <p className="text-sm font-semibold text-gray-900">{solicitud.modalidad}</p>
                </div>

                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-xs text-gray-500 font-medium mb-2">Área</p>
                  <p className="text-sm font-semibold text-gray-900">{solicitud.area_practica}</p>
                </div>

                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-xs text-gray-500 font-medium mb-2">Horas Semanales</p>
                  <p className="text-sm font-semibold text-gray-900">{solicitud.horas_semanales} horas</p>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-center gap-3 bg-blue-50 rounded-xl p-4">
                  <Calendar className="w-5 h-5 text-blue-600" />
                  <div>
                    <p className="text-xs text-blue-600 font-medium">Fecha Inicio</p>
                    <p className="text-sm font-semibold text-gray-900">{formatearFecha(solicitud.fecha_inicio)}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 bg-purple-50 rounded-xl p-4">
                  <Calendar className="w-5 h-5 text-purple-600" />
                  <div>
                    <p className="text-xs text-purple-600 font-medium">Fecha Fin</p>
                    <p className="text-sm font-semibold text-gray-900">{formatearFecha(solicitud.fecha_fin)}</p>
                  </div>
                </div>
              </div>

              {solicitud.descripcion_actividades && (
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <p className="text-xs text-gray-500 font-medium mb-3">Descripción de Actividades</p>
                  <p className="text-sm text-gray-700 leading-relaxed bg-gray-50 rounded-xl p-4">
                    {solicitud.descripcion_actividades}
                  </p>
                </div>
              )}
            </div>

            {/* Observaciones del Coordinador */}
            {solicitud.observaciones && solicitud.observaciones.length > 0 && (
              <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-2xl border-2 border-yellow-200 shadow-md p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-yellow-500 rounded-xl flex items-center justify-center">
                    <AlertCircle className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">Observaciones del Coordinador</h3>
                </div>

                <div className="space-y-3">
                  {solicitud.observaciones.map((obs: any, index: number) => (
                    <div key={index} className="bg-white rounded-xl border border-yellow-300 p-4">
                      <p className="text-sm text-gray-800 leading-relaxed">
                        {obs.comentario}
                      </p>
                      {obs.fecha && (
                        <p className="text-xs text-gray-500 mt-2">
                          {formatearFecha(obs.fecha)}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Columna lateral - Documentos (1/3) */}
          <div className="space-y-6">
            {/* Card de Documentos */}
            <div className="bg-white rounded-2xl border-2 border-gray-100 shadow-md overflow-hidden sticky top-6">
              <div className="bg-gradient-to-r from-[#F8A400] to-[#fdb63d] px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/20 backdrop-blur-xl rounded-xl flex items-center justify-center">
                    <FileText className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-lg font-bold text-white">Documentos</h3>
                </div>
              </div>

              <div className="p-6">
                {solicitud.documentos_adjuntos && solicitud.documentos_adjuntos.length > 0 ? (
                  <div className="space-y-3 mb-4">
                    {solicitud.documentos_adjuntos.map((doc, index) => (
                      <div
                        key={index}
                        className="group bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl p-3 transition-all"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2 flex-1 min-w-0">
                            <FileText className="w-4 h-4 text-gray-500 flex-shrink-0" />
                            <span className="text-sm font-medium text-gray-900 truncate">
                              {doc.nombre}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => descargarDocumento(index, doc.nombre)}
                            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-[#003D76] hover:bg-[#002855] text-white rounded-lg text-xs font-medium transition-all"
                          >
                            <Download className="w-3.5 h-3.5" />
                            Descargar
                          </button>

                          {puedeEditar && (
                            <button
                              onClick={() => eliminarDocumento(index)}
                              className="px-3 py-2 bg-red-100 hover:bg-red-200 text-red-600 rounded-lg transition-all"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        <p className="text-xs text-gray-500 mt-2">
                          Subido: {formatearFecha(doc.fecha_subida)}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 mb-4">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <FileText className="w-8 h-8 text-gray-400" />
                    </div>
                    <p className="text-sm text-gray-600">No hay documentos subidos</p>
                  </div>
                )}

                {/* Botón para agregar documentos si está pendiente */}
                {puedeEditar && (solicitud.documentos_adjuntos?.length || 0) < 3 && (
                  <button
                    onClick={() => setShowUploadModal(true)}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-[#F8A400] to-[#fdb63d] hover:from-[#e69500] hover:to-[#F8A400] text-white rounded-xl font-semibold transition-all shadow-md hover:shadow-lg"
                  >
                    <Upload className="w-4 h-4" />
                    Agregar Documentos
                  </button>
                )}

                {!puedeEditar && (
                  <div className="bg-blue-50 border border-blue-200 rounded-xl p-3">
                    <p className="text-xs text-blue-700 text-center">
                      No puedes editar documentos cuando la solicitud está en revisión o aprobada
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Modal para subir documentos */}
        {showUploadModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
              <div className="bg-gradient-to-r from-[#F8A400] to-[#fdb63d] px-6 py-4">
                <h3 className="text-xl font-bold text-white">Subir Documentos</h3>
              </div>

              <div className="p-6">
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Selecciona documentos (máx. {3 - (solicitud.documentos_adjuntos?.length || 0)})
                  </label>
                  <input
                    type="file"
                    multiple
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    onChange={handleFileChange}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[#F8A400] file:text-white hover:file:bg-[#e69500] cursor-pointer"
                  />
                  <p className="text-xs text-gray-500 mt-2">
                    Formatos permitidos: PDF, DOC, DOCX, JPG, PNG (máx. 5MB)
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
    </ProtectedRoute>
  );
}
