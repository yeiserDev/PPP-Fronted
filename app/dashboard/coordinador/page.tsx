'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { apiClient } from '@/lib/api';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import { toast, Toaster } from 'sonner';
import {
  Eye,
  Trash2,
  Calendar,
  Building2,
  Clock,
  FileText,
  AlertCircle,
  CheckCircle,
  XCircle,
  Filter,
  Search,
  TrendingUp,
  CheckCircle2,
  AlertTriangle,
  FileCheck,
  ThumbsUp,
  ThumbsDown,
  MessageSquare,
  X,
  BarChart3,
  Users,
  RefreshCw,
  Download,
  Paperclip,
  ChevronDown,
  ChevronRight,
  FolderOpen,
  User,
  Award
} from 'lucide-react';
import type { Solicitud } from '@/types/solicitud';

// Configuración moderna y profesional - Paleta monocromática con acentos sutiles
const ESTADOS_CONFIG = {
  borrador: {
    bg: 'bg-white',
    border: 'border-gray-200',
    text: 'text-gray-600',
    badge: 'bg-gray-50 text-gray-700 border border-gray-200',
    icon: FileText,
    iconBg: 'bg-gray-500',
    label: 'Borrador',
  },
  pendiente: {
    bg: 'bg-white',
    border: 'border-gray-200',
    text: 'text-gray-900',
    badge: 'bg-yellow-50 text-yellow-800 border border-yellow-200',
    icon: Clock,
    iconBg: 'bg-yellow-500',
    label: 'Pendiente',
  },
  en_revision: {
    bg: 'bg-white',
    border: 'border-gray-200',
    text: 'text-gray-900',
    badge: 'bg-blue-50 text-blue-700 border border-blue-200',
    icon: Eye,
    iconBg: 'bg-blue-500',
    label: 'En Revisión',
  },
  observado: {
    bg: 'bg-white',
    border: 'border-gray-200',
    text: 'text-gray-900',
    badge: 'bg-orange-50 text-orange-700 border border-orange-200',
    icon: AlertCircle,
    iconBg: 'bg-orange-500',
    label: 'Observado',
  },
  aprobado: {
    bg: 'bg-white',
    border: 'border-gray-200',
    text: 'text-gray-900',
    badge: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    icon: CheckCircle,
    iconBg: 'bg-emerald-500',
    label: 'Aprobado',
  },
  rechazado: {
    bg: 'bg-white',
    border: 'border-gray-200',
    text: 'text-gray-900',
    badge: 'bg-red-50 text-red-700 border border-red-200',
    icon: XCircle,
    iconBg: 'bg-red-500',
    label: 'Rechazado',
  },
  cancelado: {
    bg: 'bg-white',
    border: 'border-gray-200',
    text: 'text-gray-500',
    badge: 'bg-gray-50 text-gray-600 border border-gray-200',
    icon: FileText,
    iconBg: 'bg-gray-400',
    label: 'Cancelado',
  },
};

export default function CoordinadorDashboard() {
  const router = useRouter();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'solicitudes' | 'documentos' | 'concluidas' | 'reportes'>('solicitudes');
  const [solicitudes, setSolicitudes] = useState<Solicitud[]>([]);
  const [documentosPendientes, setDocumentosPendientes] = useState<any[]>([]);
  const [practicasFinalizadas, setPracticasFinalizadas] = useState<any[]>([]);
  const [estadisticas, setEstadisticas] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [loadingDocumentos, setLoadingDocumentos] = useState(false);
  const [loadingFinalizadas, setLoadingFinalizadas] = useState(false);
  const [loadingEstadisticas, setLoadingEstadisticas] = useState(false);
  const [filtroEstado, setFiltroEstado] = useState<string>('');
  const [busqueda, setBusqueda] = useState('');
  const [busquedaFinalizadas, setBusquedaFinalizadas] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showValidateModal, setShowValidateModal] = useState(false);
  const [showDocumentosModal, setShowDocumentosModal] = useState(false);
  const [selectedPractica, setSelectedPractica] = useState<any>(null);
  const [validateAction, setValidateAction] = useState<'aprobar' | 'rechazar'>('aprobar');
  const [observaciones, setObservaciones] = useState('');
  const [selectedSolicitud, setSelectedSolicitud] = useState<Solicitud | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [validating, setValidating] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [expandedStudents, setExpandedStudents] = useState<Set<string>>(new Set());
  const [showPdfModal, setShowPdfModal] = useState(false);
  const [pdfUrl, setPdfUrl] = useState<string>('');
  const [pdfNombre, setPdfNombre] = useState<string>('');

  useEffect(() => {
    cargarDatos();
  }, []);

  useEffect(() => {
    if (activeTab === 'documentos' && documentosPendientes.length === 0) {
      cargarDocumentosPendientes();
    } else if (activeTab === 'concluidas' && practicasFinalizadas.length === 0) {
      cargarPracticasFinalizadas();
    } else if (activeTab === 'reportes' && !estadisticas) {
      cargarEstadisticas();
    }
  }, [activeTab]);

  const cargarDatos = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/api/solicitudes') as any;

      if (response.success) {
        setSolicitudes(response.data);
      }
    } catch (error: any) {
      console.error('Error al cargar solicitudes: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const cargarDocumentosPendientes = async () => {
    try {
      setLoadingDocumentos(true);
      const response = await apiClient.get('/api/practicas/documentos-pendientes/revision') as any;

      if (response.success) {
        setDocumentosPendientes(response.data);
      }
    } catch (error: any) {
      console.error('Error al cargar documentos pendientes:', error.message);
    } finally {
      setLoadingDocumentos(false);
    }
  };

  const cargarPracticasFinalizadas = async () => {
    try {
      setLoadingFinalizadas(true);
      const response = await apiClient.get(`/api/practicas/finalizadas/lista?search=${busquedaFinalizadas}`) as any;

      if (response.success) {
        setPracticasFinalizadas(response.data.practicas || []);
      }
    } catch (error: any) {
      console.error('Error al cargar prácticas finalizadas:', error.message);
    } finally {
      setLoadingFinalizadas(false);
    }
  };

  const cargarEstadisticas = async () => {
    try {
      setLoadingEstadisticas(true);
      const response = await apiClient.get('/api/practicas/estadisticas/resumen') as any;

      if (response.success) {
        setEstadisticas(response.data);
      }
    } catch (error: any) {
      console.error('Error al cargar estadísticas:', error.message);
    } finally {
      setLoadingEstadisticas(false);
    }
  };

  const descargarResolucion = async (practicaId: string, codigoEstudiante: string) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/practicas/${practicaId}/resolucion/descargar`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (!response.ok) {
        throw new Error('Error al descargar la resolución');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `resolucion_${codigoEstudiante}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error: any) {
      console.error('Error al descargar resolución:', error);
      toast.error('Error al descargar la resolución', {
        description: 'No se pudo descargar el archivo. Intenta nuevamente.',
      });
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    if (activeTab === 'solicitudes') {
      await cargarDatos();
    } else if (activeTab === 'documentos') {
      await cargarDocumentosPendientes();
    } else if (activeTab === 'concluidas') {
      await cargarPracticasFinalizadas();
    } else if (activeTab === 'reportes') {
      await cargarEstadisticas();
    }
    setTimeout(() => setRefreshing(false), 500);
  };

  const handleValidarDocumentos = async () => {
    if (!selectedPractica) return;

    try {
      setValidating(true);

      const payload = {
        aprobado: validateAction === 'aprobar',
        observaciones: observaciones.trim() || undefined
      };

      const response = await apiClient.post(
        `/api/practicas/${selectedPractica._id}/validar-documentos`,
        payload
      ) as any;

      if (response.success) {
        // Remover de la lista de pendientes
        setDocumentosPendientes(prev => prev.filter(p => p._id !== selectedPractica._id));

        setShowDocumentosModal(false);
        setSelectedPractica(null);
        setObservaciones('');
        setValidateAction('aprobar');

        // Mostrar mensaje de éxito con toast moderno
        if (validateAction === 'aprobar') {
          // Verificar si la resolución se generó correctamente
          if (response.data?.resolucion_generada) {
            toast.success('¡Documentos Aprobados! 🎉', {
              description: 'La resolución ha sido generada automáticamente y el estudiante ha sido notificado.',
              duration: 5000,
            });
          } else {
            toast.warning('Documentos Aprobados con Advertencia ⚠️', {
              description: 'Los documentos fueron aprobados pero hubo un problema al generar la resolución. Verifica los logs del servidor.',
              duration: 7000,
            });
          }
        } else {
          toast.warning('Documentos Rechazados', {
            description: 'El estudiante ha sido notificado y podrá reenviar los documentos corregidos.',
            duration: 4000,
          });
        }
      }
    } catch (error: any) {
      console.error('❌ Error al validar documentos:', error);
      toast.error('Error al Validar Documentos', {
        description: error.message || 'No se pudieron validar los documentos. Intenta nuevamente.',
        duration: 4000,
      });
    } finally {
      setValidating(false);
    }
  };

  const cargarSolicitudes = async () => {
    try {
      const response = await apiClient.get('/api/solicitudes') as any;
      if (response.success) {
        setSolicitudes(response.data);
      }
    } catch (error: any) {
      console.error('Error al cargar solicitudes: ' + error.message);
    }
  };

  const handleDeleteSolicitud = async () => {
    if (!selectedSolicitud) return;

    try {
      setDeleting(true);
      const response = await apiClient.delete(`/api/solicitudes/${selectedSolicitud._id}`) as any;

      if (response.success) {
        setSolicitudes(prevSolicitudes =>
          prevSolicitudes.filter(s => s._id !== selectedSolicitud._id)
        );
        setShowDeleteModal(false);
        setSelectedSolicitud(null);
      }
    } catch (error: any) {
      console.error('❌ Error al eliminar solicitud:', error.message);
    } finally {
      setDeleting(false);
    }
  };

  const handleValidarSolicitud = async () => {
    if (!selectedSolicitud) return;

    try {
      setValidating(true);

      const payload = {
        aprobado: validateAction === 'aprobar',
        observaciones: observaciones.trim() || undefined
      };

      const response = await apiClient.post(`/api/solicitudes/${selectedSolicitud._id}/validar`, payload) as any;

      if (response.success) {
        setSolicitudes(prevSolicitudes =>
          prevSolicitudes.map(s =>
            s._id === selectedSolicitud._id ? { ...s, ...response.data } : s
          )
        );

        setShowValidateModal(false);
        setSelectedSolicitud(null);
        setObservaciones('');
        setValidateAction('aprobar');

        await cargarSolicitudes();
      }
    } catch (error: any) {
      console.error('❌ Error al validar solicitud:', error);
    } finally {
      setValidating(false);
    }
  };

  const obtenerEstudianteId = (estudiante: string | any) => {
    if (typeof estudiante === 'string') return String(estudiante);
    return String(estudiante?._id || estudiante?.id || '');
  };

  const solicitudesFiltradas = solicitudes
    .filter(s => filtroEstado === '' || s.estado === filtroEstado)
    .filter(s => {
      if (!busqueda) return true;
      const searchLower = busqueda.toLowerCase();
      const empresaNombre = typeof s.empresa === 'object'
        ? s.empresa.razon_social.toLowerCase()
        : '';
      const estudianteNombre = typeof s.estudiante === 'object'
        ? `${s.estudiante.nombres} ${s.estudiante.apellidos}`.toLowerCase()
        : '';
      return empresaNombre.includes(searchLower) ||
             estudianteNombre.includes(searchLower) ||
             s.area_practica.toLowerCase().includes(searchLower);
    });

  // Agrupar solicitudes por estudiante
  const solicitudesPorEstudiante = solicitudesFiltradas.reduce((acc, solicitud) => {
    const estudianteId = obtenerEstudianteId(solicitud.estudiante);

    if (!estudianteId) {
      console.warn('Solicitud sin ID de estudiante válido:', solicitud);
      return acc;
    }

    if (!acc[estudianteId]) {
      acc[estudianteId] = {
        estudiante: solicitud.estudiante,
        solicitudes: []
      };
    }

    acc[estudianteId].solicitudes.push(solicitud);
    return acc;
  }, {} as Record<string, { estudiante: any; solicitudes: Solicitud[] }>);

  console.log('Estudiantes agrupados:', Object.keys(solicitudesPorEstudiante));

  const toggleStudent = (estudianteId: string) => {
    console.log('Toggle estudiante:', estudianteId);
    setExpandedStudents(prev => {
      const newExpanded = new Set(prev);
      console.log('Estado previo:', Array.from(prev));
      if (newExpanded.has(estudianteId)) {
        console.log('Cerrando carpeta');
        newExpanded.delete(estudianteId);
      } else {
        console.log('Abriendo carpeta');
        newExpanded.add(estudianteId);
      }
      console.log('Nuevo estado:', Array.from(newExpanded));
      return newExpanded;
    });
  };

  const formatearFecha = (fecha: string | Date) => {
    return new Date(fecha).toLocaleDateString('es-PE', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const obtenerEmpresaNombre = (empresa: string | any) => {
    if (typeof empresa === 'string') return 'Empresa';
    return empresa?.razon_social || 'Empresa';
  };

  const obtenerEstudianteNombre = (estudiante: string | any) => {
    if (typeof estudiante === 'string') return 'Estudiante';
    return `${estudiante?.nombres || ''} ${estudiante?.apellidos || ''}`.trim() || 'Estudiante';
  };

  const puedeValidar = (solicitud: Solicitud) => {
    return solicitud.estado === 'pendiente' || solicitud.estado === 'en_revision';
  };

  const descargarDocumentoSolicitud = async (solicitudId: string, documentoIndex: number, nombreArchivo: string) => {
    try {
      console.log(`📥 Descargando documento: ${nombreArchivo}`);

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

      console.log('✅ Documento descargado exitosamente');
      toast.success('Documento descargado exitosamente');
    } catch (error: any) {
      console.error('❌ Error al descargar documento:', error);
      toast.error('Error al descargar el documento', {
        description: error.message || 'No se pudo descargar el archivo.',
      });
    }
  };

  const descargarDocumentoPractica = async (practicaId: string, documentoIndex: number, nombreArchivo: string) => {
    try {
      console.log(`📥 Descargando documento de práctica: ${nombreArchivo}`);

      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
      const token = localStorage.getItem('token');

      const response = await fetch(
        `${API_URL}/api/practicas/${practicaId}/documentos/${documentoIndex}/descargar`,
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

      console.log('✅ Documento descargado exitosamente');
      toast.success('Documento descargado exitosamente');
    } catch (error: any) {
      console.error('❌ Error al descargar documento:', error);
      toast.error('Error al descargar el documento', {
        description: error.message || 'No se pudo descargar el archivo.',
      });
    }
  };

  const verDocumentoPractica = async (practicaId: string, documentoIndex: number, nombreArchivo: string) => {
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
      const token = localStorage.getItem('token');

      const response = await fetch(
        `${API_URL}/api/practicas/${practicaId}/documentos/${documentoIndex}/descargar`,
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
      toast.error('Error al cargar el documento', {
        description: error.message || 'No se pudo cargar la vista previa.',
      });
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

  const menuItems = [
    { icon: 'fas fa-check-circle', label: 'Validar Solicitudes', href: '/dashboard/coordinador' },
    { icon: 'fas fa-briefcase', label: 'Prácticas en Curso', href: '/dashboard/coordinador/practicas' },
    { icon: 'fas fa-file-check', label: 'Documentos Finales', href: '/dashboard/coordinador/documentos-finales' },
    { icon: 'fas fa-building', label: 'Empresas', href: '/dashboard/coordinador/empresas' },
    { icon: 'fas fa-file-text', label: 'Resoluciones', href: '/dashboard/coordinador/resoluciones' },
    { icon: 'fas fa-bell', label: 'Notificaciones', href: '/dashboard/coordinador/notificaciones' },
    { icon: 'fas fa-chart-bar', label: 'Reportes', href: '/dashboard/coordinador/reportes' },
  ];

  // Estadísticas
  const stats = {
    total: solicitudes.length,
    pendientes: solicitudes.filter(s => s.estado === 'pendiente').length,
    enRevision: solicitudes.filter(s => s.estado === 'en_revision').length,
    aprobadas: solicitudes.filter(s => s.estado === 'aprobado').length,
    observadas: solicitudes.filter(s => s.estado === 'observado').length,
  };

  if (loading) {
    return (
      <ProtectedRoute allowedRoles={['coordinador']}>
        <DashboardLayout role="coordinador" menuItems={menuItems}>
          <div className="flex justify-center items-center h-64">
            <LoadingSpinner size="lg" />
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute allowedRoles={['coordinador']}>
      <Toaster position="top-right" richColors closeButton />
      <DashboardLayout role="coordinador" menuItems={menuItems}>
        <div className="space-y-5">
          {/* Header Minimalista */}
          <Card className="border-0 shadow-md overflow-hidden rounded-[24px]">
            <div className="bg-gradient-to-r from-[#003D76] to-[#003D76]/90 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[#F0F4F9] text-xs font-semibold uppercase tracking-wider mb-1">
                    Panel de Coordinación
                  </p>
                  <h1 className="text-2xl font-bold text-white">
                    {activeTab === 'solicitudes' && 'Gestión de Solicitudes'}
                    {activeTab === 'documentos' && 'Revisión de Documentos Finales'}
                    {activeTab === 'concluidas' && 'PPP Concluidas Exitosamente'}
                    {activeTab === 'reportes' && 'Reportes Estadísticos'}
                  </h1>
                </div>
                <button
                  onClick={handleRefresh}
                  disabled={refreshing}
                  className="p-2.5 bg-[#F8A400] hover:bg-[#F8A400]/90 rounded-xl transition-all disabled:opacity-50"
                  title="Actualizar"
                >
                  <RefreshCw className={`w-5 h-5 text-white ${refreshing ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>
          </Card>

          {/* Tabs Navigation - Diseño Moderno */}
          <Card className="border-0 shadow-md overflow-hidden rounded-[24px]">
            <div className="bg-white p-2">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
                <button
                  onClick={() => setActiveTab('solicitudes')}
                  className={`px-4 py-4 rounded-2xl font-bold transition-all duration-300 flex items-center justify-center gap-2 ${
                    activeTab === 'solicitudes'
                      ? 'bg-gradient-to-r from-[#003D76] to-[#003D76]/90 text-white shadow-lg'
                      : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <FileText className="w-5 h-5" />
                  <span className="hidden lg:inline">Solicitudes</span>
                  {stats.pendientes > 0 && (
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                      activeTab === 'solicitudes'
                        ? 'bg-[#F8A400] text-white'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {stats.pendientes}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => setActiveTab('documentos')}
                  className={`px-4 py-4 rounded-2xl font-bold transition-all duration-300 flex items-center justify-center gap-2 ${
                    activeTab === 'documentos'
                      ? 'bg-gradient-to-r from-[#F8A400] to-[#F8A400]/90 text-white shadow-lg'
                      : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <FileCheck className="w-5 h-5" />
                  <span className="hidden lg:inline">Documentos</span>
                  {documentosPendientes.length > 0 && (
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                      activeTab === 'documentos'
                        ? 'bg-[#003D76] text-white'
                        : 'bg-amber-100 text-amber-800'
                    }`}>
                      {documentosPendientes.length}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => setActiveTab('concluidas')}
                  className={`px-4 py-4 rounded-2xl font-bold transition-all duration-300 flex items-center justify-center gap-2 ${
                    activeTab === 'concluidas'
                      ? 'bg-gradient-to-r from-emerald-600 to-emerald-500 text-white shadow-lg'
                      : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <Award className="w-5 h-5" />
                  <span className="hidden lg:inline">Concluidas</span>
                  {practicasFinalizadas.length > 0 && (
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                      activeTab === 'concluidas'
                        ? 'bg-white text-emerald-600'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      {practicasFinalizadas.length}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => setActiveTab('reportes')}
                  className={`px-4 py-4 rounded-2xl font-bold transition-all duration-300 flex items-center justify-center gap-2 ${
                    activeTab === 'reportes'
                      ? 'bg-gradient-to-r from-purple-600 to-purple-500 text-white shadow-lg'
                      : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <BarChart3 className="w-5 h-5" />
                  <span className="hidden lg:inline">Reportes</span>
                </button>
              </div>
            </div>
          </Card>

          {/* Contenido del Tab de Solicitudes */}
          {activeTab === 'solicitudes' && (
            <>
              {/* Stats Cards - Diseño Moderno Profesional */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <Card className="border border-gray-200 hover:border-gray-300 hover:shadow-lg transition-all bg-white">
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center">
                    <BarChart3 className="w-5 h-5 text-gray-700" />
                  </div>
                </div>
                <h3 className="text-3xl font-bold text-gray-900 mb-1">{stats.total}</h3>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Total</p>
              </CardContent>
            </Card>

            <Card className="border border-gray-200 hover:border-yellow-300 hover:shadow-lg transition-all bg-white">
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 bg-yellow-100 rounded-xl flex items-center justify-center">
                    <Clock className="w-5 h-5 text-yellow-600" />
                  </div>
                </div>
                <h3 className="text-3xl font-bold text-gray-900 mb-1">{stats.pendientes}</h3>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Pendientes</p>
              </CardContent>
            </Card>

            <Card className="border border-gray-200 hover:border-blue-300 hover:shadow-lg transition-all bg-white">
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                    <Eye className="w-5 h-5 text-blue-600" />
                  </div>
                </div>
                <h3 className="text-3xl font-bold text-gray-900 mb-1">{stats.enRevision}</h3>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">En Revisión</p>
              </CardContent>
            </Card>

            <Card className="border border-gray-200 hover:border-emerald-300 hover:shadow-lg transition-all bg-white">
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  </div>
                </div>
                <h3 className="text-3xl font-bold text-gray-900 mb-1">{stats.aprobadas}</h3>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Aprobadas</p>
              </CardContent>
            </Card>

            <Card className="border border-gray-200 hover:border-orange-300 hover:shadow-lg transition-all bg-white">
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5 text-orange-600" />
                  </div>
                </div>
                <h3 className="text-3xl font-bold text-gray-900 mb-1">{stats.observadas}</h3>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Observadas</p>
              </CardContent>
            </Card>
          </div>

          {/* Filtros - Diseño Minimalista */}
          <Card className="border border-gray-200 shadow-sm bg-white">
            <CardHeader className="border-b border-gray-100 pb-4 bg-gray-50">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold text-gray-700 flex items-center uppercase tracking-wide">
                  <Filter className="w-4 h-4 mr-2 text-gray-600" />
                  Filtros y Búsqueda
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-5">
              <div className="space-y-4">
                {/* Búsqueda */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  {busqueda && (
                    <button
                      onClick={() => setBusqueda('')}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center transition-all"
                    >
                      <X className="w-3 h-3 text-gray-600" />
                    </button>
                  )}
                  <input
                    type="text"
                    placeholder="Buscar por estudiante, empresa o área..."
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                    className="w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent transition-all text-sm bg-white"
                  />
                </div>

                {/* Filtros por Estado */}
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setFiltroEstado('')}
                    className={`px-4 py-2 rounded-lg font-medium text-xs transition-all ${
                      filtroEstado === ''
                        ? 'bg-gray-900 text-white shadow-sm'
                        : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-300'
                    }`}
                  >
                    Todas ({solicitudes.length})
                  </button>

                  {Object.keys(ESTADOS_CONFIG).map((estado) => {
                    const count = solicitudes.filter(s => s.estado === estado).length;
                    if (count === 0) return null;
                    const config = ESTADOS_CONFIG[estado as keyof typeof ESTADOS_CONFIG];

                    return (
                      <button
                        key={estado}
                        onClick={() => setFiltroEstado(estado)}
                        className={`px-4 py-2 rounded-lg font-medium text-xs transition-all ${
                          filtroEstado === estado
                            ? `${config.badge} shadow-sm`
                            : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-300'
                        }`}
                      >
                        {config.label} ({count})
                      </button>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Lista de Solicitudes Agrupadas por Estudiante */}
          {solicitudesFiltradas.length === 0 ? (
            <Card className="border-0 shadow-md">
              <CardContent className="py-12">
                <div className="text-center">
                  <div className="w-16 h-16 bg-gray-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                    <FileText className="w-8 h-8 text-gray-400" />
                  </div>
                  <h3 className="text-base font-bold text-gray-900 mb-2">
                    {filtroEstado || busqueda ? 'No se encontraron solicitudes' : 'No hay solicitudes registradas'}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {filtroEstado || busqueda
                      ? 'Ajusta los filtros o búsqueda para ver otras solicitudes'
                      : 'Las solicitudes de los estudiantes aparecerán aquí'
                    }
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {Object.entries(solicitudesPorEstudiante).map(([estudianteId, { estudiante, solicitudes: solicitudesEstudiante }]) => {
                const isExpanded = expandedStudents.has(estudianteId);
                const estudianteNombre = obtenerEstudianteNombre(estudiante);

                console.log(`Renderizando estudiante: ${estudianteNombre} (ID: ${estudianteId}) - Expandido: ${isExpanded} - Solicitudes: ${solicitudesEstudiante.length}`);

                // Estadísticas del estudiante
                const estadisticasEstudiante = {
                  total: solicitudesEstudiante.length,
                  pendientes: solicitudesEstudiante.filter(s => s.estado === 'pendiente').length,
                  enRevision: solicitudesEstudiante.filter(s => s.estado === 'en_revision').length,
                  aprobadas: solicitudesEstudiante.filter(s => s.estado === 'aprobado').length,
                  observadas: solicitudesEstudiante.filter(s => s.estado === 'observado').length,
                  rechazadas: solicitudesEstudiante.filter(s => s.estado === 'rechazado').length,
                };

                return (
                  <Card key={estudianteId} className="border-2 border-[#003D76]/20 shadow-lg hover:shadow-xl transition-all duration-300 bg-white rounded-[24px] overflow-hidden">
                    {/* Header de Carpeta/Estudiante */}
                    <button
                      onClick={() => toggleStudent(estudianteId)}
                      className="w-full p-5 bg-gradient-to-r from-[#003D76] to-[#003D76]/90 hover:from-[#003D76]/95 hover:to-[#003D76]/85 transition-all"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          {/* Icono de carpeta */}
                          <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center flex-shrink-0">
                            {isExpanded ? (
                              <FolderOpen className="w-6 h-6 text-white" />
                            ) : (
                              <User className="w-6 h-6 text-white" />
                            )}
                          </div>

                          {/* Información del estudiante */}
                          <div className="text-left min-w-0 flex-1">
                            <h3 className="text-lg font-bold text-white mb-0.5 flex items-center gap-2 truncate">
                              <span className="truncate">{estudianteNombre}</span>
                              {isExpanded ? (
                                <ChevronDown className="w-4 h-4 flex-shrink-0" />
                              ) : (
                                <ChevronRight className="w-4 h-4 flex-shrink-0" />
                              )}
                            </h3>
                            <p className="text-[#F0F4F9] text-xs">
                              {estadisticasEstudiante.total} {estadisticasEstudiante.total === 1 ? 'solicitud' : 'solicitudes'}
                            </p>
                          </div>
                        </div>

                        {/* Badges de estado */}
                        <div className="flex items-center gap-1.5 flex-wrap justify-end">
                          {estadisticasEstudiante.pendientes > 0 && (
                            <div className="px-2.5 py-1 bg-yellow-500/20 backdrop-blur-sm border border-yellow-400/30 rounded-full">
                              <p className="text-xs font-bold text-yellow-100 whitespace-nowrap">
                                {estadisticasEstudiante.pendientes} Pend.
                              </p>
                            </div>
                          )}
                          {estadisticasEstudiante.enRevision > 0 && (
                            <div className="px-2.5 py-1 bg-blue-500/20 backdrop-blur-sm border border-blue-400/30 rounded-full">
                              <p className="text-xs font-bold text-blue-100 whitespace-nowrap">
                                {estadisticasEstudiante.enRevision} Rev.
                              </p>
                            </div>
                          )}
                          {estadisticasEstudiante.aprobadas > 0 && (
                            <div className="px-2.5 py-1 bg-emerald-500/20 backdrop-blur-sm border border-emerald-400/30 rounded-full">
                              <p className="text-xs font-bold text-emerald-100 whitespace-nowrap">
                                {estadisticasEstudiante.aprobadas} Apr.
                              </p>
                            </div>
                          )}
                          {estadisticasEstudiante.observadas > 0 && (
                            <div className="px-2.5 py-1 bg-orange-500/20 backdrop-blur-sm border border-orange-400/30 rounded-full">
                              <p className="text-xs font-bold text-orange-100 whitespace-nowrap">
                                {estadisticasEstudiante.observadas} Obs.
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </button>

                    {/* Contenido expandible - Solicitudes del estudiante */}
                    {isExpanded && (
                      <div className="p-4 bg-[#F0F4F9]">
                        <div className="space-y-3">
                          {solicitudesEstudiante.map((solicitud) => {
                            const estadoConfig = ESTADOS_CONFIG[solicitud.estado as keyof typeof ESTADOS_CONFIG] || ESTADOS_CONFIG.borrador;
                            const EstadoIcon = estadoConfig.icon;

                            return (
                              <Card key={solicitud._id} className="border-2 border-gray-200 hover:shadow-lg hover:border-[#F8A400] transition-all duration-300 bg-white rounded-2xl">
                                <CardContent className="p-4">
                                  {/* Header con divisor de color */}
                                  <div className="flex items-start justify-between mb-3 pb-2 border-b border-gray-200">
                                    <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${estadoConfig.badge}`}>
                                      {estadoConfig.label}
                                    </span>
                                  </div>

                                  {/* Información compacta */}
                                  <div className="space-y-2 mb-3">
                                    {/* Empresa */}
                                    <div className="flex items-center gap-2 p-2 bg-[#F0F4F9] rounded-lg">
                                      <div className="w-6 h-6 bg-[#003D76] rounded flex items-center justify-center flex-shrink-0">
                                        <Building2 className="w-3.5 h-3.5 text-white" />
                                      </div>
                                      <div className="min-w-0 flex-1">
                                        <p className="text-xs text-[#003D76]/70 font-medium">Empresa</p>
                                        <p className="font-bold text-gray-900 text-xs truncate">{obtenerEmpresaNombre(solicitud.empresa)}</p>
                                      </div>
                                    </div>

                                    {/* Fechas en una línea */}
                                    <div className="grid grid-cols-2 gap-2">
                                      <div className="p-2 bg-[#F0F4F9] rounded-lg">
                                        <p className="text-xs text-[#003D76] font-semibold mb-0.5 flex items-center gap-1">
                                          <Calendar className="w-3 h-3" />
                                          Inicio
                                        </p>
                                        <p className="text-xs font-bold text-gray-900">{formatearFecha(solicitud.fecha_inicio)}</p>
                                      </div>
                                      <div className="p-2 bg-[#F0F4F9] rounded-lg">
                                        <p className="text-xs text-[#F8A400] font-semibold mb-0.5 flex items-center gap-1">
                                          <Calendar className="w-3 h-3" />
                                          Fin
                                        </p>
                                        <p className="text-xs font-bold text-gray-900">{formatearFecha(solicitud.fecha_fin)}</p>
                                      </div>
                                    </div>

                                    {/* Pills - Modalidad y Área */}
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      <span className="px-2 py-0.5 bg-[#003D76]/10 text-[#003D76] rounded-full text-xs font-semibold">
                                        {solicitud.modalidad}
                                      </span>
                                      <span className="px-2 py-0.5 bg-[#F8A400]/10 text-[#F8A400] rounded-full text-xs font-semibold">
                                        {solicitud.area_practica}
                                      </span>
                                    </div>
                                  </div>

                                  {/* Observaciones */}
                                  {solicitud.observaciones && solicitud.observaciones.length > 0 && (
                                    <div className="mb-3 p-2 bg-orange-50 border-l-2 border-orange-500 rounded">
                                      <div className="flex items-center gap-1.5 mb-1">
                                        <AlertCircle className="w-3 h-3 text-orange-600" />
                                        <p className="text-xs text-orange-700 font-bold">Observación</p>
                                      </div>
                                      <p className="text-orange-900 text-xs line-clamp-2">
                                        {solicitud.observaciones[solicitud.observaciones.length - 1].comentario}
                                      </p>
                                    </div>
                                  )}

                                  {/* Botones de Acción */}
                                  <div className="flex items-center gap-2">
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        router.push(`/dashboard/coordinador/solicitudes/${solicitud._id}`);
                                      }}
                                      className="flex-1 px-4 py-2.5 bg-gradient-to-r from-[#003D76] to-[#0052a3] hover:from-[#002855] hover:to-[#003D76] text-white rounded-lg font-semibold text-sm transition-all flex items-center justify-center gap-2 shadow-md hover:shadow-lg"
                                    >
                                      <Eye className="w-4 h-4" />
                                      <span>Revisar Solicitud</span>
                                    </button>

                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setSelectedSolicitud(solicitud);
                                        setShowDeleteModal(true);
                                      }}
                                      className="px-3 py-2.5 bg-gray-100 hover:bg-red-500 text-gray-600 hover:text-white rounded-lg transition-all"
                                      title="Eliminar"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                </CardContent>
                              </Card>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>
          )}
            </>
          )}

          {/* Contenido del Tab de Documentos Finales */}
          {activeTab === 'documentos' && (
            <>
              {loadingDocumentos ? (
                <div className="flex justify-center items-center h-64">
                  <LoadingSpinner size="lg" />
                </div>
              ) : documentosPendientes.length === 0 ? (
                <>
                  {/* Header */}
                  <Card className="border-0 shadow-xl overflow-hidden rounded-[24px] mb-6">
                    <div className="bg-gradient-to-r from-[#F8A400] to-[#e69500] p-6">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center border-2 border-white/30">
                          <FileCheck className="w-8 h-8 text-white" />
                        </div>
                        <div>
                          <h2 className="text-3xl font-black text-white mb-1">Documentos Finales</h2>
                          <p className="text-white/90 text-sm">Revisión de documentos de evaluación PPP</p>
                        </div>
                      </div>
                    </div>
                  </Card>

                  {/* Empty State */}
                  <Card className="border-0 shadow-xl rounded-[24px]">
                    <CardContent className="py-20">
                      <div className="text-center max-w-md mx-auto">
                        <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6">
                          <CheckCircle2 className="w-12 h-12 text-green-600" />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900 mb-3">
                          ¡Excelente trabajo!
                        </h3>
                        <p className="text-sm text-gray-600">
                          No hay documentos pendientes de revisión en este momento
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </>
              ) : (
                <div className="space-y-4">
                  {/* Header compacto */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-[#F8A400] to-[#e69500] rounded-xl flex items-center justify-center shadow-md">
                        <FileCheck className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h2 className="text-2xl font-black text-gray-900">Documentos Finales</h2>
                        <p className="text-sm text-gray-600">Revisión de evaluaciones PPP</p>
                      </div>
                    </div>
                    <div className="px-5 py-2 bg-gradient-to-r from-[#F8A400] to-[#e69500] rounded-xl shadow-md">
                      <p className="text-2xl font-black text-white">{documentosPendientes.length}</p>
                      <p className="text-[10px] text-white/90 font-bold uppercase text-center">Pendientes</p>
                    </div>
                  </div>

                  {/* Lista de documentos - Diseño compacto */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {documentosPendientes.map((practica, index) => {
                    const estudianteNombre = obtenerEstudianteNombre(practica.estudiante);
                    const empresaNombre = obtenerEmpresaNombre(practica.empresa);
                    const esReenvio = practica.documentos_finales_observaciones;

                    return (
                      <Card key={practica._id} className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 rounded-2xl overflow-hidden group">
                        {/* Header compacto */}
                        <div className={`p-4 ${esReenvio ? 'bg-gradient-to-r from-amber-500 to-orange-500' : 'bg-gradient-to-r from-[#003D76] to-[#004080]'}`}>
                          <div className="flex items-start gap-3">
                            <div className="relative flex-shrink-0">
                              <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center border border-white/30">
                                <FileCheck className="w-6 h-6 text-white" />
                              </div>
                              <div className="absolute -top-1 -right-1 w-5 h-5 bg-[#F8A400] rounded-full flex items-center justify-center border-2 border-white">
                                <span className="text-[10px] font-black text-white">{index + 1}</span>
                              </div>
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className="text-base font-black text-white truncate">{estudianteNombre}</h3>
                                {esReenvio && (
                                  <span className="px-2 py-0.5 bg-white/30 backdrop-blur-sm rounded-full">
                                    <p className="text-[10px] font-bold text-white uppercase">Reenvío</p>
                                  </span>
                                )}
                              </div>
                              <p className="text-white/90 text-xs font-medium truncate">{empresaNombre}</p>
                              <div className="flex items-center gap-3 mt-2">
                                <div className="flex items-center gap-1.5">
                                  <Calendar className="w-3.5 h-3.5 text-white/70" />
                                  <span className="text-[11px] text-white/90 font-semibold">
                                    {practica.fecha_envio_documentos ? formatearFecha(practica.fecha_envio_documentos) : 'N/A'}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <FileText className="w-3.5 h-3.5 text-white/70" />
                                  <span className="text-[11px] text-white/90 font-semibold">
                                    {practica.documentos_finales?.length || 0}/5 docs
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Contenido */}
                        <CardContent className="p-4 space-y-3">
                          {/* Observación si es reenvío */}
                          {esReenvio && practica.documentos_finales_observaciones && (
                            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
                              <div className="flex items-center gap-2 mb-1.5">
                                <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                                <p className="text-xs font-bold text-amber-900">Observación Anterior</p>
                              </div>
                              <p className="text-xs text-amber-800 leading-relaxed">{practica.documentos_finales_observaciones}</p>
                            </div>
                          )}

                          {/* Lista de documentos compacta */}
                          {practica.documentos_finales && practica.documentos_finales.length > 0 ? (
                            <div className="space-y-2">
                              <p className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                                <Paperclip className="w-3.5 h-3.5" />
                                Archivos ({practica.documentos_finales.length})
                              </p>
                              <div className="space-y-1.5">
                                {practica.documentos_finales.map((doc: any, docIndex: number) => (
                                  <div
                                    key={docIndex}
                                    className="flex items-center justify-between p-2.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 hover:border-[#F8A400]/40 rounded-lg transition-all group/doc"
                                  >
                                    <div className="flex items-center gap-2 flex-1 min-w-0">
                                      <div className="w-8 h-8 bg-[#003D76] rounded-lg flex items-center justify-center flex-shrink-0 group-hover/doc:bg-[#F8A400] transition-colors">
                                        <FileText className="w-4 h-4 text-white" />
                                      </div>
                                      <div className="flex-1 min-w-0">
                                        <p className="text-xs font-bold text-gray-900 truncate">
                                          {doc.nombre_original || `Doc ${docIndex + 1}`}
                                        </p>
                                        <p className="text-[10px] text-gray-500 capitalize truncate">
                                          {doc.tipo?.replace(/_/g, ' ') || 'Documento'}
                                        </p>
                                      </div>
                                    </div>
                                    <div className="flex gap-1.5 flex-shrink-0">
                                      <button
                                        onClick={() => verDocumentoPractica(practica._id, docIndex, doc.nombre_original || `Documento_${docIndex + 1}.pdf`)}
                                        className="p-2 bg-[#F8A400] hover:bg-[#e69500] text-white rounded-lg transition-all hover:scale-105 shadow-sm"
                                        title="Ver documento"
                                      >
                                        <Eye className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        onClick={() => descargarDocumentoPractica(practica._id, docIndex, doc.nombre_original || `Documento_${docIndex + 1}.pdf`)}
                                        className="p-2 bg-[#003D76] hover:bg-[#002855] text-white rounded-lg transition-all hover:scale-105 shadow-sm"
                                        title="Descargar"
                                      >
                                        <Download className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ) : (
                            <p className="text-xs text-gray-500 italic text-center py-2">Sin documentos</p>
                          )}

                          {/* Botones de acción compactos */}
                          <div className="grid grid-cols-2 gap-2 pt-2">
                            <button
                              onClick={() => {
                                setSelectedPractica(practica);
                                setValidateAction('aprobar');
                                setShowDocumentosModal(true);
                              }}
                              className="px-3 py-2.5 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white rounded-lg text-sm font-bold transition-all hover:scale-[1.02] flex items-center justify-center gap-1.5 shadow-md"
                            >
                              <ThumbsUp className="w-4 h-4" />
                              Aprobar
                            </button>
                            <button
                              onClick={() => {
                                setSelectedPractica(practica);
                                setValidateAction('rechazar');
                                setShowDocumentosModal(true);
                              }}
                              className="px-3 py-2.5 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white rounded-lg text-sm font-bold transition-all hover:scale-[1.02] flex items-center justify-center gap-1.5 shadow-md"
                            >
                              <ThumbsDown className="w-4 h-4" />
                              Rechazar
                            </button>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
                </div>
              )}
            </>
          )}

          {/* Contenido del Tab de PPP Concluidas */}
          {activeTab === 'concluidas' && (
            <>
              {loadingFinalizadas ? (
                <div className="flex justify-center items-center h-64">
                  <LoadingSpinner size="lg" />
                </div>
              ) : (
                <>
                  {/* Header con estadísticas */}
                  <Card className="border-0 shadow-xl overflow-hidden rounded-[24px] mb-6">
                    <div className="bg-gradient-to-r from-[#003D76] to-[#004080] p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center border-2 border-white/30">
                            <Award className="w-8 h-8 text-white" />
                          </div>
                          <div>
                            <h2 className="text-3xl font-black text-white mb-1">Prácticas Concluidas</h2>
                            <p className="text-white/90 text-sm">Estudiantes que completaron exitosamente sus PPP</p>
                          </div>
                        </div>
                        <div className="hidden md:block">
                          <div className="px-6 py-3 bg-white/20 backdrop-blur-sm rounded-2xl border-2 border-white/30">
                            <p className="text-4xl font-black text-white">{practicasFinalizadas.length}</p>
                            <p className="text-xs text-white/80 font-semibold uppercase text-center">Total</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>

                  {/* Buscador mejorado */}
                  <Card className="border-0 shadow-lg rounded-[24px] mb-6">
                    <CardContent className="p-5">
                      <div className="relative">
                        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                          type="text"
                          placeholder="Buscar por nombre o código de estudiante..."
                          value={busquedaFinalizadas}
                          onChange={(e) => setBusquedaFinalizadas(e.target.value)}
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                              cargarPracticasFinalizadas();
                            }
                          }}
                          className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-200 rounded-xl focus:border-[#003D76] focus:outline-none transition-colors text-gray-900 placeholder-gray-400 font-medium"
                        />
                      </div>
                    </CardContent>
                  </Card>

                  {practicasFinalizadas.length === 0 ? (
                    <Card className="border-0 shadow-xl rounded-[24px]">
                      <CardContent className="py-20">
                        <div className="text-center max-w-md mx-auto">
                          <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Award className="w-12 h-12 text-[#003D76]" />
                          </div>
                          <h3 className="text-2xl font-bold text-gray-900 mb-3">
                            No hay prácticas concluidas aún
                          </h3>
                          <p className="text-sm text-gray-600">
                            Aquí aparecerán los estudiantes que hayan completado exitosamente sus PPP
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  ) : (
                    <div className="space-y-4">
                      {practicasFinalizadas.map((practica: any, index: number) => {
                        const estudianteNombre = obtenerEstudianteNombre(practica.estudiante);
                        const empresaNombre = obtenerEmpresaNombre(practica.empresa);
                        const fechaResolucion = practica.fecha_resolucion
                          ? new Date(practica.fecha_resolucion).toLocaleDateString('es-ES', {
                              day: '2-digit',
                              month: 'long',
                              year: 'numeric'
                            })
                          : 'N/A';

                        return (
                          <Card key={practica._id} className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 rounded-[24px] overflow-hidden group">
                            {/* Header con información del estudiante */}
                            <div className="bg-gradient-to-r from-blue-50 via-slate-50 to-blue-50 border-b-2 border-blue-100 p-6">
                              <div className="flex items-start justify-between gap-4">
                                <div className="flex items-start gap-4 flex-1">
                                  <div className="relative">
                                    <div className="w-16 h-16 bg-gradient-to-br from-[#003D76] to-[#004080] rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                                      <Award className="w-8 h-8 text-white" />
                                    </div>
                                    <div className="absolute -top-2 -right-2 w-8 h-8 bg-[#F8A400] rounded-full flex items-center justify-center border-4 border-white shadow-md">
                                      <span className="text-xs font-black text-white">#{index + 1}</span>
                                    </div>
                                  </div>
                                  <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-2">
                                      <h3 className="text-xl font-black text-gray-900">{estudianteNombre}</h3>
                                      <span className="px-3 py-1 bg-green-500 rounded-full">
                                        <p className="text-xs font-bold text-white flex items-center gap-1">
                                          <CheckCircle className="w-3 h-3" />
                                          APROBADO
                                        </p>
                                      </span>
                                    </div>
                                    <p className="text-sm text-gray-600 mb-3 font-medium">
                                      Código: {practica.estudiante?.codigo_estudiante || 'N/A'}
                                    </p>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                      <div className="flex items-center gap-2 bg-white rounded-lg px-3 py-2 border border-blue-100">
                                        <Building2 className="w-4 h-4 text-[#003D76] flex-shrink-0" />
                                        <div>
                                          <p className="text-xs text-gray-500 font-medium">Empresa</p>
                                          <p className="text-sm font-bold text-gray-900 truncate">{empresaNombre}</p>
                                        </div>
                                      </div>
                                      <div className="flex items-center gap-2 bg-white rounded-lg px-3 py-2 border border-blue-100">
                                        <Calendar className="w-4 h-4 text-[#003D76] flex-shrink-0" />
                                        <div>
                                          <p className="text-xs text-gray-500 font-medium">Resolución</p>
                                          <p className="text-sm font-bold text-gray-900">{fechaResolucion}</p>
                                        </div>
                                      </div>
                                      {practica.solicitud?.modalidad && (
                                        <div className="flex items-center gap-2 bg-white rounded-lg px-3 py-2 border border-blue-100 md:col-span-2">
                                          <FileText className="w-4 h-4 text-[#003D76] flex-shrink-0" />
                                          <div>
                                            <p className="text-xs text-gray-500 font-medium">Modalidad</p>
                                            <p className="text-sm font-bold text-gray-900 capitalize">{practica.solicitud.modalidad}</p>
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Footer con botón de descarga */}
                            <CardContent className="p-5 bg-white">
                              <button
                                onClick={() => descargarResolucion(practica._id, practica.estudiante?.codigo_estudiante || 'resolucion')}
                                className="w-full px-5 py-3.5 bg-gradient-to-r from-[#003D76] to-[#004080] hover:from-[#002855] hover:to-[#003D76] text-white rounded-xl font-bold transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 shadow-lg hover:shadow-xl group/btn"
                              >
                                <Download className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
                                Descargar Resolución PDF
                              </button>
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>
                  )}
                </>
              )}
            </>
          )}

          {/* Contenido del Tab de Reportes */}
          {activeTab === 'reportes' && (
            <>
              {loadingEstadisticas ? (
                <div className="flex justify-center items-center h-64">
                  <LoadingSpinner size="lg" />
                </div>
              ) : estadisticas ? (
                <div className="space-y-4">
                  {/* Header compacto con métricas clave */}
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                    {/* Total Prácticas */}
                    <Card className="border-0 shadow-md hover:shadow-lg transition-all rounded-xl overflow-hidden group">
                      <div className="p-3 bg-gradient-to-br from-[#003D76] to-[#004080]">
                        <div className="flex items-center justify-between mb-2">
                          <FileText className="w-5 h-5 text-white/80" />
                          <div className="w-1.5 h-1.5 bg-[#F8A400] rounded-full animate-pulse"></div>
                        </div>
                        <p className="text-white/70 text-[10px] font-bold uppercase tracking-wide mb-1">Total</p>
                        <p className="text-3xl font-black text-white">{estadisticas.resumen?.total_practicas || 0}</p>
                      </div>
                    </Card>

                    {/* Activas */}
                    <Card className="border-0 shadow-md hover:shadow-lg transition-all rounded-xl overflow-hidden">
                      <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600">
                        <div className="flex items-center justify-between mb-2">
                          <TrendingUp className="w-5 h-5 text-white/80" />
                          <div className="w-1.5 h-1.5 bg-green-300 rounded-full animate-pulse"></div>
                        </div>
                        <p className="text-white/70 text-[10px] font-bold uppercase tracking-wide mb-1">Activas</p>
                        <p className="text-3xl font-black text-white">{estadisticas.resumen?.practicas_activas || 0}</p>
                      </div>
                    </Card>

                    {/* Resoluciones */}
                    <Card className="border-0 shadow-md hover:shadow-lg transition-all rounded-xl overflow-hidden">
                      <div className="p-3 bg-gradient-to-br from-emerald-500 to-emerald-600">
                        <div className="flex items-center justify-between mb-2">
                          <Award className="w-5 h-5 text-white/80" />
                          <div className="w-1.5 h-1.5 bg-yellow-300 rounded-full animate-pulse"></div>
                        </div>
                        <p className="text-white/70 text-[10px] font-bold uppercase tracking-wide mb-1">Resoluciones</p>
                        <p className="text-3xl font-black text-white">{estadisticas.resumen?.resoluciones_emitidas || 0}</p>
                      </div>
                    </Card>

                    {/* Pendientes */}
                    <Card className="border-0 shadow-md hover:shadow-lg transition-all rounded-xl overflow-hidden">
                      <div className="p-3 bg-gradient-to-br from-[#F8A400] to-[#e69500]">
                        <div className="flex items-center justify-between mb-2">
                          <Clock className="w-5 h-5 text-white/80" />
                          <div className="w-1.5 h-1.5 bg-red-300 rounded-full animate-pulse"></div>
                        </div>
                        <p className="text-white/70 text-[10px] font-bold uppercase tracking-wide mb-1">Pendientes</p>
                        <p className="text-3xl font-black text-white">{estadisticas.resumen?.documentos_pendientes || 0}</p>
                      </div>
                    </Card>

                    {/* Finalizadas */}
                    <Card className="border-0 shadow-md hover:shadow-lg transition-all rounded-xl overflow-hidden">
                      <div className="p-3 bg-gradient-to-br from-green-500 to-green-600">
                        <div className="flex items-center justify-between mb-2">
                          <CheckCircle className="w-5 h-5 text-white/80" />
                          <div className="w-1.5 h-1.5 bg-blue-300 rounded-full animate-pulse"></div>
                        </div>
                        <p className="text-white/70 text-[10px] font-bold uppercase tracking-wide mb-1">Completadas</p>
                        <p className="text-3xl font-black text-white">{estadisticas.resumen?.practicas_finalizadas || 0}</p>
                      </div>
                    </Card>

                    {/* Suspendidas */}
                    <Card className="border-0 shadow-md hover:shadow-lg transition-all rounded-xl overflow-hidden">
                      <div className="p-3 bg-gradient-to-br from-red-500 to-red-600">
                        <div className="flex items-center justify-between mb-2">
                          <AlertCircle className="w-5 h-5 text-white/80" />
                          <div className="w-1.5 h-1.5 bg-orange-300 rounded-full animate-pulse"></div>
                        </div>
                        <p className="text-white/70 text-[10px] font-bold uppercase tracking-wide mb-1">Suspendidas</p>
                        <p className="text-3xl font-black text-white">{estadisticas.resumen?.practicas_suspendidas || 0}</p>
                      </div>
                    </Card>
                  </div>

                  {/* Grid de 2 columnas - Gráficos principales */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {/* Top 5 Empresas - Compacto */}
                    {estadisticas.empresas_top && estadisticas.empresas_top.length > 0 && (
                      <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
                        <div className="bg-gradient-to-r from-[#003D76] to-[#004080] px-5 py-3">
                          <div className="flex items-center gap-2">
                            <Building2 className="w-5 h-5 text-white" />
                            <h3 className="text-base font-bold text-white">Top 5 Empresas</h3>
                          </div>
                        </div>
                        <CardContent className="p-4">
                          <div className="space-y-2">
                            {estadisticas.empresas_top.slice(0, 5).map((empresa: any, index: number) => {
                              const colors = [
                                'from-yellow-500 to-yellow-600',
                                'from-gray-400 to-gray-500',
                                'from-orange-600 to-orange-700',
                                'from-[#003D76] to-[#004080]',
                                'from-blue-500 to-blue-600'
                              ];
                              const maxEstudiantes = estadisticas.empresas_top[0].total_estudiantes;
                              const porcentaje = (empresa.total_estudiantes / maxEstudiantes) * 100;

                              return (
                                <div key={index} className="group">
                                  <div className="flex items-center gap-2 mb-1">
                                    <div className={`w-7 h-7 bg-gradient-to-br ${colors[index]} rounded-lg flex items-center justify-center shadow-sm flex-shrink-0`}>
                                      <span className="text-white font-black text-xs">{index + 1}</span>
                                    </div>
                                    <p className="text-xs font-bold text-gray-900 truncate flex-1">{empresa.nombre_comercial || empresa.razon_social}</p>
                                    <span className="text-sm font-black text-[#003D76]">{empresa.total_estudiantes}</span>
                                  </div>
                                  <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden ml-9">
                                    <div
                                      className={`bg-gradient-to-r ${colors[index]} h-full rounded-full transition-all duration-700`}
                                      style={{ width: `${porcentaje}%` }}
                                    ></div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    {/* Distribución por Modalidad - Compacto con gráfico de dona */}
                    {estadisticas.por_modalidad && estadisticas.por_modalidad.length > 0 && (
                      <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
                        <div className="bg-gradient-to-r from-[#F8A400] to-[#e69500] px-5 py-3">
                          <div className="flex items-center gap-2">
                            <BarChart3 className="w-5 h-5 text-white" />
                            <h3 className="text-base font-bold text-white">Por Modalidad</h3>
                          </div>
                        </div>
                        <CardContent className="p-4">
                          <div className="flex items-center gap-6">
                            {/* Gráfico de dona circular simulado */}
                            <div className="relative w-32 h-32 flex-shrink-0">
                              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                                {estadisticas.por_modalidad.map((modalidad: any, index: number) => {
                                  const porcentaje = (modalidad.total / estadisticas.resumen.total_practicas) * 100;
                                  const colors = ['#003D76', '#F8A400', '#3b82f6', '#10b981', '#8b5cf6'];

                                  // Calcular offset acumulado
                                  let offsetAcumulado = 0;
                                  for (let i = 0; i < index; i++) {
                                    offsetAcumulado += (estadisticas.por_modalidad[i].total / estadisticas.resumen.total_practicas) * 100;
                                  }

                                  const circumference = 2 * Math.PI * 35;
                                  const strokeDasharray = `${(porcentaje / 100) * circumference} ${circumference}`;
                                  const strokeDashoffset = -((offsetAcumulado / 100) * circumference);

                                  return (
                                    <circle
                                      key={index}
                                      cx="50"
                                      cy="50"
                                      r="35"
                                      fill="transparent"
                                      stroke={colors[index % colors.length]}
                                      strokeWidth="18"
                                      strokeDasharray={strokeDasharray}
                                      strokeDashoffset={strokeDashoffset}
                                      className="transition-all duration-500"
                                    />
                                  );
                                })}
                              </svg>
                              {/* Centro del donut */}
                              <div className="absolute inset-0 flex items-center justify-center">
                                <div className="text-center">
                                  <p className="text-2xl font-black text-[#003D76]">{estadisticas.resumen.total_practicas}</p>
                                  <p className="text-[9px] font-bold text-gray-500 uppercase">Total</p>
                                </div>
                              </div>
                            </div>

                            {/* Leyenda */}
                            <div className="flex-1 space-y-2">
                              {estadisticas.por_modalidad.map((modalidad: any, index: number) => {
                                const porcentaje = ((modalidad.total / estadisticas.resumen.total_practicas) * 100).toFixed(1);
                                const colors = [
                                  { bg: 'bg-[#003D76]' },
                                  { bg: 'bg-[#F8A400]' },
                                  { bg: 'bg-blue-500' },
                                  { bg: 'bg-emerald-500' },
                                  { bg: 'bg-purple-500' }
                                ];

                                return (
                                  <div key={index} className="flex items-center gap-2">
                                    <div className={`w-3 h-3 rounded ${colors[index % colors.length].bg} flex-shrink-0`}></div>
                                    <span className="text-xs font-bold text-gray-700 capitalize flex-1 truncate">{modalidad._id || 'Sin modalidad'}</span>
                                    <div className="flex items-center gap-1">
                                      <span className="text-xs font-semibold text-gray-500">{porcentaje}%</span>
                                      <span className="text-sm font-black text-[#003D76] min-w-[1.5rem] text-right">({modalidad.total})</span>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )}
                  </div>

                  {/* Estado de Prácticas - Barra horizontal */}
                  <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
                    <div className="bg-gradient-to-r from-slate-700 to-slate-800 px-5 py-3">
                      <h3 className="text-base font-bold text-white flex items-center gap-2">
                        <TrendingUp className="w-5 h-5" />
                        Estado General de Prácticas
                      </h3>
                    </div>
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        {/* Barra apilada */}
                        <div className="w-full h-12 bg-gray-100 rounded-xl overflow-hidden flex shadow-inner">
                          {estadisticas.resumen.practicas_activas > 0 && (
                            <div
                              className="bg-gradient-to-r from-blue-500 to-blue-600 flex items-center justify-center transition-all duration-700"
                              style={{ width: `${(estadisticas.resumen.practicas_activas / estadisticas.resumen.total_practicas) * 100}%` }}
                            >
                              {((estadisticas.resumen.practicas_activas / estadisticas.resumen.total_practicas) * 100) > 10 && (
                                <span className="text-xs font-black text-white">{estadisticas.resumen.practicas_activas}</span>
                              )}
                            </div>
                          )}
                          {estadisticas.resumen.practicas_finalizadas > 0 && (
                            <div
                              className="bg-gradient-to-r from-green-500 to-green-600 flex items-center justify-center transition-all duration-700"
                              style={{ width: `${(estadisticas.resumen.practicas_finalizadas / estadisticas.resumen.total_practicas) * 100}%` }}
                            >
                              {((estadisticas.resumen.practicas_finalizadas / estadisticas.resumen.total_practicas) * 100) > 10 && (
                                <span className="text-xs font-black text-white">{estadisticas.resumen.practicas_finalizadas}</span>
                              )}
                            </div>
                          )}
                          {estadisticas.resumen.practicas_suspendidas > 0 && (
                            <div
                              className="bg-gradient-to-r from-red-500 to-red-600 flex items-center justify-center transition-all duration-700"
                              style={{ width: `${(estadisticas.resumen.practicas_suspendidas / estadisticas.resumen.total_practicas) * 100}%` }}
                            >
                              {((estadisticas.resumen.practicas_suspendidas / estadisticas.resumen.total_practicas) * 100) > 10 && (
                                <span className="text-xs font-black text-white">{estadisticas.resumen.practicas_suspendidas}</span>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Leyenda */}
                        <div className="grid grid-cols-3 gap-3">
                          <div className="flex items-center gap-2 bg-blue-50 rounded-lg px-3 py-2">
                            <div className="w-3 h-3 bg-blue-500 rounded"></div>
                            <div className="flex-1">
                              <p className="text-[10px] font-bold text-blue-700 uppercase">Activas</p>
                              <p className="text-lg font-black text-blue-900">{estadisticas.resumen.practicas_activas}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 bg-green-50 rounded-lg px-3 py-2">
                            <div className="w-3 h-3 bg-green-500 rounded"></div>
                            <div className="flex-1">
                              <p className="text-[10px] font-bold text-green-700 uppercase">Finalizadas</p>
                              <p className="text-lg font-black text-green-900">{estadisticas.resumen.practicas_finalizadas}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 bg-red-50 rounded-lg px-3 py-2">
                            <div className="w-3 h-3 bg-red-500 rounded"></div>
                            <div className="flex-1">
                              <p className="text-[10px] font-bold text-red-700 uppercase">Suspendidas</p>
                              <p className="text-lg font-black text-red-900">{estadisticas.resumen.practicas_suspendidas}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ) : (
                <Card className="border-0 shadow-lg rounded-2xl">
                  <CardContent className="py-16">
                    <div className="text-center">
                      <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <BarChart3 className="w-8 h-8 text-gray-400" />
                      </div>
                      <h3 className="text-lg font-bold text-gray-900 mb-2">
                        No hay estadísticas disponibles
                      </h3>
                      <p className="text-sm text-gray-600">
                        Las estadísticas aparecerán cuando haya datos registrados
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </div>

        {/* Modal de Validación de Documentos Finales */}
        {showDocumentosModal && selectedPractica && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full animate-in zoom-in-95 duration-200">
              <div className={`p-6 rounded-t-2xl ${
                validateAction === 'aprobar'
                  ? 'bg-gradient-to-r from-emerald-500 to-emerald-600'
                  : 'bg-gradient-to-r from-red-500 to-red-600'
              }`}>
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center border-2 border-white/30">
                    {validateAction === 'aprobar' ? (
                      <ThumbsUp className="w-7 h-7 text-white" />
                    ) : (
                      <ThumbsDown className="w-7 h-7 text-white" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-white">
                      {validateAction === 'aprobar' ? 'Aprobar Documentos' : 'Rechazar Documentos'}
                    </h3>
                    <p className="text-white/90 text-sm">
                      {obtenerEstudianteNombre(selectedPractica.estudiante)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-6">
                <div className={`mb-4 p-4 rounded-xl border-2 ${
                  validateAction === 'aprobar'
                    ? 'bg-emerald-50 border-emerald-200'
                    : 'bg-red-50 border-red-200'
                }`}>
                  <div className="flex items-start gap-2">
                    <Building2 className={`w-5 h-5 mt-0.5 ${
                      validateAction === 'aprobar' ? 'text-emerald-600' : 'text-red-600'
                    }`} />
                    <div>
                      <p className="text-sm text-gray-700 font-semibold mb-1">
                        {validateAction === 'aprobar'
                          ? '¿Confirmas que deseas APROBAR estos documentos finales?'
                          : '¿Confirmas que deseas RECHAZAR estos documentos finales?'
                        }
                      </p>
                      <p className="text-sm font-bold text-gray-900">
                        Empresa: {obtenerEmpresaNombre(selectedPractica.empresa)}
                      </p>
                      <p className="text-xs text-gray-600 mt-1">
                        {selectedPractica.documentos_finales?.length || 0} documentos enviados
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-bold text-gray-900 mb-2 flex items-center">
                    <MessageSquare className="w-4 h-4 mr-2" />
                    {validateAction === 'rechazar' ? 'Observaciones (obligatorio) *' : 'Observaciones (opcional)'}
                  </label>
                  <textarea
                    value={observaciones}
                    onChange={(e) => setObservaciones(e.target.value)}
                    placeholder={validateAction === 'rechazar'
                      ? 'Indica qué debe corregir el estudiante...'
                      : 'Agrega comentarios adicionales si lo deseas...'
                    }
                    className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 transition-all resize-none text-sm ${
                      validateAction === 'rechazar' && !observaciones.trim()
                        ? 'border-red-300 focus:ring-red-500'
                        : 'border-gray-200 focus:ring-emerald-500'
                    }`}
                    rows={4}
                  />
                  {validateAction === 'rechazar' && !observaciones.trim() && (
                    <p className="text-xs text-red-600 mt-2 font-semibold flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      Las observaciones son obligatorias al rechazar
                    </p>
                  )}
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      setShowDocumentosModal(false);
                      setSelectedPractica(null);
                      setObservaciones('');
                      setValidateAction('aprobar');
                    }}
                    disabled={validating}
                    className="flex-1 px-4 py-3 border-2 border-gray-300 text-gray-700 font-semibold text-sm rounded-xl hover:bg-gray-50 transition-all"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleValidarDocumentos}
                    disabled={validating || (validateAction === 'rechazar' && !observaciones.trim())}
                    className={`flex-1 px-4 py-3 rounded-xl text-white font-bold text-sm transition-all disabled:opacity-50 flex items-center justify-center gap-2 ${
                      validateAction === 'aprobar'
                        ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700'
                        : 'bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700'
                    }`}
                  >
                    {validating ? (
                      <>
                        <LoadingSpinner size="sm" />
                        <span>{validateAction === 'aprobar' ? 'Aprobando...' : 'Rechazando...'}</span>
                      </>
                    ) : (
                      <>
                        {validateAction === 'aprobar' ? (
                          <><CheckCircle className="w-5 h-5" /><span>Confirmar Aprobación</span></>
                        ) : (
                          <><XCircle className="w-5 h-5" /><span>Confirmar Rechazo</span></>
                        )}
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modal de Validación */}
        {showValidateModal && selectedSolicitud && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full animate-in zoom-in-95 duration-200">
              <div className={`p-5 rounded-t-2xl ${
                validateAction === 'aprobar'
                  ? 'bg-green-500'
                  : 'bg-red-500'
              }`}>
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                    {validateAction === 'aprobar' ? (
                      <ThumbsUp className="w-6 h-6 text-white" />
                    ) : (
                      <ThumbsDown className="w-6 h-6 text-white" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">
                      {validateAction === 'aprobar' ? 'Aprobar Solicitud' : 'Rechazar Solicitud'}
                    </h3>
                    <p className="text-white/90 text-sm">
                      {obtenerEstudianteNombre(selectedSolicitud.estudiante)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-5">
                <div className={`mb-4 p-4 rounded-xl border-2 ${
                  validateAction === 'aprobar'
                    ? 'bg-green-50 border-green-200'
                    : 'bg-red-50 border-red-200'
                }`}>
                  <div className="flex items-start space-x-2">
                    <Building2 className={`w-4 h-4 mt-0.5 ${
                      validateAction === 'aprobar' ? 'text-green-600' : 'text-red-600'
                    }`} />
                    <div>
                      <p className="text-sm text-gray-700 font-semibold mb-1">
                        {validateAction === 'aprobar'
                          ? '¿Confirmas que deseas APROBAR esta solicitud?'
                          : '¿Confirmas que deseas RECHAZAR esta solicitud?'
                        }
                      </p>
                      <p className="text-sm font-bold text-gray-900">
                        {obtenerEmpresaNombre(selectedSolicitud.empresa)}
                      </p>
                      <p className="text-xs text-gray-600 mt-1">
                        {selectedSolicitud.area_practica} • {selectedSolicitud.modalidad}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-bold text-gray-900 mb-2 flex items-center">
                    <MessageSquare className="w-4 h-4 mr-2" />
                    {validateAction === 'rechazar' ? 'Motivo del rechazo *' : 'Observaciones (opcional)'}
                  </label>
                  <textarea
                    value={observaciones}
                    onChange={(e) => setObservaciones(e.target.value)}
                    placeholder={validateAction === 'rechazar'
                      ? 'Especifica el motivo del rechazo (obligatorio)...'
                      : 'Agrega comentarios adicionales si lo deseas...'
                    }
                    className={`w-full px-3 py-2 border-2 rounded-xl focus:outline-none focus:ring-2 transition-all resize-none text-sm ${
                      validateAction === 'rechazar' && !observaciones.trim()
                        ? 'border-red-300 focus:ring-red-500'
                        : 'border-gray-200 focus:ring-[#f4a301]'
                    }`}
                    rows={4}
                  />
                  {validateAction === 'rechazar' && !observaciones.trim() && (
                    <p className="text-xs text-red-600 mt-2 font-semibold">
                      ⚠️ El motivo del rechazo es obligatorio
                    </p>
                  )}
                </div>

                <div className="flex space-x-2">
                  <button
                    onClick={() => {
                      setShowValidateModal(false);
                      setSelectedSolicitud(null);
                      setObservaciones('');
                      setValidateAction('aprobar');
                    }}
                    disabled={validating}
                    className="flex-1 px-4 py-2.5 border-2 border-gray-300 text-gray-700 font-semibold text-sm rounded-xl hover:bg-gray-50 transition-all"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleValidarSolicitud}
                    disabled={validating || (validateAction === 'rechazar' && !observaciones.trim())}
                    className={`flex-1 px-4 py-2.5 rounded-xl text-white font-semibold text-sm transition-all disabled:opacity-50 flex items-center justify-center space-x-2 ${
                      validateAction === 'aprobar'
                        ? 'bg-green-600 hover:bg-green-700'
                        : 'bg-red-600 hover:bg-red-700'
                    }`}
                  >
                    {validating ? (
                      <>
                        <LoadingSpinner size="sm" />
                        <span>{validateAction === 'aprobar' ? 'Aprobando...' : 'Rechazando...'}</span>
                      </>
                    ) : (
                      <>
                        {validateAction === 'aprobar' ? (
                          <><CheckCircle className="w-4 h-4" /><span>Aprobar</span></>
                        ) : (
                          <><XCircle className="w-4 h-4" /><span>Rechazar</span></>
                        )}
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modal de Eliminación */}
        {showDeleteModal && selectedSolicitud && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-5 animate-in zoom-in-95 duration-200">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-red-500 flex items-center justify-center">
                  <Trash2 className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Eliminar Solicitud</h3>
                  <p className="text-xs text-gray-500">Esta acción no se puede deshacer</p>
                </div>
              </div>

              <div className="mb-4 p-4 bg-red-50 rounded-xl border border-red-200">
                <p className="text-sm text-gray-700 mb-1">
                  ¿Eliminar la solicitud de <span className="font-bold">{obtenerEstudianteNombre(selectedSolicitud.estudiante)}</span> para <span className="font-bold">{obtenerEmpresaNombre(selectedSolicitud.empresa)}</span>?
                </p>
                <p className="text-xs text-red-600 font-semibold">
                  Estado: {selectedSolicitud.estado} • {selectedSolicitud.area_practica}
                </p>
              </div>

              <div className="flex space-x-2">
                <button
                  onClick={() => {
                    setShowDeleteModal(false);
                    setSelectedSolicitud(null);
                  }}
                  disabled={deleting}
                  className="flex-1 px-4 py-2.5 border-2 border-gray-300 text-gray-700 font-semibold text-sm rounded-xl hover:bg-gray-50 transition-all"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleDeleteSolicitud}
                  disabled={deleting}
                  className="flex-1 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold text-sm rounded-xl transition-all disabled:opacity-50 flex items-center justify-center space-x-2"
                >
                  {deleting ? (
                    <>
                      <LoadingSpinner size="sm" />
                      <span>Eliminando...</span>
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-4 h-4" />
                      <span>Eliminar</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal de Detalles */}
        {showDetailModal && selectedSolicitud && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full my-8 animate-in zoom-in-95 duration-200">
              <div className="bg-gradient-to-r from-[#003465] to-[#004080] p-6 rounded-t-2xl">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-white mb-1">Detalles de Solicitud</h2>
                    <p className="text-blue-200 text-sm">ID: {selectedSolicitud._id}</p>
                  </div>
                  <button
                    onClick={() => {
                      setShowDetailModal(false);
                      setSelectedSolicitud(null);
                    }}
                    className="w-8 h-8 bg-white/20 hover:bg-white/30 rounded-lg flex items-center justify-center transition-all"
                  >
                    <XCircle className="w-5 h-5 text-white" />
                  </button>
                </div>
              </div>

              <div className="p-6 max-h-[70vh] overflow-y-auto">
                <div className="mb-5">
                  <span className={`inline-block px-4 py-2 rounded-lg text-sm font-bold ${ESTADOS_CONFIG[selectedSolicitud.estado as keyof typeof ESTADOS_CONFIG]?.badge || ESTADOS_CONFIG.borrador.badge}`}>
                    {ESTADOS_CONFIG[selectedSolicitud.estado as keyof typeof ESTADOS_CONFIG]?.label.toUpperCase() || selectedSolicitud.estado.toUpperCase()}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
                  <div className="p-4 bg-purple-50 rounded-xl border border-purple-200">
                    <div className="flex items-center space-x-2 mb-2">
                      <Users className="w-4 h-4 text-purple-600" />
                      <h3 className="font-bold text-gray-900 uppercase text-xs">Estudiante</h3>
                    </div>
                    <p className="font-bold text-gray-900 text-lg">{obtenerEstudianteNombre(selectedSolicitud.estudiante)}</p>
                  </div>

                  <div className="p-4 bg-blue-50 rounded-xl border border-blue-200">
                    <div className="flex items-center space-x-2 mb-2">
                      <Building2 className="w-4 h-4 text-[#003465]" />
                      <h3 className="font-bold text-gray-900 uppercase text-xs">Empresa</h3>
                    </div>
                    <p className="font-bold text-gray-900 text-lg">{obtenerEmpresaNombre(selectedSolicitud.empresa)}</p>
                  </div>

                  <div className="p-4 bg-amber-50 rounded-xl border border-amber-200">
                    <div className="flex items-center space-x-2 mb-2">
                      <FileText className="w-4 h-4 text-[#f4a301]" />
                      <h3 className="font-bold text-gray-900 uppercase text-xs">Área</h3>
                    </div>
                    <p className="font-bold text-gray-900 text-lg">{selectedSolicitud.area_practica}</p>
                  </div>

                  <div className="p-4 bg-green-50 rounded-xl border border-green-200">
                    <div className="flex items-center space-x-2 mb-2">
                      <Calendar className="w-4 h-4 text-green-600" />
                      <h3 className="font-bold text-gray-900 uppercase text-xs">Período</h3>
                    </div>
                    <p className="font-bold text-gray-900">
                      Inicio: {formatearFecha(selectedSolicitud.fecha_inicio)}
                    </p>
                    <p className="font-bold text-gray-900 mt-1">
                      Fin: {formatearFecha(selectedSolicitud.fecha_fin)}
                    </p>
                  </div>
                </div>

                {selectedSolicitud.funciones && (
                  <div className="mb-5 p-4 bg-blue-50 rounded-xl border border-blue-200">
                    <h3 className="text-sm font-bold text-[#003465] mb-2 uppercase flex items-center">
                      <TrendingUp className="w-4 h-4 mr-2" />
                      Funciones a Realizar
                    </h3>
                    <p className="text-gray-800 text-sm leading-relaxed whitespace-pre-wrap">
                      {selectedSolicitud.funciones}
                    </p>
                  </div>
                )}

                {selectedSolicitud.supervisor_empresa && (
                  <div className="mb-5 p-4 bg-slate-50 rounded-xl border border-slate-200">
                    <h3 className="text-sm font-bold text-gray-900 mb-3 uppercase">Supervisor de Empresa</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <p className="text-xs text-gray-500 uppercase font-bold mb-1">Nombre</p>
                        <p className="font-bold text-gray-900">
                          {selectedSolicitud.supervisor_empresa.nombres} {selectedSolicitud.supervisor_empresa.apellidos}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase font-bold mb-1">Cargo</p>
                        <p className="font-bold text-gray-900">{selectedSolicitud.supervisor_empresa.cargo}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase font-bold mb-1">Email</p>
                        <p className="font-semibold text-blue-700">{selectedSolicitud.supervisor_empresa.email}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase font-bold mb-1">Teléfono</p>
                        <p className="font-semibold text-gray-900">{selectedSolicitud.supervisor_empresa.telefono}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Documentos enviados */}
                {selectedSolicitud.documentos_adjuntos && selectedSolicitud.documentos_adjuntos.length > 0 && (
                  <div className="mb-5 p-4 bg-[#F0F4F9] rounded-2xl border-2 border-[#003D76]/20">
                    <div className="flex items-center space-x-2 mb-3">
                      <Paperclip className="w-5 h-5 text-[#003D76]" />
                      <h3 className="text-sm font-bold text-[#003D76] uppercase">
                        Documentos Adjuntos ({selectedSolicitud.documentos_adjuntos.length})
                      </h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {selectedSolicitud.documentos_adjuntos.map((doc: any, index: number) => (
                        <div key={index} className="p-4 bg-white rounded-xl border-2 border-[#003D76]/20 hover:border-[#F8A400]/40 transition-all">
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center space-x-3 flex-1 min-w-0">
                              <div className="w-10 h-10 bg-[#003D76] rounded-xl flex items-center justify-center flex-shrink-0">
                                <FileCheck className="w-5 h-5 text-white" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-gray-900 truncate" title={doc.nombre || doc.url || `Documento ${index + 1}`}>
                                  {doc.nombre || doc.url || `Documento ${index + 1}`}
                                </p>
                                {doc.tipo && (
                                  <p className="text-xs text-gray-500 capitalize mt-1">
                                    {doc.tipo.replace(/_/g, ' ')}
                                  </p>
                                )}
                                {doc.fecha_subida && (
                                  <p className="text-xs text-gray-400 mt-1">
                                    {new Date(doc.fecha_subida).toLocaleDateString('es-PE', {
                                      year: 'numeric',
                                      month: 'short',
                                      day: 'numeric'
                                    })}
                                  </p>
                                )}
                              </div>
                            </div>
                            <button
                              onClick={() => descargarDocumentoSolicitud(
                                selectedSolicitud._id,
                                index,
                                doc.nombre || `Documento_${index + 1}.pdf`
                              )}
                              className="px-3 py-2 bg-[#F8A400] hover:bg-[#F8A400]/90 text-white rounded-lg text-sm font-semibold transition-all hover:scale-105 flex items-center gap-2 shadow-sm flex-shrink-0"
                            >
                              <Download className="w-4 h-4" />
                              <span className="hidden sm:inline">Descargar</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedSolicitud.observaciones && selectedSolicitud.observaciones.length > 0 && (
                  <div className="mb-5 p-4 bg-orange-50 rounded-xl border border-orange-200">
                    <div className="flex items-center space-x-2 mb-3">
                      <AlertCircle className="w-5 h-5 text-orange-600" />
                      <h3 className="text-sm font-bold text-orange-700 uppercase">Observaciones</h3>
                    </div>
                    <div className="space-y-2">
                      {selectedSolicitud.observaciones.map((obs: any, index: number) => (
                        <div key={index} className="p-3 bg-white rounded-lg border border-orange-200">
                          <p className="text-sm text-gray-800 mb-1">{obs.comentario}</p>
                          <p className="text-xs text-gray-500 font-semibold">
                            {obs.fecha && new Date(obs.fecha).toLocaleDateString('es-PE', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="p-5 bg-gray-50 rounded-b-2xl border-t border-gray-100 flex items-center justify-end">
                <button
                  onClick={() => {
                    setShowDetailModal(false);
                    setSelectedSolicitud(null);
                  }}
                  className="px-6 py-2.5 bg-gray-600 hover:bg-gray-700 text-white font-bold rounded-xl transition-all"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal de Vista Previa de PDF */}
        {showPdfModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl h-[90vh] flex flex-col overflow-hidden">
              {/* Header con botón de cerrar */}
              <div className="bg-gradient-to-r from-[#003D76] to-[#0052a3] px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/20 backdrop-blur-xl rounded-xl flex items-center justify-center">
                    <Eye className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">Vista Previa de Documento</h3>
                    <p className="text-white/80 text-sm truncate max-w-md">{pdfNombre}</p>
                  </div>
                </div>
                <button
                  onClick={cerrarPdfModal}
                  className="w-10 h-10 bg-white/20 hover:bg-white/30 rounded-xl flex items-center justify-center transition-all"
                >
                  <X className="w-5 h-5 text-white" />
                </button>
              </div>

              {/* Contenedor del iframe del PDF */}
              <div className="flex-1 bg-gray-100 overflow-hidden">
                {pdfUrl ? (
                  <iframe
                    src={pdfUrl}
                    className="w-full h-full"
                    title="Vista previa del documento"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                      <LoadingSpinner size="lg" />
                      <p className="text-gray-600 mt-4">Cargando documento...</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Footer con botones */}
              <div className="bg-gray-50 px-6 py-4 flex items-center justify-end gap-3 border-t border-gray-200">
                <button
                  onClick={cerrarPdfModal}
                  className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold rounded-lg transition-all"
                >
                  Cerrar
                </button>
                <button
                  onClick={() => {
                    // Find the practica ID and document index from the current PDF
                    const practica = documentosPendientes.find(p =>
                      p.documentos_finales?.some((doc: any) =>
                        (doc.nombre_original || '') === pdfNombre
                      )
                    );
                    if (practica) {
                      const docIndex = practica.documentos_finales.findIndex(
                        (doc: any) => (doc.nombre_original || '') === pdfNombre
                      );
                      if (docIndex !== -1) {
                        descargarDocumentoPractica(practica._id, docIndex, pdfNombre);
                      }
                    }
                  }}
                  className="px-4 py-2 bg-[#003D76] hover:bg-[#002855] text-white font-semibold rounded-lg transition-all flex items-center gap-2"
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
