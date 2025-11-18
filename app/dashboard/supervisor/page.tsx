'use client';

import DashboardLayout from '@/components/dashboard/DashboardLayout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';

export default function SupervisorDashboard() {
  const menuItems = [
    { icon: 'fas fa-user-graduate', label: 'Mis Estudiantes', href: '/dashboard/supervisor/estudiantes' },
    { icon: 'fas fa-clipboard-check', label: 'Evaluaciones', href: '/dashboard/supervisor/evaluaciones' },
    { icon: 'fas fa-calendar-check', label: 'Asistencias', href: '/dashboard/supervisor/asistencias' },
    { icon: 'fas fa-file-alt', label: 'Reportes', href: '/dashboard/supervisor/reportes' },
  ];

  const quickActions = [
    {
      icon: 'fas fa-clipboard-check',
      label: 'Nueva Evaluación',
      description: 'Evaluar desempeño estudiante',
      href: '/dashboard/supervisor/evaluaciones/nueva',
      color: 'blue' as const,
    },
    {
      icon: 'fas fa-users',
      label: 'Ver Estudiantes',
      description: 'Estudiantes asignados',
      href: '/dashboard/supervisor/estudiantes',
      color: 'green' as const,
    },
    {
      icon: 'fas fa-chart-line',
      label: 'Reportes',
      description: 'Ver reportes de seguimiento',
      href: '/dashboard/supervisor/reportes',
      color: 'purple' as const,
    },
  ];

  return (
    <ProtectedRoute allowedRoles={['supervisor']}>
      <DashboardLayout role="supervisor" menuItems={menuItems} quickActions={quickActions} />
    </ProtectedRoute>
  );
}