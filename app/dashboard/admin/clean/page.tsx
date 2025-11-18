'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import { Trash2, AlertTriangle, CheckCircle } from 'lucide-react';
import type { Solicitud } from '@/types/solicitud';

export default function AdminCleanPage() {
  const router = useRouter();
  const [solicitudes, setSolicitudes] = useState<Solicitud[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [deletedCount, setDeletedCount] = useState(0);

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

  const limpiarTodasLasSolicitudes = async () => {
    if (!confirm(`¿Estás seguro de que deseas eliminar TODAS las ${solicitudes.length} solicitudes PERMANENTEMENTE? Esta acción NO se puede deshacer.`)) {
      return;
    }

    if (!confirm('⚠️ ÚLTIMA ADVERTENCIA: Esto eliminará PERMANENTEMENTE todas las solicitudes de la base de datos. ¿Continuar?')) {
      return;
    }

    try {
      setDeleting(true);
      setDeletedCount(0);

      for (const solicitud of solicitudes) {
        try {
          await apiClient.delete(`/api/solicitudes/${solicitud._id}/hard`);
          setDeletedCount(prev => prev + 1);
        } catch (error: any) {
          console.error(`Error al eliminar solicitud ${solicitud._id}:`, error.message);
        }
      }

      alert(`✅ ${deletedCount} solicitudes eliminadas exitosamente`);
      cargarSolicitudes();
    } catch (error: any) {
      console.error('Error al limpiar solicitudes:', error.message);
      alert('Error al limpiar solicitudes: ' + error.message);
    } finally {
      setDeleting(false);
    }
  };

  const menuItems = [
    { icon: 'fas fa-users', label: 'Usuarios', href: '/dashboard/admin/users' },
    { icon: 'fas fa-building', label: 'Empresas', href: '/dashboard/admin/empresas' },
    { icon: 'fas fa-trash', label: 'Limpiar DB', href: '/dashboard/admin/clean' },
  ];

  if (loading) {
    return (
      <DashboardLayout role="administrador" menuItems={menuItems}>
        <div className="flex justify-center items-center h-64">
          <LoadingSpinner size="lg" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="administrador" menuItems={menuItems}>
      <div className="space-y-6">
        {/* Header */}
        <div className="relative overflow-hidden rounded-3xl shadow-2xl">
          <div className="absolute inset-0 bg-gradient-to-br from-red-600 via-red-700 to-red-800"></div>
          <div className="relative p-8 md:p-12">
            <div className="flex items-center space-x-4 mb-4">
              <div className="w-16 h-16 bg-white/20 backdrop-blur-md border border-white/20 rounded-2xl flex items-center justify-center">
                <AlertTriangle className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-black text-white tracking-tight">Limpiar Base de Datos</h1>
                <p className="text-red-100 text-lg">Panel de administración - Solo para pruebas</p>
              </div>
            </div>
          </div>
        </div>

        {/* Warning Card */}
        <Card className="border-4 border-red-500 shadow-xl">
          <CardHeader className="bg-red-50">
            <CardTitle className="text-red-800 flex items-center text-xl">
              <AlertTriangle className="w-6 h-6 mr-2" />
              ⚠️ ADVERTENCIA - ZONA DE PELIGRO
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="bg-red-100 border-2 border-red-300 rounded-xl p-4">
                <p className="text-red-900 font-bold text-lg mb-2">
                  Esta acción eliminará PERMANENTEMENTE todas las solicitudes
                </p>
                <ul className="list-disc list-inside text-red-800 space-y-1">
                  <li>NO se puede deshacer</li>
                  <li>Elimina TODOS los registros de la base de datos</li>
                  <li>Solo para entornos de desarrollo/pruebas</li>
                  <li>NUNCA usar en producción</li>
                </ul>
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                <div>
                  <p className="text-2xl font-black text-gray-900">{solicitudes.length}</p>
                  <p className="text-sm font-semibold text-gray-600">Solicitudes en base de datos</p>
                </div>
                {deletedCount > 0 && (
                  <div className="flex items-center space-x-2 text-green-600">
                    <CheckCircle className="w-5 h-5" />
                    <span className="font-bold">{deletedCount} eliminadas</span>
                  </div>
                )}
              </div>

              <button
                onClick={limpiarTodasLasSolicitudes}
                disabled={deleting || solicitudes.length === 0}
                className="w-full px-8 py-4 bg-red-600 hover:bg-red-700 text-white font-black rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-3 text-lg shadow-lg"
              >
                {deleting ? (
                  <>
                    <LoadingSpinner size="sm" />
                    <span>Eliminando... ({deletedCount}/{solicitudes.length})</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-6 h-6" />
                    <span>ELIMINAR TODAS LAS SOLICITUDES</span>
                  </>
                )}
              </button>

              {solicitudes.length === 0 && (
                <div className="text-center py-8">
                  <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                  <p className="text-xl font-bold text-gray-900">Base de datos limpia</p>
                  <p className="text-gray-600">No hay solicitudes para eliminar</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
