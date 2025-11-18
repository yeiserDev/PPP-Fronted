'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[];
}

export default function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuth = () => {
      // Verificar si hay token
      const token = localStorage.getItem('token');
      const userStr = localStorage.getItem('user');

      if (!token || !userStr) {
        // No hay sesión, redirigir al login
        router.push('/login');
        return;
      }

      try {
        const user = JSON.parse(userStr);

        // Si se especificaron roles permitidos, verificar el rol del usuario
        if (allowedRoles && allowedRoles.length > 0) {
          if (!allowedRoles.includes(user.rol)) {
            // Usuario no tiene permiso para esta ruta
            console.warn(`Usuario con rol ${user.rol} intentó acceder a ruta no autorizada`);

            // Redirigir al dashboard correcto según su rol
            switch (user.rol) {
              case 'estudiante':
                router.push('/dashboard/estudiante');
                break;
              case 'coordinador':
                router.push('/dashboard/coordinador');
                break;
              case 'supervisor':
                router.push('/dashboard/supervisor');
                break;
              case 'administrador':
                router.push('/dashboard/admin');
                break;
              default:
                router.push('/login');
            }
            return;
          }
        }

        // Usuario autorizado
        setIsAuthorized(true);
      } catch (error) {
        console.error('Error al verificar autenticación:', error);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        router.push('/login');
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, [router, pathname, allowedRoles]);

  // Mostrar loading mientras se verifica
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#003465]"></div>
          <p className="mt-4 text-gray-600 font-medium">Verificando acceso...</p>
        </div>
      </div>
    );
  }

  // Si no está autorizado, no renderizar nada (la redirección ya se hizo)
  if (!isAuthorized) {
    return null;
  }

  // Usuario autorizado, mostrar el contenido
  return <>{children}</>;
}
