# SYNC_INFO.md - Sistema de Sincronización Backend ↔ Frontend

**Fecha**: 2025-01-08
**Estado**: Activo

---

## 📋 PROPÓSITO

Este documento explica cómo funciona el sistema de sincronización automática del archivo `CONTEXT_SHARED.md` entre el backend y el frontend usando Git Hooks.

---

## 🔄 FLUJO DE SINCRONIZACIÓN

### Diagrama del Proceso

```
┌─────────────────────┐
│ Backend Developer   │
│ Modifica API        │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────────────┐
│ Actualiza CONTEXT_SHARED.md │
│ (en ppp-backend)             │
└──────────┬──────────────────┘
           │
           ▼
┌─────────────────────────────┐
│ git add CONTEXT_SHARED.md   │
│ git commit -m "..."         │
└──────────┬──────────────────┘
           │
           ▼
┌─────────────────────────────┐
│ Hook: post-commit ejecuta   │
│ (automáticamente)           │
└──────────┬──────────────────┘
           │
           ▼
┌─────────────────────────────┐
│ sync-context.sh             │
│ Copia archivo a frontend    │
└──────────┬──────────────────┘
           │
           ▼
┌─────────────────────────────┐
│ ppp-frontend/               │
│ CONTEXT_SHARED.md           │
│ (actualizado)               │
└──────────┬──────────────────┘
           │
           ▼
┌─────────────────────────────┐
│ Frontend Developer          │
│ git add CONTEXT_SHARED.md   │
│ git commit                  │
└─────────────────────────────┘
```

---

## 📂 ARCHIVOS INVOLUCRADOS

### En el Backend (`../ppp-backend/`)

| Archivo | Descripción |
|---------|-------------|
| `CONTEXT_SHARED.md` | **Fuente de verdad** - Contrato de API completo |
| `.git/hooks/post-commit` | Git Hook que se ejecuta tras cada commit |
| `sync-context.sh` | Script que copia el archivo al frontend |
| `install-git-hooks.sh` | Instalador del Git Hook |
| `SYNC_SETUP.md` | Documentación completa del setup |

### En el Frontend (este proyecto)

| Archivo | Descripción |
|---------|-------------|
| `CONTEXT_SHARED.md` | **Copia sincronizada** - Consumida por el frontend |
| `CLAUDE.md` | Documentación del frontend (este archivo) |
| `SYNC_INFO.md` | Este archivo - Info de sincronización |

---

## 🛠️ CONFIGURACIÓN (Ya realizada)

El sistema ya está configurado en el backend. **NO necesitas hacer nada** para recibir actualizaciones.

### ¿Cómo se instaló? (Para referencia)

En el backend se ejecutaron estos pasos:

```bash
cd ppp-backend

# 1. Instalar Git Hooks
./install-git-hooks.sh

# 2. Verificar instalación
ls -la .git/hooks/post-commit

# 3. Probar sincronización
./sync-context.sh
```

---

## 📖 CÓMO USAR EL SISTEMA

### Como Desarrollador Frontend

**Pasos normales de trabajo:**

1. **Trabaja normalmente** en el frontend
2. **Periódicamente** haz `git pull` para recibir actualizaciones
3. **Si ves cambios** en `CONTEXT_SHARED.md`:
   - Revisa los cambios: `git diff CONTEXT_SHARED.md`
   - Actualiza tus tipos TypeScript si es necesario
   - Actualiza validaciones si es necesario
4. **Commitea** los cambios necesarios en tu código

### Ejemplo de Workflow

```bash
# 1. Inicias tu día
git pull origin main

# 2. Ves que CONTEXT_SHARED.md cambió
git log --oneline -5
# Output: "Sync: CONTEXT_SHARED.md actualizado desde backend"

# 3. Revisas qué cambió
git diff HEAD~1 CONTEXT_SHARED.md

# 4. Ves que se agregó un nuevo campo 'horario' en Solicitud
# Actualizas types/solicitud.ts
# Actualizas lib/validations.ts si es necesario

# 5. Commiteas tus cambios
git add types/solicitud.ts lib/validations.ts
git commit -m "feat: agregar campo horario en Solicitud"
```

---

## ⚠️ REGLAS IMPORTANTES

### ✅ Hacer

- ✅ **Consultar** `CONTEXT_SHARED.md` antes de consumir endpoints
- ✅ **Revisar** cambios cuando se actualice el archivo
- ✅ **Actualizar** tipos TypeScript tras cambios
- ✅ **Commitear** `CONTEXT_SHARED.md` cuando lo recibas
- ✅ **Reportar** inconsistencias al equipo backend

### ❌ NO Hacer

- ❌ **NO editar** `CONTEXT_SHARED.md` manualmente en el frontend
- ❌ **NO ignorar** cambios en este archivo
- ❌ **NO inventar** campos o endpoints no documentados
- ❌ **NO usar** tipos desactualizados

---

## 🔍 VERIFICAR SINCRONIZACIÓN

### Comando para verificar si está sincronizado

```bash
# Comparar con el backend
diff CONTEXT_SHARED.md ../ppp-backend/CONTEXT_SHARED.md

# Si no hay output, están sincronizados ✅
# Si hay diferencias, ejecuta sync manual
```

### Sincronización Manual

Si por alguna razón necesitas forzar la sincronización:

```bash
# Desde el directorio del backend
cd ../ppp-backend
./sync-context.sh

# Vuelve al frontend
cd ../ppp-frontend

# Verifica los cambios
git status
git diff CONTEXT_SHARED.md

# Commitea
git add CONTEXT_SHARED.md
git commit -m "sync: actualizar CONTEXT_SHARED.md manualmente"
```

---

## 🐛 TROUBLESHOOTING

### Problema: CONTEXT_SHARED.md no se actualiza

**Causa**: El Git Hook no está instalado en el backend

**Solución**:
```bash
cd ../ppp-backend
./install-git-hooks.sh
```

### Problema: Diferencias entre backend y frontend

**Causa**: Alguien editó manualmente en el frontend

**Solución**:
```bash
# Forzar copia desde backend
cd ../ppp-backend
./sync-context.sh

# Verificar
cd ../ppp-frontend
git diff CONTEXT_SHARED.md
```

### Problema: No entiendo un cambio en el contrato

**Causa**: Falta de comunicación

**Solución**:
1. Revisar el changelog del backend: `../ppp-backend/CLAUDE.md`
2. Consultar con el desarrollador backend
3. Revisar el commit del backend que generó el cambio

---

## 📊 ESTADÍSTICAS

### Estado Actual

- **Última sincronización**: 2025-01-08
- **Versión CONTEXT_SHARED**: 1.0
- **Endpoints documentados**: 43/43 (100%)
- **Modelos documentados**: 5 (User, Empresa, Solicitud, Practica, Evaluacion)

### Historial de Sincronizaciones

| Fecha | Cambio | Impacto Frontend |
|-------|--------|------------------|
| 2025-01-08 | Sincronización inicial | Actualización completa de tipos |
| (futuro) | Nuevos endpoints | Agregar a `API_ENDPOINTS` |
| (futuro) | Cambio de campos | Actualizar tipos TypeScript |

---

## 📚 DOCUMENTACIÓN RELACIONADA

- **Backend**: `../ppp-backend/CLAUDE.md` - Reglas del backend
- **Backend**: `../ppp-backend/SYNC_SETUP.md` - Setup completo del sistema
- **Frontend**: `CLAUDE.md` - Reglas del frontend (este proyecto)
- **Contrato**: `CONTEXT_SHARED.md` - API contract (sincronizado)

---

## 🎯 PRÓXIMOS PASOS

Después de recibir una actualización de `CONTEXT_SHARED.md`:

1. [ ] Revisar cambios en el contrato
2. [ ] Actualizar tipos TypeScript (`types/*.ts`)
3. [ ] Actualizar validaciones Zod (`lib/validations.ts`)
4. [ ] Actualizar constantes (`lib/constants.ts`)
5. [ ] Actualizar hooks si es necesario (`hooks/*.ts`)
6. [ ] Probar endpoints nuevos/modificados
7. [ ] Actualizar tests si existen
8. [ ] Commitear cambios

---

**Fin de SYNC_INFO.md**

**Nota**: Este sistema garantiza que frontend y backend siempre estén sincronizados. Cualquier cambio en la API se refleja automáticamente en la documentación que consume el frontend.
