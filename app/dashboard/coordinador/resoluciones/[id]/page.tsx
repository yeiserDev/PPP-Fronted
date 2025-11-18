'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';

interface Resolucion {
  _id: string;
  numero_resolucion: string;
  tipo: string;
  asunto: string;
  descripcion: string;
  estado: string;
  fecha_emision: string;
  fecha_vigencia: string;
  estudiantes_afectados: Array<{
    _id: string;
    nombres: string;
    apellidos: string;
    codigo_estudiante: string;
    dni: string;
  }>;
  emitido_por: {
    nombres: string;
    apellidos: string;
    cargo?: string;
  };
  contenido: {
    considerandos: string[];
    articulos: Array<{
      numero: number;
      texto: string;
    }>;
    disposiciones_finales: string[];
  };
  observaciones?: string;
}

export default function ResolucionDetailPage() {
  const router = useRouter();
  const params = useParams();
  const resolucionId = params.id as string;

  const [resolucion, setResolucion] = useState<Resolucion | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResolucion();
  }, [resolucionId]);

  const fetchResolucion = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/resoluciones/${resolucionId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      if (data.success) {
        setResolucion(data.data);
      }
    } catch (error) {
      console.error('Error al obtener resolución:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePublicar = async () => {
    if (!confirm('¿Está seguro de publicar esta resolución?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/resoluciones/${resolucionId}/publicar`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      if (data.success) {
        alert('Resolución publicada exitosamente');
        fetchResolucion();
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error('Error al publicar resolución:', error);
      alert('Error al publicar resolución');
    }
  };

  const handleAnular = async () => {
    const motivo = prompt('Ingrese el motivo de anulación:');
    if (!motivo) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/resoluciones/${resolucionId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ motivo })
      });

      const data = await response.json();
      if (data.success) {
        alert('Resolución anulada exitosamente');
        fetchResolucion();
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error('Error al anular resolución:', error);
      alert('Error al anular resolución');
    }
  };

  const handleImprimir = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!resolucion) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Resolución no encontrada</h2>
          <button
            onClick={() => router.push('/dashboard/coordinador/resoluciones')}
            className="text-blue-600 hover:underline"
          >
            Volver a Resoluciones
          </button>
        </div>
      </div>
    );
  }

  const year = new Date(resolucion.fecha_emision).getFullYear();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header - No imprimir */}
      <div className="bg-white shadow print:hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center mb-4">
            <button
              onClick={() => router.push('/dashboard/coordinador/resoluciones')}
              className="px-4 py-2 text-gray-600 hover:text-blue-600 transition-colors"
            >
              <i className="fas fa-arrow-left mr-2"></i>
              Volver a Resoluciones
            </button>

            <div className="flex gap-2">
              <button
                onClick={handleImprimir}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                <i className="fas fa-print mr-2"></i>
                Imprimir
              </button>

              {resolucion.estado === 'borrador' && (
                <button
                  onClick={handlePublicar}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <i className="fas fa-check mr-2"></i>
                  Publicar
                </button>
              )}

              {resolucion.estado === 'publicada' && (
                <button
                  onClick={handleAnular}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  <i className="fas fa-ban mr-2"></i>
                  Anular
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Documento de Resolución */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white shadow-lg rounded-lg overflow-hidden">
          <div className="p-12 print:p-8">
            {/* Encabezado */}
            <div className="text-center mb-8 border-b-2 border-gray-800 pb-6">
              <h1 className="text-xl font-bold text-gray-900 mb-2">
                UNIVERSIDAD NACIONAL DEL CALLAO
              </h1>
              <h2 className="text-lg font-semibold text-gray-800 mb-2">
                FACULTAD DE INGENIERÍA DE SISTEMAS
              </h2>
              <h3 className="text-base font-semibold text-gray-700">
                COORDINACIÓN DE PRÁCTICAS PRE-PROFESIONALES
              </h3>
            </div>

            {/* Número de Resolución */}
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900">
                RESOLUCIÓN N° {resolucion.numero_resolucion}-{year}
              </h2>
              <p className="text-sm text-gray-600 mt-2">
                {new Date(resolucion.fecha_emision).toLocaleDateString('es-PE', {
                  day: '2-digit',
                  month: 'long',
                  year: 'numeric'
                })}
              </p>
            </div>

            {/* Asunto */}
            <div className="mb-8">
              <p className="font-bold text-gray-900">ASUNTO:</p>
              <p className="ml-16 text-gray-800">{resolucion.asunto}</p>
            </div>

            {/* Considerandos */}
            {resolucion.contenido.considerandos && resolucion.contenido.considerandos.length > 0 && (
              <div className="mb-8">
                <p className="font-bold text-gray-900 mb-4 text-center">CONSIDERANDO:</p>
                <div className="space-y-3">
                  {resolucion.contenido.considerandos.map((considerando, index) => (
                    <p key={index} className="text-gray-800 text-justify leading-relaxed pl-4">
                      {considerando}
                    </p>
                  ))}
                </div>
              </div>
            )}

            {/* SE RESUELVE */}
            <div className="mb-8">
              <p className="font-bold text-gray-900 mb-4 text-center">SE RESUELVE:</p>
              {resolucion.contenido.articulos && resolucion.contenido.articulos.length > 0 && (
                <div className="space-y-4">
                  {resolucion.contenido.articulos.map((articulo, index) => (
                    <div key={index} className="flex gap-3">
                      <p className="font-bold text-gray-900">Artículo {articulo.numero}°.-</p>
                      <p className="flex-1 text-gray-800 text-justify leading-relaxed">
                        {articulo.texto}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Disposiciones Finales */}
            {resolucion.contenido.disposiciones_finales && resolucion.contenido.disposiciones_finales.length > 0 && (
              <div className="mb-8">
                <div className="space-y-2">
                  {resolucion.contenido.disposiciones_finales.map((disposicion, index) => (
                    <p key={index} className="text-gray-800 text-center font-semibold">
                      {disposicion}
                    </p>
                  ))}
                </div>
              </div>
            )}

            {/* Observaciones */}
            {resolucion.observaciones && (
              <div className="mb-8 p-4 bg-gray-50 rounded-lg print:bg-transparent">
                <p className="font-bold text-gray-900 mb-2">OBSERVACIONES:</p>
                <p className="text-gray-800">{resolucion.observaciones}</p>
              </div>
            )}

            {/* Firmas */}
            <div className="mt-16 pt-8 border-t border-gray-300">
              <div className="text-center">
                <div className="inline-block">
                  <div className="border-t-2 border-gray-800 pt-2 px-16">
                    <p className="font-bold text-gray-900">
                      {resolucion.emitido_por.nombres} {resolucion.emitido_por.apellidos}
                    </p>
                    <p className="text-sm text-gray-700">
                      {resolucion.emitido_por.cargo || 'Coordinador de Prácticas Pre-Profesionales'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Información de estudiantes afectados */}
            {resolucion.estudiantes_afectados && resolucion.estudiantes_afectados.length > 0 && (
              <div className="mt-12 p-6 bg-gray-50 rounded-lg print:bg-transparent print:border print:border-gray-300">
                <p className="font-bold text-gray-900 mb-4">ESTUDIANTE(S) AFECTADO(S):</p>
                <div className="space-y-2">
                  {resolucion.estudiantes_afectados.map((estudiante) => (
                    <div key={estudiante._id} className="flex items-center gap-4 text-sm">
                      <span className="font-semibold text-gray-900">
                        {estudiante.nombres} {estudiante.apellidos}
                      </span>
                      <span className="text-gray-600">•</span>
                      <span className="text-gray-700">Código: {estudiante.codigo_estudiante}</span>
                      {estudiante.dni && (
                        <>
                          <span className="text-gray-600">•</span>
                          <span className="text-gray-700">DNI: {estudiante.dni}</span>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Pie de página */}
            <div className="mt-8 text-center text-xs text-gray-500 print:text-gray-700">
              <p>Resolución N° {resolucion.numero_resolucion}-{year}</p>
              <p>Fecha de vigencia: {new Date(resolucion.fecha_vigencia).toLocaleDateString('es-PE')}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Estilos de impresión */}
      <style jsx global>{`
        @media print {
          body {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }
          .print\\:hidden {
            display: none !important;
          }
          .print\\:p-8 {
            padding: 2rem !important;
          }
          .print\\:bg-transparent {
            background-color: transparent !important;
          }
          .print\\:border {
            border-width: 1px !important;
          }
          .print\\:border-gray-300 {
            border-color: #d1d5db !important;
          }
          .print\\:text-gray-700 {
            color: #374151 !important;
          }
        }
      `}</style>
    </div>
  );
}
