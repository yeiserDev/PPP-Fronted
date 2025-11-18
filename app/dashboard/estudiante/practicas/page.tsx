'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { apiClient } from '@/lib/api';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Briefcase,
  Calendar,
  Clock,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Building2,
  FileText,
  TrendingUp,
} from 'lucide-react';
import type { Practica } from '@/types/practica';

export default function MisPracticasPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [practicas, setPracticas] = useState<Practica[]>([]);

  useEffect(() => {
    const cargarPracticas = async () => {
      const userId = user?.id || user?._id;
      if (!userId) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        console.log('🔍 Cargando prácticas activas para estudiante:', userId);
        // Solo buscar prácticas activas
        const response = await apiClient.get(`/api/practicas?estudiante_id=${userId}&estado=activa`) as any;

        if (response.success) {
          console.log(`✅ ${response.data.length} práctica(s) activa(s) encontrada(s)`);

          // Si no tiene prácticas activas, redirigir al dashboard
          if (response.data.length === 0) {
            console.log('⚠️ No tiene prácticas activas, redirigiendo al dashboard...');
            router.push('/dashboard/estudiante');
            return;
          }

          setPracticas(response.data);
        }
      } catch (error: any) {
        console.error('❌ Error al cargar prácticas:', error.message);
        router.push('/dashboard/estudiante');
      } finally {
        setLoading(false);
      }
    };

    cargarPracticas();
  }, [user?.id, user?._id, router]);

  const calcularProgreso = (practica: Practica) => {
    const total = practica.horas_totales_requeridas || 240;
    const acumuladas = practica.horas_acumuladas || 0;
    return Math.min((acumuladas / total) * 100, 100);
  };

  const getEstadoColor = (estado: string) => {
    switch (estado) {
      case 'activa':
      case 'EN_PROCESO':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'finalizada':
      case 'FINALIZADA':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'suspendida':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'cancelada':
      case 'CANCELADA':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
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

  return (
    <DashboardLayout role="estudiante" menuItems={menuItems}>
      <div className="max-w-7xl mx-auto space-y-8 pb-12">
        {/* Header Mejorado - Colores Corporativos */}
        <div className="relative overflow-hidden bg-gradient-to-br from-[#003D76] to-[#003D76]/90 rounded-[32px] p-8 shadow-2xl">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-72 h-72 bg-[#F8A400]/10 rounded-full blur-3xl" />

          <div className="relative z-10 flex items-center justify-between">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-16 h-16 bg-white/20 backdrop-blur-lg rounded-2xl flex items-center justify-center border border-white/30 shadow-xl">
                  <Briefcase className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-4xl font-bold text-white tracking-tight">
                    Mis Prácticas Pre-Profesionales
                  </h1>
                  <p className="text-[#F0F4F9] text-lg mt-1">
                    Gestiona y monitorea el progreso de tus prácticas
                  </p>
                </div>
              </div>
            </div>

            {practicas.length > 0 && (
              <div className="hidden lg:flex items-center gap-6">
                <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl px-6 py-4 text-center">
                  <p className="text-[#F0F4F9] text-sm font-medium mb-1">Prácticas Activas</p>
                  <p className="text-4xl font-bold text-white">{practicas.length}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Lista de Prácticas */}
        {practicas.length === 0 ? (
          <Card className="border-2 border-dashed border-gray-300">
            <CardContent className="py-16 text-center">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Briefcase className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                No tienes prácticas registradas
              </h3>
              <p className="text-gray-500 mb-6">
                Cuando una de tus solicitudes sea aprobada, aparecerá aquí como práctica activa
              </p>
              <button
                onClick={() => router.push('/dashboard/estudiante/solicitudes/nueva')}
                className="px-6 py-3 bg-[#F8A400] hover:bg-[#F8A400]/90 text-white font-semibold rounded-xl transition-colors shadow-lg"
              >
                Crear Nueva Solicitud
              </button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6">
            {practicas.map((practica) => {
              const progreso = calcularProgreso(practica);
              const empresa = typeof practica.empresa === 'object' ? practica.empresa : null;

              return (
                <Card key={practica._id} className="border-2 border-gray-100 shadow-lg hover:shadow-xl transition-shadow rounded-[32px]">
                  <CardHeader className="bg-gradient-to-r from-[#003D76] to-[#003D76]/90 text-white rounded-t-[30px]">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                          <Briefcase className="w-7 h-7 text-white" />
                        </div>
                        <div>
                          <CardTitle className="text-2xl font-bold text-white mb-1">
                            {empresa?.razon_social || 'Empresa'}
                          </CardTitle>
                          <CardDescription className="text-[#F0F4F9] text-sm">
                            RUC: {empresa?.ruc || 'N/A'}
                          </CardDescription>
                        </div>
                      </div>
                      <span className={`px-4 py-2 rounded-full text-sm font-bold border-2 ${getEstadoColor(practica.estado)}`}>
                        {practica.estado.toUpperCase()}
                      </span>
                    </div>
                  </CardHeader>

                  <CardContent className="pt-6 space-y-6">
                    {/* Progreso de Horas */}
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <Clock className="w-5 h-5 text-[#003D76]" />
                          <span className="font-semibold text-gray-900">Progreso de Horas</span>
                        </div>
                        <span className="text-sm font-bold text-gray-700">
                          {practica.horas_acumuladas || 0} / {practica.horas_totales_requeridas || 240} horas
                        </span>
                      </div>
                      <div className="w-full bg-[#F0F4F9] rounded-full h-3 overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-[#F8A400] to-[#F8A400]/80 h-full transition-all duration-500 rounded-full"
                          style={{ width: `${progreso}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-xs text-gray-500">0%</span>
                        <span className="text-sm font-bold text-[#F8A400]">{progreso.toFixed(1)}%</span>
                        <span className="text-xs text-gray-500">100%</span>
                      </div>
                    </div>

                    {/* Información de Fechas */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-[#F0F4F9] border-2 border-[#003D76]/20 rounded-2xl p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <Calendar className="w-4 h-4 text-[#003D76]" />
                          <span className="text-xs font-semibold text-[#003D76]">FECHA INICIO</span>
                        </div>
                        <p className="text-lg font-bold text-[#003D76]">
                          {new Date(practica.fecha_inicio).toLocaleDateString('es-ES', {
                            day: '2-digit',
                            month: 'long',
                            year: 'numeric',
                          })}
                        </p>
                      </div>

                      <div className="bg-[#F0F4F9] border-2 border-[#F8A400]/30 rounded-2xl p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <Calendar className="w-4 h-4 text-[#F8A400]" />
                          <span className="text-xs font-semibold text-[#F8A400]">FECHA FIN</span>
                        </div>
                        <p className="text-lg font-bold text-[#F8A400]">
                          {new Date(practica.fecha_fin).toLocaleDateString('es-ES', {
                            day: '2-digit',
                            month: 'long',
                            year: 'numeric',
                          })}
                        </p>
                      </div>
                    </div>

                    {/* Acciones */}
                    <div className="flex gap-3 pt-4 border-t border-gray-200">
                      <button
                        onClick={() => router.push(`/dashboard/estudiante/practicas/${practica._id}`)}
                        className="flex-1 px-6 py-3.5 bg-gradient-to-r from-[#F8A400] to-[#F8A400]/90 hover:from-[#F8A400]/90 hover:to-[#F8A400] text-white font-semibold rounded-2xl transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 shadow-lg"
                      >
                        <span>Ver Detalles</span>
                        <ArrowRight className="w-5 h-5" />
                      </button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
