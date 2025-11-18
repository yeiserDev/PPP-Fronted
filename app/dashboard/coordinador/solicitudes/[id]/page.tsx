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
  User,
  Mail,
  Phone,
  MapPin,
  Download,
  CheckCircle2,
  XCircle,
  AlertCircle,
  FileCheck,
  Briefcase,
  GraduationCap,
  Eye,
  X,
  FileSignature,
} from 'lucide-react';
import type { Solicitud } from '@/types/solicitud';

export default function RevisionSolicitudPage() {
  const router = useRouter();
  const params = useParams();
  const { user } = useAuth();
  const { showToast, ToastContainer } = useToast();
  const solicitudId = params.id as string;

  const [loading, setLoading] = useState(true);
  const [solicitud, setSolicitud] = useState<Solicitud | null>(null);
  const [validating, setValidating] = useState(false);
  const [validateAction, setValidateAction] = useState<'aprobar' | 'rechazar'>('aprobar');
  const [observaciones, setObservaciones] = useState('');
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showPdfModal, setShowPdfModal] = useState(false);
  const [pdfUrl, setPdfUrl] = useState<string>('');
  const [pdfNombre, setPdfNombre] = useState<string>('');
  const [generandoResolucion, setGenerandoResolucion] = useState(false);

  useEffect(() => {
    cargarSolicitud();
  }, [solicitudId]);

  const cargarSolicitud = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get(`/api/solicitudes/${solicitudId}`) as any;

      if (response.success) {
        setSolicitud(response.data);
      }
    } catch (error) {
      console.error('Error al cargar solicitud:', error);
      showToast('Error al cargar la solicitud', 'error');
      router.push('/dashboard/coordinador');
    } finally {
      setLoading(false);
    }
  };

  const handleValidar = async () => {
    if (validateAction === 'rechazar' && !observaciones.trim()) {
      showToast('Debes proporcionar un motivo para rechazar', 'warning');
      return;
    }

    try {
      setValidating(true);

      const payload = {
        aprobado: validateAction === 'aprobar',
        observaciones: observaciones.trim() || undefined
      };

      await apiClient.post(`/api/solicitudes/${solicitudId}/validar`, payload);

      showToast(
        validateAction === 'aprobar'
          ? 'Solicitud aprobada exitosamente'
          : 'Solicitud rechazada',
        validateAction === 'aprobar' ? 'success' : 'info'
      );

      setTimeout(() => {
        router.push('/dashboard/coordinador');
      }, 1500);

    } catch (error: any) {
      console.error('Error al validar:', error);
      showToast(error.message || 'Error al validar la solicitud', 'error');
    } finally {
      setValidating(false);
      setShowConfirmModal(false);
    }
  };

  const descargarDocumento = async (documentoIndex: number, nombreArchivo: string) => {
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
      const token = localStorage.getItem('token');

      const response = await fetch(
        `${API_URL}/api/solicitudes/${solicitudId}/documentos/${documentoIndex}/descargar`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      if (!response.ok) {
        throw new Error('Error al descargar el documento');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = nombreArchivo || 'documento.pdf';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error: any) {
      console.error('Error al descargar:', error);
      showToast(`Error al descargar: ${error.message}`, 'error');
    }
  };

  const verDocumento = async (documentoIndex: number, nombreArchivo: string) => {
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
      const token = localStorage.getItem('token');

      const response = await fetch(
        `${API_URL}/api/solicitudes/${solicitudId}/documentos/${documentoIndex}/descargar`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      if (!response.ok) {
        throw new Error('Error al cargar el documento');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      setPdfUrl(url);
      setPdfNombre(nombreArchivo);
      setShowPdfModal(true);

    } catch (error: any) {
      console.error('Error al cargar:', error);
      showToast(`Error al cargar: ${error.message}`, 'error');
    }
  };

  const cerrarPdfModal = () => {
    if (pdfUrl) {
      window.URL.revokeObjectURL(pdfUrl);
    }
    setPdfUrl('');
    setPdfNombre('');
    setShowPdfModal(false);
  };

  const handleGenerarResolucion = async () => {
    if (!confirm('¿Está seguro de generar la resolución para esta solicitud aprobada?')) return;

    try {
      setGenerandoResolucion(true);
      const token = localStorage.getItem('token');

      const response = await fetch('http://localhost:5000/api/resoluciones/generar-desde-solicitud', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          solicitudId: solicitudId,
          observaciones: ''
        })
      });

      const data = await response.json();

      if (data.success) {
        showToast('Resolución generada exitosamente', 'success');
        setTimeout(() => {
          router.push(`/dashboard/coordinador/resoluciones/${data.data._id}`);
        }, 1500);
      } else {
        showToast(data.message, 'error');
      }
    } catch (error: any) {
      console.error('Error al generar resolución:', error);
      showToast('Error al generar la resolución', 'error');
    } finally {
      setGenerandoResolucion(false);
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
        bg: 'bg-amber-50',
        text: 'text-amber-700',
        border: 'border-amber-200',
        label: 'Pendiente',
        icon: Clock
      },
      aprobado: {
        bg: 'bg-emerald-50',
        text: 'text-emerald-700',
        border: 'border-emerald-200',
        label: 'Aprobado',
        icon: CheckCircle2
      },
      rechazado: {
        bg: 'bg-red-50',
        text: 'text-red-700',
        border: 'border-red-200',
        label: 'Rechazado',
        icon: XCircle
      },
      en_revision: {
        bg: 'bg-blue-50',
        text: 'text-blue-700',
        border: 'border-blue-200',
        label: 'En Revisión',
        icon: Eye
      }
    };
    return configs[estado] || configs.pendiente;
  };

  const menuItems = [
    { icon: 'fas fa-check-circle', label: 'Validar Solicitudes', href: '/dashboard/coordinador' },
    { icon: 'fas fa-briefcase', label: 'Prácticas en Curso', href: '/dashboard/coordinador/practicas' },
    { icon: 'fas fa-file-check', label: 'Documentos Finales', href: '/dashboard/coordinador/documentos-finales' },
    { icon: 'fas fa-building', label: 'Empresas', href: '/dashboard/coordinador/empresas' },
    { icon: 'fas fa-chart-bar', label: 'Reportes', href: '/dashboard/coordinador/reportes' },
  ];

  if (loading) {
    return (
      <ProtectedRoute allowedRoles={['coordinador']}>
        <DashboardLayout role="coordinador" menuItems={menuItems}>
          <div className="flex justify-center items-center h-screen">
            <LoadingSpinner size="lg" />
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    );
  }

  if (!solicitud) {
    return (
      <ProtectedRoute allowedRoles={['coordinador']}>
        <DashboardLayout role="coordinador" menuItems={menuItems}>
          <div className="text-center py-12">
            <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-700">Solicitud no encontrada</h2>
            <button
              onClick={() => router.push('/dashboard/coordinador')}
              className="mt-4 text-[#003D76] hover:underline"
            >
              Volver al dashboard
            </button>
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    );
  }

  const estudianteData = typeof solicitud.estudiante === 'object' ? solicitud.estudiante : null;
  const empresaData = typeof solicitud.empresa === 'object' ? solicitud.empresa : null;
  const estadoConfig = obtenerEstadoConfig(solicitud.estado);
  const puedeValidar = solicitud.estado === 'pendiente' || solicitud.estado === 'en_revision';

  return (
    <ProtectedRoute allowedRoles={['coordinador']}>
      <ToastContainer />
      <DashboardLayout role="coordinador" menuItems={menuItems}>
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.push('/dashboard/coordinador')}
            className="flex items-center gap-2 text-gray-600 hover:text-[#003D76] transition-colors mb-6 group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            <span className="font-medium text-sm">Volver a Solicitudes</span>
          </button>

          {/* Header Card - Elegante y Moderno */}
          <div className="bg-gradient-to-br from-white to-gray-50/50 border border-gray-200/60 rounded-2xl p-8 shadow-sm hover:shadow-md transition-all duration-300">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-5">
                <div className="w-14 h-14 bg-gradient-to-br from-[#003D76] to-[#002855] rounded-xl flex items-center justify-center shadow-md">
                  <GraduationCap className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 mb-2 tracking-tight">
                    {estudianteData?.nombres} {estudianteData?.apellidos}
                  </h1>
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <div className="flex items-center gap-1.5">
                      <Mail className="w-4 h-4 text-gray-400" />
                      <span>{estudianteData?.email}</span>
                    </div>
                    {estudianteData?.codigo_estudiante && (
                      <>
                        <span className="text-gray-300">•</span>
                        <div className="flex items-center gap-1.5">
                          <User className="w-4 h-4 text-gray-400" />
                          <span className="font-medium">{estudianteData.codigo_estudiante}</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Badge de Estado Refinado */}
              <div className={`flex items-center gap-2.5 px-4 py-2 ${estadoConfig.bg} ${estadoConfig.border} border rounded-xl shadow-sm`}>
                <estadoConfig.icon className={`w-5 h-5 ${estadoConfig.text}`} />
                <span className={`text-sm font-bold ${estadoConfig.text} tracking-wide`}>{estadoConfig.label}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Contenido Principal - Grid Elegante */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Card: Información General */}
          <div className="bg-white border border-gray-200/60 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden">
            <div className="bg-gradient-to-r from-gray-50 to-white px-6 py-5 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#003D76]/10 rounded-lg flex items-center justify-center">
                  <FileText className="w-5 h-5 text-[#003D76]" />
                </div>
                <h2 className="text-lg font-bold text-gray-900 tracking-tight">Información General</h2>
              </div>
            </div>

            <div className="p-6 space-y-5">
              <div className="grid grid-cols-2 gap-5">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Nivel de Práctica</p>
                  <p className="text-base font-bold text-gray-900">{solicitud.tipo_practica}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Modalidad</p>
                  <p className="text-base font-bold text-gray-900">{solicitud.modalidad}</p>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100">
                <div className="space-y-1 mb-4">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Área de Práctica</p>
                  <p className="text-base font-bold text-gray-900">{solicitud.area_practica}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-5 pt-4 border-t border-gray-100">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 mb-1">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Inicio</p>
                  </div>
                  <p className="text-sm font-bold text-gray-900">{formatearFecha(solicitud.fecha_inicio)}</p>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 mb-1">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Fin</p>
                  </div>
                  <p className="text-sm font-bold text-gray-900">{formatearFecha(solicitud.fecha_fin)}</p>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100">
                <div className="flex items-center gap-1.5 mb-2">
                  <Clock className="w-4 h-4 text-gray-400" />
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Horas Semanales</p>
                </div>
                <p className="text-base font-bold text-gray-900">{solicitud.horas_semanales} hrs/semana</p>
              </div>

              <div className="pt-5 border-t border-gray-100">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Funciones a Realizar</p>
                <p className="text-sm text-gray-700 leading-relaxed">{solicitud.funciones}</p>
              </div>
            </div>
          </div>

          {/* Card: Información de la Empresa */}
          <div className="bg-white border border-gray-200/60 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden">
            <div className="bg-gradient-to-r from-gray-50 to-white px-6 py-5 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#f4a301]/10 rounded-lg flex items-center justify-center">
                  <Building2 className="w-5 h-5 text-[#f4a301]" />
                </div>
                <h2 className="text-lg font-bold text-gray-900 tracking-tight">Información de la Empresa</h2>
              </div>
            </div>

            {empresaData && (
              <div className="p-6 space-y-5">
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-1">{empresaData.razon_social}</h3>
                  <p className="text-sm font-medium text-gray-500">RUC: {empresaData.ruc}</p>
                </div>

                <div className="grid grid-cols-2 gap-5 pt-4 border-t border-gray-100">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Rubro</p>
                    <p className="text-base font-bold text-gray-900">{empresaData.rubro}</p>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 mb-1">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Ubicación</p>
                    </div>
                    <p className="text-sm font-bold text-gray-900">{empresaData.distrito}, {empresaData.provincia}</p>
                  </div>
                </div>

                {(empresaData.telefono || empresaData.email) && (
                  <div className="grid grid-cols-2 gap-5 pt-4 border-t border-gray-100">
                    {empresaData.telefono && (
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 mb-1">
                          <Phone className="w-4 h-4 text-gray-400" />
                          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Teléfono</p>
                        </div>
                        <p className="text-sm font-bold text-gray-900">{empresaData.telefono}</p>
                      </div>
                    )}
                    {empresaData.email && (
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 mb-1">
                          <Mail className="w-4 h-4 text-gray-400" />
                          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Email</p>
                        </div>
                        <p className="text-sm font-bold text-gray-900 truncate">{empresaData.email}</p>
                      </div>
                    )}
                  </div>
                )}

                <div className="pt-4 border-t border-gray-100">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Dirección Completa</p>
                  <p className="text-sm font-bold text-gray-900">{empresaData.direccion}</p>
                </div>
              </div>
            )}
          </div>

          {/* Card: Supervisor de Empresa */}
          <div className="bg-white border border-gray-200/60 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden">
            <div className="bg-gradient-to-r from-gray-50 to-white px-6 py-5 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-500/10 rounded-lg flex items-center justify-center">
                  <User className="w-5 h-5 text-emerald-600" />
                </div>
                <h2 className="text-lg font-bold text-gray-900 tracking-tight">Supervisor de Empresa</h2>
              </div>
            </div>

            <div className="p-6 space-y-5">
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Nombre Completo</p>
                <p className="text-lg font-bold text-gray-900">
                  {solicitud.supervisor_empresa.nombres} {solicitud.supervisor_empresa.apellidos}
                </p>
              </div>

              <div className="pt-4 border-t border-gray-100">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Cargo</p>
                <p className="text-base font-bold text-gray-900">{solicitud.supervisor_empresa.cargo}</p>
              </div>

              <div className="grid grid-cols-1 gap-4 pt-4 border-t border-gray-100">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 mb-1">
                    <Mail className="w-4 h-4 text-gray-400" />
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Email</p>
                  </div>
                  <p className="text-sm font-bold text-gray-900">{solicitud.supervisor_empresa.email}</p>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 mb-1">
                    <Phone className="w-4 h-4 text-gray-400" />
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Teléfono</p>
                  </div>
                  <p className="text-sm font-bold text-gray-900">{solicitud.supervisor_empresa.telefono}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Card: Gerente de Empresa */}
          <div className="bg-white border border-gray-200/60 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden">
            <div className="bg-gradient-to-r from-gray-50 to-white px-6 py-5 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center">
                  <Briefcase className="w-5 h-5 text-blue-600" />
                </div>
                <h2 className="text-lg font-bold text-gray-900 tracking-tight">Gerente de Empresa</h2>
              </div>
            </div>

            <div className="p-6 space-y-5">
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Nombre Completo</p>
                <p className="text-lg font-bold text-gray-900">
                  {solicitud.gerente_empresa.nombres} {solicitud.gerente_empresa.apellidos}
                </p>
              </div>

              <div className="pt-4 border-t border-gray-100">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Cargo</p>
                <p className="text-base font-bold text-gray-900">{solicitud.gerente_empresa.cargo}</p>
              </div>

              <div className="grid grid-cols-1 gap-4 pt-4 border-t border-gray-100">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 mb-1">
                    <Mail className="w-4 h-4 text-gray-400" />
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Email</p>
                  </div>
                  <p className="text-sm font-bold text-gray-900">{solicitud.gerente_empresa.email}</p>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 mb-1">
                    <Phone className="w-4 h-4 text-gray-400" />
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Teléfono</p>
                  </div>
                  <p className="text-sm font-bold text-gray-900">{solicitud.gerente_empresa.telefono}</p>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Card: Documentos Adjuntos - Full Width */}
        <div className="bg-white border border-gray-200/60 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden mt-6">
          <div className="bg-gradient-to-r from-gray-50 to-white px-6 py-5 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-violet-500/10 rounded-lg flex items-center justify-center">
                <FileCheck className="w-5 h-5 text-violet-600" />
              </div>
              <h2 className="text-lg font-bold text-gray-900 tracking-tight">Documentos Adjuntos</h2>
              {solicitud.documentos_adjuntos && solicitud.documentos_adjuntos.length > 0 && (
                <span className="px-2.5 py-0.5 bg-violet-100 text-violet-700 text-xs font-bold rounded-full">
                  {solicitud.documentos_adjuntos.length}
                </span>
              )}
            </div>
          </div>

          <div className="p-6">
            {solicitud.documentos_adjuntos && solicitud.documentos_adjuntos.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {solicitud.documentos_adjuntos.map((doc: any, index: number) => (
                  <div
                    key={index}
                    className="group bg-gradient-to-br from-white to-gray-50 border border-gray-200 rounded-xl p-4 hover:shadow-lg hover:border-gray-300 transition-all duration-300"
                  >
                    <div className="flex items-start gap-3 mb-4">
                      <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-[#f4a301]/10 transition-colors">
                        <FileText className="w-5 h-5 text-gray-600 group-hover:text-[#f4a301] transition-colors" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-gray-900 truncate mb-1">
                          {doc.nombre || `Documento ${index + 1}`}
                        </p>
                        <p className="text-xs text-gray-500">
                          {new Date(doc.fecha_subida).toLocaleDateString('es-PE')}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => verDocumento(index, doc.nombre || `Documento ${index + 1}`)}
                        className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-bold text-[#f4a301] bg-amber-50 hover:bg-amber-100 rounded-lg transition-all"
                      >
                        <Eye className="w-4 h-4" />
                        Ver
                      </button>
                      <button
                        onClick={() => descargarDocumento(index, doc.nombre || `Documento ${index + 1}`)}
                        className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-bold text-[#003D76] bg-blue-50 hover:bg-blue-100 rounded-lg transition-all"
                      >
                        <Download className="w-4 h-4" />
                        Descargar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <FileCheck className="w-8 h-8 text-gray-400" />
                </div>
                <p className="text-sm font-medium text-gray-500">No hay documentos adjuntos</p>
              </div>
            )}
          </div>
        </div>

        {/* Botón Generar Resolución - Solo para solicitudes aprobadas */}
        {solicitud.estado === 'aprobado' && (
          <div className="mt-8">
            <div className="bg-gradient-to-r from-emerald-50 to-green-50 border-2 border-emerald-200 rounded-2xl p-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-emerald-600 rounded-xl flex items-center justify-center flex-shrink-0">
                  <FileSignature className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-gray-900 mb-2">Solicitud Aprobada</h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Esta solicitud ha sido aprobada. Ahora puedes generar automáticamente la resolución oficial de prácticas pre-profesionales.
                  </p>
                  <button
                    onClick={handleGenerarResolucion}
                    disabled={generandoResolucion}
                    className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {generandoResolucion ? (
                      <>
                        <LoadingSpinner size="sm" />
                        Generando Resolución...
                      </>
                    ) : (
                      <>
                        <FileSignature className="w-5 h-5" />
                        Generar Resolución
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Botones de Acción */}
        {puedeValidar && (
          <div className="mt-8 flex gap-3">
            <button
              onClick={() => {
                setValidateAction('aprobar');
                setShowConfirmModal(true);
              }}
              className="flex-1 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors shadow-sm"
            >
              <CheckCircle2 className="w-5 h-5" />
              Aprobar Solicitud
            </button>
            <button
              onClick={() => {
                setValidateAction('rechazar');
                setShowConfirmModal(true);
              }}
              className="flex-1 flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors shadow-sm"
            >
              <XCircle className="w-5 h-5" />
              Rechazar Solicitud
            </button>
          </div>
        )}

        {/* Modal de Confirmación */}
        {showConfirmModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-lg font-bold text-gray-900">
                  {validateAction === 'aprobar' ? 'Aprobar Solicitud' : 'Rechazar Solicitud'}
                </h3>
              </div>

              <div className="p-6">
                <textarea
                  value={observaciones}
                  onChange={(e) => setObservaciones(e.target.value)}
                  placeholder={validateAction === 'rechazar' ? 'Motivo del rechazo (obligatorio)' : 'Observaciones (opcional)'}
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:border-[#f4a301] focus:ring-2 focus:ring-[#f4a301]/20 outline-none resize-none text-sm"
                />

                <div className="flex gap-3 mt-6">
                  <button
                    onClick={() => {
                      setShowConfirmModal(false);
                      setObservaciones('');
                    }}
                    className="flex-1 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-lg transition-colors text-sm"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleValidar}
                    disabled={validating}
                    className={`flex-1 px-4 py-2.5 ${validateAction === 'aprobar' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-red-600 hover:bg-red-700'} text-white font-semibold rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center gap-2 text-sm`}
                  >
                    {validating ? <LoadingSpinner size="sm" /> : null}
                    {validating ? 'Procesando...' : 'Confirmar'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modal de Vista Previa PDF */}
        {showPdfModal && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[60] p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-6xl h-[90vh] flex flex-col overflow-hidden">
              <div className="bg-gray-900 px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Eye className="w-5 h-5 text-white" />
                  <div>
                    <h3 className="text-sm font-semibold text-white">Vista Previa</h3>
                    <p className="text-xs text-gray-300 truncate max-w-md">{pdfNombre}</p>
                  </div>
                </div>
                <button
                  onClick={cerrarPdfModal}
                  className="w-8 h-8 hover:bg-white/10 rounded-lg flex items-center justify-center transition-colors"
                >
                  <X className="w-5 h-5 text-white" />
                </button>
              </div>

              <div className="flex-1 bg-gray-100 overflow-hidden">
                {pdfUrl ? (
                  <iframe
                    src={pdfUrl}
                    className="w-full h-full"
                    title="Vista previa del documento"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <LoadingSpinner size="lg" />
                  </div>
                )}
              </div>

              <div className="bg-white px-6 py-3 flex items-center justify-end gap-3 border-t border-gray-200">
                <button
                  onClick={cerrarPdfModal}
                  className="px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  Cerrar
                </button>
                <button
                  onClick={() => {
                    const docIndex = solicitud?.documentos_adjuntos?.findIndex((doc: any) => doc.nombre === pdfNombre);
                    if (docIndex !== undefined && docIndex !== -1) {
                      descargarDocumento(docIndex, pdfNombre);
                    }
                  }}
                  className="px-4 py-2 text-sm font-semibold bg-[#003D76] hover:bg-[#002855] text-white rounded-lg transition-colors flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Descargar
                </button>
              </div>
            </div>
          </div>
        )}
      </DashboardLayout>
    </ProtectedRoute>
  );
}
