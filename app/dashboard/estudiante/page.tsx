'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { apiClient } from '@/lib/api';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import PageTransitionLoader from '@/components/common/PageTransitionLoader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import {
  FileText,
  Download,
  Clock,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  Calendar,
  BarChart3,
  FileCheck,
  FileWarning,
  Building2,
  Edit,
  Trash2,
  Eye,
  Plus,
  ArrowRight,
  Briefcase,
  Sparkles,
  Zap,
  Activity,
  XCircle,
  Upload,
  X,
  MapPin,
  Award,
  BookOpen,
  Mail,
  UserCircle
} from 'lucide-react';
import type { Solicitud } from '@/types/solicitud';

// Configuración de estados con iconos y colores
const ESTADOS_CONFIG = {
  borrador: {
    label: 'Borrador',
    icon: FileText,
    badge: 'bg-gray-100 text-gray-800 border border-gray-300',
    border: 'border-gray-200',
    iconBg: 'bg-gray-500'
  },
  pendiente: {
    label: 'Pendiente',
    icon: Clock,
    badge: 'bg-amber-100 text-amber-800 border border-amber-300',
    border: 'border-amber-200',
    iconBg: 'bg-amber-500'
  },
  en_revision: {
    label: 'En Revisión',
    icon: Activity,
    badge: 'bg-blue-100 text-blue-800 border border-blue-300',
    border: 'border-blue-200',
    iconBg: 'bg-blue-500'
  },
  observado: {
    label: 'Observado',
    icon: AlertCircle,
    badge: 'bg-orange-100 text-orange-800 border border-orange-300',
    border: 'border-orange-200',
    iconBg: 'bg-orange-500'
  },
  aprobado: {
    label: 'Aprobado',
    icon: CheckCircle2,
    badge: 'bg-green-100 text-green-800 border border-green-300',
    border: 'border-green-200',
    iconBg: 'bg-green-500'
  },
  rechazado: {
    label: 'Rechazado',
    icon: XCircle,
    badge: 'bg-red-100 text-red-800 border border-red-300',
    border: 'border-red-200',
    iconBg: 'bg-red-500'
  }
};

export default function EstudianteDashboard() {
  const router = useRouter();
  const { user } = useAuth();
  const { showToast, ToastContainer } = useToast();
  const [loading, setLoading] = useState(true);
  const [solicitudes, setSolicitudes] = useState<Solicitud[]>([]);
  const [downloading, setDownloading] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedSolicitud, setSelectedSolicitud] = useState<Solicitud | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [activeTab, setActiveTab] = useState<'inicio' | 'solicitudes' | 'practicas' | 'concluidas' | 'recursos'>('inicio');
  const [tienePracticaActiva, setTienePracticaActiva] = useState(false);
  const [tieneSolicitudActiva, setTieneSolicitudActiva] = useState(false);
  const [practicasActivas, setPracticasActivas] = useState<any[]>([]);
  const [practicasFinalizadas, setPracticasFinalizadas] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showResolucionModal, setShowResolucionModal] = useState(false);
  const [selectedPractica, setSelectedPractica] = useState<any>(null);
  const [resolucionUrl, setResolucionUrl] = useState<string>('');

  // Ref para el carrusel de actividad reciente
  const carruselRef = useRef<HTMLDivElement>(null);

  // Auto-scroll del carrusel cada 1.5 segundos
  useEffect(() => {
    const carrusel = carruselRef.current;
    if (!carrusel) return;

    const interval = setInterval(() => {
      const scrollAmount = 212; // 200px (card width) + 12px (gap)
      const maxScroll = carrusel.scrollWidth - carrusel.clientWidth;

      if (carrusel.scrollLeft >= maxScroll) {
        // Si llegó al final, volver al inicio con smooth scroll
        carrusel.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        // Avanzar al siguiente card
        carrusel.scrollBy({ left: scrollAmount, behavior: 'smooth' });
      }
    }, 1500); // 1.5 segundos

    return () => clearInterval(interval);
  }, [tienePracticaActiva, practicasActivas]);

  useEffect(() => {
    const cargarDatos = async () => {
      const userId = user?.id || user?._id;

      if (!userId) {
        console.log('❌ No hay user.id, esperando...');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        console.log('🔍 Cargando solicitudes para estudiante:', userId);
        const response = await apiClient.get(`/api/solicitudes?estudiante=${userId}`) as any;

        console.log('📦 Respuesta del servidor:', response);

        if (response.success) {
          console.log(`✅ ${response.data.length} solicitudes encontradas`);
          setSolicitudes(response.data);

          // Verificar si tiene alguna solicitud activa (borrador, pendiente, en_revision, observado, aprobado)
          const estadosActivos = ['borrador', 'pendiente', 'en_revision', 'observado', 'aprobado'];
          const tieneActiva = response.data.some((sol: Solicitud) => estadosActivos.includes(sol.estado));
          setTieneSolicitudActiva(tieneActiva);
          console.log(`📋 Tiene solicitud activa: ${tieneActiva}`);
        }

        // Verificar si tiene prácticas activas
        console.log('🔍 Verificando prácticas activas...');
        const practicasResponse = await apiClient.get(`/api/practicas?estudiante_id=${userId}&estado=activa`) as any;

        if (practicasResponse.success && practicasResponse.data.length > 0) {
          setTienePracticaActiva(true);
          setPracticasActivas(practicasResponse.data);
          console.log(`✅ Tiene ${practicasResponse.data.length} práctica(s) activa(s)`);
        } else {
          setTienePracticaActiva(false);
          setPracticasActivas([]);
          console.log('ℹ️ No tiene prácticas activas');
        }

        // Verificar si tiene prácticas finalizadas con resolución
        console.log('🔍 Verificando prácticas finalizadas...');
        const finalizadasResponse = await apiClient.get(`/api/practicas?estudiante_id=${userId}&estado=finalizada`) as any;

        if (finalizadasResponse.success && finalizadasResponse.data.length > 0) {
          // Filtrar solo las que tienen resolución generada
          const conResolucion = finalizadasResponse.data.filter((p: any) => p.resolucion_generada);
          setPracticasFinalizadas(conResolucion);
          console.log(`✅ Tiene ${conResolucion.length} práctica(s) finalizada(s) con resolución`);
        } else {
          setPracticasFinalizadas([]);
          console.log('ℹ️ No tiene prácticas finalizadas');
        }
      } catch (error: any) {
        console.error('❌ Error al cargar datos:', error.message);
      } finally {
        setLoading(false);
      }
    };

    cargarDatos();
  }, [user?.id, user?._id]);

  const cargarSolicitudes = async () => {
    const userId = user?.id || user?._id;
    if (!userId) return;

    try {
      const response = await apiClient.get(`/api/solicitudes?estudiante=${userId}`) as any;

      if (response.success) {
        setSolicitudes(response.data);
      }
    } catch (error: any) {
      console.error('Error al cargar solicitudes:', error.message);
    }
  };

  const handleDeleteSolicitud = async () => {
    if (!selectedSolicitud) return;

    const userId = user?.id || user?._id;
    console.log('👤 Usuario actual:', userId);
    console.log('📄 Solicitud a eliminar:', selectedSolicitud._id);
    console.log('🎯 Estudiante de la solicitud:', typeof selectedSolicitud.estudiante === 'object' ? selectedSolicitud.estudiante : selectedSolicitud.estudiante);

    try {
      setDeleting(true);
      const response = await apiClient.delete(`/api/solicitudes/${selectedSolicitud._id}`) as any;

      if (response.success) {
        console.log('✅ Solicitud eliminada exitosamente');
        setShowDeleteModal(false);
        setSelectedSolicitud(null);
        cargarSolicitudes();
      }
    } catch (error: any) {
      console.error('❌ Error al eliminar solicitud:', error.message);
      // Solo mostrar error en consola, sin alert molesto
    } finally {
      setDeleting(false);
    }
  };

  const puedeEditar = (solicitud: Solicitud) => {
    return solicitud.estado === 'borrador' || solicitud.estado === 'pendiente';
  };

  const puedeEliminar = (solicitud: Solicitud) => {
    return ['borrador', 'pendiente', 'observado'].includes(solicitud.estado);
  };

  const handleDownloadDocument = async (documentType: string, filename: string) => {
    try {
      setDownloading(documentType);

      const link = document.createElement('a');
      link.href = `/documents/${filename}`;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      console.log(`Descargando ${documentType}...`);
    } catch (error) {
      console.error('Error al descargar el documento');
    } finally {
      setDownloading(null);
    }
  };

  const descargarDocumento = async (documentoIndex: number, nombreArchivo: string) => {
    if (!selectedSolicitud) return;

    try {
      // Usar fetch directamente para manejar blob response
      const token = localStorage.getItem('token');
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/solicitudes/${selectedSolicitud._id}/documentos/${documentoIndex}`,
        {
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

    if (files.length + (selectedSolicitud?.documentos_adjuntos?.length || 0) > 3) {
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

  const documentosDisponibles = [
    {
      id: 'carta-presentacion',
      nombre: 'Carta de Presentación',
      descripcion: 'Solicitar prácticas en empresas',
      archivo: 'carta-presentacion-template.pdf',
      icon: FileText,
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      textColor: 'text-[#003465]',
      iconColor: 'text-[#003465]',
    },
    {
      id: 'plan-trabajo',
      nombre: 'Plan de Trabajo',
      descripcion: 'Planificar actividades de práctica',
      archivo: 'plan-trabajo-template.pdf',
      icon: FileCheck,
      bgColor: 'bg-amber-50',
      borderColor: 'border-amber-200',
      textColor: 'text-[#f4a301]',
      iconColor: 'text-[#f4a301]',
    },
    {
      id: 'informe-parcial',
      nombre: 'Informe Parcial',
      descripcion: 'Reportes de avance',
      archivo: 'informe-parcial-template.pdf',
      icon: BarChart3,
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-200',
      textColor: 'text-purple-700',
      iconColor: 'text-purple-700',
    },
    {
      id: 'informe-final',
      nombre: 'Informe Final',
      descripcion: 'Informe final de práctica',
      archivo: 'informe-final-template.pdf',
      icon: FileWarning,
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
      textColor: 'text-green-700',
      iconColor: 'text-green-700',
    },
  ];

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

  // Menu items dinámicos - Mostrar "Mis Prácticas" solo si tiene práctica activa
  const menuItems = tienePracticaActiva
    ? [
        { icon: 'fas fa-briefcase', label: 'Mis Prácticas', href: '/dashboard/estudiante/practicas' },
        { icon: 'fas fa-user', label: 'Mi Perfil', href: '/dashboard/estudiante' },
      ]
    : [
        { icon: 'fas fa-user', label: 'Mi Perfil', href: '/dashboard/estudiante' },
      ];

  // Quick actions dinámicas
  const quickActions = [];

  // Si tiene práctica activa, mostrar botón "Mis Prácticas"
  if (tienePracticaActiva) {
    quickActions.push({
      icon: 'fas fa-briefcase',
      label: 'Mis Prácticas',
      description: 'Gestionar prácticas activas',
      href: '/dashboard/estudiante/practicas',
      color: 'purple' as const,
    });
  }

  // Si NO tiene solicitud activa, mostrar botón "Nueva Solicitud"
  if (!tieneSolicitudActiva) {
    quickActions.push({
      icon: 'fas fa-plus',
      label: 'Nueva Solicitud',
      description: 'Registrar nueva práctica',
      href: '/dashboard/estudiante/solicitudes/nueva',
      color: 'blue' as const,
    });
  }

  // Filtrar solicitudes canceladas
  const solicitudesActivas = solicitudes.filter(s => s.estado !== 'cancelado');

  // Calcular estadísticas dinámicas (sin canceladas)
  const stats = {
    borradores: solicitudesActivas.filter(s => s.estado === 'borrador').length,
    pendientes: solicitudesActivas.filter(s => s.estado === 'pendiente').length,
    enRevision: solicitudesActivas.filter(s => s.estado === 'en_revision').length,
    aprobadas: solicitudesActivas.filter(s => s.estado === 'aprobado').length,
    rechazadas: solicitudesActivas.filter(s => s.estado === 'rechazado').length,
    total: solicitudesActivas.length,
  };

  // Calcular progreso dinámico
  const tieneAprobadas = stats.aprobadas > 0;
  const tieneEnProceso = solicitudes.some(s => ['aprobado', 'en_proceso', 'en_revision'].includes(s.estado));

  // Datos de progreso (aún no implementado, todo en 0)
  const horasTotales = 480; // 3 meses x 160 horas
  const horasCompletadas = 0; // Aún no implementado
  const porcentajeHoras = 0; // Aún no implementado

  const documentosRequeridos = 5; // Carta, Plan, Informe Parcial 1, 2, Final
  const documentosSubidos = 0; // Aún no implementado
  const porcentajeDocumentos = 0; // Aún no implementado

  const estadosColor: Record<string, string> = {
    borrador: 'bg-gray-100 text-gray-800 border-gray-200',
    pendiente: 'bg-amber-100 text-amber-800 border-amber-200',
    en_revision: 'bg-blue-100 text-blue-800 border-blue-200',
    observado: 'bg-orange-100 text-orange-800 border-orange-200',
    aprobado: 'bg-green-100 text-green-800 border-green-200',
    rechazado: 'bg-red-100 text-red-800 border-red-200',
    cancelado: 'bg-gray-100 text-gray-800 border-gray-200',
  };

  if (loading) {
    return (
      <DashboardLayout role="estudiante" menuItems={menuItems} quickActions={quickActions}>
        <div className="flex justify-center items-center h-64">
          <LoadingSpinner size="lg" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <>
      <PageTransitionLoader />
      <ToastContainer />
      <DashboardLayout role="estudiante" menuItems={menuItems} quickActions={quickActions}>
        <div className="space-y-5">
          {/* Header con título dinámico */}
          <Card className="border-0 shadow-md overflow-hidden rounded-[24px]">
            <div className="bg-gradient-to-r from-[#003D76] to-[#003D76]/90 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[#F0F4F9] text-xs font-semibold uppercase tracking-wider mb-1">
                    Mi Panel Estudiantil
                  </p>
                  <h1 className="text-2xl font-bold text-white">
                    {activeTab === 'inicio' && 'Inicio'}
                    {activeTab === 'solicitudes' && 'Mis Solicitudes'}
                    {activeTab === 'practicas' && 'Mis Prácticas Activas'}
                    {activeTab === 'concluidas' && 'Prácticas Concluidas'}
                    {activeTab === 'recursos' && 'Recursos y Plantillas'}
                  </h1>
                </div>
              </div>
            </div>
          </Card>

          {/* Tabs Navigation */}
          <Card className="border-0 shadow-md overflow-hidden rounded-[24px]">
            <div className="bg-white p-2">
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-2">
                <button
                  onClick={() => setActiveTab('inicio')}
                  className={`px-4 py-4 rounded-2xl font-bold transition-all duration-300 flex items-center justify-center gap-2 ${
                    activeTab === 'inicio'
                      ? 'bg-gradient-to-r from-[#003D76] to-[#003D76]/90 text-white shadow-lg'
                      : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <TrendingUp className="w-5 h-5" />
                  <span className="hidden lg:inline">Inicio</span>
                </button>

                <button
                  onClick={() => setActiveTab('solicitudes')}
                  className={`px-4 py-4 rounded-2xl font-bold transition-all duration-300 flex items-center justify-center gap-2 ${
                    activeTab === 'solicitudes'
                      ? 'bg-gradient-to-r from-[#F8A400] to-[#F8A400]/90 text-white shadow-lg'
                      : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <FileText className="w-5 h-5" />
                  <span className="hidden lg:inline">Solicitudes</span>
                  {solicitudes.length > 0 && (
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                      activeTab === 'solicitudes'
                        ? 'bg-white text-[#F8A400]'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {solicitudes.length}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => setActiveTab('practicas')}
                  className={`px-4 py-4 rounded-2xl font-bold transition-all duration-300 flex items-center justify-center gap-2 ${
                    activeTab === 'practicas'
                      ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg'
                      : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <Briefcase className="w-5 h-5" />
                  <span className="hidden lg:inline">Activas</span>
                  {practicasActivas.length > 0 && (
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                      activeTab === 'practicas'
                        ? 'bg-white text-blue-600'
                        : 'bg-blue-100 text-blue-800'
                    }`}>
                      {practicasActivas.length}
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
                  onClick={() => setActiveTab('recursos')}
                  className={`px-4 py-4 rounded-2xl font-bold transition-all duration-300 flex items-center justify-center gap-2 ${
                    activeTab === 'recursos'
                      ? 'bg-gradient-to-r from-purple-600 to-purple-500 text-white shadow-lg'
                      : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <FileCheck className="w-5 h-5" />
                  <span className="hidden lg:inline">Recursos</span>
                </button>
              </div>
            </div>
          </Card>

          {/* Tab de Inicio */}
          {activeTab === 'inicio' && (
            <>
          {/* Bento Grid Hero Section - Ultra Moderno */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-[280px]">
            {/* Card Principal - Ocupa 2 columnas en desktop */}
            <div className="lg:col-span-2 group relative overflow-hidden rounded-3xl p-8 shadow-2xl hover:shadow-[#003D76]/20 transition-all duration-500 hover:scale-[1.02]"
                 style={{
                   background: 'linear-gradient(135deg, #003D76 0%, #0052a3 50%, #003D76 100%)',
                   backgroundSize: '200% 200%',
                   animation: 'gradient 15s ease infinite'
                 }}>
              {/* Efectos de fondo animados */}
              <div className="absolute inset-0 opacity-30">
                <div className="absolute top-0 -left-4 w-72 h-72 bg-[#F8A400] rounded-full mix-blend-multiply filter blur-3xl animate-blob"></div>
                <div className="absolute top-0 -right-4 w-72 h-72 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-2000"></div>
                <div className="absolute -bottom-8 left-20 w-72 h-72 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-4000"></div>
              </div>

              <div className="relative h-full flex flex-col justify-between">
                {/* Header */}
                <div>
                  <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-xl border border-white/20 rounded-full px-4 py-2 mb-6">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    <span className="text-white/90 text-sm font-medium">Dashboard Activo</span>
                  </div>

                  <h2 className="text-4xl font-black text-white mb-2 tracking-tight">
                    {tieneAprobadas ? '¡Felicidades! 🎉' : stats.pendientes > 0 ? 'En Proceso ⏳' : 'Comienza tu PPP 🚀'}
                  </h2>
                  <p className="text-white/70 text-lg">
                    {tieneAprobadas
                      ? 'Tu solicitud ha sido aprobada. Ahora puedes iniciar tu práctica.'
                      : stats.pendientes > 0
                      ? 'Tu solicitud está siendo revisada por el coordinador.'
                      : 'Crea tu primera solicitud de práctica pre-profesional.'}
                  </p>
                </div>

                {/* CTA Buttons */}
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => router.push(tieneSolicitudActiva ? '/dashboard/estudiante/solicitudes' : '/dashboard/estudiante/solicitudes/nueva')}
                    className="group/btn bg-white hover:bg-[#F8A400] text-[#003D76] hover:text-white px-6 py-3 rounded-xl font-bold transition-all duration-300 flex items-center gap-2 shadow-lg hover:shadow-2xl hover:scale-105"
                  >
                    {tieneSolicitudActiva ? (
                      <>
                        <Eye className="w-5 h-5 transition-transform group-hover/btn:scale-110" />
                        <span>Ver Solicitud</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-5 h-5 transition-transform group-hover/btn:rotate-90" />
                        <span>Nueva Solicitud</span>
                      </>
                    )}
                    <ArrowRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
                  </button>

                  {tieneAprobadas && (
                    <button
                      onClick={() => router.push('/dashboard/estudiante/practicas')}
                      className="group/btn bg-white/10 backdrop-blur-xl hover:bg-white/20 border border-white/30 text-white px-6 py-3 rounded-xl font-bold transition-all duration-300 flex items-center gap-2"
                    >
                      <Activity className="w-5 h-5" />
                      <span>Mi Práctica</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Card Lateral - Actividad Reciente / Alertas */}
            <div className="relative overflow-hidden rounded-3xl p-6 bg-gradient-to-br from-[#F8A400] via-[#fdb63d] to-[#F8A400] shadow-2xl hover:shadow-[#F8A400]/20 transition-all duration-500">
              <div className="absolute -top-12 -right-12 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
              <div className="absolute -bottom-12 -left-12 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>

              <div className="relative h-full flex flex-col">
                {/* Header */}
                <div className="mb-4">
                  <div className="w-12 h-12 bg-white/20 backdrop-blur-xl rounded-xl flex items-center justify-center mb-3">
                    <Activity className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-1">
                    {tienePracticaActiva ? 'Mi Práctica Activa' : 'Actividad Reciente'}
                  </h3>
                  <p className="text-white/70 text-xs">
                    {tienePracticaActiva ? 'Progreso y pendientes' : 'Últimas actualizaciones'}
                  </p>
                </div>

                {/* Contenido Dinámico - Carrusel Horizontal */}
                <div className="flex-1 overflow-hidden">
                  <div ref={carruselRef} className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-hide pb-2 -mx-1 px-1">
                    {/* Si tiene práctica activa - Mostrar progreso */}
                    {tienePracticaActiva && practicasActivas.length > 0 ? (
                      <>
                        {(() => {
                          const practica = practicasActivas[0];
                          const horasAcumuladas = practica.horas_acumuladas || 0;
                          const horasTotales = practica.horas_totales_requeridas || 240;
                          const porcentaje = horasTotales > 0 ? Math.round((horasAcumuladas / horasTotales) * 100) : 0;

                          return (
                            <>
                              {/* Progreso de Horas */}
                              <div className="bg-white/10 backdrop-blur-xl border border-white/30 rounded-xl p-2.5 min-w-[200px] snap-start flex-shrink-0">
                                <div className="flex items-center justify-between mb-1.5">
                                  <span className="text-white text-xs font-semibold">Horas Completadas</span>
                                  <span className="text-white text-[10px] font-bold">{porcentaje}%</span>
                                </div>
                                <div className="w-full bg-white/20 rounded-full h-1.5 overflow-hidden">
                                  <div className="bg-white h-full rounded-full transition-all duration-500" style={{ width: `${porcentaje}%` }}></div>
                                </div>
                                <p className="text-white/70 text-[10px] mt-1">{horasAcumuladas} / {horasTotales} horas</p>
                              </div>

                              {/* Empresa donde realiza práctica */}
                              <div className="bg-white/10 backdrop-blur-xl border border-white/30 rounded-xl p-2.5 min-w-[200px] snap-start flex-shrink-0">
                                <div className="flex items-center gap-1.5 mb-1">
                                  <Building2 className="w-3.5 h-3.5 text-white" />
                                  <span className="text-white text-xs font-semibold">Empresa</span>
                                </div>
                                <p className="text-white/80 text-[10px] leading-relaxed">
                                  {typeof practica.empresa === 'object' && practica.empresa
                                    ? practica.empresa.razon_social
                                    : 'Empresa'}
                                </p>
                              </div>

                              {/* Fecha de Finalización */}
                              {practica.fecha_fin && (
                                <div className="bg-white/10 backdrop-blur-xl border border-white/30 rounded-xl p-2.5 min-w-[200px] snap-start flex-shrink-0">
                                  <div className="flex items-center gap-1.5 mb-1">
                                    <Calendar className="w-3.5 h-3.5 text-white" />
                                    <span className="text-white text-xs font-semibold">Finalización</span>
                                  </div>
                                  <p className="text-white/80 text-[10px]">
                                    {new Date(practica.fecha_fin).toLocaleDateString('es-ES', {
                                      day: 'numeric',
                                      month: 'long',
                                      year: 'numeric'
                                    })}
                                  </p>
                                </div>
                              )}
                            </>
                          );
                        })()}
                      </>
                    ) : (
                      <>
                        {/* Si NO tiene práctica - Mostrar últimas notificaciones/actividad */}
                        {solicitudesActivas.length > 0 ? (
                          <>
                            {solicitudesActivas.slice(0, 5).map((sol, idx) => (
                              <div
                                key={sol._id}
                                className="bg-white/10 backdrop-blur-xl border border-white/30 rounded-xl p-2.5 hover:bg-white/20 transition-all duration-300 cursor-pointer min-w-[200px] snap-start flex-shrink-0"
                                onClick={() => {
                                  setSelectedSolicitud(sol);
                                  setShowDetailModal(true);
                                }}
                              >
                                <div className="flex items-start gap-2">
                                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${
                                    sol.estado === 'aprobado' ? 'bg-green-500/20' :
                                    sol.estado === 'pendiente' ? 'bg-amber-500/20' :
                                    sol.estado === 'rechazado' ? 'bg-red-500/20' :
                                    'bg-blue-500/20'
                                  }`}>
                                    {sol.estado === 'aprobado' && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
                                    {sol.estado === 'pendiente' && <Clock className="w-3.5 h-3.5 text-white" />}
                                    {sol.estado === 'rechazado' && <XCircle className="w-3.5 h-3.5 text-white" />}
                                    {sol.estado === 'en_revision' && <Activity className="w-3.5 h-3.5 text-white" />}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="text-white text-xs font-semibold truncate">
                                      {typeof sol.empresa === 'object' && sol.empresa ? sol.empresa.razon_social : 'Empresa'}
                                    </p>
                                    <p className="text-white/70 text-[10px] capitalize">{ESTADOS_CONFIG[sol.estado as keyof typeof ESTADOS_CONFIG]?.label || sol.estado}</p>
                                  </div>
                                  <ArrowRight className="w-3.5 h-3.5 text-white/50 flex-shrink-0" />
                                </div>
                              </div>
                            ))}
                          </>
                        ) : (
                          <div className="relative bg-white/10 backdrop-blur-xl border border-white/30 rounded-xl p-3 text-center overflow-hidden min-w-[200px] snap-start flex-shrink-0">
                            <Sparkles className="w-6 h-6 text-white mx-auto mb-1.5 opacity-60" />
                            <p className="text-white text-xs font-semibold mb-0.5">¡Comienza tu práctica!</p>
                            <p className="text-white/70 text-[10px] leading-relaxed">
                              Crea tu primera solicitud para iniciar tu experiencia profesional
                            </p>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>

                {/* Footer con link a más detalles */}

              </div>
            </div>
          </div>

          {/* Stats Grid - Diseño Moderno Minimalista */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Stat Card 1 - Pendientes */}
            <div className="group relative overflow-hidden bg-white border border-gray-200 rounded-2xl p-5 hover:shadow-lg hover:border-[#F8A400] transition-all duration-300">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center shadow-md flex-shrink-0">
                  <Clock className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-3xl font-black text-gray-900 leading-none mb-1">{stats.pendientes}</h3>
                  <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Pendientes</p>
                </div>
              </div>
            </div>

            {/* Stat Card 2 - En Revisión */}
            <div className="group relative overflow-hidden bg-white border border-gray-200 rounded-2xl p-5 hover:shadow-lg hover:border-[#003D76] transition-all duration-300">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-[#003D76] to-[#0052a3] rounded-xl flex items-center justify-center shadow-md flex-shrink-0">
                  <Activity className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-3xl font-black text-gray-900 leading-none mb-1">{stats.enRevision}</h3>
                  <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">En Revisión</p>
                </div>
              </div>
            </div>

            {/* Stat Card 3 - Aprobadas */}
            <div className="group relative overflow-hidden bg-white border border-gray-200 rounded-2xl p-5 hover:shadow-lg hover:border-green-500 transition-all duration-300">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-md flex-shrink-0">
                  <CheckCircle2 className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-3xl font-black text-gray-900 leading-none mb-1">{stats.aprobadas}</h3>
                  <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Aprobadas</p>
                </div>
              </div>
            </div>
          </div>

          {/* CTA Principal - Minimalista */}
          <div
            onClick={() => router.push('/dashboard/estudiante/solicitudes/nueva')}
            className="group relative overflow-hidden bg-gradient-to-r from-[#003465] via-[#004080] to-[#003465] rounded-2xl p-6 cursor-pointer hover:shadow-2xl transition-all duration-300"
          >
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS1vcGFjaXR5PSIwLjA1IiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-40"></div>

            <div className="relative flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-14 h-14 bg-[#f4a301] rounded-2xl flex items-center justify-center group-hover:rotate-12 group-hover:scale-110 transition-all duration-300 shadow-lg">
                  <Plus className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white mb-1">Crear Nueva Solicitud</h3>
                  <p className="text-blue-200 text-sm">Inicia tu proceso de prácticas profesionales</p>
                </div>
              </div>
              <ArrowRight className="w-6 h-6 text-white group-hover:translate-x-2 transition-transform duration-300" />
            </div>
          </div>

          {/* Mis Solicitudes - Diseño Limpio */}
          <Card className="border-0 shadow-md overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-slate-50 to-white border-b border-slate-100 pb-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-[#003465] rounded-xl flex items-center justify-center">
                  <FileText className="w-5 h-5 text-white" />
                </div>
                <div>
                  <CardTitle className="text-lg font-bold text-gray-900">Mis Solicitudes</CardTitle>
                  <CardDescription className="text-xs mt-0.5">Todas tus solicitudes registradas</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-5">
              {solicitudes.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <FileText className="w-8 h-8 text-gray-400" />
                  </div>
                  <h3 className="text-base font-bold text-gray-900 mb-2">No tienes solicitudes</h3>
                  <p className="text-sm text-gray-500 mb-5">Crea tu primera solicitud para comenzar</p>
                  <button
                    onClick={() => router.push('/dashboard/estudiante/solicitudes/nueva')}
                    className="px-5 py-2.5 bg-[#f4a301] text-white text-sm font-semibold rounded-xl hover:bg-[#ffa500] transition-colors inline-flex items-center space-x-2"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Crear Solicitud</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {solicitudes.map((solicitud) => (
                    <div key={solicitud._id} className="group border border-gray-200 rounded-xl p-4 hover:shadow-lg hover:border-[#003465]/40 transition-all duration-200 bg-white flex flex-col">
                      {/* Header de la card */}
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <div className="w-10 h-10 bg-gradient-to-br from-[#003465] to-[#004080] rounded-lg flex items-center justify-center flex-shrink-0">
                            <Building2 className="w-5 h-5 text-white" />
                          </div>
                          <div className="min-w-0">
                            <h4 className="font-bold text-sm text-gray-900 truncate">{obtenerEmpresaNombre(solicitud.empresa)}</h4>
                            <p className="text-xs text-gray-500 truncate">{solicitud.tipo_practica}</p>
                          </div>
                        </div>
                      </div>

                      {/* Badge de estado */}
                      <div className="mb-3">
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${estadosColor[solicitud.estado]}`}>
                          {solicitud.estado.toUpperCase().replace(/_/g, ' ')}
                        </span>
                      </div>

                      {/* Modalidad */}
                      <div className="mb-3 flex items-center space-x-2">
                        <div className="px-2 py-1 bg-gray-100 rounded-lg">
                          <p className="text-xs font-semibold text-gray-700">{solicitud.modalidad}</p>
                        </div>
                      </div>

                      {/* Fechas */}
                      <div className="space-y-2 mb-4 flex-1">
                        <div className="flex items-center space-x-2 text-xs">
                          <Calendar className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                          <div className="min-w-0">
                            <p className="text-gray-500">Inicio: <span className="font-semibold text-gray-900">{formatearFecha(solicitud.fecha_inicio)}</span></p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2 text-xs">
                          <Calendar className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                          <div className="min-w-0">
                            <p className="text-gray-500">Fin: <span className="font-semibold text-gray-900">{formatearFecha(solicitud.fecha_fin)}</span></p>
                          </div>
                        </div>
                      </div>

                      {/* Botones de acción */}
                      <div className="flex items-center space-x-2 pt-3 border-t border-gray-100">
                        <button
                          onClick={async () => {
                            try {
                              const response = await apiClient.get(`/api/solicitudes/${solicitud._id}`) as any;
                              if (response.success) {
                                setSelectedSolicitud(response.data);
                                setShowDetailModal(true);
                              }
                            } catch (error) {
                              showToast('Error al cargar los detalles', 'error');
                            }
                          }}
                          className="flex-1 px-3 py-2 bg-blue-50 text-[#003465] hover:bg-blue-100 rounded-lg font-semibold text-xs transition-colors flex items-center justify-center space-x-1.5"
                          title="Ver detalles"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Ver</span>
                        </button>

                        {puedeEditar(solicitud) && (
                          <button
                            onClick={() => router.push(`/dashboard/estudiante/solicitudes/${solicitud._id}/editar`)}
                            className="flex-1 px-3 py-2 bg-amber-50 text-[#f4a301] hover:bg-amber-100 rounded-lg font-semibold text-xs transition-colors flex items-center justify-center space-x-1.5"
                            title="Editar"
                          >
                            <Edit className="w-3.5 h-3.5" />
                            <span>Editar</span>
                          </button>
                        )}

                        {puedeEliminar(solicitud) && (
                          <button
                            onClick={() => {
                              setSelectedSolicitud(solicitud);
                              setShowDeleteModal(true);
                            }}
                            className="px-3 py-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg font-semibold text-xs transition-colors flex items-center justify-center"
                            title="Eliminar"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Documentos - Grid Minimalista */}
          <Card className="border-0 shadow-md">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-amber-50 border-b border-slate-100 pb-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-[#003465] rounded-xl flex items-center justify-center">
                  <Download className="w-5 h-5 text-white" />
                </div>
                <div>
                  <CardTitle className="text-lg font-bold text-gray-900">Plantillas y Documentos</CardTitle>
                  <CardDescription className="text-xs mt-0.5">Descarga las plantillas oficiales</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {documentosDisponibles.map((doc) => {
                  const IconComponent = doc.icon;
                  return (
                    <button
                      key={doc.id}
                      onClick={() => handleDownloadDocument(doc.nombre, doc.archivo)}
                      disabled={downloading === doc.id}
                      className={`${doc.bgColor} ${doc.borderColor} border-2 p-4 rounded-xl text-left hover:shadow-lg transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed group`}
                    >
                      <div className="flex flex-col h-full">
                        <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center mb-3 group-hover:scale-110 transition-transform shadow-sm">
                          <IconComponent className={`w-6 h-6 ${doc.iconColor}`} />
                        </div>

                        <h4 className={`font-bold text-sm ${doc.textColor} mb-1.5`}>
                          {doc.nombre}
                        </h4>

                        <p className="text-xs text-gray-600 mb-3 flex-1">
                          {doc.descripcion}
                        </p>

                        <div className={`flex items-center justify-center space-x-2 py-2 px-3 bg-white rounded-lg border ${doc.borderColor}`}>
                          {downloading === doc.id ? (
                            <>
                              <Clock className={`w-3.5 h-3.5 ${doc.iconColor} animate-spin`} />
                              <span className={`text-xs font-bold ${doc.textColor}`}>
                                Descargando...
                              </span>
                            </>
                          ) : (
                            <>
                              <Download className={`w-3.5 h-3.5 ${doc.iconColor}`} />
                              <span className={`text-xs font-bold ${doc.textColor}`}>
                                Descargar
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
            </>
          )}

          {/* Tab de Solicitudes */}
          {activeTab === 'solicitudes' && (
            <Card className="border-0 shadow-md rounded-[24px]">
              <CardHeader className="border-b border-gray-100">
                <CardTitle className="flex items-center justify-between">
                  <span>Mis Solicitudes de PPP</span>
                  <button
                    onClick={() => router.push('/dashboard/estudiante/solicitudes/nueva')}
                    className="px-4 py-2 bg-gradient-to-r from-[#F8A400] to-[#F8A400]/90 hover:from-[#F8A400]/90 hover:to-[#F8A400] text-white font-bold rounded-xl transition-all flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Nueva Solicitud
                  </button>
                </CardTitle>
                <CardDescription>Gestiona todas tus solicitudes de prácticas</CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                {solicitudes.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <FileText className="w-10 h-10 text-gray-400" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-2">No tienes solicitudes</h3>
                    <p className="text-sm text-gray-600 mb-4">Crea tu primera solicitud para comenzar</p>
                    <button
                      onClick={() => router.push('/dashboard/estudiante/solicitudes/nueva')}
                      className="px-6 py-3 bg-gradient-to-r from-[#003D76] to-[#003D76]/90 text-white font-bold rounded-xl hover:shadow-lg transition-all"
                    >
                      Crear Solicitud
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {solicitudes.map((solicitud) => {
                      const estadoConfig = ESTADOS_CONFIG[solicitud.estado as keyof typeof ESTADOS_CONFIG] || ESTADOS_CONFIG.pendiente;
                      const IconComponent = estadoConfig.icon;

                      return (
                        <Card key={solicitud._id} className={`border-2 ${estadoConfig.border} hover:shadow-lg transition-all cursor-pointer`}
                              onClick={() => router.push(`/dashboard/estudiante/solicitudes/${solicitud._id}`)}>
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between mb-3">
                              <div className="flex items-center gap-2">
                                <div className={`w-10 h-10 ${estadoConfig.iconBg} rounded-lg flex items-center justify-center`}>
                                  <IconComponent className="w-5 h-5 text-white" />
                                </div>
                                <div>
                                  <h3 className="font-bold text-gray-900">
                                    {typeof solicitud.empresa === 'object' && solicitud.empresa ? solicitud.empresa.razon_social : 'Empresa'}
                                  </h3>
                                  <p className="text-xs text-gray-500">
                                    {typeof solicitud.empresa === 'object' && solicitud.empresa ? solicitud.empresa.ruc : 'N/A'}
                                  </p>
                                </div>
                              </div>
                              <span className={`${estadoConfig.badge} px-2 py-1 rounded-full text-xs font-bold`}>
                                {estadoConfig.label}
                              </span>
                            </div>
                            <div className="space-y-1 text-sm">
                              <p className="text-gray-600">
                                <span className="font-semibold">Modalidad:</span> {solicitud.modalidad || 'N/A'}
                              </p>
                              {solicitud.createdAt && (
                                <p className="text-gray-600">
                                  <span className="font-semibold">Creada:</span> {new Date(solicitud.createdAt).toLocaleDateString('es-ES')}
                                </p>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Tab de Prácticas Activas */}
          {activeTab === 'practicas' && (
            <Card className="border-0 shadow-md rounded-[24px]">
              <CardHeader className="border-b border-gray-100">
                <CardTitle>Mis Prácticas Activas</CardTitle>
                <CardDescription>Prácticas en curso</CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                {practicasActivas.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Briefcase className="w-10 h-10 text-blue-600" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-2">No tienes prácticas activas</h3>
                    <p className="text-sm text-gray-600">Tus prácticas aprobadas aparecerán aquí</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {practicasActivas.map((practica: any) => {
                      const empresa = typeof practica.empresa === 'object' ? practica.empresa : null;

                      return (
                        <Card key={practica._id} className="border-2 border-blue-100 hover:border-blue-300 shadow-lg hover:shadow-xl transition-all cursor-pointer"
                              onClick={() => router.push(`/dashboard/estudiante/practicas/${practica._id}`)}>
                          <div className="p-5 bg-gradient-to-br from-blue-50 to-blue-100">
                            <div className="flex items-center gap-3 mb-3">
                              <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center">
                                <Building2 className="w-6 h-6 text-white" />
                              </div>
                              <div className="flex-1">
                                <h3 className="text-lg font-bold text-gray-900">
                                  {empresa?.razon_social || empresa?.nombre_comercial || 'Empresa'}
                                </h3>
                                <p className="text-sm text-gray-600">{empresa?.ruc || 'N/A'}</p>
                              </div>
                              <div className="px-3 py-1 bg-green-500 rounded-full">
                                <p className="text-xs font-bold text-white">ACTIVA</p>
                              </div>
                            </div>
                          </div>
                          <CardContent className="p-5">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                router.push(`/dashboard/estudiante/practicas/${practica._id}`);
                              }}
                              className="w-full px-4 py-2.5 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2"
                            >
                              <Eye className="w-4 h-4" />
                              Ver Práctica
                            </button>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Tab de Prácticas Concluidas con Resolución */}
          {activeTab === 'concluidas' && (
            <div className="space-y-6">
              {practicasFinalizadas.length === 0 ? (
                <Card className="border-0 shadow-xl overflow-hidden rounded-[24px]">
                  <div className="bg-gradient-to-br from-[#003D76] via-[#004080] to-[#003465] p-8">
                    <div className="text-center">
                      <div className="w-24 h-24 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-white/30">
                        <Award className="w-12 h-12 text-white" />
                      </div>
                      <h2 className="text-3xl font-black text-white mb-2">Prácticas Concluidas</h2>
                      <p className="text-white/90">Aún no has completado ninguna práctica</p>
                    </div>
                  </div>
                  <CardContent className="p-12">
                    <div className="text-center max-w-md mx-auto">
                      <div className="w-20 h-20 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
                        <Award className="w-10 h-10 text-[#003D76]" />
                      </div>
                      <h3 className="text-xl font-bold text-gray-900 mb-3">No tienes prácticas concluidas</h3>
                      <p className="text-sm text-gray-600 mb-2">Las prácticas finalizadas con resolución aprobada aparecerán aquí</p>
                      <p className="text-xs text-gray-500">Debes completar tu práctica y aprobar los 5 documentos finales</p>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <>
                  {/* Header con estadísticas */}
                  <Card className="border-0 shadow-xl overflow-hidden rounded-[24px]">
                    <div className="bg-gradient-to-br from-[#003D76] via-[#004080] to-[#003465] p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center border-2 border-white/30">
                            <Award className="w-8 h-8 text-white" />
                          </div>
                          <div>
                            <h2 className="text-3xl font-black text-white mb-1">¡Felicitaciones! 🎉</h2>
                            <p className="text-white/90 text-sm">Has completado {practicasFinalizadas.length} práctica{practicasFinalizadas.length > 1 ? 's' : ''} pre-profesional{practicasFinalizadas.length > 1 ? 'es' : ''}</p>
                          </div>
                        </div>
                        <div className="hidden md:block text-right">
                          <div className="px-6 py-3 bg-white/20 backdrop-blur-sm rounded-2xl border-2 border-white/30">
                            <p className="text-4xl font-black text-white">{practicasFinalizadas.length}</p>
                            <p className="text-xs text-white/80 font-semibold uppercase">Completadas</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>

                  {/* Lista de prácticas */}
                  <div className="space-y-4">
                    {practicasFinalizadas.map((practica: any, index: number) => {
                      const empresa = typeof practica.empresa === 'object' ? practica.empresa : null;
                      const fechaResolucion = practica.fecha_resolucion
                        ? new Date(practica.fecha_resolucion).toLocaleDateString('es-ES', {
                            day: '2-digit',
                            month: 'long',
                            year: 'numeric'
                          })
                        : 'N/A';

                      const fechaInicio = practica.fecha_inicio
                        ? new Date(practica.fecha_inicio).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })
                        : 'N/A';

                      const fechaFin = practica.fecha_fin
                        ? new Date(practica.fecha_fin).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })
                        : 'N/A';

                      return (
                        <Card key={practica._id} className="border-0 shadow-lg hover:shadow-2xl transition-all duration-300 rounded-[24px] overflow-hidden group">
                          {/* Header con degradado */}
                          <div className="bg-gradient-to-r from-blue-50 via-slate-50 to-blue-50 border-b-2 border-blue-100 p-6">
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex items-start gap-4 flex-1">
                                <div className="relative">
                                  <div className="w-16 h-16 bg-gradient-to-br from-[#003D76] to-[#004080] rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                                    <Building2 className="w-8 h-8 text-white" />
                                  </div>
                                  <div className="absolute -top-2 -right-2 w-8 h-8 bg-[#F8A400] rounded-full flex items-center justify-center border-4 border-white shadow-md">
                                    <span className="text-xs font-black text-white">#{index + 1}</span>
                                  </div>
                                </div>
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-2">
                                    <h3 className="text-xl font-black text-gray-900">
                                      {empresa?.razon_social || empresa?.nombre_comercial || 'Empresa'}
                                    </h3>
                                    <span className="px-3 py-1 bg-green-500 rounded-full">
                                      <p className="text-xs font-bold text-white flex items-center gap-1">
                                        <CheckCircle2 className="w-3 h-3" />
                                        APROBADA
                                      </p>
                                    </span>
                                  </div>
                                  <p className="text-sm text-gray-600 mb-3">{empresa?.ruc || 'N/A'}</p>

                                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                    <div className="flex items-center gap-2 bg-white rounded-lg px-3 py-2 border border-blue-100">
                                      <Calendar className="w-4 h-4 text-[#003D76] flex-shrink-0" />
                                      <div>
                                        <p className="text-xs text-gray-500 font-medium">Inicio</p>
                                        <p className="text-sm font-bold text-gray-900">{fechaInicio}</p>
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-2 bg-white rounded-lg px-3 py-2 border border-blue-100">
                                      <Calendar className="w-4 h-4 text-[#003D76] flex-shrink-0" />
                                      <div>
                                        <p className="text-xs text-gray-500 font-medium">Fin</p>
                                        <p className="text-sm font-bold text-gray-900">{fechaFin}</p>
                                      </div>
                                    </div>
                                    {practica.solicitud?.modalidad && (
                                      <div className="flex items-center gap-2 bg-white rounded-lg px-3 py-2 border border-blue-100">
                                        <Briefcase className="w-4 h-4 text-[#003D76] flex-shrink-0" />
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

                          {/* Content con acciones */}
                          <CardContent className="p-6 bg-white">
                            {/* Badge de resolución */}
                            <div className="bg-gradient-to-r from-blue-50 to-slate-50 border-2 border-blue-200 rounded-2xl p-4 mb-4">
                              <div className="flex items-center gap-3">
                                <div className="w-12 h-12 bg-[#003D76] rounded-xl flex items-center justify-center shadow-md flex-shrink-0">
                                  <Award className="w-6 h-6 text-white" />
                                </div>
                                <div className="flex-1">
                                  <p className="text-xs font-semibold text-[#003D76] uppercase tracking-wide mb-1">Resolución Emitida</p>
                                  <p className="text-base font-black text-gray-900">{fechaResolucion}</p>
                                </div>
                              </div>
                            </div>

                            {/* Botones de acción */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              <button
                                onClick={async () => {
                                  try {
                                    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/practicas/${practica._id}/resolucion/descargar`, {
                                      headers: {
                                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                                      }
                                    });

                                    if (!response.ok) {
                                      throw new Error('Error al obtener la resolución');
                                    }

                                    const blob = await response.blob();
                                    const url = window.URL.createObjectURL(blob);
                                    setResolucionUrl(url);
                                    setSelectedPractica(practica);
                                    setShowResolucionModal(true);
                                  } catch (error) {
                                    console.error('Error al visualizar resolución:', error);
                                    showToast('Error al visualizar la resolución', 'error');
                                  }
                                }}
                                className="group/btn px-5 py-3.5 bg-gradient-to-r from-[#003D76] to-[#004080] hover:from-[#002855] hover:to-[#003D76] text-white font-bold rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 shadow-lg hover:shadow-xl"
                              >
                                <Eye className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
                                Ver Resolución
                              </button>

                              <button
                                onClick={async () => {
                                  try {
                                    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/practicas/${practica._id}/resolucion/descargar`, {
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
                                    a.download = `resolucion_ppp_${user?.codigo_estudiante || 'estudiante'}.pdf`;
                                    document.body.appendChild(a);
                                    a.click();
                                    window.URL.revokeObjectURL(url);
                                    document.body.removeChild(a);
                                    showToast('Resolución descargada exitosamente', 'success');
                                  } catch (error) {
                                    console.error('Error al descargar resolución:', error);
                                    showToast('Error al descargar la resolución', 'error');
                                  }
                                }}
                                className="group/btn px-5 py-3.5 bg-white hover:bg-gray-50 border-2 border-[#F8A400] hover:border-[#e69500] text-[#F8A400] hover:text-[#e69500] font-bold rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 shadow-md"
                              >
                                <Download className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
                                Descargar PDF
                              </button>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          )}

          {/* Tab de Recursos y Plantillas */}
          {activeTab === 'recursos' && (
            <Card className="border-2 border-blue-200 shadow-xl overflow-hidden rounded-[24px]">
              <div className="bg-gradient-to-r from-[#003D76] to-[#004080] p-6">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center border-2 border-white/30">
                    <FileCheck className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-white">Recursos y Plantillas</h2>
                    <p className="text-white/90 text-sm">Descarga las plantillas oficiales para tu PPP</p>
                  </div>
                </div>
              </div>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {documentosDisponibles.map((doc) => {
                    const IconComponent = doc.icon;
                    return (
                      <button
                        key={doc.id}
                        onClick={() => handleDownloadDocument(doc.nombre, doc.archivo)}
                        disabled={downloading === doc.id}
                        className={`${doc.bgColor} ${doc.borderColor} border-2 p-5 rounded-2xl text-left hover:shadow-xl transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed group`}
                      >
                        <div className="flex flex-col h-full">
                          <div className="w-14 h-14 bg-white rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-md">
                            <IconComponent className={`w-7 h-7 ${doc.iconColor}`} />
                          </div>

                          <h4 className={`font-bold text-base ${doc.textColor} mb-2`}>
                            {doc.nombre}
                          </h4>

                          <p className="text-sm text-gray-600 mb-4 flex-1">
                            {doc.descripcion}
                          </p>

                          <div className={`flex items-center justify-center space-x-2 py-2.5 px-4 bg-white rounded-xl border-2 ${doc.borderColor}`}>
                            {downloading === doc.id ? (
                              <>
                                <Clock className={`w-4 h-4 ${doc.iconColor} animate-spin`} />
                                <span className={`text-sm font-bold ${doc.textColor}`}>
                                  Descargando...
                                </span>
                              </>
                            ) : (
                              <>
                                <Download className={`w-4 h-4 ${doc.iconColor}`} />
                                <span className={`text-sm font-bold ${doc.textColor}`}>
                                  Descargar
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Información adicional */}
                <div className="mt-8 bg-gradient-to-br from-blue-50 to-slate-50 border-2 border-blue-200 rounded-2xl p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-[#003D76] rounded-xl flex items-center justify-center flex-shrink-0">
                      <AlertCircle className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 mb-2">Información Importante</h3>
                      <ul className="space-y-2 text-sm text-gray-700">
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#003D76] mt-0.5 flex-shrink-0" />
                          <span>Todas las plantillas están en formato PDF y son editables</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#003D76] mt-0.5 flex-shrink-0" />
                          <span>Debes completar cada documento según las instrucciones internas</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#003D76] mt-0.5 flex-shrink-0" />
                          <span>Los documentos deben ser firmados por tu supervisor en la empresa</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#003D76] mt-0.5 flex-shrink-0" />
                          <span>Adjunta los documentos completos en tu solicitud de PPP</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Modal de Confirmación de Eliminación */}
        {showDeleteModal && selectedSolicitud && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 transform transition-all animate-in zoom-in-95 duration-200">
              <div className="flex items-center space-x-3 mb-5">
                <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center">
                  <Trash2 className="w-6 h-6 text-red-600" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Eliminar Solicitud</h3>
                  <p className="text-xs text-gray-500 mt-0.5">Esta acción no se puede deshacer</p>
                </div>
              </div>

              <div className="mb-5 p-4 bg-red-50 rounded-xl border border-red-100">
                <p className="text-sm text-gray-700 mb-1.5">
                  ¿Eliminar la solicitud para <span className="font-bold">{obtenerEmpresaNombre(selectedSolicitud.empresa)}</span>?
                </p>
                <p className="text-xs text-red-600 font-semibold">
                  {selectedSolicitud.tipo_practica} • {selectedSolicitud.estado}
                </p>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={() => {
                    setShowDeleteModal(false);
                    setSelectedSolicitud(null);
                  }}
                  disabled={deleting}
                  className="flex-1 px-4 py-2.5 border-2 border-gray-300 text-gray-700 font-semibold text-sm rounded-xl hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleDeleteSolicitud}
                  disabled={deleting}
                  className="flex-1 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold text-sm rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                >
                  {deleting ? (
                    <>
                      <LoadingSpinner size="sm" />
                      <span>Eliminando...</span>
                    </>
                  ) : (
                    <span>Eliminar</span>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal de Detalles de Solicitud */}
        {showDetailModal && selectedSolicitud && (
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
                      {typeof selectedSolicitud.empresa === 'object' && selectedSolicitud.empresa
                        ? selectedSolicitud.empresa.razon_social
                        : obtenerEmpresaNombre(selectedSolicitud.empresa)}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setShowDetailModal(false);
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
                            {typeof selectedSolicitud.empresa === 'object' && selectedSolicitud.empresa
                              ? selectedSolicitud.empresa.razon_social
                              : obtenerEmpresaNombre(selectedSolicitud.empresa)}
                          </p>
                        </div>
                        {typeof selectedSolicitud.empresa === 'object' && selectedSolicitud.empresa?.ruc && (
                          <div>
                            <p className="text-xs text-gray-500 font-medium mb-1">RUC</p>
                            <p className="text-sm font-semibold text-gray-900">{selectedSolicitud.empresa.ruc}</p>
                          </div>
                        )}
                        {typeof selectedSolicitud.empresa === 'object' && selectedSolicitud.empresa?.direccion && (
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

                      {selectedSolicitud.funciones && (
                        <div className="mt-4 pt-4 border-t border-blue-200">
                          <p className="text-xs text-gray-500 font-medium mb-2">Funciones y Actividades</p>
                          <p className="text-sm text-gray-700 leading-relaxed bg-white rounded-xl p-3">
                            {selectedSolicitud.funciones}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Observaciones del Coordinador */}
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
                                <p className="text-xs text-gray-500 mt-1">
                                  {new Date(obs.fecha).toLocaleDateString('es-PE', {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric'
                                  })}
                                </p>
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

                      {selectedSolicitud.documentos_adjuntos && selectedSolicitud.documentos_adjuntos.length > 0 ? (
                        <div className="space-y-3 mb-4">
                          {selectedSolicitud.documentos_adjuntos.map((doc: any, index: number) => (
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
                                {doc.fecha_subida && new Date(doc.fecha_subida).toLocaleDateString('es-PE', {
                                  year: 'numeric',
                                  month: 'long',
                                  day: 'numeric'
                                })}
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
                        (selectedSolicitud.documentos_adjuntos?.length || 0) < 3 && (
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

              {/* Footer del modal */}
              <div className="p-6 bg-gray-50 rounded-b-2xl border-t-2 border-gray-100 flex items-center justify-end space-x-3">
                <button
                  onClick={() => {
                    setShowDetailModal(false);
                    setSelectedSolicitud(null);
                  }}
                  className="px-6 py-3 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold rounded-xl transition-all"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal para visualizar Resolución */}
        {showResolucionModal && selectedPractica && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[70] p-4">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-6xl h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
              {/* Header del modal */}
              <div className="bg-gradient-to-r from-[#003D76] to-[#004080] px-6 py-5 flex items-center justify-between flex-shrink-0">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white/20 backdrop-blur-xl rounded-xl flex items-center justify-center border-2 border-white/30">
                    <Award className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-white">Resolución de PPP</h2>
                    <p className="text-white/80 text-sm">
                      {typeof selectedPractica.empresa === 'object' && selectedPractica.empresa
                        ? (selectedPractica.empresa.razon_social || selectedPractica.empresa.nombre_comercial)
                        : 'Empresa'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setShowResolucionModal(false);
                    setSelectedPractica(null);
                    if (resolucionUrl) {
                      window.URL.revokeObjectURL(resolucionUrl);
                      setResolucionUrl('');
                    }
                  }}
                  className="w-10 h-10 bg-white/20 hover:bg-white/30 rounded-xl flex items-center justify-center transition-all group"
                >
                  <X className="w-5 h-5 text-white group-hover:rotate-90 transition-transform" />
                </button>
              </div>

              {/* Visor de PDF */}
              <div className="flex-1 bg-gray-100 overflow-hidden relative">
                {resolucionUrl ? (
                  <iframe
                    src={resolucionUrl}
                    className="w-full h-full border-0"
                    title="Resolución de PPP"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                      <div className="w-16 h-16 border-4 border-[#003D76] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                      <p className="text-gray-600 font-semibold">Cargando resolución...</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Footer con acciones */}
              <div className="bg-gray-50 border-t-2 border-gray-200 px-6 py-4 flex items-center justify-between flex-shrink-0">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 bg-blue-100 px-4 py-2 rounded-xl">
                    <CheckCircle2 className="w-4 h-4 text-[#003D76]" />
                    <span className="text-sm font-bold text-[#003D76]">Documento Oficial</span>
                  </div>
                  <p className="text-xs text-gray-500">
                    Emitida: {selectedPractica.fecha_resolucion
                      ? new Date(selectedPractica.fecha_resolucion).toLocaleDateString('es-ES', {
                          day: '2-digit',
                          month: 'long',
                          year: 'numeric'
                        })
                      : 'N/A'
                    }
                  </p>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      setShowResolucionModal(false);
                      setSelectedPractica(null);
                      if (resolucionUrl) {
                        window.URL.revokeObjectURL(resolucionUrl);
                        setResolucionUrl('');
                      }
                    }}
                    className="px-5 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold rounded-xl transition-all"
                  >
                    Cerrar
                  </button>
                  <button
                    onClick={async () => {
                      try {
                        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/practicas/${selectedPractica._id}/resolucion/descargar`, {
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
                        a.download = `resolucion_ppp_${user?.codigo_estudiante || 'estudiante'}.pdf`;
                        document.body.appendChild(a);
                        a.click();
                        window.URL.revokeObjectURL(url);
                        document.body.removeChild(a);
                        showToast('Resolución descargada exitosamente', 'success');
                      } catch (error) {
                        console.error('Error al descargar resolución:', error);
                        showToast('Error al descargar la resolución', 'error');
                      }
                    }}
                    className="px-5 py-2.5 bg-gradient-to-r from-[#F8A400] to-[#e69500] hover:from-[#e69500] hover:to-[#d88500] text-white font-bold rounded-xl transition-all flex items-center gap-2 shadow-lg"
                  >
                    <Download className="w-4 h-4" />
                    Descargar PDF
                  </button>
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
                    Selecciona documentos (máx. {3 - (selectedSolicitud.documentos_adjuntos?.length || 0)})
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
    </>
  );
}
