'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { apiClient } from '@/lib/api';
import { solicitudSchema, type SolicitudInput } from '@/lib/validations';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { buscarEmpresas } from '@/lib/data/empresas';
import { obtenerContactosPorRuc } from '@/lib/data/empresas-contactos';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import FormWizard from '@/components/common/FormWizard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  ArrowLeft,
  ArrowRight,
  Download,
  Upload,
  Building2,
  Calendar,
  Clock,
  X,
  CheckCircle2,
  Users,
  Briefcase,
  FileText,
  AlertCircle,
  Plus,
  Minus,
  Monitor,
  Home,
  Repeat,
  Code,
  Network,
  BarChart3,
  Search,
  Sparkles,
  Star,
  TrendingUp,
  Award,
} from 'lucide-react';
import DatePicker from '@/components/ui/DatePicker';

// Estilos CSS personalizados
const customStyles = `
  select.modern-select {
    background-image: none !important;
  }

  input[type="date"].modern-date::-webkit-calendar-picker-indicator {
    opacity: 0;
    position: absolute;
    right: 0;
    width: 100%;
    height: 100%;
    cursor: pointer;
  }

  .custom-scrollbar::-webkit-scrollbar {
    width: 6px;
  }

  .custom-scrollbar::-webkit-scrollbar-track {
    background: #f1f5f9;
    border-radius: 3px;
  }

  .custom-scrollbar::-webkit-scrollbar-thumb {
    background: #cbd5e1;
    border-radius: 3px;
  }

  .custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: #94a3b8;
  }

  /* Eliminar outline negro por defecto del navegador */
  input:focus,
  select:focus,
  textarea:focus {
    outline: none !important;
  }

  /* Evitar outline en Safari y Chrome */
  input:focus-visible,
  select:focus-visible,
  textarea:focus-visible {
    outline: none !important;
  }

  /* Estilos modernos para el slider */
  input[type="range"].slider-modern {
    -webkit-appearance: none;
    appearance: none;
    height: 12px;
    border-radius: 6px;
    outline: none;
  }

  input[type="range"].slider-modern::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    background: linear-gradient(135deg, #f4a301 0%, #e69500 100%);
    cursor: pointer;
    box-shadow: 0 2px 6px rgba(244, 163, 1, 0.4);
    transition: all 0.2s ease;
  }

  input[type="range"].slider-modern::-webkit-slider-thumb:hover {
    transform: scale(1.15);
    box-shadow: 0 4px 12px rgba(244, 163, 1, 0.6);
  }

  input[type="range"].slider-modern::-webkit-slider-thumb:active {
    transform: scale(1.05);
  }

  input[type="range"].slider-modern::-moz-range-thumb {
    width: 24px;
    height: 24px;
    border-radius: 50%;
    background: linear-gradient(135deg, #f4a301 0%, #e69500 100%);
    cursor: pointer;
    border: none;
    box-shadow: 0 2px 6px rgba(244, 163, 1, 0.4);
    transition: all 0.2s ease;
  }

  input[type="range"].slider-modern::-moz-range-thumb:hover {
    transform: scale(1.15);
    box-shadow: 0 4px 12px rgba(244, 163, 1, 0.6);
  }

  input[type="range"].slider-modern::-moz-range-thumb:active {
    transform: scale(1.05);
  }
`;

export default function NuevaSolicitudPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { showToast, ToastContainer } = useToast();
  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [verificandoAcceso, setVerificandoAcceso] = useState(true);
  const [bloqueado, setBloqueado] = useState(false);

  // Estados para búsqueda de empresas
  const [busquedaEmpresa, setBusquedaEmpresa] = useState('');
  const [empresasEncontradas, setEmpresasEncontradas] = useState<any[]>([]);
  const [mostrarResultados, setMostrarResultados] = useState(false);
  const [empresaSeleccionada, setEmpresaSeleccionada] = useState<any | null>(null);

  // Estados para cálculo de duración
  const [fechaInicio, setFechaInicio] = useState<string>('');
  const [fechaFin, setFechaFin] = useState<string>('');
  const [horasSemanales, setHorasSemanales] = useState<number>(0);

  // Estados para la sección de práctica mejorada
  const [nivelPracticaSeleccionado, setNivelPracticaSeleccionado] = useState<string>('Intermedio');
  const [modalidadSeleccionada, setModalidadSeleccionada] = useState<string>('Presencial');
  const [areaSeleccionada, setAreaSeleccionada] = useState<string>('');
  const [busquedaArea, setBusquedaArea] = useState<string>('');

  const dropdownRef = useRef<HTMLDivElement>(null);

  // Verificar si el estudiante puede crear una solicitud (no tiene solicitud aprobada)
  useEffect(() => {
    const verificarAcceso = async () => {
      const userId = user?.id || user?._id;
      if (!userId) {
        setVerificandoAcceso(false);
        return;
      }

      try {
        console.log('🔍 Verificando si puede crear solicitud...');
        const response = await apiClient.get(`/api/solicitudes?estudiante=${userId}`) as any;

        if (response.success) {
          // Estados que consideramos "solicitud activa" (el estudiante ya tiene una solicitud en proceso)
          const estadosActivos = ['borrador', 'pendiente', 'en_revision', 'observado', 'aprobado'];

          // Verificar si tiene alguna solicitud activa (excluyendo rechazadas y canceladas)
          const tieneSolicitudActiva = response.data.some((sol: any) =>
            estadosActivos.includes(sol.estado)
          );

          if (tieneSolicitudActiva) {
            const solicitudActiva = response.data.find((sol: any) =>
              estadosActivos.includes(sol.estado)
            );
            console.log(`⛔ El estudiante ya tiene una solicitud activa (${solicitudActiva.estado})`);
            setBloqueado(true);
          } else {
            console.log('✅ El estudiante puede crear una solicitud');
            setBloqueado(false);
          }
        }
      } catch (error) {
        console.error('❌ Error al verificar acceso:', error);
      } finally {
        setVerificandoAcceso(false);
      }
    };

    verificarAcceso();
  }, [user?.id, user?._id]);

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

  // Inicializar valores por defecto de la sección de práctica
  useEffect(() => {
    setNivelPracticaSeleccionado('Intermedio');
    setModalidadSeleccionada('Presencial');
    setHorasSemanales(20);
  }, []);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    trigger,
    formState: { errors },
  } = useForm<SolicitudInput>({
    resolver: zodResolver(solicitudSchema),
    mode: 'onChange',
    defaultValues: {
      empresa: '',
      tipo_practica: 'Intermedio',
      modalidad: 'Presencial',
      area_practica: '',
      funciones: '',
      fecha_inicio: '',
      fecha_fin: '',
      horas_semanales: 20,
      supervisor_empresa: {
        nombres: '',
        apellidos: '',
        cargo: '',
        email: '',
        telefono: '',
      },
      gerente_empresa: {
        nombres: '',
        apellidos: '',
        cargo: '',
        email: '',
        telefono: '',
      },
    },
  });

  // Definir los pasos del wizard
  const steps = [
    {
      id: 1,
      title: 'Empresa',
      description: 'Selecciona la empresa',
    },
    {
      id: 2,
      title: 'Contactos',
      description: 'Supervisor y Gerente',
    },
    {
      id: 3,
      title: 'Práctica',
      description: 'Datos de la práctica',
    },
    {
      id: 4,
      title: 'Fechas',
      description: 'Período y horarios',
    },
    {
      id: 5,
      title: 'Documentos',
      description: 'Carta de presentación',
    },
  ];

  // Validación por paso
  const validateStep = async (step: number): Promise<boolean> => {
    let fieldsToValidate: any[] = [];

    switch (step) {
      case 0: // Empresa
        fieldsToValidate = ['empresa'];
        break;
      case 1: // Contactos
        fieldsToValidate = [
          'supervisor_empresa.nombres',
          'supervisor_empresa.apellidos',
          'supervisor_empresa.cargo',
          'supervisor_empresa.email',
          'supervisor_empresa.telefono',
          'gerente_empresa.nombres',
          'gerente_empresa.apellidos',
          'gerente_empresa.cargo',
          'gerente_empresa.email',
          'gerente_empresa.telefono',
        ];
        break;
      case 2: // Práctica
        fieldsToValidate = ['tipo_practica', 'modalidad', 'area_practica', 'funciones'];
        break;
      case 3: // Fechas
        fieldsToValidate = ['fecha_inicio', 'fecha_fin', 'horas_semanales'];
        break;
      case 4: // Documentos (opcional)
        return true;
      default:
        return true;
    }

    const result = await trigger(fieldsToValidate as any);
    return result;
  };

  const handleNext = async () => {
    const isValid = await validateStep(currentStep);
    if (isValid) {
      setCurrentStep((prev) => Math.min(prev + 1, steps.length - 1));
    }
  };

  const handlePrev = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 0));
  };

  // Calcular duración
  const calcularDuracion = () => {
    if (!fechaInicio || !fechaFin) return null;

    const inicio = new Date(fechaInicio);
    const fin = new Date(fechaFin);

    if (fin <= inicio) return null;

    const diffTime = Math.abs(fin.getTime() - inicio.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const semanas = Math.floor(diffDays / 7);
    const diasRestantes = diffDays % 7;
    const totalHoras = horasSemanales > 0 ? (diffDays / 7) * horasSemanales : 0;

    return {
      dias: diffDays,
      semanas,
      diasRestantes,
      totalHoras: Math.round(totalHoras),
    };
  };

  const duracion = calcularDuracion();

  const handleDownloadTemplate = () => {
    const link = document.createElement('a');
    link.href = '/documents/carta-presentacion-template.pdf';
    link.download = 'plantilla-carta-presentacion.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleBusquedaEmpresa = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const busqueda = e.target.value;
    setBusquedaEmpresa(busqueda);

    if (busqueda.length >= 2) {
      try {
        const response: any = await apiClient.get(`/api/empresas?search=${busqueda}&limit=10`);

        if (response.data && response.data.length > 0) {
          setEmpresasEncontradas(response.data);
          setMostrarResultados(true);
        } else {
          setEmpresasEncontradas([]);
          setMostrarResultados(false);
        }
      } catch (error) {
        const resultadosLocales = buscarEmpresas(busqueda);
        setEmpresasEncontradas(resultadosLocales);
        setMostrarResultados(resultadosLocales.length > 0);
      }
    } else {
      setEmpresasEncontradas([]);
      setMostrarResultados(false);
    }
  };

  const seleccionarEmpresa = (empresa: any) => {
    setEmpresaSeleccionada(empresa);
    const empresaId = empresa._id || empresa.ruc;
    setValue('empresa', empresaId);
    setBusquedaEmpresa(`${empresa.razon_social} (RUC: ${empresa.ruc})`);
    setMostrarResultados(false);

    // Autocompletar contactos
    const contactosExistentes = obtenerContactosPorRuc(empresa.ruc);

    // Generar contactos (usar existentes o crear nuevos)
    const nombresSupervisor = ['Carlos', 'María', 'José', 'Ana', 'Luis'];
    const apellidosSupervisor = ['García', 'Rodríguez', 'López', 'Martínez'];
    const nombresGerente = ['Fernando', 'Laura', 'Miguel', 'Carmen'];
    const apellidosGerente = ['Silva', 'Torres', 'Ramírez', 'Flores'];

    const randomSupervisorNombre = nombresSupervisor[Math.floor(Math.random() * nombresSupervisor.length)];
    const randomSupervisorApellido = apellidosSupervisor[Math.floor(Math.random() * apellidosSupervisor.length)];
    const randomGerenteNombre = nombresGerente[Math.floor(Math.random() * nombresGerente.length)];
    const randomGerenteApellido = apellidosGerente[Math.floor(Math.random() * apellidosGerente.length)];

    let emailDomain = empresa.razon_social
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]/g, '')
      .substring(0, 15);

    if (!emailDomain || emailDomain.length < 3) {
      emailDomain = 'empresa';
    }

    emailDomain += '.com.pe';

    const normalizarParaEmail = (texto: string) => {
      return texto
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z]/g, '');
    };

    const supervisorEmailNombre = normalizarParaEmail(randomSupervisorNombre);
    const supervisorEmailApellido = normalizarParaEmail(randomSupervisorApellido);
    const gerenteEmailNombre = normalizarParaEmail(randomGerenteNombre);
    const gerenteEmailApellido = normalizarParaEmail(randomGerenteApellido);

    const contactos = contactosExistentes || {
      supervisor: {
        nombres: randomSupervisorNombre,
        apellidos: randomSupervisorApellido,
        cargo: 'Jefe de Área',
        email: `${supervisorEmailNombre}.${supervisorEmailApellido}@${emailDomain}`,
        telefono: `99${Math.floor(1000000 + Math.random() * 9000000)}`,
      },
      gerente: {
        nombres: randomGerenteNombre,
        apellidos: randomGerenteApellido,
        cargo: 'Gerente General',
        email: `${gerenteEmailNombre}.${gerenteEmailApellido}@${emailDomain}`,
        telefono: `99${Math.floor(1000000 + Math.random() * 9000000)}`,
      },
    };

    // Autocompletar Supervisor
    setValue('supervisor_empresa.nombres', contactos.supervisor.nombres);
    setValue('supervisor_empresa.apellidos', contactos.supervisor.apellidos);
    setValue('supervisor_empresa.cargo', contactos.supervisor.cargo);
    setValue('supervisor_empresa.email', contactos.supervisor.email);
    setValue('supervisor_empresa.telefono', contactos.supervisor.telefono);

    // Autocompletar Gerente
    setValue('gerente_empresa.nombres', contactos.gerente.nombres);
    setValue('gerente_empresa.apellidos', contactos.gerente.apellidos);
    setValue('gerente_empresa.cargo', contactos.gerente.cargo);
    setValue('gerente_empresa.email', contactos.gerente.email);
    setValue('gerente_empresa.telefono', contactos.gerente.telefono);
  };

  const onSubmit = async (data: SolicitudInput) => {
    try {
      setIsSubmitting(true);

      const token = localStorage.getItem('token');
      if (!token) {
        showToast('Tu sesión ha expirado. Por favor, inicia sesión nuevamente.', 'warning');
        router.push('/login');
        return;
      }

      // Validar que la empresa tenga un ObjectId válido
      if (/^\d{11}$/.test(data.empresa)) {
        showToast('La empresa seleccionada no existe en el sistema. Por favor contacta al coordinador para que registre la empresa.', 'warning');
        return;
      }

      // Crear la solicitud
      const response: any = await apiClient.post('/api/solicitudes', data);

      // Subir archivos si hay alguno seleccionado
      if (selectedFiles.length > 0 && response?.data?._id) {
        try {
          console.log(`📤 Subiendo ${selectedFiles.length} archivo(s)...`);

          const formData = new FormData();
          selectedFiles.forEach(file => {
            formData.append('documentos', file);
          });

          const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
          const token = localStorage.getItem('token');

          const uploadResponse = await fetch(
            `${API_URL}/api/solicitudes/${response.data._id}/documentos`,
            {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${token}`
              },
              body: formData
            }
          );

          if (!uploadResponse.ok) {
            throw new Error('Error al subir documentos');
          }

          const uploadData = await uploadResponse.json();
          console.log('✅ Documentos subidos:', uploadData);
        } catch (uploadError: any) {
          console.error('❌ Error al subir documentos:', uploadError);
          showToast(`La solicitud se creó pero hubo un error al subir los documentos: ${uploadError.message}`, 'warning');
        }
      }

      showToast('Solicitud creada exitosamente', 'success');

      // Esperar un poco antes de redirigir para que se vea la notificación
      setTimeout(() => {
        router.push('/dashboard/estudiante');
      }, 1500);
    } catch (error: any) {
      console.error('❌ Error al crear solicitud:', error);

      if (error.message.includes('Token') || error.message.includes('sesión')) {
        showToast('Tu sesión ha expirado. Por favor, inicia sesión nuevamente.', 'warning');
        router.push('/login');
      } else {
        showToast(`Error al crear solicitud: ${error.message}`, 'error');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);

    // Validar que no se excedan los 3 documentos
    if (selectedFiles.length + files.length > 3) {
      showToast(`Solo puedes subir un máximo de 3 documentos. Actualmente tienes ${selectedFiles.length}.`, 'warning');
      e.target.value = '';
      return;
    }

    // Validar cada archivo
    for (const file of files) {
      if (file.size > 5 * 1024 * 1024) {
        showToast(`El archivo "${file.name}" supera el tamaño máximo de 5MB`, 'error');
        e.target.value = '';
        return;
      }
    }

    // Agregar los nuevos archivos a la lista existente
    setSelectedFiles(prev => [...prev, ...files]);

    // Resetear el input para permitir seleccionar el mismo archivo nuevamente
    e.target.value = '';
  };

  const handleRemoveFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const menuItems = [
    { icon: 'fas fa-home', label: 'Inicio', href: '/dashboard/estudiante' },
    { icon: 'fas fa-file-alt', label: 'Mis Solicitudes', href: '/dashboard/estudiante/solicitudes' },
    { icon: 'fas fa-briefcase', label: 'Mis Prácticas', href: '/dashboard/estudiante/practicas' },
    { icon: 'fas fa-user', label: 'Mi Perfil', href: '/dashboard/estudiante' },
  ];

  // Verificar si se puede avanzar al siguiente paso
  const canGoNext = (): boolean => {
    switch (currentStep) {
      case 0:
        return !!empresaSeleccionada;
      case 1:
        return !errors.supervisor_empresa && !errors.gerente_empresa;
      case 2:
        return !!(watch('tipo_practica') && watch('modalidad') && watch('area_practica') && watch('funciones'));
      case 3:
        return !!(watch('fecha_inicio') && watch('fecha_fin') && watch('horas_semanales'));
      case 4:
        return selectedFiles.length === 3; // Documentos obligatorios: exactamente 3
      default:
        return true;
    }
  };

  // Mostrar pantalla de carga mientras verifica
  if (verificandoAcceso) {
    return (
      <>
        <style>{customStyles}</style>
        <DashboardLayout role="estudiante" menuItems={menuItems}>
          <div className="flex items-center justify-center h-96">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 border-4 border-[#003465] border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-gray-600">Verificando acceso...</p>
            </div>
          </div>
        </DashboardLayout>
      </>
    );
  }

  // Mostrar pantalla de bloqueo si ya tiene solicitud aprobada
  if (bloqueado) {
    return (
      <>
        <style>{customStyles}</style>
        <DashboardLayout role="estudiante" menuItems={menuItems}>
          <div className="max-w-3xl mx-auto mt-12">
            <Card className="border-2 border-amber-200 shadow-2xl">
              <CardContent className="p-12 text-center space-y-6">
                {/* Icono de bloqueo con animación */}
                <div className="relative mx-auto w-24 h-24">
                  <div className="absolute inset-0 bg-amber-100 rounded-full animate-ping opacity-75" />
                  <div className="relative w-24 h-24 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full flex items-center justify-center shadow-lg">
                    <CheckCircle2 className="w-12 h-12 text-white" />
                  </div>
                </div>

                {/* Título */}
                <div className="space-y-2">
                  <h2 className="text-3xl font-bold text-gray-900">
                    Ya tienes una Solicitud en Proceso
                  </h2>
                  <p className="text-lg text-gray-600">
                    Actualmente cuentas con una solicitud activa
                  </p>
                </div>

                {/* Descripción */}
                <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-6 space-y-3">
                  <div className="flex items-start gap-3 text-left">
                    <FileText className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
                    <p className="text-gray-700">
                      Solo puedes tener <span className="font-semibold text-amber-700">una solicitud activa</span> a la vez.
                    </p>
                  </div>
                  <div className="flex items-start gap-3 text-left">
                    <CheckCircle2 className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
                    <p className="text-gray-700">
                      Puedes editar tu solicitud actual o esperar a que sea procesada.
                    </p>
                  </div>
                  <div className="flex items-start gap-3 text-left">
                    <Briefcase className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
                    <p className="text-gray-700">
                      Una vez resuelta, podrás crear una nueva solicitud.
                    </p>
                  </div>
                </div>

                {/* Botones de acción */}
                <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
                  <button
                    onClick={() => router.push('/dashboard/estudiante/solicitudes')}
                    className="px-6 py-3 bg-gradient-to-r from-[#003465] to-[#004a8f] hover:from-[#002850] hover:to-[#003970] text-white font-semibold rounded-xl transition-all hover:scale-105 active:scale-95 shadow-lg flex items-center justify-center gap-2"
                  >
                    <FileText className="w-5 h-5" />
                    Ver Mis Solicitudes
                  </button>
                  <button
                    onClick={() => router.push('/dashboard/estudiante')}
                    className="px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-xl transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
                  >
                    <ArrowLeft className="w-5 h-5" />
                    Volver al Inicio
                  </button>
                </div>
              </CardContent>
            </Card>
          </div>
        </DashboardLayout>
      </>
    );
  }

  return (
    <>
      <ToastContainer />
      <style>{customStyles}</style>
      <DashboardLayout role="estudiante" menuItems={menuItems}>
        <div className="max-w-5xl mx-auto space-y-8 pb-12">
          {/* Header */}
          <div className="relative">
            <div className="space-y-2">
              <h1 className="text-4xl font-bold text-gray-900 tracking-tight">
                Solicitud de Práctica Pre-Profesional
              </h1>
              <p className="text-gray-600 text-lg">
                Sigue los pasos para completar tu solicitud. Los campos con
                <span className="text-[#f4a301] font-semibold"> *</span> son obligatorios.
              </p>
            </div>
          </div>

          {/* Plantilla descargable */}
          <div className="relative overflow-hidden bg-gradient-to-br from-[#003465] to-[#004a8f] rounded-2xl p-6 shadow-lg">
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#f4a301]/10 rounded-full blur-3xl" />
            <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-white/10 backdrop-blur-sm rounded-xl flex items-center justify-center flex-shrink-0 border border-white/20">
                  <Download className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-white font-semibold mb-1">Plantilla de Carta de Presentación</h3>
                  <p className="text-blue-100 text-sm">
                    Descarga la plantilla oficial para completar y adjuntar
                  </p>
                </div>
              </div>
              <button
                onClick={handleDownloadTemplate}
                className="px-5 py-2.5 bg-[#f4a301] hover:bg-[#e09301] text-white font-medium rounded-lg transition-all hover:scale-105 active:scale-95 flex items-center gap-2 shadow-lg"
              >
                <Download className="w-4 h-4" />
                <span>Descargar Plantilla</span>
              </button>
            </div>
          </div>

          {/* Formulario con Wizard */}
          <form onSubmit={handleSubmit(onSubmit)}>
            <FormWizard
              steps={steps}
              currentStep={currentStep}
              onNext={handleNext}
              onPrev={handlePrev}
              onSubmit={handleSubmit(onSubmit)}
              isFirstStep={currentStep === 0}
              isLastStep={currentStep === steps.length - 1}
              canGoNext={canGoNext()}
              isSubmitting={isSubmitting}
              submitLabel="Crear Solicitud"
            >
              {/* PASO 1: Empresa */}
              {currentStep === 0 && (
                <Card className="border-2 border-gray-100 shadow-md">
                  <CardHeader className="bg-gradient-to-r from-gray-50 to-white">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#003465] to-[#004a8f] flex items-center justify-center">
                        <Building2 className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <CardTitle className="text-2xl font-bold text-gray-900">Información de la Empresa</CardTitle>
                        <CardDescription className="text-sm text-gray-500 mt-1">
                          Busca y selecciona la empresa donde realizarás tu práctica
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6 pt-6">
                    {/* Buscador de Empresas */}
                    <div ref={dropdownRef}>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Buscar Empresa <span className="text-[#f4a301]">*</span>
                      </label>
                      <div className="relative">
                        <div className="relative">
                          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                            <Building2 className="w-5 h-5" />
                          </div>
                          <input
                            type="text"
                            value={busquedaEmpresa}
                            onChange={handleBusquedaEmpresa}
                            onFocus={() => setMostrarResultados(true)}
                            placeholder="Buscar por nombre o RUC..."
                            className="w-full pl-12 pr-12 py-3.5 bg-white border-2 border-gray-200 rounded-xl focus:border-[#003465] focus:ring-4 focus:ring-[#003465]/10 transition-all outline-none text-gray-900 placeholder:text-gray-400 font-medium"
                          />
                          {busquedaEmpresa && (
                            <button
                              type="button"
                              onClick={() => {
                                setBusquedaEmpresa('');
                                setEmpresasEncontradas([]);
                                setMostrarResultados(false);
                                setEmpresaSeleccionada(null);
                                setValue('empresa', '');
                              }}
                              className="absolute right-4 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          )}
                        </div>

                        {/* Resultados del buscador */}
                        {mostrarResultados && empresasEncontradas.length > 0 && (
                          <div className="absolute z-[9999] w-full mt-3 bg-white/95 backdrop-blur-md border border-gray-200/50 rounded-2xl shadow-2xl max-h-80 overflow-y-auto custom-scrollbar">
                            <div className="p-2">
                              {empresasEncontradas.map((empresa, index) => (
                                <button
                                  key={empresa._id || empresa.ruc}
                                  type="button"
                                  onClick={() => seleccionarEmpresa(empresa)}
                                  className={`w-full px-4 py-4 text-left hover:bg-[#003465]/8 rounded-xl transition-all group ${
                                    index !== empresasEncontradas.length - 1 ? 'mb-1' : ''
                                  }`}
                                >
                                  <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-[#003465]/10 group-hover:bg-[#003465]/20 flex items-center justify-center transition-colors">
                                      <Building2 className="w-5 h-5 text-[#003465]" />
                                    </div>
                                    <div className="flex-1">
                                      <p className="font-semibold text-gray-900 group-hover:text-[#003465] transition-colors text-base">
                                        {empresa.razon_social}
                                      </p>
                                      <p className="text-sm text-gray-500 mt-0.5">RUC: {empresa.ruc}</p>
                                    </div>
                                    <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                                      <div className="w-6 h-6 rounded-full bg-[#003465] flex items-center justify-center">
                                        <ArrowRight className="w-3 h-3 text-white" />
                                      </div>
                                    </div>
                                  </div>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Mensaje cuando no se encuentran empresas */}
                        {mostrarResultados && busquedaEmpresa.length >= 2 && empresasEncontradas.length === 0 && (
                          <div className="absolute z-[9999] w-full mt-3 bg-amber-50/95 backdrop-blur-md border border-amber-200 rounded-2xl shadow-xl p-6">
                            <div className="text-center">
                              <div className="w-12 h-12 mx-auto bg-amber-100 rounded-full flex items-center justify-center mb-3">
                                <Building2 className="w-6 h-6 text-amber-600" />
                              </div>
                              <h4 className="font-semibold text-amber-900 mb-2">
                                No se encontraron empresas
                              </h4>
                              <p className="text-sm text-amber-700 mb-3">
                                No hay empresas registradas con "{busquedaEmpresa}"
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                      {errors.empresa && (
                        <p className="flex items-center gap-1.5 text-red-600 text-sm mt-2">
                          <span className="w-1 h-1 bg-red-600 rounded-full" />
                          {errors.empresa.message}
                        </p>
                      )}
                    </div>

                    {/* Empresa Seleccionada */}
                    {empresaSeleccionada && (
                      <div className="relative overflow-hidden bg-gradient-to-br from-emerald-50 to-teal-50 border-2 border-emerald-200 rounded-2xl p-6">
                        <div className="absolute top-0 right-0 w-40 h-40 bg-emerald-300/20 rounded-full blur-3xl" />
                        <div className="relative">
                          <div className="flex items-center gap-2 mb-4">
                            <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center">
                              <CheckCircle2 className="w-5 h-5 text-white" />
                            </div>
                            <h4 className="font-bold text-emerald-900 text-lg">Empresa Seleccionada</h4>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <span className="text-emerald-700 font-medium text-sm">Razón Social:</span>
                              <p className="text-emerald-900 font-semibold text-base">{empresaSeleccionada.razon_social}</p>
                            </div>
                            <div>
                              <span className="text-emerald-700 font-medium text-sm">RUC:</span>
                              <p className="text-emerald-900 font-semibold text-base">{empresaSeleccionada.ruc}</p>
                            </div>
                            <div>
                              <span className="text-emerald-700 font-medium text-sm">Dirección:</span>
                              <p className="text-emerald-900 text-sm">{empresaSeleccionada.direccion}</p>
                            </div>
                            <div>
                              <span className="text-emerald-700 font-medium text-sm">Teléfono:</span>
                              <p className="text-emerald-900 text-sm">{empresaSeleccionada.telefono}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* PASO 2: Supervisor y Gerente */}
              {currentStep === 1 && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Supervisor */}
                  <Card className="border-2 border-gray-100 shadow-md bg-white">
                    <CardHeader className="bg-white border-b border-gray-100">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#003465] to-[#004a8f] flex items-center justify-center">
                          <Users className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex-1">
                          <CardTitle className="text-lg font-bold text-gray-900">Supervisor/Jefe</CardTitle>
                          <CardDescription className="text-xs text-gray-500 mt-0.5">
                            Se completa automáticamente
                          </CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4 pt-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Nombres *</label>
                        <input
                          {...register('supervisor_empresa.nombres')}
                          className="w-full px-4 py-2.5 bg-blue-50 border-2 border-blue-200 rounded-lg text-gray-900"
                          readOnly
                        />
                        {errors.supervisor_empresa?.nombres && (
                          <p className="text-red-600 text-xs mt-1">{errors.supervisor_empresa.nombres.message}</p>
                        )}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Apellidos *</label>
                        <input
                          {...register('supervisor_empresa.apellidos')}
                          className="w-full px-4 py-2.5 bg-blue-50 border-2 border-blue-200 rounded-lg text-gray-900"
                          readOnly
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Cargo *</label>
                        <input
                          {...register('supervisor_empresa.cargo')}
                          className="w-full px-4 py-2.5 bg-blue-50 border-2 border-blue-200 rounded-lg text-gray-900"
                          readOnly
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
                        <input
                          {...register('supervisor_empresa.email')}
                          className="w-full px-4 py-2.5 bg-blue-50 border-2 border-blue-200 rounded-lg text-gray-900"
                          readOnly
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Teléfono *</label>
                        <input
                          {...register('supervisor_empresa.telefono')}
                          className="w-full px-4 py-2.5 bg-blue-50 border-2 border-blue-200 rounded-lg text-gray-900"
                          readOnly
                        />
                      </div>
                    </CardContent>
                  </Card>

                  {/* Gerente */}
                  <Card className="border-2 border-gray-100 shadow-md bg-white">
                    <CardHeader className="bg-white border-b border-gray-100">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#003465] to-[#004a8f] flex items-center justify-center">
                          <Briefcase className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex-1">
                          <CardTitle className="text-lg font-bold text-gray-900">Gerente General</CardTitle>
                          <CardDescription className="text-xs text-gray-500 mt-0.5">
                            Se completa automáticamente
                          </CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4 pt-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Nombres *</label>
                        <input
                          {...register('gerente_empresa.nombres')}
                          className="w-full px-4 py-2.5 bg-blue-50 border-2 border-blue-200 rounded-lg text-gray-900"
                          readOnly
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Apellidos *</label>
                        <input
                          {...register('gerente_empresa.apellidos')}
                          className="w-full px-4 py-2.5 bg-blue-50 border-2 border-blue-200 rounded-lg text-gray-900"
                          readOnly
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Cargo *</label>
                        <input
                          {...register('gerente_empresa.cargo')}
                          className="w-full px-4 py-2.5 bg-blue-50 border-2 border-blue-200 rounded-lg text-gray-900"
                          readOnly
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
                        <input
                          {...register('gerente_empresa.email')}
                          className="w-full px-4 py-2.5 bg-blue-50 border-2 border-blue-200 rounded-lg text-gray-900"
                          readOnly
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Teléfono *</label>
                        <input
                          {...register('gerente_empresa.telefono')}
                          className="w-full px-4 py-2.5 bg-blue-50 border-2 border-blue-200 rounded-lg text-gray-900"
                          readOnly
                        />
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* PASO 3: Datos de la Práctica */}
              {currentStep === 2 && (
                <Card className="border-2 border-gray-100 shadow-md">
                  <CardHeader className="bg-gradient-to-r from-amber-50 to-white">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#f4a301] to-[#e09301] flex items-center justify-center">
                        <Briefcase className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <CardTitle className="text-2xl font-bold text-gray-900">Datos de la Práctica</CardTitle>
                        <CardDescription className="text-sm text-gray-500 mt-1">
                          Modalidad y funciones a realizar
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6 pt-6">
                    {/* Nivel de Práctica - Cards Seleccionables Mejorados */}
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-4 flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-[#f4a301]" />
                        Nivel de Práctica *
                      </label>
                      <div className="grid grid-cols-3 gap-4">
                        {[
                          { value: 'Inicial', icon: Star, label: 'Inicial', desc: 'Primera experiencia', color: 'blue' },
                          { value: 'Intermedio', icon: TrendingUp, label: 'Intermedio', desc: 'Con experiencia previa', color: 'orange' },
                          { value: 'Avanzado', icon: Award, label: 'Avanzado', desc: 'Amplia experiencia', color: 'green' }
                        ].map((nivel) => (
                          <button
                            key={nivel.value}
                            type="button"
                            onClick={() => {
                              setNivelPracticaSeleccionado(nivel.value);
                              setValue('tipo_practica', nivel.value);
                            }}
                            className={`
                              relative p-5 rounded-2xl border-2 transition-all duration-200 group
                              ${nivelPracticaSeleccionado === nivel.value
                                ? 'border-[#f4a301] bg-gradient-to-br from-[#f4a301]/10 to-[#f4a301]/5 shadow-lg scale-105'
                                : 'border-gray-200 bg-white hover:border-[#f4a301]/50 hover:shadow-md'
                              }
                            `}
                          >
                            <div className="text-center">
                              <div className={`
                                w-14 h-14 mx-auto mb-3 rounded-2xl flex items-center justify-center transition-all
                                ${nivelPracticaSeleccionado === nivel.value
                                  ? 'bg-gradient-to-br from-[#f4a301] to-[#e69500] text-white shadow-md'
                                  : 'bg-gray-100 text-gray-600 group-hover:bg-[#f4a301]/20'
                                }
                              `}>
                                <nivel.icon className="w-7 h-7" />
                              </div>
                              <p className={`font-bold text-sm mb-1 ${nivelPracticaSeleccionado === nivel.value ? 'text-[#f4a301]' : 'text-gray-700'}`}>
                                {nivel.label}
                              </p>
                              <p className="text-xs text-gray-500">{nivel.desc}</p>
                            </div>
                            {nivelPracticaSeleccionado === nivel.value && (
                              <div className="absolute top-2 right-2">
                                <CheckCircle2 className="w-5 h-5 text-[#f4a301]" />
                              </div>
                            )}
                          </button>
                        ))}
                      </div>
                      <input type="hidden" {...register('tipo_practica')} />
                      {errors.tipo_practica && (
                        <p className="text-red-600 text-xs mt-2 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {errors.tipo_practica.message}
                        </p>
                      )}
                    </div>

                    {/* Modalidad - Cards Seleccionables con Iconos */}
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-4 flex items-center gap-2">
                        <Monitor className="w-4 h-4 text-[#f4a301]" />
                        Modalidad de Trabajo *
                      </label>
                      <div className="grid grid-cols-3 gap-4">
                        {[
                          { value: 'Presencial', icon: Home, label: 'Presencial', desc: 'En oficina' },
                          { value: 'Remoto', icon: Monitor, label: 'Remoto', desc: 'Desde casa' },
                          { value: 'Híbrido', icon: Repeat, label: 'Híbrido', desc: 'Combinado' }
                        ].map((modalidad) => (
                          <button
                            key={modalidad.value}
                            type="button"
                            onClick={() => {
                              setModalidadSeleccionada(modalidad.value);
                              setValue('modalidad', modalidad.value);
                            }}
                            className={`
                              relative p-5 rounded-2xl border-2 transition-all duration-200 group
                              ${modalidadSeleccionada === modalidad.value
                                ? 'border-[#f4a301] bg-gradient-to-br from-[#f4a301]/10 to-[#f4a301]/5 shadow-lg scale-105'
                                : 'border-gray-200 bg-white hover:border-[#f4a301]/50 hover:shadow-md'
                              }
                            `}
                          >
                            <div className="text-center">
                              <div className={`
                                w-14 h-14 mx-auto mb-3 rounded-2xl flex items-center justify-center transition-all
                                ${modalidadSeleccionada === modalidad.value
                                  ? 'bg-gradient-to-br from-[#f4a301] to-[#e69500] text-white shadow-md'
                                  : 'bg-gray-100 text-gray-600 group-hover:bg-[#f4a301]/20'
                                }
                              `}>
                                <modalidad.icon className="w-7 h-7" />
                              </div>
                              <p className={`font-bold text-sm mb-1 ${modalidadSeleccionada === modalidad.value ? 'text-[#f4a301]' : 'text-gray-700'}`}>
                                {modalidad.label}
                              </p>
                              <p className="text-xs text-gray-500">{modalidad.desc}</p>
                            </div>
                            {modalidadSeleccionada === modalidad.value && (
                              <div className="absolute top-2 right-2">
                                <CheckCircle2 className="w-5 h-5 text-[#f4a301]" />
                              </div>
                            )}
                          </button>
                        ))}
                      </div>
                      <input type="hidden" {...register('modalidad')} />
                      {errors.modalidad && (
                        <p className="text-red-600 text-xs mt-2 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {errors.modalidad.message}
                        </p>
                      )}
                    </div>

                    {/* Área de Práctica - Cards con Búsqueda */}
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-4 flex items-center gap-2">
                        <Code className="w-4 h-4 text-[#f4a301]" />
                        Área de Práctica *
                      </label>

                      {/* Buscador rápido */}
                      <div className="relative mb-4">
                        <input
                          type="text"
                          value={busquedaArea}
                          onChange={(e) => setBusquedaArea(e.target.value)}
                          placeholder="Buscar área..."
                          className="w-full px-5 py-3 pl-12 bg-white border-2 border-gray-200 rounded-xl focus:border-[#f4a301] focus:ring-4 focus:ring-[#f4a301]/10 transition-all outline-none text-gray-900"
                        />
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {[
                          { value: 'DESARROLLO', icon: Code, label: 'Desarrollo de Software', keywords: 'programacion web mobile frontend backend' },
                          { value: 'REDES', icon: Network, label: 'Redes y Telecomunicaciones', keywords: 'networking infraestructura sistemas' },
                          { value: 'GESTION', icon: BarChart3, label: 'Gestión de Proyectos TI', keywords: 'proyectos administracion ti' }
                        ].filter(area =>
                          busquedaArea === '' ||
                          area.label.toLowerCase().includes(busquedaArea.toLowerCase()) ||
                          area.keywords.toLowerCase().includes(busquedaArea.toLowerCase())
                        ).map((area) => (
                          <button
                            key={area.value}
                            type="button"
                            onClick={() => {
                              setAreaSeleccionada(area.value);
                              setValue('area_practica', area.value);
                              setBusquedaArea('');
                            }}
                            className={`
                              relative p-5 rounded-2xl border-2 transition-all duration-200 group text-left
                              ${areaSeleccionada === area.value
                                ? 'border-[#f4a301] bg-gradient-to-br from-[#f4a301]/10 to-[#f4a301]/5 shadow-lg'
                                : 'border-gray-200 bg-white hover:border-[#f4a301]/50 hover:shadow-md'
                              }
                            `}
                          >
                            <div className="flex items-start gap-3">
                              <div className={`
                                w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-all
                                ${areaSeleccionada === area.value
                                  ? 'bg-gradient-to-br from-[#f4a301] to-[#e69500] text-white shadow-md'
                                  : 'bg-gray-100 text-gray-600 group-hover:bg-[#f4a301]/20'
                                }
                              `}>
                                <area.icon className="w-6 h-6" />
                              </div>
                              <div className="flex-1">
                                <p className={`font-bold text-sm mb-1 ${areaSeleccionada === area.value ? 'text-[#f4a301]' : 'text-gray-700'}`}>
                                  {area.label}
                                </p>
                              </div>
                            </div>
                            {areaSeleccionada === area.value && (
                              <div className="absolute top-3 right-3">
                                <CheckCircle2 className="w-5 h-5 text-[#f4a301]" />
                              </div>
                            )}
                          </button>
                        ))}
                      </div>
                      <input type="hidden" {...register('area_practica')} />
                      {errors.area_practica && (
                        <p className="text-red-600 text-xs mt-2 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {errors.area_practica.message}
                        </p>
                      )}
                    </div>

                    {/* Funciones a Realizar - Mejorado con sugerencias */}
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-4 flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-[#f4a301]" />
                        Funciones a Realizar *
                      </label>
                      <div className="relative">
                        <textarea
                          {...register('funciones')}
                          rows={6}
                          placeholder="Ejemplo: Desarrollo de aplicaciones web con React, mantenimiento de bases de datos, soporte técnico..."
                          className="w-full px-5 py-4 bg-gradient-to-br from-white to-gray-50 border-2 border-gray-200 rounded-2xl focus:border-[#f4a301] focus:ring-4 focus:ring-[#f4a301]/10 transition-all outline-none text-gray-900 resize-none shadow-sm hover:shadow-md"
                        />
                        <div className="absolute bottom-4 right-4 text-xs text-gray-400">
                          Describe claramente tus responsabilidades
                        </div>
                      </div>
                      {errors.funciones && (
                        <p className="text-red-600 text-xs mt-2 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {errors.funciones.message}
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* PASO 4: Fechas y Horarios */}
              {currentStep === 3 && (
                <Card className="border-2 border-gray-100 shadow-md">
                  <CardHeader className="bg-gradient-to-r from-amber-50 to-white">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#f4a301] to-[#e09301] flex items-center justify-center">
                        <Calendar className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <CardTitle className="text-2xl font-bold text-gray-900">Fechas y Horarios</CardTitle>
                        <CardDescription className="text-sm text-gray-500 mt-1">
                          Período de la práctica
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6 pt-6">
                    {/* Fechas de Práctica - Date Pickers Personalizados */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <DatePicker
                        label="Fecha de Inicio"
                        value={fechaInicio}
                        onChange={(date) => {
                          setFechaInicio(date);
                          setValue('fecha_inicio', date);
                        }}
                        error={errors.fecha_inicio?.message}
                        required
                      />
                      <DatePicker
                        label="Fecha de Fin"
                        value={fechaFin}
                        onChange={(date) => {
                          setFechaFin(date);
                          setValue('fecha_fin', date);
                        }}
                        error={errors.fecha_fin?.message}
                        required
                      />
                    </div>

                    {/* Horas Semanales - Versión Mejorada */}
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
                        <Clock className="w-4 h-4 text-[#f4a301]" />
                        Horas Semanales *
                      </label>
                      <div className="bg-gradient-to-br from-white to-gray-50 border-2 border-gray-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all">
                        <div className="flex items-center gap-4 mb-6">
                          <button
                            type="button"
                            onClick={() => {
                              const newValue = Math.max(1, (horasSemanales || 20) - 5);
                              setHorasSemanales(newValue);
                              setValue('horas_semanales', newValue);
                            }}
                            className="w-14 h-14 bg-gradient-to-br from-gray-100 to-gray-200 hover:from-[#f4a301] hover:to-[#e69500] text-gray-600 hover:text-white rounded-2xl font-bold transition-all shadow-sm hover:shadow-lg active:scale-95 flex items-center justify-center group"
                          >
                            <Minus className="w-6 h-6 group-hover:scale-110 transition-transform" />
                          </button>

                          <div className="flex-1">
                            <input
                              type="range"
                              min="1"
                              max="48"
                              step="1"
                              value={horasSemanales || 20}
                              onChange={(e) => {
                                const value = Number(e.target.value);
                                setHorasSemanales(value);
                                setValue('horas_semanales', value);
                              }}
                              className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer slider-modern"
                              style={{
                                background: `linear-gradient(to right, #f4a301 0%, #f4a301 ${((horasSemanales || 20) / 48) * 100}%, #e5e7eb ${((horasSemanales || 20) / 48) * 100}%, #e5e7eb 100%)`
                              }}
                            />
                            <input
                              type="hidden"
                              {...register('horas_semanales', { valueAsNumber: true })}
                            />
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              const newValue = Math.min(48, (horasSemanales || 20) + 5);
                              setHorasSemanales(newValue);
                              setValue('horas_semanales', newValue);
                            }}
                            className="w-14 h-14 bg-gradient-to-br from-gray-100 to-gray-200 hover:from-[#f4a301] hover:to-[#e69500] text-gray-600 hover:text-white rounded-2xl font-bold transition-all shadow-sm hover:shadow-lg active:scale-95 flex items-center justify-center group"
                          >
                            <Plus className="w-6 h-6 group-hover:scale-110 transition-transform" />
                          </button>
                        </div>

                        <div className="flex items-center justify-center gap-3">
                          <div className="bg-gradient-to-br from-[#f4a301] to-[#e69500] px-6 py-3 rounded-xl shadow-md">
                            <p className="text-3xl font-black text-white">{horasSemanales || 20}</p>
                          </div>
                          <p className="text-lg font-bold text-gray-700">horas por semana</p>
                        </div>

                        <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-500">
                          <span className="px-3 py-1 bg-gray-100 rounded-full font-medium">Mínimo: 1h</span>
                          <span className="px-3 py-1 bg-gray-100 rounded-full font-medium">Máximo: 48h</span>
                        </div>
                      </div>
                      {errors.horas_semanales && (
                        <p className="text-red-600 text-xs mt-2 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {errors.horas_semanales.message}
                        </p>
                      )}
                    </div>

                    {/* Resumen de Duración */}
                    {duracion && (
                      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-xl p-4 mt-4">
                        <h5 className="font-semibold text-blue-900 mb-3 flex items-center gap-2">
                          <Clock className="w-4 h-4" />
                          Duración Calculada
                        </h5>
                        <div className="grid grid-cols-2 gap-3">
                          <div className="bg-white/60 rounded-lg p-3">
                            <p className="text-xs text-blue-700 font-medium">Total de días</p>
                            <p className="text-2xl font-bold text-blue-900">{duracion.dias}</p>
                          </div>
                          <div className="bg-white/60 rounded-lg p-3">
                            <p className="text-xs text-blue-700 font-medium">Semanas</p>
                            <p className="text-2xl font-bold text-blue-900">
                              {duracion.semanas}
                              {duracion.diasRestantes > 0 && (
                                <span className="text-sm ml-1">+ {duracion.diasRestantes}d</span>
                              )}
                            </p>
                          </div>
                          {horasSemanales > 0 && (
                            <div className="col-span-2 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-lg p-3">
                              <p className="text-xs text-amber-800 font-medium">Total de horas estimadas</p>
                              <p className="text-3xl font-bold text-amber-900">{duracion.totalHoras}h</p>
                              <p className="text-xs text-amber-700 mt-1">
                                Basado en {horasSemanales} horas semanales
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* PASO 5: Documentos */}
              {currentStep === 4 && (
                <Card className="border-2 border-red-100 shadow-md">
                  <CardHeader className="bg-gradient-to-r from-red-50 to-white">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center">
                          <Upload className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <CardTitle className="text-2xl font-bold text-gray-900">Documentos de Práctica</CardTitle>
                          <CardDescription className="text-sm text-gray-500 mt-1">
                            Obligatorio - Debes subir 3 documentos requeridos
                          </CardDescription>
                        </div>
                      </div>
                      <span className="px-3 py-1.5 bg-red-100 text-red-700 text-xs font-semibold rounded-full">
                        OBLIGATORIO *
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-6 space-y-4">
                    {/* Lista de archivos seleccionados */}
                    {selectedFiles.length > 0 && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="text-sm font-bold text-gray-700">
                            Archivos seleccionados ({selectedFiles.length}/3)
                          </h4>
                        </div>
                        {selectedFiles.map((file, index) => (
                          <div key={index} className="bg-emerald-50 border-2 border-emerald-200 rounded-xl p-4 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-emerald-500 rounded-lg flex items-center justify-center">
                                <CheckCircle2 className="w-5 h-5 text-white" />
                              </div>
                              <div>
                                <p className="font-semibold text-emerald-900">{file.name}</p>
                                <p className="text-sm text-emerald-700">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRemoveFile(index)}
                              className="text-red-500 hover:text-red-700 transition-colors"
                              title="Eliminar archivo"
                            >
                              <X className="w-5 h-5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Botón para agregar más archivos */}
                    {selectedFiles.length < 3 && (
                      <label className="block cursor-pointer group">
                        <div className="border-2 border-dashed border-red-300 rounded-xl p-8 text-center hover:border-red-500 hover:bg-red-50 transition-all">
                          <div className="w-16 h-16 mx-auto bg-red-100 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                            <Upload className="w-8 h-8 text-red-600" />
                          </div>
                          <p className="text-gray-900 font-semibold mb-1">
                            {selectedFiles.length === 0 ? 'Click para subir los 3 documentos requeridos' : 'Agregar más archivos'}
                          </p>
                          <p className="text-sm text-gray-500">
                            PDF (máximo 5MB por archivo) - {3 - selectedFiles.length} restante(s)
                          </p>
                        </div>
                        <input
                          type="file"
                          accept=".pdf"
                          multiple
                          onChange={handleFileChange}
                          className="hidden"
                        />
                      </label>
                    )}

                    {/* Mensaje cuando se alcanza el límite */}
                    {selectedFiles.length === 3 && (
                      <div className="bg-green-50 border-2 border-green-200 rounded-xl p-4 text-center">
                        <CheckCircle2 className="w-12 h-12 text-green-600 mx-auto mb-2" />
                        <p className="text-sm font-bold text-green-900">
                          ¡Perfecto! Has subido los 3 documentos obligatorios
                        </p>
                        <p className="text-xs text-green-700 mt-1">
                          Puedes eliminar archivos para agregar otros si es necesario
                        </p>
                      </div>
                    )}

                    {/* Advertencia si faltan documentos */}
                    {selectedFiles.length < 3 && selectedFiles.length > 0 && (
                      <div className="bg-yellow-50 border-2 border-yellow-200 rounded-xl p-4 text-center">
                        <AlertCircle className="w-10 h-10 text-yellow-600 mx-auto mb-2" />
                        <p className="text-sm font-bold text-yellow-900">
                          Faltan {3 - selectedFiles.length} documento(s)
                        </p>
                        <p className="text-xs text-yellow-700 mt-1">
                          Debes subir los 3 documentos obligatorios para continuar
                        </p>
                      </div>
                    )}

                    {/* Info de tipos de documentos */}
                    <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4">
                      <h4 className="text-sm font-bold text-red-900 mb-3 flex items-center gap-2">
                        <FileText className="w-5 h-5" />
                        Documentos Obligatorios para PPP
                      </h4>
                      <ul className="text-sm text-red-800 space-y-2">
                        <li className="flex items-center gap-2">
                          <span className="w-6 h-6 bg-red-600 text-white rounded-full flex items-center justify-center text-xs font-bold">1</span>
                          <span className="font-semibold">Carta de Aceptación</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <span className="w-6 h-6 bg-red-600 text-white rounded-full flex items-center justify-center text-xs font-bold">2</span>
                          <span className="font-semibold">Constancia de Trabajo</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <span className="w-6 h-6 bg-red-600 text-white rounded-full flex items-center justify-center text-xs font-bold">3</span>
                          <span className="font-semibold">Convenio de PPP</span>
                        </li>
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              )}
            </FormWizard>
          </form>
        </div>
      </DashboardLayout>
    </>
  );
}
