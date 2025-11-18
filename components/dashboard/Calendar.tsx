'use client';

import { useState } from 'react';

export default function Calendar() {
  const [currentDate, setCurrentDate] = useState(new Date());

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
  const today = new Date().getDate();
  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();
  const isCurrentMonth = currentMonth === new Date().getMonth() && currentYear === new Date().getFullYear();

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const renderCalendarDays = () => {
    const days = [];

    // Días del mes anterior
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(
        <td key={`prev-${i}`} className="border border-gray-200 py-1 text-gray-400 text-xs">
          {new Date(currentYear, currentMonth, -startingDayOfWeek + i + 1).getDate()}
        </td>
      );
    }

    // Días del mes actual
    for (let day = 1; day <= daysInMonth; day++) {
      const isToday = isCurrentMonth && day === today;
      days.push(
        <td
          key={day}
          className={`border border-gray-200 py-1 text-xs ${
            isToday
              ? 'bg-[#003465] text-white font-semibold rounded'
              : 'hover:bg-gray-100 cursor-pointer'
          }`}
        >
          {day}
        </td>
      );
    }

    // Días del siguiente mes
    const totalCells = days.length;
    const remainingCells = 7 - (totalCells % 7);
    if (remainingCells < 7) {
      for (let i = 1; i <= remainingCells; i++) {
        days.push(
          <td key={`next-${i}`} className="border border-gray-200 py-1 text-gray-400 text-xs">
            {i}
          </td>
        );
      }
    }

    // Dividir en semanas (filas de 7 días)
    const weeks = [];
    for (let i = 0; i < days.length; i += 7) {
      weeks.push(
        <tr key={`week-${i}`}>
          {days.slice(i, i + 7)}
        </tr>
      );
    }

    return weeks;
  };

  return (
    <div className="space-y-4">
      {/* Controles del calendario */}
      <div className="flex items-center justify-between text-xs font-bold text-gray-700 uppercase">
        <div className="flex-1">
          {months[currentMonth]} {currentYear}
        </div>
        <div className="flex items-center space-x-2">
          <button
            aria-label="Previous month"
            className="text-gray-700 hover:text-gray-900"
            onClick={previousMonth}
          >
            <i className="fas fa-chevron-left"></i>
          </button>
          <button
            aria-label="Next month"
            className="text-gray-700 hover:text-gray-900"
            onClick={nextMonth}
          >
            <i className="fas fa-chevron-right"></i>
          </button>
        </div>
      </div>

      {/* Tabla del calendario */}
      <table className="w-full text-xs text-center text-gray-500 border-collapse border border-gray-200">
        <thead>
          <tr>
            <th className="border border-gray-200 py-1 font-semibold text-gray-700">DO</th>
            <th className="border border-gray-200 py-1 font-semibold text-gray-700">LU</th>
            <th className="border border-gray-200 py-1 font-semibold text-gray-700">MA</th>
            <th className="border border-gray-200 py-1 font-semibold text-gray-700">MI</th>
            <th className="border border-gray-200 py-1 font-semibold text-gray-700">JU</th>
            <th className="border border-gray-200 py-1 font-semibold text-gray-700">VI</th>
            <th className="border border-gray-200 py-1 font-semibold text-gray-700">SA</th>
          </tr>
        </thead>
        <tbody>
          {renderCalendarDays()}
        </tbody>
      </table>
    </div>
  );
}
