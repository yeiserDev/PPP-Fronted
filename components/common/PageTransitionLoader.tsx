'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

export default function PageTransitionLoader() {
  const [isLoading, setIsLoading] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setIsLoading(true);

    // Simular carga con un timeout
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 600);

    return () => clearTimeout(timer);
  }, [pathname]);

  if (!isLoading) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-sm transition-opacity duration-300">
      <div className="relative">
        {/* Círculos animados estilo login */}
        <div className="relative w-20 h-20">
          {/* Círculo exterior rotando */}
          <div className="absolute inset-0 border-4 border-transparent border-t-[#003465] border-r-[#003465] rounded-full animate-spin"></div>

          {/* Círculo medio */}
          <div className="absolute inset-2 border-4 border-transparent border-b-[#f4a301] border-l-[#f4a301] rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1s' }}></div>

          {/* Círculo interior pulsante */}
          <div className="absolute inset-4 bg-gradient-to-br from-[#003465] to-[#f4a301] rounded-full animate-pulse"></div>
        </div>

        {/* Texto de carga */}
        <p className="mt-6 text-sm font-semibold text-white text-center animate-pulse">
          Cargando...
        </p>
      </div>
    </div>
  );
}
