'use client';

import { useState, useEffect } from 'react';
import { apiClient } from '@/lib/api';

export default function TestUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [token, setToken] = useState('');

  useEffect(() => {
    // Obtener token guardado
    const savedToken = localStorage.getItem('token');
    if (savedToken) {
      setToken(savedToken);
    }
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    setError('');

    try {
      console.log('🔍 Obteniendo token de localStorage...');
      const currentToken = localStorage.getItem('token');
      console.log('🎫 Token:', currentToken ? `${currentToken.substring(0, 20)}...` : 'NO HAY TOKEN');

      console.log('📡 Haciendo petición a /api/users...');

      const response = await apiClient.get<any>('/api/users');

      console.log('✅ Respuesta recibida:', response);

      if (response.success && response.data) {
        setUsers(response.data);
      } else {
        setError('No se pudieron obtener los usuarios');
      }
    } catch (err: any) {
      console.error('❌ Error:', err);
      setError(err.message || 'Error al obtener usuarios');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h1 className="text-2xl font-bold mb-4">Test: Listar Usuarios</h1>
          <p className="text-sm text-gray-600 mb-4">
            Esta página prueba que el token JWT se envíe correctamente al backend
          </p>

          <div className="mb-4 p-3 bg-blue-50 rounded text-sm">
            <p className="font-semibold mb-1">Token guardado:</p>
            <p className="font-mono text-xs break-all">
              {token || 'No hay token guardado. Haz login primero.'}
            </p>
          </div>

          <button
            onClick={fetchUsers}
            disabled={loading || !token}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {loading ? 'Cargando...' : 'Obtener Usuarios'}
          </button>

          {!token && (
            <p className="mt-4 text-sm text-red-600">
              ⚠️ No tienes un token. Por favor, ve a{' '}
              <a href="/login" className="underline">
                /login
              </a>{' '}
              primero.
            </p>
          )}
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded mb-6">
            <strong>Error:</strong> {error}
          </div>
        )}

        {users.length > 0 && (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-6 py-4 bg-gray-50 border-b">
              <h2 className="text-lg font-semibold">
                Usuarios ({users.length})
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Nombre
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Email
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Rol
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      DNI
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {users.map((user: any, index: number) => (
                    <tr key={user.id || index} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        {user.nombres} {user.apellidos}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {user.email}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-2 py-1 text-xs font-medium rounded bg-blue-100 text-blue-800">
                          {user.rol}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {user.dni}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="mt-6 text-center">
          <a
            href="/login"
            className="text-blue-600 hover:underline text-sm"
          >
            ← Volver al Login
          </a>
        </div>
      </div>
    </div>
  );
}
