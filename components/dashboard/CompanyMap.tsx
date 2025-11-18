'use client';

import { useState } from 'react';
import { MapPin, Building2, Navigation, Zap, Phone, Mail, ExternalLink } from 'lucide-react';

// Data simulada de empresas cercanas
const EMPRESAS_CERCANAS = [
  {
    id: '1',
    nombre: 'TechSolutions S.A.C.',
    rubro: 'Tecnología',
    distancia: '1.2 km',
    direccion: 'Av. Universitaria 304, Lima',
    telefono: '+51 987 654 321',
    email: 'rrhh@techsolutions.pe',
    lat: -12.0464 + 0.005,
    lng: -77.0428 + 0.003,
    plazas: 3,
    color: 'blue',
    disponible: true
  },
  {
    id: '2',
    nombre: 'InnovaSoft Perú',
    rubro: 'Desarrollo de Software',
    distancia: '2.5 km',
    direccion: 'Jr. Las Camelias 840, San Isidro',
    telefono: '+51 956 789 012',
    email: 'talento@innovasoft.pe',
    lat: -12.0464 - 0.008,
    lng: -77.0428 + 0.01,
    plazas: 5,
    color: 'purple',
    disponible: true
  },
  {
    id: '3',
    nombre: 'DataCenter Lima',
    rubro: 'Infraestructura IT',
    distancia: '0.8 km',
    direccion: 'Av. Javier Prado 5895, La Molina',
    telefono: '+51 912 345 678',
    email: 'practicas@datacenter.pe',
    lat: -12.0464 + 0.002,
    lng: -77.0428 - 0.005,
    plazas: 2,
    color: 'green',
    disponible: true
  },
  {
    id: '4',
    nombre: 'CloudNet Solutions',
    rubro: 'Cloud Computing',
    distancia: '3.1 km',
    direccion: 'Av. Primavera 2160, Surco',
    telefono: '+51 923 456 789',
    email: 'jobs@cloudnet.pe',
    lat: -12.0464 - 0.015,
    lng: -77.0428 - 0.008,
    plazas: 4,
    color: 'indigo',
    disponible: true
  },
  {
    id: '5',
    nombre: 'Digital Transform',
    rubro: 'Consultoría IT',
    distancia: '1.9 km',
    direccion: 'Av. República de Panamá 3420, San Isidro',
    telefono: '+51 945 678 901',
    email: 'hr@digitaltransform.pe',
    lat: -12.0464 + 0.01,
    lng: -77.0428 + 0.012,
    plazas: 2,
    color: 'amber',
    disponible: false
  }
];

const colorClasses = {
  blue: {
    marker: 'bg-blue-500',
    card: 'border-blue-200 bg-blue-50',
    badge: 'bg-blue-100 text-blue-700',
    button: 'bg-blue-600 hover:bg-blue-700'
  },
  purple: {
    marker: 'bg-purple-500',
    card: 'border-purple-200 bg-purple-50',
    badge: 'bg-purple-100 text-purple-700',
    button: 'bg-purple-600 hover:bg-purple-700'
  },
  green: {
    marker: 'bg-green-500',
    card: 'border-green-200 bg-green-50',
    badge: 'bg-green-100 text-green-700',
    button: 'bg-green-600 hover:bg-green-700'
  },
  indigo: {
    marker: 'bg-indigo-500',
    card: 'border-indigo-200 bg-indigo-50',
    badge: 'bg-indigo-100 text-indigo-700',
    button: 'bg-indigo-600 hover:bg-indigo-700'
  },
  amber: {
    marker: 'bg-amber-500',
    card: 'border-amber-200 bg-amber-50',
    badge: 'bg-amber-100 text-amber-700',
    button: 'bg-amber-600 hover:bg-amber-700'
  }
} as const;

export default function CompanyMap() {
  const [selectedEmpresa, setSelectedEmpresa] = useState(EMPRESAS_CERCANAS[0]);
  const [isHovering, setIsHovering] = useState<string | null>(null);

  // Centro del mapa (UPeU - Lima)
  const centerLat = -12.0464;
  const centerLng = -77.0428;

  // Calcular posición relativa de los marcadores (simulación de mapa)
  const calculatePosition = (lat: number, lng: number) => {
    const scale = 1000; // Factor de escala para visualización
    const x = 50 + (lng - centerLng) * scale;
    const y = 50 + (lat - centerLat) * scale;
    return { x: `${x}%`, y: `${y}%` };
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg">
            <MapPin className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-black text-gray-900 text-base">Empresas Cercanas</h3>
            <p className="text-xs text-gray-500">
              <span className="inline-flex items-center">
                <Navigation className="w-3 h-3 mr-1" />
                {EMPRESAS_CERCANAS.length} empresas a menos de 5km
              </span>
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <span className="flex items-center space-x-1.5 px-3 py-1.5 bg-green-100 text-green-700 rounded-lg text-xs font-bold">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span>{EMPRESAS_CERCANAS.filter(e => e.disponible).length} Disponibles</span>
          </span>
        </div>
      </div>

      {/* Mapa Simulado con estilo Google Maps */}
      <div className="relative h-80 bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl overflow-hidden border-2 border-gray-200 shadow-inner">
        {/* Grid lines (como Google Maps) */}
        <svg className="absolute inset-0 w-full h-full opacity-20" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="gray" strokeWidth="0.5"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>

        {/* Calles y rutas decorativas */}
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-0 right-0 h-0.5 bg-gray-300 opacity-40"></div>
          <div className="absolute top-1/2 left-0 right-0 h-1 bg-gray-400 opacity-50"></div>
          <div className="absolute top-3/4 left-0 right-0 h-0.5 bg-gray-300 opacity-40"></div>
          <div className="absolute left-1/4 top-0 bottom-0 w-0.5 bg-gray-300 opacity-40"></div>
          <div className="absolute left-1/2 top-0 bottom-0 w-1 bg-gray-400 opacity-50"></div>
          <div className="absolute left-3/4 top-0 bottom-0 w-0.5 bg-gray-300 opacity-40"></div>
        </div>

        {/* Centro (Tu ubicación - UPeU) */}
        <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 z-20">
          <div className="relative">
            <div className="w-16 h-16 bg-[#003465] rounded-full flex items-center justify-center shadow-2xl border-4 border-white animate-pulse">
              <div className="w-4 h-4 bg-white rounded-full"></div>
            </div>
            <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 whitespace-nowrap">
              <div className="px-3 py-1 bg-[#003465] text-white text-xs font-bold rounded-full shadow-lg">
                📍 Tú (UPeU)
              </div>
            </div>
          </div>
        </div>

        {/* Marcadores de empresas */}
        {EMPRESAS_CERCANAS.map((empresa) => {
          const pos = calculatePosition(empresa.lat, empresa.lng);
          const colors = colorClasses[empresa.color as keyof typeof colorClasses];
          const isSelected = selectedEmpresa?.id === empresa.id;
          const isHover = isHovering === empresa.id;

          return (
            <div
              key={empresa.id}
              className="absolute transform -translate-x-1/2 -translate-y-full z-10 cursor-pointer transition-all duration-300"
              style={{ left: pos.x, top: pos.y }}
              onMouseEnter={() => setIsHovering(empresa.id)}
              onMouseLeave={() => setIsHovering(null)}
              onClick={() => setSelectedEmpresa(empresa)}
            >
              {/* Marcador */}
              <div className={`relative transition-all duration-300 ${isSelected || isHover ? 'scale-125' : 'scale-100'}`}>
                <div className={`w-10 h-10 ${colors.marker} rounded-full shadow-lg flex items-center justify-center border-3 border-white transform hover:scale-110 transition-transform`}>
                  <Building2 className="w-5 h-5 text-white" />
                </div>
                {!empresa.disponible && (
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full border-2 border-white"></div>
                )}
                {/* Línea conectora al centro */}
                <svg className="absolute top-full left-1/2 w-1 h-8 opacity-30">
                  <line x1="0" y1="0" x2="0" y2="32" stroke={empresa.disponible ? '#22c55e' : '#ef4444'} strokeWidth="2" strokeDasharray="4" />
                </svg>
              </div>

              {/* Tooltip on hover */}
              {(isHover || isSelected) && (
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 animate-in fade-in zoom-in duration-200">
                  <div className="bg-white rounded-lg shadow-2xl p-3 border-2 border-gray-200 whitespace-nowrap">
                    <p className="font-bold text-gray-900 text-sm">{empresa.nombre}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{empresa.distancia}</p>
                  </div>
                  <div className="w-3 h-3 bg-white border-r-2 border-b-2 border-gray-200 transform rotate-45 absolute -bottom-1.5 left-1/2 -translate-x-1/2"></div>
                </div>
              )}
            </div>
          );
        })}

        {/* Leyenda */}
        <div className="absolute bottom-4 right-4 bg-white/95 backdrop-blur-sm rounded-xl p-3 shadow-lg border border-gray-200">
          <div className="flex items-center space-x-4 text-xs">
            <div className="flex items-center space-x-1.5">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-gray-700 font-semibold">Disponible</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <span className="text-gray-700 font-semibold">Ocupado</span>
            </div>
          </div>
        </div>
      </div>

      {/* Card de empresa seleccionada */}
      {selectedEmpresa && (
        <div className={`p-5 rounded-2xl border-2 ${colorClasses[selectedEmpresa.color as keyof typeof colorClasses].card} animate-in slide-in-from-bottom duration-300`}>
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-2">
                <h4 className="font-black text-gray-900 text-lg">{selectedEmpresa.nombre}</h4>
                {selectedEmpresa.disponible ? (
                  <span className="px-2.5 py-1 bg-green-500 text-white text-xs font-bold rounded-full">
                    ✓ Disponible
                  </span>
                ) : (
                  <span className="px-2.5 py-1 bg-red-500 text-white text-xs font-bold rounded-full">
                    ✗ Ocupado
                  </span>
                )}
              </div>
              <span className={`inline-block px-3 py-1 rounded-lg text-xs font-bold ${colorClasses[selectedEmpresa.color as keyof typeof colorClasses].badge}`}>
                {selectedEmpresa.rubro}
              </span>
            </div>
            <div className="text-right">
              <div className="flex items-center space-x-1.5 text-[#f4a301]">
                <MapPin className="w-4 h-4" />
                <span className="font-black text-xl">{selectedEmpresa.distancia}</span>
              </div>
              <p className="text-xs text-gray-500 font-semibold mt-0.5">
                <Zap className="w-3 h-3 inline mr-1" />
                {selectedEmpresa.plazas} plazas
              </p>
            </div>
          </div>

          <div className="space-y-2 mb-4">
            <div className="flex items-start space-x-2 text-sm">
              <MapPin className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
              <p className="text-gray-700">{selectedEmpresa.direccion}</p>
            </div>
            <div className="flex items-center space-x-2 text-sm">
              <Phone className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <p className="text-gray-700">{selectedEmpresa.telefono}</p>
            </div>
            <div className="flex items-center space-x-2 text-sm">
              <Mail className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <p className="text-blue-600 font-semibold">{selectedEmpresa.email}</p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              className={`flex-1 px-4 py-2.5 rounded-xl text-white font-bold text-sm transition-all shadow-md hover:shadow-xl hover:scale-105 flex items-center justify-center space-x-2 ${
                selectedEmpresa.disponible
                  ? colorClasses[selectedEmpresa.color as keyof typeof colorClasses].button
                  : 'bg-gray-400 cursor-not-allowed'
              }`}
              disabled={!selectedEmpresa.disponible}
            >
              <ExternalLink className="w-4 h-4" />
              <span>{selectedEmpresa.disponible ? 'Solicitar Plaza' : 'No Disponible'}</span>
            </button>
            <button
              className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-bold text-sm transition-all flex items-center justify-center"
              title="Ver en Google Maps"
            >
              <Navigation className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Lista compacta de empresas */}
      <div className="grid grid-cols-1 gap-2">
        {EMPRESAS_CERCANAS.filter(e => e.id !== selectedEmpresa?.id).map((empresa) => {
          const colors = colorClasses[empresa.color as keyof typeof colorClasses];
          return (
            <button
              key={empresa.id}
              onClick={() => setSelectedEmpresa(empresa)}
              className={`p-3 rounded-xl border-2 ${colors.card} hover:shadow-md transition-all text-left`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3 flex-1 min-w-0">
                  <div className={`w-8 h-8 ${colors.marker} rounded-lg flex items-center justify-center flex-shrink-0`}>
                    <Building2 className="w-4 h-4 text-white" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-gray-900 text-sm truncate">{empresa.nombre}</p>
                    <p className="text-xs text-gray-500">{empresa.rubro}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2 flex-shrink-0">
                  <span className="text-xs font-bold text-[#f4a301]">{empresa.distancia}</span>
                  {empresa.disponible && (
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

