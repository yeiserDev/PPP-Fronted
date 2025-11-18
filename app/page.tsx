'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    // Verificar si hay un usuario autenticado
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');

    if (token && userStr) {
      try {
        const user = JSON.parse(userStr);

        // Redirigir según el rol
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
      } catch (error) {
        // Si hay error al parsear, limpiar y redirigir al login
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        router.push('/login');
      }
    } else {
      // No hay usuario autenticado, ir al login
      router.push('/login');
    }
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Redirigiendo...</p>
      </div>
    </div>
  );
}
