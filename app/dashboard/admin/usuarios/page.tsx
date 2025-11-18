'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Users,
  Search,
  UserPlus,
  Edit,
  Trash2,
  X,
  CheckCircle2,
  AlertCircle,
  GraduationCap,
  Mail,
  Phone,
  Calendar,
  Award,
  Book
} from 'lucide-react';
import { searchStudentsByCode, getStudentByCode, generateInstitutionalEmail, type UniversityStudent } from '@/lib/data/university-students';
import { apiClient } from '@/lib/api';
import type { User } from '@/types/auth';

export default function UsuariosPage() {
  const router = useRouter();
  const [busquedaCodigo, setBusquedaCodigo] = useState('');
  const [estudiantesEncontrados, setEstudiantesEncontrados] = useState<UniversityStudent[]>([]);
  const [mostrarResultados, setMostrarResultados] = useState(false);
  const [estudianteSeleccionado, setEstudianteSeleccionado] = useState<UniversityStudent | null>(null);
  const [usuarios, setUsuarios] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [mensaje, setMensaje] = useState<{ tipo: 'success' | 'error'; texto: string } | null>(null);

  const dropdownRef = useRef<HTMLDivElement>(null);

  // Cerrar dropdown al hacer click fuera
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setMostrarResultados(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Cargar usuarios existentes
  useEffect(() => {
    cargarUsuarios();
  }, []);

  const cargarUsuarios = async () => {
    try {
      setLoading(true);
      const response: any = await apiClient.get('/api/users?rol=estudiante&limit=100');
      if (response.success && response.data) {
        setUsuarios(response.data);
      }
    } catch (error) {
      console.error('Error al cargar usuarios:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBusquedaCodigo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const codigo = e.target.value;
    setBusquedaCodigo(codigo);

    if (codigo.length >= 2) {
      const resultados = searchStudentsByCode(codigo, 10);
      setEstudiantesEncontrados(resultados);
      setMostrarResultados(resultados.length > 0);
    } else {
      setEstudiantesEncontrados([]);
      setMostrarResultados(false);
    }
  };

  const seleccionarEstudiante = (estudiante: UniversityStudent) => {
    setEstudianteSeleccionado(estudiante);
    setBusquedaCodigo(estudiante.codigo_estudiante);
    setMostrarResultados(false);
  };

  const limpiarSeleccion = () => {
    setEstudianteSeleccionado(null);
    setBusquedaCodigo('');
    setEstudiantesEncontrados([]);
    setMostrarResultados(false);
  };

  const crearUsuario = async () => {
    if (!estudianteSeleccionado) return;

    try {
      setLoading(true);
      setMensaje(null);

      const emailInstitucional = generateInstitutionalEmail(
        estudianteSeleccionado.nombres,
        estudianteSeleccionado.apellidos
      );

      const nuevoUsuario = {
        codigo_estudiante: estudianteSeleccionado.codigo_estudiante,
        dni: estudianteSeleccionado.dni,
        nombres: estudianteSeleccionado.nombres,
        apellidos: estudianteSeleccionado.apellidos,
        email: emailInstitucional,
        password: 'Estudiante123', // Password inicial estándar
        rol: 'estudiante',
        ciclo: estudianteSeleccionado.ciclo,
        estado_academico: estudianteSeleccionado.estado_academico,
        carrera: estudianteSeleccionado.carrera,
        especialidad: estudianteSeleccionado.especialidad,
        fecha_ingreso: estudianteSeleccionado.fecha_ingreso,
        promedio_ponderado: estudianteSeleccionado.promedio_ponderado,
        creditos_aprobados: estudianteSeleccionado.creditos_aprobados,
        creditos_totales: estudianteSeleccionado.creditos_totales,
        telefono: estudianteSeleccionado.telefono,
        direccion: estudianteSeleccionado.direccion,
      };

      const response: any = await apiClient.post('/api/users', nuevoUsuario);

      if (response.success) {
        setMensaje({ tipo: 'success', texto: '✅ Usuario creado exitosamente' });
        limpiarSeleccion();
        cargarUsuarios(); // Recargar la lista
      }
    } catch (error: any) {
      console.error('Error al crear usuario:', error);
      setMensaje({ tipo: 'error', texto: `❌ Error: ${error.message || 'No se pudo crear el usuario'}` });
    } finally {
      setLoading(false);
    }
  };

  const eliminarUsuario = async (id: string) => {
    if (!confirm('¿Estás seguro de eliminar este usuario?')) return;

    try {
      setLoading(true);
      await apiClient.delete(`/api/users/${id}`);
      setMensaje({ tipo: 'success', texto: '✅ Usuario eliminado exitosamente' });
      cargarUsuarios();
    } catch (error: any) {
      setMensaje({ tipo: 'error', texto: `❌ Error: ${error.message}` });
    } finally {
      setLoading(false);
    }
  };

  const menuItems = [
    { icon: 'fas fa-home', label: 'Inicio', href: '/dashboard/admin' },
    { icon: 'fas fa-users', label: 'Usuarios', href: '/dashboard/admin/usuarios' },
    { icon: 'fas fa-building', label: 'Empresas', href: '/dashboard/admin' },
    { icon: 'fas fa-chart-bar', label: 'Reportes', href: '/dashboard/admin' },
  ];

  return (
    <DashboardLayout role="administrador" menuItems={menuItems}>
      <div className="max-w-7xl mx-auto space-y-6 pb-12">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 tracking-tight">Gestión de Usuarios</h1>
            <p className="text-gray-600 text-lg mt-1">
              Administra los estudiantes del sistema PPP
            </p>
          </div>
        </div>

        {/* Mensajes */}
        {mensaje && (
          <div className={`p-4 rounded-xl border-2 ${
            mensaje.tipo === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-900'
          }`}>
            <div className="flex items-center gap-2">
              {mensaje.tipo === 'success' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              ) : (
                <AlertCircle className="w-5 h-5 text-red-600" />
              )}
              <p className="font-medium">{mensaje.texto}</p>
              <button
                onClick={() => setMensaje(null)}
                className="ml-auto text-gray-500 hover:text-gray-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Buscador de Estudiantes */}
        <Card className="border-2 border-gray-100 shadow-md">
          <CardHeader className="bg-gradient-to-r from-[#003465] to-[#004a8f] text-white">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <UserPlus className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <CardTitle className="text-2xl font-bold">Agregar Nuevo Estudiante</CardTitle>
                <CardDescription className="text-blue-100 mt-1">
                  Busca por código de estudiante (ej: 2018, 2019, 2020...)
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            {/* Input de búsqueda */}
            <div ref={dropdownRef}>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Código de Estudiante <span className="text-[#f4a301]">*</span>
              </label>
              <div className="relative">
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                    <Search className="w-5 h-5" />
                  </div>
                  <input
                    type="text"
                    value={busquedaCodigo}
                    onChange={handleBusquedaCodigo}
                    onFocus={() => busquedaCodigo.length >= 2 && setMostrarResultados(true)}
                    placeholder="Escribe 2-3 dígitos (ej: 201, 2018)..."
                    className="w-full pl-12 pr-12 py-3.5 bg-white border-2 border-gray-200 rounded-xl focus:border-[#003465] focus:ring-4 focus:ring-[#003465]/10 transition-all outline-none text-gray-900 placeholder:text-gray-400 font-medium"
                  />
                  {busquedaCodigo && (
                    <button
                      type="button"
                      onClick={limpiarSeleccion}
                      className="absolute right-4 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Dropdown con resultados */}
                {mostrarResultados && estudiantesEncontrados.length > 0 && (
                  <div className="absolute z-50 w-full mt-3 bg-white border-2 border-gray-200 rounded-2xl shadow-2xl max-h-96 overflow-y-auto">
                    <div className="p-2">
                      {estudiantesEncontrados.map((estudiante) => {
                        const yaRegistrado = usuarios.some(u => u.codigo_estudiante === estudiante.codigo_estudiante);

                        return (
                          <button
                            key={estudiante.codigo_estudiante}
                            type="button"
                            onClick={() => !yaRegistrado && seleccionarEstudiante(estudiante)}
                            disabled={yaRegistrado}
                            className={`w-full px-4 py-4 text-left rounded-xl transition-all mb-1 ${
                              yaRegistrado
                                ? 'bg-gray-100 opacity-60 cursor-not-allowed'
                                : 'hover:bg-[#003465]/8 group'
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                                yaRegistrado
                                  ? 'bg-gray-200'
                                  : 'bg-[#003465]/10 group-hover:bg-[#003465]/20'
                              }`}>
                                <GraduationCap className={`w-5 h-5 ${
                                  yaRegistrado ? 'text-gray-400' : 'text-[#003465]'
                                }`} />
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <p className="font-semibold text-gray-900 text-base">
                                    {estudiante.nombres} {estudiante.apellidos}
                                  </p>
                                  {yaRegistrado && (
                                    <span className="px-2 py-0.5 bg-gray-200 text-gray-600 text-xs font-semibold rounded">
                                      YA REGISTRADO
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
                                  <span>Código: {estudiante.codigo_estudiante}</span>
                                  <span>•</span>
                                  <span>DNI: {estudiante.dni}</span>
                                  <span>•</span>
                                  <span>Ciclo: {estudiante.ciclo}</span>
                                  <span>•</span>
                                  <span className={`font-medium ${
                                    estudiante.estado_academico === 'REGULAR'
                                      ? 'text-emerald-600'
                                      : 'text-amber-600'
                                  }`}>
                                    {estudiante.estado_academico}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Sin resultados */}
                {mostrarResultados && busquedaCodigo.length >= 2 && estudiantesEncontrados.length === 0 && (
                  <div className="absolute z-50 w-full mt-3 bg-amber-50 border-2 border-amber-200 rounded-2xl shadow-xl p-6">
                    <div className="text-center">
                      <div className="w-12 h-12 mx-auto bg-amber-100 rounded-full flex items-center justify-center mb-3">
                        <AlertCircle className="w-6 h-6 text-amber-600" />
                      </div>
                      <h4 className="font-semibold text-amber-900 mb-2">
                        No se encontraron estudiantes
                      </h4>
                      <p className="text-sm text-amber-700">
                        No hay estudiantes con código que comience con "{busquedaCodigo}"
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Estudiante Seleccionado */}
            {estudianteSeleccionado && (
              <div className="relative overflow-hidden bg-gradient-to-br from-emerald-50 to-teal-50 border-2 border-emerald-200 rounded-2xl p-6">
                <div className="absolute top-0 right-0 w-40 h-40 bg-emerald-300/20 rounded-full blur-3xl" />
                <div className="relative space-y-4">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center">
                      <CheckCircle2 className="w-5 h-5 text-white" />
                    </div>
                    <h4 className="font-bold text-emerald-900 text-lg">Estudiante Seleccionado</h4>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="flex items-start gap-2">
                      <GraduationCap className="w-5 h-5 text-emerald-600 mt-0.5" />
                      <div>
                        <span className="text-emerald-700 font-medium text-sm block">Nombre Completo:</span>
                        <p className="text-emerald-900 font-semibold">{estudianteSeleccionado.nombres} {estudianteSeleccionado.apellidos}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <Book className="w-5 h-5 text-emerald-600 mt-0.5" />
                      <div>
                        <span className="text-emerald-700 font-medium text-sm block">Código:</span>
                        <p className="text-emerald-900 font-semibold">{estudianteSeleccionado.codigo_estudiante}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <Users className="w-5 h-5 text-emerald-600 mt-0.5" />
                      <div>
                        <span className="text-emerald-700 font-medium text-sm block">DNI:</span>
                        <p className="text-emerald-900 font-semibold">{estudianteSeleccionado.dni}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <Mail className="w-5 h-5 text-emerald-600 mt-0.5" />
                      <div>
                        <span className="text-emerald-700 font-medium text-sm block">Email Institucional:</span>
                        <p className="text-emerald-900 text-sm">
                          {generateInstitutionalEmail(estudianteSeleccionado.nombres, estudianteSeleccionado.apellidos)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <Award className="w-5 h-5 text-emerald-600 mt-0.5" />
                      <div>
                        <span className="text-emerald-700 font-medium text-sm block">Ciclo / Estado:</span>
                        <p className="text-emerald-900 font-semibold">
                          {estudianteSeleccionado.ciclo}° Ciclo - {estudianteSeleccionado.estado_academico}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <GraduationCap className="w-5 h-5 text-emerald-600 mt-0.5" />
                      <div>
                        <span className="text-emerald-700 font-medium text-sm block">Carrera:</span>
                        <p className="text-emerald-900 text-sm">{estudianteSeleccionado.carrera}</p>
                      </div>
                    </div>

                    {estudianteSeleccionado.telefono && (
                      <div className="flex items-start gap-2">
                        <Phone className="w-5 h-5 text-emerald-600 mt-0.5" />
                        <div>
                          <span className="text-emerald-700 font-medium text-sm block">Teléfono:</span>
                          <p className="text-emerald-900 text-sm">{estudianteSeleccionado.telefono}</p>
                        </div>
                      </div>
                    )}

                    <div className="flex items-start gap-2">
                      <Calendar className="w-5 h-5 text-emerald-600 mt-0.5" />
                      <div>
                        <span className="text-emerald-700 font-medium text-sm block">Fecha de Ingreso:</span>
                        <p className="text-emerald-900 text-sm">
                          {new Date(estudianteSeleccionado.fecha_ingreso).toLocaleDateString('es-ES', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-emerald-300">
                    <Button
                      onClick={crearUsuario}
                      disabled={loading}
                      className="w-full md:w-auto px-6 py-3 bg-[#003465] hover:bg-[#004a8f] text-white font-semibold rounded-lg transition-all shadow-lg"
                    >
                      {loading ? 'Creando...' : 'Crear Usuario'}
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Lista de Usuarios */}
        <Card className="border-2 border-gray-100 shadow-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-6 h-6 text-[#003465]" />
              Usuarios Registrados ({usuarios.length})
            </CardTitle>
            <CardDescription>
              Estudiantes actualmente en el sistema PPP
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">
                <p className="text-gray-500">Cargando...</p>
              </div>
            ) : usuarios.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">No hay usuarios registrados</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Código</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Estudiante</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">DNI</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Email</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Ciclo</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Estado</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {usuarios.map((usuario) => (
                      <tr key={usuario.id || usuario._id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">
                          {usuario.codigo_estudiante}
                        </td>
                        <td className="px-4 py-3">
                          <div>
                            <p className="text-sm font-medium text-gray-900">
                              {usuario.nombres} {usuario.apellidos}
                            </p>
                            {usuario.carrera && (
                              <p className="text-xs text-gray-500">{usuario.carrera}</p>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-700">{usuario.dni}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">{usuario.email}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">{usuario.ciclo || '-'}</td>
                        <td className="px-4 py-3">
                          {usuario.estado_academico && (
                            <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                              usuario.estado_academico === 'REGULAR'
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-amber-100 text-amber-700'
                            }`}>
                              {usuario.estado_academico}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => router.push(`/dashboard/admin/usuarios/${usuario.id || usuario._id}`)}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              title="Editar"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => eliminarUsuario(usuario.id || usuario._id!)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Eliminar"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
