'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { FaGoogle, FaFacebookF, FaApple, FaEye, FaEyeSlash } from 'react-icons/fa';
import { apiClient } from '@/lib/api';

const LoginPage = () => {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await apiClient.post<any>('/api/auth/login', {
        email,
        password,
      });

      console.log('Login response:', response); // Debug

      // El backend devuelve { success: true, data: { token, user } }
      if (response.success && response.data) {
        const { token, user } = response.data;

        if (token && user) {
          // Guardar token y usuario en localStorage
          localStorage.setItem('token', token);
          localStorage.setItem('user', JSON.stringify(user));
          apiClient.setAuthToken(token);

          console.log('Usuario autenticado:', user); // Debug

          // Redirigir según el rol del usuario
          const userRole = user.rol;
          switch (userRole) {
            case 'estudiante':
              router.push('/dashboard/estudiante');
              break;
            case 'coordinador':
              router.push('/dashboard/coordinador');
              break;
            case 'supervisor':
              router.push('/dashboard/supervisor');
              break;
            case 'administrador':
              router.push('/dashboard/admin');
              break;
            default:
              router.push('/');
          }
        } else {
          setError('Respuesta inválida del servidor');
        }
      } else {
        setError('Error al iniciar sesión');
      }
    } catch (err: any) {
      console.error('Login error:', err); // Debug
      setError(err.message || 'Error al iniciar sesión');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocialLogin = (provider: string) => {
    console.log(`Login con ${provider}`);
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4">
      {/* Imagen de fondo */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/images/lima.jpg')" }}
      >
        {/* Overlay oscuro más suave */}
        <div className="absolute inset-0 bg-black/15"></div>
      </div>

      {/* Logo IASD en esquina inferior derecha */}
      <div className="absolute bottom-6 right-6 z-20">
        <Image
          src="/images/logo_iasd.png"
          alt="Logo IASD"
          width={80}
          height={80}
          className="object-contain opacity-90"
        />
      </div>

      {/* Contenido */}
      <div className="w-full max-w-sm relative z-10">
        {/* Card principal con efecto glassmorphism */}
        <div className="bg-white/15 backdrop-blur-lg rounded-3xl shadow-2xl p-8 border border-white/30">
          {/* Header */}
          <div className="text-center mb-8">
            {/* Logo IASD */}
            <div className="flex justify-center mb-4">
              <Image
                src="/images/upeu.png"
                alt="Logo IASD"
                width={150}
                height={150}
                priority
                className="object-contain"
              />
            </div>
          </div>
          <br />
          {/* Formulario */}
          <form onSubmit={handleSubmit} className="space-y-6 flex flex-col items-center">
            {/* Email */}
            <div className="w-4/4">
              <label htmlFor="email" className="block text-sm font-medium text-white mb-2">
                Correo electrónico
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Ingrese su correo"
                className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition shadow-sm"
                required
              />
            </div>

            {/* Password */}
            <div className="w-4/4">
              <label htmlFor="password" className="block text-sm font-medium text-white mb-2">
                Contraseña
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition shadow-sm"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <FaEyeSlash size={20} /> : <FaEye size={20} />}
                </button>
              </div>
            </div>

            {/* Forgot password */}
            <div className="w-4/4 text-right">
              <Link href="/forgot-password" className="text-sm text-white hover:text-gray-200">
                ¿Olvidaste tu contraseña?
              </Link>
            </div>

            {/* Error */}
            {error && (
              <div className="w-3/4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            {/* Submit button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-3/4 disabled:bg-gray-400 text-white font-semibold py-2.5 px-4 rounded-lg transition-colors"
              style={{ backgroundColor: isLoading ? undefined : '#003465' }}
              onMouseEnter={(e) => !isLoading && (e.currentTarget.style.backgroundColor = '#002a52')}
              onMouseLeave={(e) => !isLoading && (e.currentTarget.style.backgroundColor = '#003465')}
            >
              {isLoading ? 'Ingresando...' : 'Ingresar'}
            </button>
          </form>

        </div>
      </div>
    </div>
  );
};

export default LoginPage;
