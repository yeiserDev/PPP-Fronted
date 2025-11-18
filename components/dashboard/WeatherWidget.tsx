'use client';

import { useState, useEffect } from 'react';
import { 
  Cloud, 
  CloudRain, 
  Sun, 
  CloudSnow, 
  Wind, 
  Droplets,
  CloudFog,
  Zap,
  MapPin,
  ThermometerSun,
  Eye,
  Gauge
} from 'lucide-react';

interface WeatherData {
  temperature: number;
  condition: 'sunny' | 'cloudy' | 'rainy' | 'stormy' | 'foggy';
  humidity: number;
  windSpeed: number;
  location: string;
  description: string;
  feelsLike: number;
  visibility: number;
  pressure: number;
}

export default function WeatherWidget() {
  const [weather, setWeather] = useState<WeatherData>({
    temperature: 22,
    condition: 'sunny',
    humidity: 65,
    windSpeed: 15,
    location: 'Lima, Perú',
    description: 'Despejado',
    feelsLike: 24,
    visibility: 10,
    pressure: 1013
  });
  const [currentTime, setCurrentTime] = useState(new Date());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simular carga de datos del clima
    setTimeout(() => {
      // Generar clima aleatorio realista para Lima
      const conditions: Array<'sunny' | 'cloudy' | 'rainy' | 'foggy'> = ['sunny', 'cloudy', 'rainy', 'foggy'];
      const randomCondition = conditions[Math.floor(Math.random() * conditions.length)];
      
      const temperatures = {
        sunny: { temp: 25 + Math.random() * 3, feels: 27 + Math.random() * 2, desc: 'Soleado' },
        cloudy: { temp: 20 + Math.random() * 3, feels: 21 + Math.random() * 2, desc: 'Nublado' },
        rainy: { temp: 17 + Math.random() * 3, feels: 16 + Math.random() * 2, desc: 'Lluvioso' },
        foggy: { temp: 18 + Math.random() * 2, feels: 17 + Math.random() * 2, desc: 'Neblina' }
      };

      const weatherData = temperatures[randomCondition];

      setWeather({
        temperature: Math.round(weatherData.temp),
        condition: randomCondition,
        humidity: 60 + Math.floor(Math.random() * 20),
        windSpeed: 10 + Math.floor(Math.random() * 15),
        location: 'Lima, Perú',
        description: weatherData.desc,
        feelsLike: Math.round(weatherData.feels),
        visibility: 8 + Math.floor(Math.random() * 3),
        pressure: 1010 + Math.floor(Math.random() * 10)
      });
      setLoading(false);
    }, 1000);

    // Actualizar hora cada segundo
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const getWeatherIcon = () => {
    switch (weather.condition) {
      case 'sunny':
        return <Sun className="w-16 h-16 text-[#f4a301] drop-shadow-lg" />;
      case 'cloudy':
        return <Cloud className="w-16 h-16 text-gray-400" />;
      case 'rainy':
        return <CloudRain className="w-16 h-16 text-blue-400" />;
      case 'stormy':
        return <Zap className="w-16 h-16 text-yellow-400" />;
      case 'foggy':
        return <CloudFog className="w-16 h-16 text-gray-300" />;
      default:
        return <Sun className="w-16 h-16 text-[#f4a301]" />;
    }
  };

  const getGradientClass = () => {
    switch (weather.condition) {
      case 'sunny':
        return 'from-[#f4a301] via-amber-400 to-yellow-300';
      case 'cloudy':
        return 'from-gray-400 via-gray-300 to-slate-200';
      case 'rainy':
        return 'from-blue-500 via-blue-400 to-cyan-300';
      case 'stormy':
        return 'from-purple-600 via-indigo-500 to-blue-400';
      case 'foggy':
        return 'from-gray-400 via-slate-300 to-gray-200';
      default:
        return 'from-[#f4a301] via-amber-400 to-yellow-300';
    }
  };

  const formatTime = () => {
    return currentTime.toLocaleTimeString('es-PE', { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const formatDate = () => {
    const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    const months = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    
    return `${days[currentTime.getDay()]}, ${currentTime.getDate()} de ${months[currentTime.getMonth()]}`;
  };

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-[#003465] to-[#004a8f] rounded-2xl p-6 shadow-lg animate-pulse">
        <div className="h-48 flex items-center justify-center">
          <div className="w-16 h-16 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Card Clima Simplificado */}
      <div className="relative overflow-hidden rounded-2xl shadow-lg">
        {/* Fondo con gradiente según el clima */}
        <div className={`absolute inset-0 bg-gradient-to-br ${getGradientClass()} opacity-90`}></div>
        
        {/* Patrón decorativo sutil */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDE4YzAgOS45NDEtOC4wNTkgMTgtMTggMThzLTE4LTguMDU5LTE4LTE4IDguMDU5LTE4IDE4LTE4IDE4IDguMDU5IDE4IDE4eiIvPjwvZz48L2c+PC9zdmc+')] opacity-20"></div>

        <div className="relative p-6">
          {/* Ubicación */}
          <div className="flex items-center space-x-2 mb-4">
            <MapPin className="w-4 h-4 text-white/80" />
            <p className="text-white/90 text-sm font-medium">{weather.location}</p>
          </div>

          {/* Temperatura y Condición */}
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-baseline space-x-2">
                <h2 className="text-5xl font-bold text-white">{weather.temperature}</h2>
                <span className="text-3xl text-white/80 font-light">°C</span>
              </div>
              <p className="text-white/90 text-base font-medium mt-2">{weather.description}</p>
              <p className="text-white/60 text-sm mt-1">Sensación: {weather.feelsLike}°C</p>
            </div>
            <div>
              {getWeatherIcon()}
            </div>
          </div>

          {/* Información adicional en una sola línea */}
          <div className="mt-6 pt-4 border-t border-white/20 flex items-center justify-around">
            <div className="text-center">
              <div className="flex items-center justify-center space-x-1 mb-1">
                <Droplets className="w-3.5 h-3.5 text-white/70" />
                <p className="text-white/70 text-xs font-medium">Humedad</p>
              </div>
              <p className="text-white font-bold text-sm">{weather.humidity}%</p>
            </div>
            <div className="w-px h-8 bg-white/20"></div>
            <div className="text-center">
              <div className="flex items-center justify-center space-x-1 mb-1">
                <Wind className="w-3.5 h-3.5 text-white/70" />
                <p className="text-white/70 text-xs font-medium">Viento</p>
              </div>
              <p className="text-white font-bold text-sm">{weather.windSpeed} km/h</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

