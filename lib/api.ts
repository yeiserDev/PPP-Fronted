import { ERROR_MESSAGES } from './constants';

interface ApiConfig {
  baseUrl: string;
  headers?: HeadersInit;
}

class ApiClient {
  private baseUrl: string;
  private defaultHeaders: HeadersInit;

  constructor(config: ApiConfig) {
    this.baseUrl = config.baseUrl;
    this.defaultHeaders = {
      'Content-Type': 'application/json',
      ...config.headers,
    };
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;

    // Obtener token de localStorage automáticamente
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

    // ⚠️ NO agregar defaultHeaders si el body es FormData
    const isFormData = options.body instanceof FormData;

    const headers: HeadersInit = isFormData
      ? { ...options.headers } // Solo headers personalizados para FormData
      : { ...this.defaultHeaders, ...options.headers }; // defaultHeaders + personalizados para JSON

    // Agregar token si existe
    if (token) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
    }

    const config: RequestInit = {
      ...options,
      headers,
      mode: 'cors',
      credentials: 'include',
    };

    // 🔍 DEBUG: Log de la petición
    console.log('🌐 Fetching:', url);
    console.log('📦 Method:', options.method || 'GET');
    console.log('🔑 Has token:', !!token);
    console.log('📋 Headers:', headers);

    try {
      const response = await fetch(url, config);

      // 🔍 DEBUG: Log de la respuesta
      console.log('📨 Response status:', response.status, response.statusText);

      if (!response.ok) {
        // Intentar parsear el error como JSON
        let errorData: any = {};
        const contentType = response.headers.get('content-type');

        try {
          if (contentType && contentType.includes('application/json')) {
            errorData = await response.json();
          } else {
            // Si no es JSON, leer como texto
            const textError = await response.text();
            console.error('❌ Error del servidor (texto):', textError);
            errorData = { message: textError || `Error ${response.status}: ${response.statusText}` };
          }
        } catch (parseError) {
          console.error('❌ No se pudo parsear el error:', parseError);
          errorData = { message: `Error ${response.status}: ${response.statusText}` };
        }

        // Solo mostrar error si tiene información relevante
        if (errorData && Object.keys(errorData).length > 0 && errorData.message) {
          console.error('❌ Error del servidor:', errorData);
        }

        if (response.status === 401) {
          throw new Error(errorData.message || ERROR_MESSAGES.UNAUTHORIZED);
        }
        if (response.status === 404) {
          throw new Error(errorData.message || ERROR_MESSAGES.NOT_FOUND);
        }
        if (response.status >= 500) {
          throw new Error(errorData.message || ERROR_MESSAGES.SERVER_ERROR);
        }

        throw new Error(errorData.message || ERROR_MESSAGES.VALIDATION_ERROR);
      }

      // Si la respuesta es exitosa, intentar parsear como JSON
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        return await response.json();
      }

      // Si no es JSON (ej: DELETE 204 No Content), retornar objeto vacío
      return {} as T;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error(ERROR_MESSAGES.NETWORK_ERROR);
    }
  }

  async get<T>(endpoint: string, options?: RequestInit): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'GET' });
  }

  async post<T>(endpoint: string, data?: any, options?: RequestInit): Promise<T> {
    // Si data es FormData, no hacer JSON.stringify ni agregar Content-Type
    const isFormData = data instanceof FormData;

    return this.request<T>(endpoint, {
      ...options,
      method: 'POST',
      body: isFormData ? data : (data ? JSON.stringify(data) : undefined),
      // ⚠️ NO agregar headers aquí, el método request() ya los maneja
    });
  }

  async put<T>(endpoint: string, data?: any, options?: RequestInit): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async patch<T>(endpoint: string, data?: any, options?: RequestInit): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete<T>(endpoint: string, options?: RequestInit): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'DELETE' });
  }

  setAuthToken(token: string) {
    this.defaultHeaders = {
      ...this.defaultHeaders,
      Authorization: `Bearer ${token}`,
    };
  }

  clearAuthToken() {
    const { Authorization, ...rest } = this.defaultHeaders as any;
    this.defaultHeaders = rest;
  }
}

// Instancia del cliente API
export const apiClient = new ApiClient({
  baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000',
});

export default apiClient;
