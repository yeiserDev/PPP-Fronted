'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { apiClient } from '@/lib/api';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  FileCheck,
  Calendar,
  Building2,
  User,
  Eye,
  CheckCircle2,
  XCircle,
  Clock,
  Download,
  AlertCircle,
  Sparkles,
  MessageSquare,
  ArrowLeft,
  ThumbsUp,
  ThumbsDown,
  FileText,
} from 'lucide-react';
import type { Practica } from '@/types/practica';

const DOCUMENTOS_NOMBRES = {
  'PLAN_TRABAJO': 'Plan de Trabajo',
  'INFORME_PARCIAL': 'Informe Parcial',
  'INFORME_FINAL': 'Informe Final',
  'CERTIFICADO': 'Certificado/Constancia de Empresa',
};

export default function DocumentosFinalesPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [practicas, setPracticas] = useState<Practica[]>([]);
  const [practicaSeleccionada, setPracticaSeleccionada] = useState<Practica | null>(null);
  const [mostrarModalRevision, setMostrarModalRevision] = useState(false);
  const [observaciones, setObservaciones] = useState('');
  const [procesando, setProcesando] = useState(false);

  useEffect(() => {
    cargarPracticasPendientes();
  }, []);

  const cargarPracticasPendientes = async () => {
    try {
      setLoading(true);
      console.log('🔍 Cargando prácticas con documentos pendientes...');

      const response = await apiClient.get('/api/practicas/documentos-pendientes/revision') as any;

      if (response.success) {
        console.log(`✅ ${response.data.length} práctica(s) pendiente(s)`);
        setPracticas(response.data);
      }
    } catch (error: any) {
      console.error('❌ Error al cargar prácticas:', error.message);
      alert(`Error al cargar datos: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const abrirModalRevision = (practica: Practica) => {
    setPracticaSeleccionada(practica);
    setObservaciones('');
    setMostrarModalRevision(true);
  };

  const cerrarModal = () => {
    setMostrarModalRevision(false);
    setPracticaSeleccionada(null);
    setObservaciones('');
  };

  const descargarDocumento = async (practicaId: string, documentoIndex: number, nombreArchivo: string) => {
    try {
      console.log(`📥 Descargando documento: ${nombreArchivo}`);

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

      // Convertir respuesta a blob
      const blob = await response.blob();

      // Crear URL temporal y descargar
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = nombreArchivo || 'documento.pdf';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      console.log('✅ Documento descargado exitosamente');
    } catch (error: any) {
      console.error('❌ Error al descargar documento:', error);
      alert(`Error al descargar el documento: ${error.message}`);
    }
  };

  const handleValidar = async (aprobado: boolean) => {
    if (!practicaSeleccionada) return;

    // Si rechaza, exigir observaciones
    if (!aprobado && !observaciones.trim()) {
      alert('⚠️ Debes proporcionar observaciones al rechazar documentos');
      return;
    }

    setProcesando(true);

    try {
      console.log(`${aprobado ? '✅ Aprobando' : '❌ Rechazando'} documentos de práctica:`, practicaSeleccionada._id);

      const response = await apiClient.post(
        `/api/practicas/${practicaSeleccionada._id}/validar-documentos`,
        {
          aprobado,
          observaciones: observaciones.trim() || undefined
        }
      ) as any;

      if (response.success) {
        alert(
          aprobado
            ? '✅ Documentos aprobados exitosamente!\n\nSe ha generado la resolución y el estudiante ha sido notificado.'
            : '❌ Documentos rechazados.\n\nEl estudiante ha sido notificado y podrá volver a enviar los documentos corregidos.'
        );

        cerrarModal();
        cargarPracticasPendientes();
      }
    } catch (error: any) {
      console.error('❌ Error al validar documentos:', error.message);
      alert(`Error: ${error.message}`);
    } finally {
      setProcesando(false);
    }
  };

  const menuItems = [
    { icon: 'fas fa-home', label: 'Dashboard', href: '/dashboard/coordinador' },
    { icon: 'fas fa-check-circle', label: 'Validar Solicitudes', href: '/dashboard/coordinador/validaciones' },
    { icon: 'fas fa-file-check', label: 'Documentos Finales', href: '/dashboard/coordinador/documentos-finales' },
  ];

  if (loading) {
    return (
      <DashboardLayout role="coordinador" menuItems={menuItems}>
        <div className="flex items-center justify-center h-96">
          <LoadingSpinner />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="coordinador" menuItems={menuItems}>
      <div className="max-w-7xl mx-auto space-y-8 pb-12">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-4xl font-bold text-gray-900 tracking-tight">
            Revisión de Documentos Finales
          </h1>
          <p className="text-gray-600 text-lg">
            Aprueba o rechaza los documentos de evaluación enviados por los estudiantes
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border-2 border-[#F8A400]/30 bg-[#F0F4F9] shadow-md rounded-2xl">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-[#F8A400] uppercase tracking-wide">
                    Pendientes de Revisión
                  </p>
                  <p className="text-4xl font-black text-[#003D76] mt-2">
                    {practicas.length}
                  </p>
                </div>
                <div className="w-14 h-14 bg-gradient-to-br from-[#F8A400] to-[#F8A400]/80 rounded-2xl flex items-center justify-center shadow-lg">
                  <Clock className="w-7 h-7 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-[#003D76]/20 bg-[#F0F4F9] shadow-md rounded-2xl">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-[#003D76] uppercase tracking-wide">
                    Documentos por Revisar
                  </p>
                  <p className="text-4xl font-black text-[#003D76] mt-2">
                    {practicas.length * 5}
                  </p>
                </div>
                <div className="w-14 h-14 bg-gradient-to-br from-[#003D76] to-[#003D76]/90 rounded-2xl flex items-center justify-center shadow-lg">
                  <FileCheck className="w-7 h-7 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-green-200 bg-[#F0F4F9] shadow-md rounded-2xl">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-green-700 uppercase tracking-wide">
                    Estudiantes
                  </p>
                  <p className="text-4xl font-black text-green-900 mt-2">
                    {practicas.length}
                  </p>
                </div>
                <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center shadow-lg">
                  <User className="w-7 h-7 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Lista de Prácticas Pendientes */}
        {practicas.length === 0 ? (
          <Card className="border-2 border-dashed border-gray-300">
            <CardContent className="py-16 text-center">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FileCheck className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                No hay documentos pendientes de revisión
              </h3>
              <p className="text-gray-500">
                Cuando un estudiante complete su práctica y envíe sus documentos, aparecerán aquí
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6">
            {practicas.map((practica) => {
              const estudiante = typeof practica.estudiante === 'object' ? practica.estudiante : null;
              const empresa = typeof practica.empresa === 'object' ? practica.empresa : null;

              return (
                <Card key={practica._id} className="border-2 border-gray-200 shadow-lg hover:shadow-xl transition-shadow rounded-[24px] overflow-hidden">
                  <CardHeader className="bg-gradient-to-r from-[#003D76] to-[#003D76]/90 text-white">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                          <User className="w-7 h-7 text-white" />
                        </div>
                        <div>
                          <CardTitle className="text-2xl font-bold text-white mb-1">
                            {estudiante?.nombres} {estudiante?.apellidos}
                          </CardTitle>
                          <CardDescription className="text-blue-100 text-sm">
                            {estudiante?.codigo_estudiante} • {estudiante?.email}
                          </CardDescription>
                        </div>
                      </div>
                      <span className="px-4 py-2 bg-amber-500 rounded-full text-sm font-bold text-white border-2 border-white/30">
                        PENDIENTE
                      </span>
                    </div>
                  </CardHeader>

                  <CardContent className="pt-6 space-y-6">
                    {/* Información de la Empresa y Fechas */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <Building2 className="w-4 h-4 text-blue-600" />
                          <span className="text-xs font-semibold text-blue-900 uppercase">Empresa</span>
                        </div>
                        <p className="text-lg font-bold text-blue-900">
                          {empresa?.razon_social || 'N/A'}
                        </p>
                        <p className="text-xs text-blue-700 mt-1">RUC: {empresa?.ruc || 'N/A'}</p>
                      </div>

                      <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <Calendar className="w-4 h-4 text-green-600" />
                          <span className="text-xs font-semibold text-green-900 uppercase">Fecha de Envío</span>
                        </div>
                        <p className="text-lg font-bold text-green-900">
                          {practica.fecha_envio_documentos
                            ? new Date(practica.fecha_envio_documentos).toLocaleDateString('es-ES', {
                                day: '2-digit',
                                month: 'long',
                                year: 'numeric',
                              })
                            : 'N/A'}
                        </p>
                      </div>
                    </div>

                    {/* Documentos Enviados */}
                    <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
                      <div className="flex items-center gap-2 mb-3">
                        <FileCheck className="w-5 h-5 text-[#003465]" />
                        <span className="font-semibold text-gray-900">Documentos Enviados</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {practica.documentos_finales && practica.documentos_finales.map((doc: any, index: number) => (
                          <div key={index} className="flex items-center gap-2 text-sm text-gray-700 bg-white p-2 rounded-lg border border-gray-200">
                            <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0" />
                            <span className="truncate">{DOCUMENTOS_NOMBRES[doc.tipo as keyof typeof DOCUMENTOS_NOMBRES] || doc.tipo}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Botón de Revisión */}
                    <button
                      onClick={() => abrirModalRevision(practica)}
                      className="w-full px-6 py-4 bg-gradient-to-r from-[#F8A400] to-[#F8A400]/90 hover:from-[#F8A400]/90 hover:to-[#F8A400] text-white font-bold text-lg rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-3 shadow-lg"
                    >
                      <Eye className="w-6 h-6" />
                      <span>Revisar Documentos</span>
                    </button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal de Revisión */}
      {mostrarModalRevision && practicaSeleccionada && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            {/* Header del Modal */}
            <div className="bg-gradient-to-r from-[#003D76] to-[#003D76]/90 text-white p-6 rounded-t-2xl sticky top-0 z-10">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                    <FileCheck className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-white">
                      Revisión de Documentos Finales
                    </h3>
                    <p className="text-blue-100 text-sm mt-1">
                      {(typeof practicaSeleccionada.estudiante === 'object' ? practicaSeleccionada.estudiante.nombres : '') + ' ' +
                       (typeof practicaSeleccionada.estudiante === 'object' ? practicaSeleccionada.estudiante.apellidos : '')}
                    </p>
                  </div>
                </div>
                <button
                  onClick={cerrarModal}
                  className="w-10 h-10 bg-white/20 hover:bg-white/30 rounded-lg flex items-center justify-center transition-colors"
                >
                  <ArrowLeft className="w-5 h-5 text-white" />
                </button>
              </div>
            </div>

            {/* Contenido del Modal */}
            <div className="p-6 space-y-6">
              {/* Información de la Práctica */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                  <p className="text-xs font-semibold text-blue-700 uppercase mb-1">Empresa</p>
                  <p className="text-sm font-bold text-blue-900">
                    {typeof practicaSeleccionada.empresa === 'object' ? practicaSeleccionada.empresa.razon_social : 'N/A'}
                  </p>
                </div>
                <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                  <p className="text-xs font-semibold text-green-700 uppercase mb-1">Fecha Envío</p>
                  <p className="text-sm font-bold text-green-900">
                    {practicaSeleccionada.fecha_envio_documentos
                      ? new Date(practicaSeleccionada.fecha_envio_documentos).toLocaleDateString('es-ES')
                      : 'N/A'}
                  </p>
                </div>
              </div>

              {/* Lista de Documentos */}
              <div>
                <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-[#003465]" />
                  Documentos Enviados (5)
                </h4>
                <div className="space-y-3">
                  {practicaSeleccionada.documentos_finales && practicaSeleccionada.documentos_finales.map((doc: any, index: number) => (
                    <div key={index} className="bg-[#F0F4F9] border-2 border-[#003D76]/20 rounded-2xl p-4 flex items-center justify-between hover:border-[#F8A400]/40 transition-all">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-[#003D76] rounded-xl flex items-center justify-center shadow-sm">
                          <FileCheck className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">
                            {DOCUMENTOS_NOMBRES[doc.tipo as keyof typeof DOCUMENTOS_NOMBRES] || doc.tipo}
                          </p>
                          <p className="text-xs text-gray-500 mt-0.5">
                            {doc.nombre_original || 'Archivo PDF'}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => descargarDocumento(
                          practicaSeleccionada._id,
                          index,
                          doc.nombre_original || `${DOCUMENTOS_NOMBRES[doc.tipo as keyof typeof DOCUMENTOS_NOMBRES]}.pdf`
                        )}
                        className="px-4 py-2 bg-[#F8A400] hover:bg-[#F8A400]/90 text-white rounded-lg text-sm font-semibold transition-all hover:scale-105 flex items-center gap-2 shadow-sm"
                      >
                        <Download className="w-4 h-4" />
                        <span>Descargar</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Campo de Observaciones */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Observaciones {!observaciones.trim() && <span className="text-gray-400">(Opcional si apruebas, Requerido si rechazas)</span>}
                </label>
                <textarea
                  value={observaciones}
                  onChange={(e) => setObservaciones(e.target.value)}
                  rows={4}
                  placeholder="Escribe tus observaciones aquí..."
                  className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl focus:border-[#003465] focus:ring-4 focus:ring-[#003465]/10 transition-all outline-none text-gray-900 resize-none"
                />
              </div>

              {/* Botones de Acción */}
              <div className="flex gap-4 pt-4 border-t-2 border-gray-200">
                <button
                  onClick={() => handleValidar(false)}
                  disabled={procesando}
                  className="flex-1 px-6 py-4 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-bold text-lg rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-3 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {procesando ? (
                    <LoadingSpinner />
                  ) : (
                    <>
                      <ThumbsDown className="w-6 h-6" />
                      <span>Rechazar Documentos</span>
                    </>
                  )}
                </button>

                <button
                  onClick={() => handleValidar(true)}
                  disabled={procesando}
                  className="flex-1 px-6 py-4 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-bold text-lg rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-3 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {procesando ? (
                    <LoadingSpinner />
                  ) : (
                    <>
                      <ThumbsUp className="w-6 h-6" />
                      <span>Aprobar y Generar Resolución</span>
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
