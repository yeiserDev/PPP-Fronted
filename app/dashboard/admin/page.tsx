'use client';

import DashboardLayout from '@/components/dashboard/DashboardLayout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';

export default function AdminDashboard() {
  const menuItems = [
    { icon: 'fas fa-users', label: 'Usuarios', href: '/dashboard/admin/usuarios' },
    { icon: 'fas fa-building', label: 'Empresas', href: '/dashboard/admin/empresas' },
    { icon: 'fas fa-file-alt', label: 'Solicitudes', href: '/dashboard/admin/solicitudes' },
    { icon: 'fas fa-briefcase', label: 'Prácticas', href: '/dashboard/admin/practicas' },
    { icon: 'fas fa-chart-bar', label: 'Reportes', href: '/dashboard/admin/reportes' },
    { icon: 'fas fa-cog', label: 'Configuración', href: '/dashboard/admin/configuracion' },
  ];

  const quickActions = [
    {
      icon: 'fas fa-user-plus',
      label: 'Nuevo Usuario',
      description: 'Crear usuario del sistema',
      href: '/dashboard/admin/usuarios/nuevo',
      color: 'blue' as const,
    },
    {
      icon: 'fas fa-chart-line',
      label: 'Estadísticas',
      description: 'Ver reportes generales',
      href: '/dashboard/admin/reportes',
      color: 'green' as const,
    },
    {
      icon: 'fas fa-cog',
      label: 'Configuración',
      description: 'Ajustes del sistema',
      href: '/dashboard/admin/configuracion',
      color: 'red' as const,
    },
  ];

  return (
    <ProtectedRoute allowedRoles={['administrador']}>
      <DashboardLayout role="administrador" menuItems={menuItems} quickActions={quickActions} />
    </ProtectedRoute>
  );
}