'use client';

import { useEffect } from 'react';
import { CheckCircle2, XCircle, AlertCircle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

interface ToastProps {
  message: string;
  type: ToastType;
  onClose: () => void;
  duration?: number;
}

export default function Toast({ message, type, onClose, duration = 5000 }: ToastProps) {
  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [duration, onClose]);

  const config = {
    success: {
      icon: CheckCircle2,
      bgColor: 'bg-gradient-to-r from-green-500 to-emerald-600',
      borderColor: 'border-green-400',
      iconBg: 'bg-white/20',
      textColor: 'text-white',
    },
    error: {
      icon: XCircle,
      bgColor: 'bg-gradient-to-r from-red-500 to-red-600',
      borderColor: 'border-red-400',
      iconBg: 'bg-white/20',
      textColor: 'text-white',
    },
    warning: {
      icon: AlertCircle,
      bgColor: 'bg-gradient-to-r from-yellow-500 to-orange-500',
      borderColor: 'border-yellow-400',
      iconBg: 'bg-white/20',
      textColor: 'text-white',
    },
    info: {
      icon: Info,
      bgColor: 'bg-gradient-to-r from-blue-500 to-blue-600',
      borderColor: 'border-blue-400',
      iconBg: 'bg-white/20',
      textColor: 'text-white',
    },
  };

  const { icon: Icon, bgColor, borderColor, iconBg, textColor } = config[type];

  return (
    <div className="fixed top-6 right-6 z-[9999] animate-slide-in-right">
      <div className={`${bgColor} ${textColor} rounded-2xl shadow-2xl border-2 ${borderColor} overflow-hidden max-w-md`}>
        <div className="flex items-center gap-4 p-4">
          {/* Icono */}
          <div className={`${iconBg} rounded-full p-2 flex-shrink-0`}>
            <Icon className="w-6 h-6" />
          </div>

          {/* Mensaje */}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold leading-relaxed">
              {message}
            </p>
          </div>

          {/* Botón cerrar */}
          <button
            onClick={onClose}
            className="flex-shrink-0 hover:bg-white/20 rounded-lg p-1.5 transition-colors"
            aria-label="Cerrar notificación"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Barra de progreso */}
        {duration > 0 && (
          <div className="h-1 bg-white/20 overflow-hidden">
            <div
              className="h-full bg-white/60 animate-progress"
              style={{ animationDuration: `${duration}ms` }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
