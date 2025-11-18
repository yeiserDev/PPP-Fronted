'use client';

import { useState, useEffect } from 'react';

export default function CurrentTimeClock() {
  const [currentTime, setCurrentTime] = useState({
    hours: '00',
    minutes: '00',
    seconds: '00',
    date: '',
  });

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();

      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const seconds = String(now.getSeconds()).padStart(2, '0');

      // Formatear fecha
      const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
      const months = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

      const dayName = days[now.getDay()];
      const day = now.getDate();
      const month = months[now.getMonth()];
      const year = now.getFullYear();

      setCurrentTime({
        hours,
        minutes,
        seconds,
        date: `${dayName}, ${day} de ${month} ${year}`,
      });
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);

    return () => clearInterval(interval);
  }, []);

  // Componente de carta individual (flip card)
  const TimeCard = ({ value, label }: { value: string; label: string }) => (
    <div className="flex flex-col items-center">
      {/* Carta plana sin línea */}
      <div className="bg-white rounded-lg overflow-hidden w-16 h-20 flex items-center justify-center border border-gray-200 mb-2">
        <span className="text-4xl font-bold text-[#003465]">
          {value}
        </span>
      </div>

      {/* Label */}
      <span className="text-xs font-medium text-gray-600 uppercase tracking-wider">
        {label}
      </span>
    </div>
  );

  return (
    <div className="rounded-xl p-6 shadow-sm border border-gray-200">
      {/* Header */}

      {/* Cartas de tiempo (flip cards) */}
      <div className="flex items-start justify-center space-x-1 mb-1">
        <TimeCard value={currentTime.hours} label="" />

        {/* Separador de dos puntos */}
        <div className="text-3xl font-bold text-[#003465] pt-6 animate-pulse">:</div>

        <TimeCard value={currentTime.minutes} label="" />

        {/* Separador de dos puntos */}
        <div className="text-3xl font-bold text-[#003465] pt-6 animate-pulse">:</div>

        <TimeCard value={currentTime.seconds} label="" />
      </div>

      {/* Fecha - sin borde superior */}
     <div className="text-center pt-2">
        <p className="text-xs text-gray-600 font-medium flex items-center justify-center space-x-2">
          <i className="far fa-calendar-alt text-[#003465]"></i>
          <span>{currentTime.date}</span>
        </p>
      </div>

    </div>
  );
}
