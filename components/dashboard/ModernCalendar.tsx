'use client';

import { useState, useEffect } from 'react';

interface ModernCalendarProps {
  selectedDate?: Date | string;  // Fecha externa para sincronizar
  onChange?: (date: Date) => void;  // Callback cuando cambia la fecha
}

export default function ModernCalendar({ selectedDate, onChange }: ModernCalendarProps = {}) {
  const [currentDate, setCurrentDate] = useState(new Date());

  // Sincronizar con fecha externa
  useEffect(() => {
    if (selectedDate) {
      const dateObj = typeof selectedDate === 'string' ? new Date(selectedDate) : selectedDate;
      setCurrentDate(dateObj);
    }
  }, [selectedDate]);

  const months = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    return { daysInMonth, startingDayOfWeek };
  };

  const { daysInMonth, startingDayOfWeek } = getDaysInMonth(currentDate);

  // Si hay fecha seleccionada externa, usarla, sino usar hoy
  const selectedDateObj = selectedDate ? (typeof selectedDate === 'string' ? new Date(selectedDate) : selectedDate) : new Date();
  const highlightDay = selectedDateObj.getDate();
  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();
  const isHighlightMonth = currentMonth === selectedDateObj.getMonth() && currentYear === selectedDateObj.getFullYear();

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const renderCalendarDays = () => {
    const days = [];

    // Días del mes anterior (vacíos)
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(
        <div key={`empty-${i}`} className="text-center py-2"></div>
      );
    }

    // Días del mes actual
    for (let day = 1; day <= daysInMonth; day++) {
      const isHighlighted = isHighlightMonth && day === highlightDay;
      days.push(
        <div
          key={day}
          className={`text-center py-2 text-sm cursor-pointer transition-all rounded-lg ${
            isHighlighted
              ? 'bg-[#003465] text-white font-bold shadow-md scale-105 ring-2 ring-[#f4a301]'
              : 'hover:bg-gray-100 text-gray-700'
          }`}
        >
          {day}
        </div>
      );
    }

    return days;
  };

  return (
    <div className="bg-white rounded-xl p-4 shadow-sm">
      {/* Header del calendario */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={previousMonth}
          className="p-2 hover:bg-gray-100 rounded-full transition"
          aria-label="Mes anterior"
        >
          <i className="fas fa-chevron-left text-gray-600 text-sm"></i>
        </button>

        <h3 className="text-sm font-bold text-gray-800">
          {months[currentMonth]} {currentYear}
        </h3>

        <button
          onClick={nextMonth}
          className="p-2 hover:bg-gray-100 rounded-full transition"
          aria-label="Siguiente mes"
        >
          <i className="fas fa-chevron-right text-gray-600 text-sm"></i>
        </button>
      </div>

      {/* Días de la semana */}
      <div className="grid grid-cols-7 gap-1 mb-2 pb-2 border-b border-gray-200">
        {['D', 'L', 'M', 'M', 'J', 'V', 'S'].map((day, index) => (
          <div key={index} className="text-center text-xs font-semibold text-gray-500">
            {day}
          </div>
        ))}
      </div>

      {/* Grid de días con línea horizontal arriba */}
      <div className="grid grid-cols-7 gap-1">
        {renderCalendarDays()}
      </div>
    </div>
  );
}
