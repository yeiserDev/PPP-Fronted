'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import DashboardHeader from '@/components/dashboard/DashboardHeader';
import ModernCalendar from '@/components/dashboard/ModernCalendar';
import CurrentTimeClock from '@/components/dashboard/CurrentTimeClock';
import NotificationsPanel from '@/components/dashboard/NotificationsPanel';
import WeatherWidget from '@/components/dashboard/WeatherWidget';
import Link from 'next/link';

interface MenuItem {
  icon: string;
  label: string;
  href: string;
}

interface QuickAction {
  icon: string;
  label: string;
  description: string;
  href: string;
  color: 'blue' | 'green' | 'purple' | 'yellow' | 'red';
}

interface DashboardLayoutProps {
  role: 'estudiante' | 'coordinador' | 'supervisor' | 'administrador';
  menuItems?: MenuItem[];
  quickActions?: QuickAction[];
  children?: React.ReactNode;
  simulatedDate?: Date | string;  // Fecha de simulación para el calendario
}

export default function DashboardLayout({ role, menuItems = [], quickActions = [], children, simulatedDate }: DashboardLayoutProps) {
  const router = useRouter();
  const [userName, setUserName] = useState('');
  const [greeting, setGreeting] = useState('');
  const [currentDate, setCurrentDate] = useState('');
  const [currentTime, setCurrentTime] = useState('');

  useEffect(() => {
    // Obtener datos del usuario desde localStorage
    const user = localStorage.getItem('user');
    if (user) {
      const userData = JSON.parse(user);
      setUserName(`${userData.nombres} ${userData.apellidos}`);
    }

    // Función para actualizar hora y fecha
    const updateDateTime = () => {
      const now = new Date();
      const hour = now.getHours();

      // Determinar saludo según la hora
      if (hour < 12) {
        setGreeting('Buenos días');
      } else if (hour < 19) {
        setGreeting('Buenas tardes');
      } else {
        setGreeting('Buenas noches');
      }

      // Formatear fecha
      const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
      const months = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

      const dayName = days[now.getDay()];
      const day = now.getDate();
      const month = months[now.getMonth()];
      const year = now.getFullYear();

      setCurrentDate(`${dayName}, ${day} de ${month} de ${year}`);

      // Formatear hora
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      setCurrentTime(`${hours}:${minutes}`);
    };

    updateDateTime();
    const interval = setInterval(updateDateTime, 60000); // Actualizar cada minuto

    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  const getRoleName = () => {
    const roleNames = {
      estudiante: 'Estudiante',
      coordinador: 'Coordinador',
      supervisor: 'Supervisor',
      administrador: 'Administrador',
    };
    return roleNames[role];
  };

  const getColorClasses = (color: string) => {
    const colors = {
      blue: 'bg-blue-100 text-blue-600',
      green: 'bg-green-100 text-green-600',
      purple: 'bg-purple-100 text-purple-600',
      yellow: 'bg-yellow-100 text-yellow-600',
      red: 'bg-red-100 text-red-600',
    };
    return colors[color as keyof typeof colors] || colors.blue;
  };

  return (
    <div className="bg-[#f0f4f9] min-h-screen flex flex-col">
      {/* Header */}
      <DashboardHeader
        userName={userName || getRoleName()}
        userRole={getRoleName()}
        onLogout={handleLogout}
      />

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar izquierdo */}
        <nav className="bg-[#003465] text-white w-56 flex-shrink-0 flex flex-col py-6 px-4 text-sm">
          <ul className="space-y-3">
            <li className="flex items-center space-x-2 cursor-pointer select-none hover:bg-white/10 p-2 rounded transition">
              <i className="fas fa-home"></i>
              <span>Panel de {getRoleName()}</span>
              <i className="fas fa-chevron-right ml-auto"></i>
            </li>
            {menuItems.map((item, index) => (
              <li key={index} className="hover:bg-white/10 p-2 rounded transition">
                <Link href={item.href} className="flex items-center space-x-2 w-full">
                  <i className={item.icon}></i>
                  <span>{item.label}</span>
                </Link>
              </li>
            ))}
            <li className="hover:bg-white/10 p-2 rounded transition mt-auto">
              <button onClick={handleLogout} className="flex items-center space-x-2 w-full text-left text-red-300 hover:text-red-100">
                <i className="fas fa-sign-out-alt"></i>
                <span>Cerrar Sesión</span>
              </button>
            </li>
          </ul>
        </nav>

        {/* Contenido principal */}
        <main className="flex-1 overflow-auto p-4 md:p-6 space-y-6">
          {children ? (
            children
          ) : (
            <>
              {/* Mensaje de bienvenida moderno */}
              <section className="bg-gradient-to-r from-[#003465] to-[#004a8f] rounded-2xl p-6 shadow-lg text-white">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold mb-2">
                      {greeting}, {userName.split(' ')[0] || getRoleName()}! 👋
                    </h2>
                    <p className="text-white/90 text-sm mb-3 flex items-center space-x-2">
                      <i className="fas fa-calendar-day"></i>
                      <span>{currentDate}</span>
                      <span className="mx-2">•</span>
                      <i className="fas fa-clock"></i>
                      <span>{currentTime}</span>
                    </p>
                    <p className="text-white/80 text-sm leading-relaxed">
                      Bienvenido al sistema de gestión de Prácticas Pre-Profesionales.
                      {role === 'estudiante' && ' Gestiona tus solicitudes y da seguimiento a tu progreso. 🚀'}
                      {role === 'coordinador' && ' Revisa y aprueba las solicitudes de prácticas. 📋'}
                      {role === 'supervisor' && ' Supervisa el avance de las prácticas asignadas. 👨‍🏫'}
                      {role === 'administrador' && ' Administra el sistema y gestiona usuarios. ⚙️'}
                    </p>
                  </div>
                  <div className="hidden md:flex items-center justify-center w-20 h-20 bg-white/10 rounded-full backdrop-blur-sm">
                    <i className="fas fa-user-graduate text-3xl text-white/90"></i>
                  </div>
                </div>
              </section>

              {/* Sección de avance de prácticas */}
              <section className="bg-white rounded-2xl p-6 shadow-lg">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-[#003465] rounded-lg flex items-center justify-center">
                      <i className="fas fa-briefcase text-white"></i>
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-gray-800">
                        {role === 'estudiante' && 'Avance de Prácticas Pre-Profesionales'}
                        {role === 'coordinador' && 'Solicitudes Pendientes de Aprobación'}
                        {role === 'supervisor' && 'Prácticas Bajo Supervisión'}
                        {role === 'administrador' && 'Resumen del Sistema'}
                      </h3>
                      <p className="text-xs text-gray-500">Última actualización: hoy</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      aria-label="Previous page"
                      className="p-2 hover:bg-gray-100 rounded-lg transition"
                    >
                      <i className="fas fa-chevron-left text-gray-400"></i>
                    </button>
                    <span className="text-sm text-gray-600 font-medium">0 / 0</span>
                    <button
                      aria-label="Next page"
                      className="p-2 hover:bg-gray-100 rounded-lg transition"
                    >
                      <i className="fas fa-chevron-right text-gray-400"></i>
                    </button>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-xl p-8">
                  <div className="flex flex-col items-center justify-center py-12">
                    <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mb-4 shadow-sm">
                      <i className="fas fa-clipboard-list text-gray-300 text-4xl"></i>
                    </div>
                    <p className="text-center font-bold text-base text-gray-700 mb-2">
                      No hay registros disponibles
                    </p>
                    <p className="text-center text-sm text-gray-500 max-w-md">
                      {role === 'estudiante' && 'Comienza registrando una solicitud de práctica para ver tu progreso aquí'}
                      {role === 'coordinador' && 'Las solicitudes pendientes de aprobación aparecerán aquí'}
                      {role === 'supervisor' && 'Las prácticas que supervises aparecerán aquí'}
                      {role === 'administrador' && 'Las estadísticas del sistema aparecerán aquí'}
                    </p>
                  </div>
                </div>
              </section>

              {/* Sección de acciones rápidas */}
              {quickActions.length > 0 && (
                <section className="bg-white rounded-2xl p-6 shadow-lg">
                  <div className="flex items-center space-x-2 mb-4">
                    <div className="w-8 h-8 bg-[#003465] rounded-lg flex items-center justify-center">
                      <i className="fas fa-bolt text-white text-sm"></i>
                    </div>
                    <h3 className="font-bold text-base text-gray-800">Acciones Rápidas</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {quickActions.map((action, index) => (
                      <Link
                        key={index}
                        href={action.href}
                        className="group flex items-start space-x-3 p-4 border-2 border-gray-100 rounded-xl hover:border-[#003465] hover:shadow-md transition-all cursor-pointer"
                      >
                        <div className={`${getColorClasses(action.color)} p-3 rounded-lg group-hover:scale-110 transition-transform`}>
                          <i className={`${action.icon} text-lg`}></i>
                        </div>
                        <div>
                          <p className="font-bold text-sm text-gray-800 mb-1">{action.label}</p>
                          <p className="text-xs text-gray-500">{action.description}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </main>

        {/* Sidebar derecho */}
        <aside className="w-72 bg-white border-l border-gray-200 p-4 flex flex-col space-y-4 overflow-auto">
          {/* Reloj de hora actual */}
          <CurrentTimeClock />

          {/* Calendario */}
          <ModernCalendar selectedDate={simulatedDate} />

          {/* Panel de Notificaciones - Para todos los roles */}
          <NotificationsPanel />
        </aside>
      </div>
    </div>
  );
}
