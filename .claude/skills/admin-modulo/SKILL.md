---
name: admin-modulo
description: Implementa un módulo nuevo o una funcionalidad del backoffice cancha-ya-admin (clubes, soporte, auditoría, sistema, configuración, suscripciones, ventas, comunicaciones) de punta a punta — endpoint /admin en la API, tipos, service, hook, pantalla y checkbox en FUNCIONALIDADES.md. Usar cuando se pide "hacé el módulo X del admin", "agregá al admin…" o al reemplazar un ModulePlaceholder.
argument-hint: [módulo o funcionalidad]
---

# Módulo del admin — $ARGUMENTS

1. **Ubicar la funcionalidad** en `cancha-ya-admin/FUNCIONALIDADES.md` (fase y alcance). Si no está, agregarla ahí primero y confirmar con el usuario.
2. **API primero** (`cancha-ya-api`, skills `nest-modulo` y `endpoint-seguro`):
   - Rutas bajo `/admin/**`, en `src/admin/<módulo>/`, con `PlatformRoleGuard` + `@PlatformRoles(...)` (nunca el guard de club).
   - Escrituras con `AdminAuditInterceptor` y `reason` obligatorio en el DTO.
   - Las queries del admin **sí** cruzan clubes, pero paginadas (máx. 100) y sin traer datos personales que la pantalla no muestra.
   - Tests: acceso por rol (un `support` no entra a suscripciones → 403), auditoría guardada, paginación.
   - Documentar en `docs/contrato-api.md` (sección Admin).
3. **Admin:**
   - Tipos en `lib/types/admin.ts`, función en `lib/services/admin.service.ts`, hook en `hooks/` con TanStack Query (keys `['admin', <recurso>, filtros]`; invalidar al mutar).
   - Pantalla en `app/(panel)/<módulo>/`: reemplazar `ModulePlaceholder`. Componentes del módulo en `components/<módulo>/`. Ningún archivo de más de ~200 líneas.
   - Estados: `QueryState` para carga y error, mensaje de vacío propio, tablas dentro de `overflow-x-auto`.
   - Acciones que cambian datos: seguir la skill `accion-sensible`.
   - Borrar el mock del recurso en `lib/mocks/` cuando el endpoint real exista.
4. **Cerrar:** quitar `features` del módulo en `lib/navigation.ts` si ya no es placeholder, marcar `[x]` en `FUNCIONALIDADES.md`, correr `npm run lint && npm run typecheck && npm test && npm run build`, y pasar `code-reviewer` (y `security-reviewer` si toca auth, impersonación o datos personales).
