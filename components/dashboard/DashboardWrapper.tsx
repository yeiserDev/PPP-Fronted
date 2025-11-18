'use client';

import React, { useState, useEffect } from 'react';
import DashboardHeader from './DashboardHeader';
import ModernCalendar from './ModernCalendar';
import CurrentTimeClock from './CurrentTimeClock';
import NotificationsPanel from './NotificationsPanel';

interface DashboardWrapperProps {
  role: 'estudiante' | 'coordinador' | 'supervisor' | 'administrador';
  children: React.ReactNode;
}

export default function DashboardWrapper({ role, children }: DashboardWrapperProps) {
  const [userName, setUserName] = useState('Usuario');
  const [userRole, setUserRole] = useState('estudiante');

  useEffect(() => {
    // Obtener datos del usuario desde localStorage
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        setUserName(`${user.nombres} ${user.apellidos}`);
        setUserRole(user.rol);
      } catch (error) {
        console.error('Error al parsear usuario:', error);
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <DashboardHeader 
        userName={userName}
        userRole={userRole}
        onLogout={handleLogout}
      />

      <div className="flex">
        {/* Contenido principal */}
        <main className="flex-1 overflow-auto p-4 md:p-6">
          {children}
        </main>

        {/* Sidebar derecho */}
        <aside className="w-72 bg-white border-l border-gray-200 p-4 flex flex-col space-y-4 overflow-auto">
          {/* Reloj de hora actual */}
          <CurrentTimeClock />

          {/* Calendario */}
          <ModernCalendar />

          {/* Panel de Notificaciones */}
          <NotificationsPanel />
        </aside>
      </div>
    </div>
  );
}
