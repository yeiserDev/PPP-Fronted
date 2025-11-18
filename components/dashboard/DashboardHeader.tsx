'use client';

import { useState } from 'react';
import Image from 'next/image';

interface DashboardHeaderProps {
  userName: string;
  userRole: string;
  onLogout?: () => void;
}

export default function DashboardHeader({ userName, userRole, onLogout }: DashboardHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  // Obtener iniciales del nombre
  const getInitials = (name: string) => {
    const names = name.split(' ');
    return names.length >= 2 ? `${names[0][0]}${names[1][0]}` : name[0];
  };

  return (
    <header className="bg-[#003465] text-white flex justify-between items-center px-4 md:px-8 h-14 shadow-md">
      <div className="flex items-center space-x-3">
        <Image
          src="/images/logo_iasd.png"
          alt="Logo UPeU"
          width={50}
          height={50}
          className="h-10 w-auto object-contain"
        />
        <button
          aria-label="Toggle menu"
          className="text-yellow-400 text-xl md:hidden focus:outline-none"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <i className="fas fa-bars"></i>
        </button>
      </div>

      <div className="hidden md:flex items-center space-x-6">
        <div className="flex items-center space-x-2 cursor-pointer hover:text-gray-200 transition">
          <i className="fas fa-phone-alt"></i>
          <span className="font-semibold text-sm">Contáctanos</span>
        </div>

        <div className="flex items-center space-x-3 border border-white/30 rounded-md px-3 py-1.5 hover:bg-white/10 transition cursor-pointer">
          <div className="bg-white text-[#003465] rounded-full w-8 h-8 flex items-center justify-center font-bold text-sm">
            {getInitials(userName)}
          </div>
          <div className="text-right">
            <div className="text-sm font-semibold leading-tight">
              {userName}
            </div>
            <div className="text-xs uppercase leading-tight text-gray-300">
              {userRole}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
