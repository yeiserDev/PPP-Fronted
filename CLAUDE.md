# CLAUDE.md - Sistema PPP Frontend

**Versión**: 8.0
**Última actualización**: 2025-01-14 10:30
**Estado**: ✅ Dashboard Moderno Completo + Seguridad Implementada + Documentación Actualizada

---

## 🔄 FLUJO DE TRABAJO BACKEND ↔ FRONTEND

### 📌 Propósito de los Archivos

**CLAUDE.md (Backend):**
- ❌ **NO se edita manualmente**
- ✅ Guía para que Claude Code entienda el proyecto backend
- ✅ Contiene reglas, convenciones, arquitectura
- 📍 Ubicación: `ppp-backend/CLAUDE.md`

**CLAUDE.md (Frontend):**
- ❌ **NO se edita manualmente**
- ✅ Guía para que Claude Code entienda el proyecto frontend
- ✅ Contiene reglas, convenciones, estructura
- 📍 Ubicación: `ppp-frontend/CLAUDE.md` (este archivo)

**CONTEXT_SHARED.md (Compartido):**
- ✅ **SÍ se edita manualmente** cuando cambia la API
- ✅ Contrato oficial entre backend y frontend
- ✅ Documenta todos los endpoints con request/response
- 📍 Ubicación: `../CONTEXT_SHARED.md` (raíz del proyecto)

---

### 📤 Backend → Frontend (Agregar/Modificar Endpoint)

```bash
# 1. Desarrollas el endpoint en backend
cd ppp-backend
vim src/controllers/users.controller.js

# 2. ⚠️ NO actualizas CLAUDE.md (es solo para Claude Code como referencia)
#    CLAUDE.md = Guías para que Claude te ayude a desarrollar

# 3. ✅ SÍ actualizas CONTEXT_SHARED.md (contrato con frontend)
vim ../CONTEXT_SHARED.md
# Agregas:
# ✅ POST /api/users/bulk
# Request: { users: [...] }
# Response: { success: true, data: [...] }

# 4. Commit backend
git add .
git commit -m "feat: Add bulk users endpoint"
git push

# 5. Frontend ahora puede leer ../CONTEXT_SHARED.md
cd ../ppp-frontend
# Frontend lee el contrato y ya sabe que existe POST /api/users/bulk
```

---

### 📥 Frontend → Backend (Solicitar Nuevo Endpoint)

```bash
# 1. Frontend necesita un endpoint que NO existe
cd ppp-frontend

# 2. ✅ Actualizas CONTEXT_SHARED.md con lo que NECESITAS
vim ../CONTEXT_SHARED.md
# Agregas (como especificación):
# ⏳ TODO: POST /api/users/export
# Request: { format: 'csv' | 'excel' }
# Response: { success: true, url: string }
# Prioridad: ALTA

# 3. Commit frontend (documentas la necesidad)
git add .
git commit -m "docs: Request export users endpoint"
git push

# 4. Avisas al backend (tú mismo)
# O simplemente vas al backend y lo implementas

# 5. Implementas en backend
cd ../ppp-backend
vim src/controllers/users.controller.js
# Implementas POST /api/users/export

# 6. Actualizas CONTEXT_SHARED.md (cambias ⏳ TODO → ✅)
vim ../CONTEXT_SHARED.md
# Cambias:
# ⏳ TODO: POST /api/users/export
# Por:
# ✅ POST /api/users/export (IMPLEMENTADO)

# 7. Commit backend
git add .
git commit -m "feat: Implement users export endpoint"
git push

# 8. Vuelves al frontend y consumes el endpoint
cd ../ppp-frontend
# Ya está listo en ../CONTEXT_SHARED.md
```

---

## ⚠️ INSTRUCCIÓN CRÍTICA - LEER PRIMERO

**ANTES de consumir CUALQUIER endpoint del backend:**

1. 📖 **LEE** [CONTEXT_SHARED.md](CONTEXT_SHARED.md) (contrato con backend)
2. 🔍 **VERIFICA** en el contrato:
   - Endpoints disponibles (✅ 43/43 implementados)
   - Estructura EXACTA de requests y responses
   - Nombres de campos (ej: `nombres` NO `nombre`)
   - Enums válidos (ej: `'PENDIENTE'` NO `'pendiente'`)
3. ✏️ **USA** exactamente los tipos y constantes documentados
4. ⚠️ **NUNCA** inventes tus propios nombres de campos o estados

### El Backend es la FUENTE DE VERDAD

```
Backend (define) → CONTEXT_SHARED.md (documenta) → Frontend (consume)
```

---

## CONTEXTO DEL PROYECTO

### Sistema
Sistema web de gestión de Prácticas Pre-Profesionales (PPP) para la Escuela Profesional de Ingeniería de Sistemas - Universidad Peruana Unión (UPeU).

**Frontend Next.js** que consume API REST del backend Node.js + Express + MongoDB.

### Stack Tecnológico Frontend
- **Framework**: Next.js 15 (App Router)
- **Lenguaje**: TypeScript
- **Estilos**: Tailwind CSS 4
- **Servidor Custom**: Express (SOLO sirve Next.js, NO para APIs)
- **Gestión de Estado**: React Context API + hooks
- **Formularios**: React Hook Form + Zod
- **HTTP Client**: Fetch API (clase ApiClient custom en `lib/api.ts`)
- **Autenticación**: JWT en localStorage

### Backend API
- **Stack**: Node.js + Express + MongoDB Atlas
- **URL Base**: `http://localhost:3000/api`
- **Puerto Backend**: 3000 (Frontend usa 3001)
- **Estado**: 28/43 endpoints implementados (65%)
- **Documentación completa**: Ver [CONTEXT_SHARED.md](CONTEXT_SHARED.md)

---

## REGLAS DE INTEGRACIÓN CON BACKEND

### ✅ SIEMPRE consultar CONTEXT_SHARED.md para:

- ✅ Ver qué endpoints están disponibles
- ✅ Conocer la estructura de requests/responses
- ✅ Usar los nombres exactos de campos
- ✅ Importar enums y constantes
- ✅ Saber qué códigos HTTP esperar

### ❌ NUNCA hacer esto:

- ❌ Crear Route Handlers en `app/api/*` (Next.js API Routes)
- ❌ Duplicar lógica de backend en el frontend
- ❌ Inventar nombres de campos (`nombre` vs `nombres`)
- ❌ Crear tus propios enums de estados
- ❌ Usar `any` en TypeScript
- ❌ Exponer tokens en variables `NEXT_PUBLIC_*`
- ❌ Correr en puerto 3000 (conflicto con backend)

---

## ✅ SINCRONIZACIÓN COMPLETADA

### Archivos Actualizados (2025-01-08)

**Tipos TypeScript** - Sincronizados con CONTEXT_SHARED.md:
- ✅ [types/auth.ts](types/auth.ts:1) - User con campos correctos (`nombres`, `apellidos`, `dni`)
- ✅ [types/api.ts](types/api.ts:1) - ApiResponse, ApiResponsePaginated
- ✅ [types/empresa.ts](types/empresa.ts:1) - **CREADO** - Modelo completo del backend
- ✅ [types/solicitud.ts](types/solicitud.ts:1) - **ACTUALIZADO** - Estructura correcta con estados en MAYÚSCULAS
- ✅ [types/practica.ts](types/practica.ts:1) - **ACTUALIZADO** - Asistencias y documentos correctos

**Validaciones y Constantes**:
- ✅ [lib/validations.ts](lib/validations.ts:1) - **CORREGIDO** - Usa `nombres`, `apellidos`, `dni`
- ✅ [lib/constants.ts](lib/constants.ts:1) - **ACTUALIZADO** - Estados en MAYÚSCULAS, endpoints sincronizados

**Infraestructura**:
- ✅ [lib/api.ts](lib/api.ts:1) - ApiClient funcional con manejo de JWT
- ✅ [CONTEXT_SHARED.md](CONTEXT_SHARED.md:1) - Contrato del backend (43 endpoints documentados)

### Cambios Importantes

**Estados ahora usan MAYÚSCULAS** ⚠️:
```typescript
// Antes (INCORRECTO)
estado: 'pendiente' | 'aprobado' | 'rechazado'

// Ahora (CORRECTO)
estado: 'PENDIENTE' | 'PLAZA_APROBADA' | 'PLAZA_RECHAZADA' |
        'DOCS_INICIALES_SUBIDOS' | 'EN_PROCESO' | 'FINALIZADA'
```

**Modalidades usan MAYÚSCULAS** ⚠️:
```typescript
// Antes (INCORRECTO)
modalidad: 'Presencial' | 'Remoto' | 'Híbrido'

// Ahora (CORRECTO)
modalidad: 'PRESENCIAL' | 'REMOTO' | 'HIBRIDO'
```

**Estructura de Solicitud cambió** ⚠️:
```typescript
// Antes (INCORRECTO)
empresaNombre: string;
empresaNit: string;
cargoSolicitado: string;

// Ahora (CORRECTO)
empresa: string | Empresa;        // ID o populado
modalidad: 'PRESENCIAL' | 'REMOTO' | 'HIBRIDO';
area_practica: string;
funciones_realizar: string;
supervisor_empresa: { nombres, apellidos, cargo, email, telefono };
```

---

## ESTADO REAL DEL PROYECTO FRONTEND

### ✅ Implementado y Funcional (Última Actualización: 2025-01-14)

**Configuración Base:**
- ✅ [.env.local](.env.local) - Variables de entorno correctas
- ✅ [server.ts](server.ts:1) - Express en puerto 3001
- ✅ [package.json](package.json:1) - Dependencias instaladas
- ✅ [tailwind.config.ts](tailwind.config.ts:1) - Tailwind CSS 4
- ✅ [next.config.ts](next.config.ts:1) - Next.js 15

**Cliente HTTP:**
- ✅ [lib/api.ts](lib/api.ts:1) - ApiClient funcional
  - Manejo automático de JWT desde localStorage
  - Manejo de errores 401, 423, 404, 500
  - Métodos GET, POST, PUT, DELETE

**Componentes UI Base:**
- ✅ [components/ui/button.tsx](components/ui/button.tsx:1)
- ✅ [components/ui/input.tsx](components/ui/input.tsx:1)
- ✅ [components/ui/card.tsx](components/ui/card.tsx:1)
- ✅ [components/ui/table.tsx](components/ui/table.tsx:1)
- ✅ [components/common/LoadingSpinner.tsx](components/common/LoadingSpinner.tsx:1)

**🎨 Componentes Dashboard Modernos (NUEVO):**
- ✅ [components/dashboard/DashboardLayout.tsx](components/dashboard/DashboardLayout.tsx:1) - Layout reutilizable con sidebar + content + aside
- ✅ [components/dashboard/DashboardHeader.tsx](components/dashboard/DashboardHeader.tsx:1) - Header azul #003465 con logo UPeU
- ✅ [components/dashboard/CurrentTimeClock.tsx](components/dashboard/CurrentTimeClock.tsx:1) - Reloj flip cards en tiempo real
- ✅ [components/dashboard/ModernCalendar.tsx](components/dashboard/ModernCalendar.tsx:1) - Calendario minimalista navegable
- ✅ [components/dashboard/NotificationsPanel.tsx](components/dashboard/NotificationsPanel.tsx:1) - Panel de notificaciones con 4 tipos

**🔐 Autenticación y Seguridad:**
- ✅ [app/(auth)/login/page.tsx](app/(auth)/login/page.tsx:1) - Login con glassmorphism
- ✅ [components/auth/ProtectedRoute.tsx](components/auth/ProtectedRoute.tsx:1) - Middleware de protección + verificación de roles

**📄 Páginas Dashboard Protegidas (COMPLETAS):**
- ✅ [app/dashboard/estudiante/page.tsx](app/dashboard/estudiante/page.tsx:1) - Dashboard estudiante funcional
- ✅ [app/dashboard/coordinador/page.tsx](app/dashboard/coordinador/page.tsx:1) - Dashboard coordinador funcional
- ✅ [app/dashboard/supervisor/page.tsx](app/dashboard/supervisor/page.tsx:1) - Dashboard supervisor funcional
- ✅ [app/dashboard/admin/page.tsx](app/dashboard/admin/page.tsx:1) - Dashboard admin funcional

**Páginas Generales:**
- ✅ [app/test-users/page.tsx](app/test-users/page.tsx:1) - Testing de auth
- ✅ [app/page.tsx](app/page.tsx:1) - Página principal con redirect
- ✅ [app/loading.tsx](app/loading.tsx:1) - Loading global
- ✅ [app/not-found.tsx](app/not-found.tsx:1) - 404 page

**Hooks:**
- ✅ [hooks/useAuth.ts](hooks/useAuth.ts:1) - Autenticación completa
- ✅ [hooks/useSolicitudes.ts](hooks/useSolicitudes.ts:1) - CRUD solicitudes
- ✅ [hooks/usePracticas.ts](hooks/usePracticas.ts:1) - Gestión de prácticas

**Tipos TypeScript (Sincronizados):**
- ✅ [types/auth.ts](types/auth.ts:1) - User con campos correctos
- ✅ [types/api.ts](types/api.ts:1) - ApiResponse, ApiResponsePaginated
- ✅ [types/empresa.ts](types/empresa.ts:1) - Modelo completo Empresa
- ✅ [types/solicitud.ts](types/solicitud.ts:1) - Solicitud con estados MAYÚSCULAS
- ✅ [types/practica.ts](types/practica.ts:1) - Practica con asistencias y documentos

**Utilidades:**
- ✅ [lib/constants.ts](lib/constants.ts:1) - Roles, estados, endpoints
- ✅ [lib/utils.ts](lib/utils.ts:1) - Utilidades generales
- ✅ [lib/validations.ts](lib/validations.ts:1) - Validaciones con campos correctos

### 🎯 Funcionalidades Dashboard Implementadas

**Dashboard Estudiante:**
- ✅ Mensaje de bienvenida personalizado con hora
- ✅ Sección "Avance de Prácticas Pre-Profesionales"
- ✅ 3 Acciones rápidas (Nueva Solicitud, Ver Solicitudes, Mis Prácticas)
- ✅ Reloj en tiempo real (flip cards)
- ✅ Calendario navegable
- ✅ Panel de notificaciones interactivo

**Sistema de Notificaciones:**
- ✅ 4 tipos: success, info, warning, error
- ✅ Marcar como leída (click)
- ✅ Marcar todas como leídas
- ✅ Ver todas / Ver menos
- ✅ Badge con contador de no leídas
- ✅ Mock data (listo para backend)

### ⏳ Pendiente de Implementar

1. **Formulario Nueva Solicitud** - Página vacía pendiente
2. **Listado de Solicitudes** - Tabla con paginación pendiente
3. **Validación de Solicitudes (Coordinador)** - Modal aprobar/rechazar pendiente
4. **Gestión de Prácticas (Estudiante)** - Asistencias y uploads pendiente
5. **Perfil de Usuario** - Edición de perfil pendiente
6. **Reportes y Estadísticas** - Dashboard stats pendiente

### 📂 Estructura Actual

```
ppp-frontend/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   │   ├── page.tsx           ✅ Login funcional
│   │   │   └── page-old.tsx       ⚠️ Archivo antiguo
│   │   └── layout.tsx             ✅
│   ├── (dashboard)/
│   │   ├── estudiante/
│   │   │   ├── solicitudes/
│   │   │   │   ├── page.tsx       ⚠️ Estructura vacía
│   │   │   │   └── nueva/page.tsx ⚠️ Estructura vacía
│   │   │   └── practicas/page.tsx ⚠️ Estructura vacía
│   │   ├── coordinador/
│   │   │   └── validaciones/page.tsx ⚠️ Estructura vacía
│   │   └── layout.tsx             ✅
│   ├── test-users/page.tsx        ✅ Testing
│   ├── layout.tsx                 ✅
│   ├── page.tsx                   ✅
│   ├── loading.tsx                ✅
│   └── not-found.tsx              ✅
├── components/
│   ├── ui/                        ✅ 4 componentes base
│   ├── layout/                    ✅ Sidebar, Header
│   ├── common/                    ✅ LoadingSpinner
│   └── forms/                     ❌ Vacío
├── lib/
│   ├── api.ts                     ✅ ApiClient funcional
│   ├── constants.ts               ✅ Constantes
│   ├── utils.ts                   ✅ Utilidades
│   └── validations.ts             ⚠️ Errores de nomenclatura
├── types/
│   ├── auth.ts                    ✅ Correcto
│   ├── api.ts                     ✅ Correcto
│   ├── solicitud.ts               ❌ Desincronizado
│   ├── practica.ts                ⚠️ No revisado
│   └── empresa.ts                 ❌ NO EXISTE
├── hooks/
│   ├── useAuth.ts                 ✅ Completo
│   ├── useSolicitudes.ts          ✅ Implementado
│   └── usePracticas.ts            ⚠️ Estructura base
├── contexts/                      ❌ Carpeta vacía
├── server.ts                      ✅ Puerto 3001
├── .env.local                     ✅
├── CLAUDE.md                      ✅ Este archivo
├── CONTEXT_SHARED.md              ✅ Contrato con backend
├── package.json                   ✅
├── tailwind.config.ts             ✅
├── next.config.ts                 ✅
├── tsconfig.json                  ✅
└── postcss.config.mjs             ✅
```

---

## VARIABLES DE ENTORNO OBLIGATORIAS

```env
# .env.local (NO commitear)

# ⚠️ Backend API URL
NEXT_PUBLIC_API_URL=http://localhost:3000

# ⚠️ Puerto frontend (DIFERENTE a backend)
PORT=3001

# Opcional
NEXT_PUBLIC_APP_NAME=Sistema PPP - UPeU
```

---

## CLIENTE HTTP - lib/api.ts

```typescript
// lib/api.ts
class ApiClient {
  private baseURL: string;
  private token: string | null = null;

  constructor() {
    this.baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
    
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('token');
    }
  }

  setAuthToken(token: string) {
    this.token = token;
    if (typeof window !== 'undefined') {
      localStorage.setItem('token', token);
    }
  }

  clearAuthToken() {
    this.token = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const response = await fetch(url, { ...options, headers });

    // ⚠️ Manejo de códigos HTTP del backend
    if (response.status === 401) {
      this.clearAuthToken();
      window.location.href = '/login';
      throw new Error('Sesión expirada');
    }

    if (response.status === 423) {
      const data = await response.json();
      throw new Error(data.message || 'Cuenta bloqueada');
    }

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Error en la petición');
    }

    return await response.json();
  }

  async get<T>(endpoint: string, params?: Record<string, any>): Promise<T> {
    const queryString = params 
      ? '?' + new URLSearchParams(params).toString()
      : '';
    return this.request<T>(`${endpoint}${queryString}`, { method: 'GET' });
  }

  async post<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async put<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
}

export const apiClient = new ApiClient();
```

---

## TIPOS TYPESCRIPT (SINCRONIZADOS CON BACKEND)

### types/auth.ts

```typescript
// types/auth.ts - ⚠️ SINCRONIZADO CON CONTEXT_SHARED.md
export interface User {
  _id: string;
  dni: string;
  codigo_estudiante?: string;
  nombres: string;                // ⚠️ PLURAL
  apellidos: string;              // ⚠️ PLURAL
  email: string;
  rol: 'estudiante' | 'coordinador' | 'supervisor' | 'administrador';
  estado: 'ACTIVO' | 'INACTIVO';
  telefono?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  success: true;
  token: string;
  user: User;
}
```

### types/api.ts

```typescript
// types/api.ts - Formato de respuestas del backend
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface ApiResponseWithPagination<T> {
  success: true;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface ApiError {
  success: false;
  message: string;
}
```

---

## CONSTANTES (IMPORTADAS DESDE BACKEND)

```typescript
// lib/constants.ts - ⚠️ SINCRONIZADO CON BACKEND
export const ROLES = {
  ESTUDIANTE: 'estudiante',
  COORDINADOR: 'coordinador',
  SUPERVISOR: 'supervisor',
  ADMINISTRADOR: 'administrador',
} as const;

export const ESTADOS_USUARIO = {
  ACTIVO: 'ACTIVO',
  INACTIVO: 'INACTIVO',
} as const;

export const ESTADOS_SOLICITUD = {
  PENDIENTE: 'PENDIENTE',
  PLAZA_APROBADA: 'PLAZA_APROBADA',
  PLAZA_RECHAZADA: 'PLAZA_RECHAZADA',
  DOCS_INICIALES_SUBIDOS: 'DOCS_INICIALES_SUBIDOS',
  EN_PROCESO: 'EN_PROCESO',
  FINALIZADA: 'FINALIZADA',
} as const;

export const AREAS_PRACTICA = {
  REDES: 'REDES',
  GESTION: 'GESTION',
  DESARROLLO: 'DESARROLLO',
} as const;
```

---

## CUSTOM HOOKS

### hooks/useAuth.ts

```typescript
'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { apiClient } from '@/lib/api';
import type { User, LoginCredentials, AuthResponse } from '@/types/auth';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
  hasRole: (roles: string[]) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const storedToken = localStorage.getItem('token');
    
    if (storedUser && storedToken) {
      setUser(JSON.parse(storedUser));
      apiClient.setAuthToken(storedToken);
    }
    
    setLoading(false);
  }, []);

  const login = async (credentials: LoginCredentials) => {
    const response = await apiClient.post<AuthResponse>('/api/auth/login', credentials);

    if (response.success) {
      setUser(response.user);
      apiClient.setAuthToken(response.token);
      localStorage.setItem('user', JSON.stringify(response.user));
    }
  };

  const logout = () => {
    setUser(null);
    apiClient.clearAuthToken();
  };

  const hasRole = (roles: string[]) => {
    return user ? roles.includes(user.rol) : false;
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, hasRole }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return context;
}
```

---

## VALIDACIONES CON ZOD

```typescript
// lib/validations.ts
import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Contraseña debe tener mínimo 6 caracteres'),
});

export const solicitudSchema = z.object({
  empresa: z.string().min(1, 'Empresa es requerida'),
  area_practica: z.enum(['REDES', 'GESTION', 'DESARROLLO']),
  fecha_inicio: z.string(),
  fecha_fin: z.string(),
  descripcion_actividades: z.string().min(10),
  jefe_inmediato: z.object({
    nombre: z.string().min(1),
    cargo: z.string().min(1),
    correo: z.string().email(),
  }),
  gerente: z.object({
    nombre: z.string().min(1),
    cargo: z.string().min(1),
    correo: z.string().email(),
  }),
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type SolicitudFormData = z.infer<typeof solicitudSchema>;
```

---

## CONVENCIONES DE CÓDIGO

### TypeScript
- Usar TypeScript en TODOS los archivos
- Definir tipos explícitos
- Evitar `any`, usar `unknown` si es necesario
- Preferir `interface` para objetos

### Componentes React
- Usar componentes funcionales con hooks
- PascalCase para componentes
- Server Components por defecto
- Marcar con `"use client"` solo cuando sea necesario

### Nombres de Archivos
- Componentes: `ComponentName.tsx`
- Hooks: `useHookName.ts`
- Tipos: `types.ts`

---

## USUARIOS DE PRUEBA

```typescript
const testUsers = [
  { email: 'admin@upeu.edu.pe', password: 'Admin123456', rol: 'administrador' },
  { email: 'coordinador@upeu.edu.pe', password: 'Coord123456', rol: 'coordinador' },
  { email: 'juan.perez@upeu.edu.pe', password: 'Estudiante123', rol: 'estudiante' }
];
```

---

## COMANDOS

```bash
# Desarrollo (puerto 3001)
npm run dev

# Build
npm run build

# Producción
npm start

# Linting
npm run lint
```

---

## 📋 CHECKLIST ANTES DE COMMITEAR

- [ ] Tipos TypeScript sincronizados con `CONTEXT_SHARED.md`
- [ ] Constantes importadas desde `lib/constants.ts`
- [ ] No hay `any` en el código
- [ ] Formularios validan con Zod
- [ ] ApiClient maneja errores 401/423
- [ ] Componentes usan Server Components cuando es posible
- [ ] No hay Route Handlers en `app/api/*`
- [ ] Puerto configurado en 3001

---

## 🎯 PLAN DE ACCIÓN ACTUALIZADO

### ✅ Fase 1: Sincronización con Backend (COMPLETADA)

- ✅ **types/solicitud.ts** - Sincronizado con backend
- ✅ **types/empresa.ts** - Creado con estructura completa
- ✅ **lib/validations.ts** - Corregido con campos correctos

### ✅ Fase 2: Autenticación y Seguridad (COMPLETADA)

- ✅ **ProtectedRoute** - Middleware de protección con verificación de roles
- ✅ **Login mejorado** - Glassmorphism + manejo de errores 401/423
- ✅ **Sistema de JWT** - Manejo automático en ApiClient

### ✅ Fase 3: Dashboard Moderno (COMPLETADA)

- ✅ **DashboardLayout** - Layout reutilizable para todos los roles
- ✅ **DashboardHeader** - Header azul corporativo con logo
- ✅ **CurrentTimeClock** - Reloj flip cards en tiempo real
- ✅ **ModernCalendar** - Calendario navegable sin bordes
- ✅ **NotificationsPanel** - Panel de notificaciones interactivo
- ✅ **4 Dashboards protegidos** - Estudiante, Coordinador, Supervisor, Admin

### 🔴 Fase 4: Formularios y CRUD (PRÓXIMO - ALTA PRIORIDAD)

1. **Formulario Nueva Solicitud** (Estudiante)
   - React Hook Form + Zod
   - Select de empresas desde `/api/empresas`
   - Upload de documentos (carta de aceptación)
   - Validaciones de fechas y horas
   - POST a `/api/solicitudes`

2. **Listado de Solicitudes** (Estudiante)
   - Tabla con paginación
   - Filtros por estado (borrador, pendiente, aprobado, etc.)
   - Acciones: Ver detalle, Editar, Cancelar
   - GET `/api/solicitudes?estudiante=:id`

3. **Validación de Solicitudes** (Coordinador)
   - Listado de pendientes con filtros
   - Modal de aprobar/rechazar con observaciones
   - Upload de carta de presentación
   - POST `/api/solicitudes/:id/validar`
   - POST `/api/solicitudes/:id/carta`

### 🟡 Fase 5: Gestión de Prácticas (MEDIA PRIORIDAD)

4. **Dashboard de Prácticas** (Estudiante)
   - Visualización de práctica activa
   - Progreso de horas (acumuladas vs requeridas)
   - Barra de progreso visual

5. **Registro de Asistencias** (Estudiante)
   - Formulario de registro diario
   - POST `/api/practicas/:id/asistencia`
   - Historial de asistencias

6. **Upload de Documentos** (Estudiante)
   - Plan de trabajo
   - Informes parciales
   - Informe final
   - POST `/api/practicas/:id/documento`

### 🟢 Fase 6: Componentes Reutilizables (BAJA PRIORIDAD)

7. **DataTable genérico** - Tabla con paginación, filtros, ordenamiento
8. **Modal reutilizable** - Modal base para confirmaciones y formularios
9. **Toast/Notificaciones** - Sistema de toast para mensajes temporales
10. **FileUpload** - Componente de upload con drag & drop
11. **SearchInput** - Input de búsqueda con debounce
12. **DateRangePicker** - Selector de rango de fechas

### 🔵 Fase 7: Características Avanzadas (FUTURA)

13. **Sistema de Notificaciones en Tiempo Real**
    - Implementar endpoints en backend
    - WebSockets o Server-Sent Events
    - Integrar con NotificationsPanel

14. **Reportes y Estadísticas**
    - Dashboard de métricas para coordinador
    - Gráficos de progreso (Chart.js o Recharts)
    - Exportación a PDF/Excel

15. **Perfil de Usuario**
    - Edición de datos personales
    - Cambio de contraseña
    - Upload de foto de perfil

16. **Sistema de Evaluaciones**
    - Formularios de evaluación
    - Visualización de notas
    - Rúbricas de evaluación

---

## 📋 CHECKLIST ANTES DE COMMITEAR

- [ ] Tipos TypeScript sincronizados con [CONTEXT_SHARED.md](CONTEXT_SHARED.md)
- [ ] Nombres de campos correctos (`nombres`, `apellidos`, `dni`)
- [ ] Constantes importadas desde [lib/constants.ts](lib/constants.ts)
- [ ] No hay `any` en el código
- [ ] Validaciones Zod usan nombres correctos del backend
- [ ] ApiClient maneja errores 401/423
- [ ] Componentes usan Server Components cuando es posible
- [ ] No hay Route Handlers en `app/api/*`
- [ ] Puerto configurado en 3001
- [ ] Verificar que endpoint esté implementado (✅) en CONTEXT_SHARED.md

---

## 🚀 USUARIOS DE PRUEBA

```typescript
// Administrador
{ email: 'admin@upeu.edu.pe', password: 'Admin123456', rol: 'administrador' }

// Coordinador
{ email: 'coordinador@upeu.edu.pe', password: 'Coord123456', rol: 'coordinador' }

// Estudiante 1
{ email: 'juan.perez@upeu.edu.pe', password: 'Estudiante123', rol: 'estudiante' }

// Estudiante 2
{ email: 'maria.lopez@upeu.edu.pe', password: 'Estudiante123', rol: 'estudiante' }
```

---

## 📚 ARCHIVOS RELACIONADOS

- **Backend**: `../ppp-backend/CLAUDE.md` - Documentación del backend
- **Contrato**: [CONTEXT_SHARED.md](CONTEXT_SHARED.md) - **Contrato backend ↔ frontend**
- **Este archivo**: [CLAUDE.md](CLAUDE.md) - Documentación del frontend

---

---

## 📊 RESUMEN DEL PROYECTO

**Versión**: 8.0
**Última actualización**: 2025-01-14 10:30
**Estado**: ✅ Dashboard Moderno Implementado - Listo para Fase 4 (Formularios y CRUD)

### Progreso Global
- **Frontend**: ~45% completado
  - ✅ Autenticación y Seguridad: 100%
  - ✅ Dashboard UI: 100%
  - ✅ Tipos TypeScript: 100%
  - ⏳ Formularios: 0%
  - ⏳ CRUD Operations: 0%
  - ⏳ Uploads: 0%

- **Backend**: ~75% completado (ver CONTEXT_SHARED.md)

### Próximos Pasos Inmediatos

**Prioridad ALTA (Semana 1-2):**
1. Implementar Formulario Nueva Solicitud
2. Implementar Listado de Solicitudes
3. Implementar Validación de Solicitudes (Coordinador)

**Prioridad MEDIA (Semana 3-4):**
4. Dashboard de Prácticas
5. Registro de Asistencias
6. Upload de Documentos

---

**Documentación relacionada:**
- Ver [CONTEXT_SHARED.md](../CONTEXT_SHARED.md) para el contrato completo con backend
- Ver este archivo para las convenciones y arquitectura del frontend