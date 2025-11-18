'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { apiClient } from '@/lib/api';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast, Toaster } from 'sonner';
import {
  Briefcase,
  Calendar,
  Clock,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Building2,
  FileText,
  Upload,
  Download,
  X,
  Lock,
  Unlock,
  Sparkles,
  Send,
  Eye,
  TrendingUp,
  Zap,
  Target,
  Award,
} from 'lucide-react';
import type { Practica } from '@/types/practica';

const DOCUMENTOS_REQUERIDOS = [
  { id: 'plan_trabajo', nombre: 'Plan de Trabajo', descripcion: 'Calificado por la empresa', tipo: 'PLAN_TRABAJO', icon: FileText },
  { id: 'informe_parcial_1', nombre: 'Informe Parcial 1', descripcion: 'Calificado por la empresa', tipo: 'INFORME_PARCIAL', icon: FileText },
  { id: 'informe_parcial_2', nombre: 'Informe Parcial 2', descripcion: 'Calificado por la empresa', tipo: 'INFORME_PARCIAL', icon: FileText },
  { id: 'informe_final', nombre: 'Informe Final', descripcion: 'Calificado por la empresa', tipo: 'INFORME_FINAL', icon: Award },
  { id: 'certificado_empresa', nombre: 'Certificado de la Empresa', descripcion: 'Constancia oficial', tipo: 'CERTIFICADO', icon: Award },
];

export default function DetallePracticaPage() {
  const router = useRouter();
  const params = useParams();
  const { user } = useAuth();
  const practicaId = params?.id as string;

  const [loading, setLoading] = useState(true);
  const [practica, setPractica] = useState<Practica | null>(null);
  const [fechaSimulacion, setFechaSimulacion] = useState<string>('');
  const [archivosSeleccionados, setArchivosSeleccionados] = useState<{ [key: string]: File }>({});
  const [enviando, setEnviando] = useState(false);
  const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);
  const [horasSimuladas, setHorasSimuladas] = useState(0);

  useEffect(() => {
    const cargarPractica = async () => {
      if (!practicaId) return;

      const userId = user?.id || user?._id;
      if (!userId) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        console.log('🔍 Cargando práctica:', practicaId);
        const response = await apiClient.get(`/api/practicas/${practicaId}`) as any;

        if (response.success) {
          console.log('✅ Práctica cargada:', response.data);
          const practicaData = response.data;

          // Verificar que la práctica pertenece al estudiante actual
          const practicaEstudianteId = typeof practicaData.estudiante === 'string'
            ? practicaData.estudiante
            : practicaData.estudiante?._id;

          if (practicaEstudianteId !== userId) {
            console.log('⛔ Esta práctica no pertenece al estudiante actual');
            toast.error('No tienes permiso para ver esta práctica');
            router.push('/dashboard/estudiante');
            return;
          }

          // Verificar que la práctica esté activa o finalizada (para ver resolución)
          if (practicaData.estado !== 'activa' && practicaData.estado !== 'finalizada') {
            console.log('⚠️ La práctica no está disponible, estado:', practicaData.estado);
            toast.error('Esta práctica no está disponible');
            router.push('/dashboard/estudiante');
            return;
          }

          setPractica(practicaData);

          // Mostrar notificación si los documentos fueron rechazados
          if (practicaData.documentos_finales_estado === 'rechazado') {
            setTimeout(() => {
              toast.error('Tus documentos fueron rechazados por el coordinador', {
                description: 'Revisa las observaciones y vuelve a enviarlos una vez corregidos',
                duration: 8000,
              });
            }, 1000);
          }

          // Setear fecha actual como fecha de simulación inicial
          const hoy = new Date().toISOString().split('T')[0];
          setFechaSimulacion(hoy);

          // Calcular horas iniciales basadas en la fecha actual
          if (practicaData.fecha_inicio && practicaData.fecha_fin) {
            const fechaInicio = new Date(practicaData.fecha_inicio);
            const fechaFin = new Date(practicaData.fecha_fin);
            const fechaActual = new Date(hoy);

            fechaInicio.setHours(0, 0, 0, 0);
            fechaFin.setHours(0, 0, 0, 0);
            fechaActual.setHours(0, 0, 0, 0);

            if (fechaActual < fechaInicio) {
              setHorasSimuladas(0);
            } else if (fechaActual >= fechaFin) {
              setHorasSimuladas(practicaData.horas_totales_requeridas || 240);
            } else {
              const diasTotales = Math.ceil((fechaFin.getTime() - fechaInicio.getTime()) / (1000 * 60 * 60 * 24));
              const diasTranscurridos = Math.ceil((fechaActual.getTime() - fechaInicio.getTime()) / (1000 * 60 * 60 * 24));
              const horasTotales = practicaData.horas_totales_requeridas || 240;
              const horasCalculadas = Math.floor((diasTranscurridos / diasTotales) * horasTotales);
              setHorasSimuladas(Math.min(horasCalculadas, horasTotales));
            }
          }
        }
      } catch (error: any) {
        console.error('❌ Error al cargar práctica:', error.message);
        toast.error('Error al cargar la práctica. Redirigiendo...');
        router.push('/dashboard/estudiante/practicas');
      } finally {
        setLoading(false);
      }
    };

    cargarPractica();
  }, [practicaId, router, user?.id, user?._id]);

  const verificarFechaCompletada = () => {
    if (!practica || !fechaSimulacion) {
      console.log('⚠️ No hay práctica o fecha de simulación');
      return false;
    }

    if (!practica.fecha_fin) {
      console.log('⚠️ La práctica no tiene fecha_fin definida');
      return false;
    }

    const fechaFin = new Date(practica.fecha_fin);
    const fechaSim = new Date(fechaSimulacion);

    // Normalizar ambas fechas a medianoche para comparación justa
    fechaFin.setHours(0, 0, 0, 0);
    fechaSim.setHours(0, 0, 0, 0);

    const completada = fechaSim >= fechaFin;
    console.log('📅 Verificando fecha completada:', {
      fecha_fin: fechaFin.toISOString(),
      fecha_simulacion: fechaSim.toISOString(),
      completada,
    });

    return completada;
  };

  const calcularHorasSimuladas = (fechaSim: string) => {
    if (!practica || !practica.fecha_inicio || !practica.fecha_fin) return 0;

    const fechaInicio = new Date(practica.fecha_inicio);
    const fechaFin = new Date(practica.fecha_fin);
    const fechaActual = new Date(fechaSim);

    // Normalizar fechas
    fechaInicio.setHours(0, 0, 0, 0);
    fechaFin.setHours(0, 0, 0, 0);
    fechaActual.setHours(0, 0, 0, 0);

    // Si la fecha actual es antes del inicio, retornar 0
    if (fechaActual < fechaInicio) return 0;

    // Si la fecha actual es después del fin, retornar total de horas
    if (fechaActual >= fechaFin) return practica.horas_totales_requeridas || 240;

    // Calcular progreso proporcional basado en días transcurridos
    const diasTotales = Math.ceil((fechaFin.getTime() - fechaInicio.getTime()) / (1000 * 60 * 60 * 24));
    const diasTranscurridos = Math.ceil((fechaActual.getTime() - fechaInicio.getTime()) / (1000 * 60 * 60 * 24));

    const horasTotales = practica.horas_totales_requeridas || 240;
    const horasCalculadas = Math.floor((diasTranscurridos / diasTotales) * horasTotales);

    return Math.min(horasCalculadas, horasTotales);
  };

  const handleCambiarFecha = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nuevaFecha = e.target.value;
    setFechaSimulacion(nuevaFecha);

    // Calcular horas simuladas basadas en la nueva fecha
    const horas = calcularHorasSimuladas(nuevaFecha);
    setHorasSimuladas(horas);

    console.log('📅 Cambiando fecha a:', nuevaFecha, '- Horas simuladas:', horas);
  };

  const handleArchivoSeleccionado = (tipo: string, archivo: File | null) => {
    if (archivo) {
      // Validar que sea PDF
      if (archivo.type !== 'application/pdf') {
        toast.error('Solo se permiten archivos PDF');
        return;
      }

      // Validar tamaño (máximo 5MB)
      if (archivo.size > 5 * 1024 * 1024) {
        toast.error('El archivo no debe superar 5MB');
        return;
      }

      setArchivosSeleccionados((prev) => ({ ...prev, [tipo]: archivo }));
      toast.success(`Archivo "${archivo.name}" seleccionado`);
      console.log(`📎 Archivo seleccionado para ${tipo}:`, archivo.name);
    } else {
      // Remover archivo
      setArchivosSeleccionados((prev) => {
        const newFiles = { ...prev };
        delete newFiles[tipo];
        return newFiles;
      });
      console.log(`🗑️ Archivo removido para ${tipo}`);
    }
  };

  const handleEnviarDocumentos = async () => {
    if (Object.keys(archivosSeleccionados).length !== DOCUMENTOS_REQUERIDOS.length) {
      toast.error('Debes subir los 5 documentos requeridos');
      return;
    }

    setMostrarConfirmacion(false);
    setEnviando(true);

    // Mostrar toast de carga
    const loadingToast = toast.loading('Enviando documentos...');

    try {
      const formData = new FormData();

      // Agregar archivos al FormData
      Object.entries(archivosSeleccionados).forEach(([tipo, archivo]) => {
        formData.append(tipo, archivo);
      });

      console.log('📤 Enviando documentos finales...');

      // ⚠️ IMPORTANTE: NO agregar Content-Type manualmente para FormData
      // El navegador lo establece automáticamente con el boundary correcto
      const response = await apiClient.post(
        `/api/practicas/${practicaId}/documentos-finales`,
        formData
      ) as any;

      if (response.success) {
        toast.success('Documentos enviados exitosamente. El coordinador los revisará pronto.', {
          id: loadingToast,
          duration: 5000,
        });

        // Recargar práctica
        const practicaResponse = await apiClient.get(`/api/practicas/${practicaId}`) as any;
        if (practicaResponse.success) {
          setPractica(practicaResponse.data);
        }

        // Limpiar archivos seleccionados
        setArchivosSeleccionados({});
      }
    } catch (error: any) {
      console.error('❌ Error al enviar documentos:', error);
      toast.error(`Error: ${error.message || 'No se pudieron enviar los documentos'}`, {
        id: loadingToast,
        duration: 5000,
      });
    } finally {
      setEnviando(false);
    }
  };

  const irAFechaFin = () => {
    if (practica?.fecha_fin) {
      const fechaFin = new Date(practica.fecha_fin);
      const fechaFinStr = fechaFin.toISOString().split('T')[0];
      setFechaSimulacion(fechaFinStr);
      console.log('⚡ Saltando a fecha fin:', fechaFinStr);
    }
  };

  const menuItems = [
    { icon: 'fas fa-home', label: 'Inicio', href: '/dashboard/estudiante' },
    { icon: 'fas fa-file-alt', label: 'Mis Solicitudes', href: '/dashboard/estudiante/solicitudes' },
    { icon: 'fas fa-briefcase', label: 'Mis Prácticas', href: '/dashboard/estudiante/practicas' },
    { icon: 'fas fa-user', label: 'Mi Perfil', href: '/dashboard/estudiante' },
  ];

  if (loading) {
    return (
      <DashboardLayout role="estudiante" menuItems={menuItems}>
        <div className="flex items-center justify-center h-96">
          <LoadingSpinner />
        </div>
      </DashboardLayout>
    );
  }

  if (!practica) {
    return (
      <DashboardLayout role="estudiante" menuItems={menuItems}>
        <div className="text-center py-12">
          <p className="text-gray-600">No se encontró la práctica</p>
        </div>
      </DashboardLayout>
    );
  }

  const empresa = typeof practica.empresa === 'object' ? practica.empresa : null;
  const fechaCompletada = verificarFechaCompletada();
  const documentosYaEnviados = practica.documentos_finales_enviados;
  const estadoDocumentos = practica.documentos_finales_estado;
  const practicaFinalizada = practica.estado === 'finalizada';
  const puedeSubirDocumentos = !practicaFinalizada && fechaCompletada && (!documentosYaEnviados || estadoDocumentos === 'rechazado');
  // Usar horas simuladas en lugar de horas acumuladas para mostrar progreso dinámico
  const horasActuales = horasSimuladas;
  const progreso = Math.min((horasActuales / (practica.horas_totales_requeridas || 240)) * 100, 100);
  const horasPendientes = (practica.horas_totales_requeridas || 240) - horasActuales;

  return (
    <DashboardLayout role="estudiante" menuItems={menuItems}>
      <div className="max-w-7xl mx-auto space-y-6 pb-12">
        {/* Header con info de la empresa - Colores Corporativos */}
        <div className="relative overflow-hidden bg-gradient-to-br from-[#003D76] to-[#003D76]/90 rounded-[32px] p-8 shadow-2xl">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-72 h-72 bg-[#F8A400]/10 rounded-full blur-3xl" />

          <div className="relative z-10">
            <button
              onClick={() => router.push('/dashboard/estudiante/practicas')}
              className="mb-6 flex items-center gap-2 text-[#F0F4F9] hover:text-white transition-colors group"
            >
              <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
              <span className="font-medium">Volver a Mis Prácticas</span>
            </button>

            <div className="flex items-start justify-between flex-wrap gap-6">
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 bg-white/20 backdrop-blur-lg rounded-2xl flex items-center justify-center border border-white/30 shadow-xl">
                  <Building2 className="w-10 h-10 text-white" />
                </div>
                <div>
                  <h1 className="text-4xl font-bold text-white tracking-tight mb-2">
                    {empresa?.razon_social || 'Empresa'}
                  </h1>
                  <div className="flex items-center gap-4">
                    <span className="px-4 py-1.5 bg-white/10 backdrop-blur-lg border border-white/20 rounded-full text-sm font-medium text-[#F0F4F9]">
                      RUC: {empresa?.ruc || 'N/A'}
                    </span>
                    {practica.estado === 'activa' ? (
                      <span className="px-4 py-1.5 bg-green-500/20 backdrop-blur-lg border border-green-400/30 rounded-full text-sm font-bold text-green-100">
                        ✓ ACTIVA
                      </span>
                    ) : practica.estado === 'finalizada' ? (
                      <span className="px-4 py-1.5 bg-emerald-500/20 backdrop-blur-lg border border-emerald-400/30 rounded-full text-sm font-bold text-emerald-100">
                        ✓ FINALIZADA
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl px-6 py-4 text-center min-w-[140px]">
                  <p className="text-[#F0F4F9] text-xs font-medium mb-1">Progreso</p>
                  <p className="text-3xl font-bold text-white">{progreso.toFixed(0)}%</p>
                </div>
                <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl px-6 py-4 text-center min-w-[140px]">
                  <p className="text-[#F0F4F9] text-xs font-medium mb-1">Horas</p>
                  <p className="text-3xl font-bold text-white">{horasActuales}</p>
                  <p className="text-[#F0F4F9] text-xs">de {practica.horas_totales_requeridas || 240}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Columna izquierda - Información y progreso */}
          <div className="lg:col-span-2 space-y-6">
            {/* Card de progreso visual */}
            <Card className="border-2 border-gray-100 shadow-xl overflow-hidden rounded-[32px]">
              <div className="bg-gradient-to-r from-[#003D76] to-[#003D76]/90 px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-white">Progreso de la Práctica</h2>
                    <p className="text-[#F0F4F9] text-sm">Monitorea tu avance en tiempo real</p>
                  </div>
                </div>
              </div>

              <CardContent className="p-6 space-y-6">
                {/* Barra de progreso grande */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-semibold text-gray-700">Horas completadas</span>
                    <span className="text-2xl font-bold text-[#F8A400]">{progreso.toFixed(1)}%</span>
                  </div>
                  <div className="w-full h-4 bg-[#F0F4F9] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#F8A400] to-[#F8A400]/80 transition-all duration-500 rounded-full flex items-center justify-end pr-2"
                      style={{ width: `${progreso}%` }}
                    >
                      {progreso > 10 && (
                        <span className="text-xs font-bold text-white">{progreso.toFixed(0)}%</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xs text-gray-500">0 horas</span>
                    <span className="text-xs text-gray-500">{practica.horas_totales_requeridas || 240} horas</span>
                  </div>
                </div>

                {/* Fechas en grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-[#F0F4F9] border-2 border-[#003D76]/20 rounded-2xl p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <Calendar className="w-5 h-5 text-[#003D76]" />
                      <span className="text-xs font-bold text-[#003D76] uppercase tracking-wider">Fecha Inicio</span>
                    </div>
                    <p className="text-2xl font-bold text-[#003D76]">
                      {practica.fecha_inicio
                        ? new Date(practica.fecha_inicio).toLocaleDateString('es-ES', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })
                        : 'No definida'}
                    </p>
                  </div>

                  <div className="bg-[#F0F4F9] border-2 border-[#F8A400]/30 rounded-2xl p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <Target className="w-5 h-5 text-[#F8A400]" />
                      <span className="text-xs font-bold text-[#F8A400] uppercase tracking-wider">Fecha Fin</span>
                    </div>
                    <p className="text-2xl font-bold text-[#F8A400]">
                      {practica.fecha_fin
                        ? new Date(practica.fecha_fin).toLocaleDateString('es-ES', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })
                        : 'No definida'}
                    </p>
                  </div>
                </div>

                {/* Stats cards */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-xl p-4 text-center">
                    <Clock className="w-6 h-6 text-purple-600 mx-auto mb-2" />
                    <p className="text-xs text-purple-700 font-medium mb-1">Horas Totales</p>
                    <p className="text-2xl font-bold text-purple-900">{practica.horas_totales_requeridas || 240}</p>
                  </div>
                  <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-xl p-4 text-center">
                    <CheckCircle2 className="w-6 h-6 text-green-600 mx-auto mb-2" />
                    <p className="text-xs text-green-700 font-medium mb-1">Completadas</p>
                    <p className="text-2xl font-bold text-green-900">{horasActuales}</p>
                  </div>
                  <div className="bg-gradient-to-br from-orange-50 to-orange-100 border border-orange-200 rounded-xl p-4 text-center">
                    <AlertCircle className="w-6 h-6 text-orange-600 mx-auto mb-2" />
                    <p className="text-xs text-orange-700 font-medium mb-1">Pendientes</p>
                    <p className="text-2xl font-bold text-orange-900">
                      {horasPendientes}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Card de documentos finales */}
            <Card className="border-2 border-gray-100 shadow-xl overflow-hidden rounded-[32px]">
              <div className="bg-gradient-to-r from-[#F8A400] to-[#F8A400]/90 px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                    <Award className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-white">Documentos de Evaluación Final</h2>
                    <p className="text-white/90 text-sm">Entrega tus documentos calificados por la empresa</p>
                  </div>
                </div>
              </div>

              <CardContent className="p-6 space-y-6">
                {/* Estado de documentos */}
                {documentosYaEnviados && (
                  <div className={`rounded-2xl p-6 border-2 ${
                    estadoDocumentos === 'aprobado'
                      ? 'bg-green-50 border-green-300'
                      : estadoDocumentos === 'rechazado'
                      ? 'bg-red-50 border-red-300'
                      : 'bg-blue-50 border-blue-300'
                  }`}>
                    <div className="flex items-center gap-3 mb-3">
                      {estadoDocumentos === 'aprobado' ? (
                        <CheckCircle2 className="w-8 h-8 text-green-600" />
                      ) : estadoDocumentos === 'rechazado' ? (
                        <AlertCircle className="w-8 h-8 text-red-600" />
                      ) : (
                        <Clock className="w-8 h-8 text-blue-600" />
                      )}
                      <div className="flex-1">
                        <p className="font-bold text-lg text-gray-900">
                          {estadoDocumentos === 'aprobado'
                            ? '¡Documentos Aprobados!'
                            : estadoDocumentos === 'rechazado'
                            ? 'Documentos Rechazados'
                            : 'Documentos en Revisión'}
                        </p>
                        <p className="text-sm text-gray-600">
                          {estadoDocumentos === 'aprobado'
                            ? 'Felicitaciones, tu práctica ha sido completada exitosamente'
                            : estadoDocumentos === 'rechazado'
                            ? 'Por favor, corrige los documentos y vuelve a enviarlos'
                            : 'El coordinador está revisando tus documentos'}
                        </p>
                      </div>
                    </div>

                    {/* Debug info - TEMPORAL */}
                    {estadoDocumentos === 'aprobado' && (
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mt-3 text-xs">
                        <p>🔍 Debug Info:</p>
                        <p>Estado documentos: {estadoDocumentos}</p>
                        <p>Resolución generada: {practica.resolucion_generada ? 'Sí' : 'No'}</p>
                        <p>URL resolución: {practica.resolucion_url || 'No disponible'}</p>
                        <p>Fecha resolución: {practica.fecha_resolucion || 'No disponible'}</p>
                      </div>
                    )}

                    {/* Botón para descargar resolución si fue aprobado */}
                    {estadoDocumentos === 'aprobado' && practica.resolucion_generada && (
                      <div className="bg-gradient-to-br from-emerald-50 to-green-50 border-2 border-emerald-300 rounded-xl p-6 mt-3">
                        <div className="flex items-start gap-4">
                          <div className="w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center flex-shrink-0">
                            <Award className="w-8 h-8 text-emerald-600" />
                          </div>
                          <div className="flex-1">
                            <p className="text-lg font-bold text-emerald-900 mb-1">Resolución de PPP Generada</p>
                            <p className="text-sm text-emerald-700 mb-4">
                              Tu resolución oficial de Prácticas Pre-Profesionales está disponible para descarga
                            </p>
                            {practica.fecha_resolucion && (
                              <p className="text-xs text-emerald-600 mb-3">
                                Fecha de emisión: {new Date(practica.fecha_resolucion).toLocaleDateString('es-ES', {
                                  day: '2-digit',
                                  month: 'long',
                                  year: 'numeric'
                                })}
                              </p>
                            )}
                            <button
                              onClick={async () => {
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
                                  a.download = `resolucion_ppp_${user?.codigo_estudiante || 'estudiante'}.pdf`;
                                  document.body.appendChild(a);
                                  a.click();
                                  window.URL.revokeObjectURL(url);
                                  document.body.removeChild(a);
                                  toast.success('Resolución descargada exitosamente');
                                } catch (error) {
                                  console.error('Error al descargar resolución:', error);
                                  toast.error('Error al descargar la resolución');
                                }
                              }}
                              className="w-full px-4 py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-bold rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 shadow-md"
                            >
                              <Download className="w-5 h-5" />
                              Descargar Resolución PDF
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Observaciones del coordinador si fueron rechazados */}
                    {estadoDocumentos === 'rechazado' && practica.documentos_finales_observaciones && (
                      <div className="bg-white border-2 border-red-200 rounded-xl p-4 mt-3">
                        <p className="text-sm font-bold text-red-900 mb-2">Observaciones del Coordinador:</p>
                        <p className="text-sm text-red-800">{practica.documentos_finales_observaciones}</p>
                      </div>
                    )}

                    {/* Botón para reenviar cuando fueron rechazados */}
                    {estadoDocumentos === 'rechazado' && (
                      <button
                        onClick={() => {
                          // Limpiar archivos seleccionados para permitir nuevo envío
                          setArchivosSeleccionados({});
                          toast.info('Ahora puedes seleccionar nuevos documentos para reenviar');
                        }}
                        className="mt-3 w-full px-4 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-bold rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
                      >
                        <Upload className="w-5 h-5" />
                        Preparar Reenvío de Documentos
                      </button>
                    )}
                  </div>
                )}

                {/* Lista de documentos requeridos */}
                <div className="space-y-3">
                  {DOCUMENTOS_REQUERIDOS.map((doc) => {
                    const archivoSeleccionado = archivosSeleccionados[doc.id];
                    const IconComponent = doc.icon;

                    return (
                      <div
                        key={doc.id}
                        className={`border-2 rounded-xl p-4 transition-all ${
                          archivoSeleccionado
                            ? 'border-green-300 bg-green-50'
                            : 'border-gray-200 bg-white hover:border-gray-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                                archivoSeleccionado
                                  ? 'bg-green-200'
                                  : 'bg-gray-100'
                              }`}
                            >
                              <IconComponent
                                className={`w-6 h-6 ${
                                  archivoSeleccionado ? 'text-green-700' : 'text-gray-500'
                                }`}
                              />
                            </div>
                            <div>
                              <p className="font-bold text-gray-900">{doc.nombre}</p>
                              <p className="text-sm text-gray-600">{doc.descripcion}</p>
                              {archivoSeleccionado && (
                                <p className="text-xs text-green-700 font-medium mt-1">
                                  ✓ {archivoSeleccionado.name}
                                </p>
                              )}
                            </div>
                          </div>

                          {puedeSubirDocumentos && (
                            <label className="cursor-pointer">
                              <input
                                type="file"
                                accept=".pdf"
                                className="hidden"
                                onChange={(e) =>
                                  handleArchivoSeleccionado(doc.id, e.target.files?.[0] || null)
                                }
                                disabled={enviando}
                              />
                              <div className="px-4 py-2 bg-[#F8A400] hover:bg-[#F8A400]/90 text-white font-semibold rounded-xl transition-all hover:scale-105 active:scale-95 flex items-center gap-2">
                                <Upload className="w-4 h-4" />
                                <span>{archivoSeleccionado ? 'Cambiar' : 'Subir'}</span>
                              </div>
                            </label>
                          )}

                          {archivoSeleccionado && puedeSubirDocumentos && (
                            <button
                              onClick={() => handleArchivoSeleccionado(doc.id, null)}
                              className="ml-2 p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              disabled={enviando}
                            >
                              <X className="w-5 h-5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Botón de envío */}
                {puedeSubirDocumentos && (
                  <button
                    onClick={() => setMostrarConfirmacion(true)}
                    disabled={
                      Object.keys(archivosSeleccionados).length !== DOCUMENTOS_REQUERIDOS.length || enviando
                    }
                    className={`w-full py-4 rounded-xl font-bold text-lg transition-all flex items-center justify-center gap-3 ${
                      Object.keys(archivosSeleccionados).length === DOCUMENTOS_REQUERIDOS.length && !enviando
                        ? 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98]'
                        : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    {enviando ? (
                      <>
                        <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Enviando...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-6 h-6" />
                        <span>{estadoDocumentos === 'rechazado' ? 'Reenviar Documentos Corregidos' : 'Enviar Documentos para Revisión'}</span>
                      </>
                    )}
                  </button>
                )}

                {!fechaCompletada && estadoDocumentos !== 'rechazado' && (
                  <div className="bg-[#F0F4F9] border-2 border-[#F8A400]/30 rounded-2xl p-6 text-center">
                    <Lock className="w-12 h-12 text-[#F8A400] mx-auto mb-3" />
                    <p className="font-bold text-[#003D76] mb-2">
                      Documentos bloqueados
                    </p>
                    <p className="text-sm text-[#003D76]/80">
                      Los documentos se desbloquearán automáticamente cuando llegues a la fecha de finalización de tu práctica
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Columna derecha - Simulador de fecha */}
          <div className="space-y-6">
            <Card className="border-2 border-[#003D76]/20 shadow-xl sticky top-6 rounded-[32px] overflow-hidden">
              <div className="bg-gradient-to-br from-[#003D76] to-[#003D76]/90 px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                    <Zap className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">Simulador de Fecha</h3>
                    <p className="text-[#F0F4F9] text-xs">Para pruebas del sistema</p>
                  </div>
                </div>
              </div>

              <CardContent className="p-6 space-y-6">
                <div>
                  <label className="block text-sm font-bold text-[#003D76] mb-3">
                    Selecciona una fecha de simulación:
                  </label>
                  <input
                    type="date"
                    value={fechaSimulacion}
                    onChange={handleCambiarFecha}
                    className="w-full px-4 py-3 border-2 border-[#003D76]/20 rounded-2xl focus:border-[#003D76] focus:ring-4 focus:ring-[#003D76]/10 transition-all text-lg font-semibold"
                  />
                </div>

                <div className="bg-[#F0F4F9] border-2 border-[#003D76]/20 rounded-2xl p-4">
                  <p className="text-sm text-[#003D76] mb-2">
                    <span className="font-bold">Fecha actual del sistema:</span>
                  </p>
                  <p className="text-2xl font-bold text-[#003D76]">
                    {fechaSimulacion
                      ? new Date(fechaSimulacion).toLocaleDateString('es-ES', {
                          weekday: 'long',
                          day: '2-digit',
                          month: 'long',
                          year: 'numeric',
                        })
                      : 'No definida'}
                  </p>
                </div>

                <button
                  onClick={irAFechaFin}
                  className="w-full px-4 py-3 bg-gradient-to-r from-[#F8A400] to-[#F8A400]/90 hover:from-[#F8A400]/90 hover:to-[#F8A400] text-white font-bold rounded-2xl transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 shadow-lg"
                >
                  <Sparkles className="w-5 h-5" />
                  <span>Saltar a Fecha de Finalización</span>
                </button>

                {/* Estado de desbloqueo */}
                <div
                  className={`rounded-2xl p-4 border-2 ${
                    fechaCompletada
                      ? 'bg-green-50 border-green-300'
                      : 'bg-[#F0F4F9] border-[#003D76]/20'
                  }`}
                >
                  <div className="flex items-center gap-3 mb-2">
                    {fechaCompletada ? (
                      <Unlock className="w-6 h-6 text-green-600" />
                    ) : (
                      <Lock className="w-6 h-6 text-[#003D76]/60" />
                    )}
                    <p className={`font-bold ${fechaCompletada ? 'text-green-900' : 'text-[#003D76]'}`}>
                      {fechaCompletada ? 'Documentos Desbloqueados' : 'Documentos Bloqueados'}
                    </p>
                  </div>
                  <p className={`text-sm ${fechaCompletada ? 'text-green-700' : 'text-[#003D76]/80'}`}>
                    {fechaCompletada
                      ? 'Puedes subir los documentos de evaluación final'
                      : 'Espera hasta la fecha de finalización'}
                  </p>
                </div>

                <div className="bg-[#F0F4F9] border border-[#003D76]/20 rounded-2xl p-4">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-5 h-5 text-[#003D76] mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-[#003D76]/90">
                      <span className="font-bold">Nota:</span> Este simulador es solo para pruebas. En producción, se usará la fecha real del sistema.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Modal de confirmación moderno */}
        <Dialog open={mostrarConfirmacion} onOpenChange={setMostrarConfirmacion}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center">
                  <AlertCircle className="w-6 h-6 text-white" />
                </div>
                <DialogTitle className="text-2xl">Confirmar Envío de Documentos</DialogTitle>
              </div>
              <DialogDescription className="text-base text-gray-600 pt-2">
                Estás a punto de enviar <span className="font-bold text-gray-900">{DOCUMENTOS_REQUERIDOS.length} documentos</span> para revisión del coordinador.
              </DialogDescription>
            </DialogHeader>

            <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-4 my-4">
              <div className="flex gap-3">
                <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-amber-900 mb-1">Importante</p>
                  <p className="text-sm text-amber-800">
                    Una vez enviados, no podrás modificar los documentos hasta que el coordinador los revise.
                  </p>
                </div>
              </div>
            </div>

            <DialogFooter className="gap-2">
              <button
                onClick={() => setMostrarConfirmacion(false)}
                className="flex-1 px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-xl transition-all"
              >
                Cancelar
              </button>
              <button
                onClick={handleEnviarDocumentos}
                className="flex-1 px-4 py-3 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-bold rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
              >
                <Send className="w-5 h-5" />
                Confirmar Envío
              </button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Toast notifications */}
        <Toaster
          position="top-right"
          expand={true}
          richColors
          closeButton
        />
      </div>
    </DashboardLayout>
  );
}
