'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface User {
  _id: string;
  nombres: string;
  apellidos: string;
  codigo_estudiante: string;
  email: string;
}

interface NotificacionEnviada {
  _id: string;
  titulo: string;
  mensaje: string;
  tipo: string;
  prioridad: string;
  destinatario: {
    nombres: string;
    apellidos: string;
  };
  leida: boolean;
  createdAt: string;
}

export default function NotificacionesPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'enviar' | 'historial'>('enviar');
  const [estudiantes, setEstudiantes] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [historial, setHistorial] = useState<NotificacionEnviada[]>([]);

  const [formData, setFormData] = useState({
    destinatarios: 'todos_estudiantes',
    destinatariosSeleccionados: [] as string[],
    tipo: 'mensaje_coordinador',
    titulo: '',
    mensaje: '',
    prioridad: 'media'
  });

  useEffect(() => {
    fetchEstudiantes();
    if (activeTab === 'historial') {
      fetchHistorial();
    }
  }, [activeTab]);

  const fetchEstudiantes = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/users?role=estudiante', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      if (data.success) {
        setEstudiantes(data.data);
      }
    } catch (error) {
      console.error('Error al obtener estudiantes:', error);
    }
  };

  const fetchHistorial = async () => {
    // For now, this would need a new endpoint to get notifications sent by coordinator
    // We can use the existing endpoint but it shows received notifications
    // Let's skip this for now and focus on sending
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.titulo || !formData.mensaje) {
      alert('Por favor complete todos los campos requeridos');
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const payload = {
        destinatarios: formData.destinatarios === 'todos_estudiantes'
          ? 'todos_estudiantes'
          : formData.destinatariosSeleccionados,
        tipo: formData.tipo,
        titulo: formData.titulo,
        mensaje: formData.mensaje,
        prioridad: formData.prioridad
      };

      const response = await fetch('http://localhost:5000/api/notificaciones/enviar', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      if (data.success) {
        alert(`${data.count} notificación(es) enviada(s) exitosamente`);
        setFormData({
          destinatarios: 'todos_estudiantes',
          destinatariosSeleccionados: [],
          tipo: 'mensaje_coordinador',
          titulo: '',
          mensaje: '',
          prioridad: 'media'
        });
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error('Error al enviar notificaciones:', error);
      alert('Error al enviar notificaciones');
    } finally {
      setLoading(false);
    }
  };

  const handleDestinatarioChange = (estudianteId: string) => {
    setFormData(prev => ({
      ...prev,
      destinatariosSeleccionados: prev.destinatariosSeleccionados.includes(estudianteId)
        ? prev.destinatariosSeleccionados.filter(id => id !== estudianteId)
        : [...prev.destinatariosSeleccionados, estudianteId]
    }));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Notificaciones</h1>
              <p className="mt-1 text-sm text-gray-600">
                Envía notificaciones y mensajes a los estudiantes
              </p>
            </div>
            <button
              onClick={() => router.push('/dashboard/coordinador')}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <i className="fas fa-arrow-left mr-2"></i>
              Volver al Dashboard
            </button>
          </div>

          {/* Tabs */}
          <div className="mt-6 border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab('enviar')}
                className={`${
                  activeTab === 'enviar'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
              >
                <i className="fas fa-paper-plane mr-2"></i>
                Enviar Notificación
              </button>
              <button
                onClick={() => setActiveTab('historial')}
                className={`${
                  activeTab === 'historial'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
              >
                <i className="fas fa-history mr-2"></i>
                Historial
              </button>
            </nav>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'enviar' ? (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Destinatarios */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Destinatarios <span className="text-red-500">*</span>
                </label>
                <div className="space-y-3">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="destinatarios"
                      value="todos_estudiantes"
                      checked={formData.destinatarios === 'todos_estudiantes'}
                      onChange={(e) => setFormData({ ...formData, destinatarios: e.target.value, destinatariosSeleccionados: [] })}
                      className="mr-2"
                    />
                    <span className="text-gray-700">Todos los estudiantes</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="destinatarios"
                      value="seleccionados"
                      checked={formData.destinatarios === 'seleccionados'}
                      onChange={(e) => setFormData({ ...formData, destinatarios: e.target.value })}
                      className="mr-2"
                    />
                    <span className="text-gray-700">Estudiantes seleccionados</span>
                  </label>
                </div>

                {formData.destinatarios === 'seleccionados' && (
                  <div className="mt-4 max-h-48 overflow-y-auto border border-gray-300 rounded-lg p-4">
                    {estudiantes.length === 0 ? (
                      <p className="text-gray-500 text-sm">No hay estudiantes disponibles</p>
                    ) : (
                      <div className="space-y-2">
                        {estudiantes.map((estudiante) => (
                          <label key={estudiante._id} className="flex items-center hover:bg-gray-50 p-2 rounded">
                            <input
                              type="checkbox"
                              checked={formData.destinatariosSeleccionados.includes(estudiante._id)}
                              onChange={() => handleDestinatarioChange(estudiante._id)}
                              className="mr-3"
                            />
                            <span className="text-sm text-gray-700">
                              {estudiante.nombres} {estudiante.apellidos} ({estudiante.codigo_estudiante})
                            </span>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Tipo */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tipo de Notificación <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.tipo}
                  onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="mensaje_coordinador">Mensaje del Coordinador</option>
                  <option value="practica_por_vencer">Práctica por Vencer</option>
                  <option value="evaluacion_pendiente">Evaluación Pendiente</option>
                  <option value="sistema">Notificación del Sistema</option>
                </select>
              </div>

              {/* Prioridad */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Prioridad <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.prioridad}
                  onChange={(e) => setFormData({ ...formData, prioridad: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="baja">Baja</option>
                  <option value="media">Media</option>
                  <option value="alta">Alta</option>
                  <option value="urgente">Urgente</option>
                </select>
              </div>

              {/* Título */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Título <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.titulo}
                  onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Ej: Recordatorio de entrega de documentos"
                  required
                />
              </div>

              {/* Mensaje */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mensaje <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={formData.mensaje}
                  onChange={(e) => setFormData({ ...formData, mensaje: e.target.value })}
                  rows={6}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Escribe tu mensaje aquí..."
                  required
                />
              </div>

              {/* Preview */}
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <h4 className="text-sm font-medium text-gray-700 mb-2">Vista Previa</h4>
                <div className="bg-white rounded-lg p-4 shadow-sm">
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        formData.prioridad === 'urgente' ? 'bg-red-100' :
                        formData.prioridad === 'alta' ? 'bg-orange-100' :
                        formData.prioridad === 'media' ? 'bg-blue-100' : 'bg-gray-100'
                      }`}>
                        <i className={`fas fa-bell ${
                          formData.prioridad === 'urgente' ? 'text-red-600' :
                          formData.prioridad === 'alta' ? 'text-orange-600' :
                          formData.prioridad === 'media' ? 'text-blue-600' : 'text-gray-600'
                        }`}></i>
                      </div>
                    </div>
                    <div className="flex-1">
                      <h5 className="font-semibold text-gray-900">
                        {formData.titulo || 'Título de la notificación'}
                      </h5>
                      <p className="text-sm text-gray-600 mt-1">
                        {formData.mensaje || 'El mensaje aparecerá aquí...'}
                      </p>
                      <p className="text-xs text-gray-400 mt-2">Ahora mismo</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Buttons */}
              <div className="flex gap-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <i className="fas fa-spinner fa-spin mr-2"></i>
                      Enviando...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-paper-plane mr-2"></i>
                      Enviar Notificación
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({
                    destinatarios: 'todos_estudiantes',
                    destinatariosSeleccionados: [],
                    tipo: 'mensaje_coordinador',
                    titulo: '',
                    mensaje: '',
                    prioridad: 'media'
                  })}
                  className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  <i className="fas fa-times mr-2"></i>
                  Limpiar
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <p className="text-gray-600 text-center py-8">
              El historial de notificaciones enviadas estará disponible próximamente.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
