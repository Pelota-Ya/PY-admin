---
name: accion-sensible
description: Patrón obligatorio para acciones del admin que cambian datos de un club o jugador — suspender o reactivar un club, cancelar o mover reservas, resetear contraseñas, impersonar ("entrar como el club"), cambiar planes, borrar datos personales. Confirmación, motivo, auditoría y permisos. Usar siempre que un botón del admin modifique algo que no es del propio equipo.
---

# Acción sensible en el admin

Toda acción de este tipo cumple las 5 reglas. Si falta una, no está terminada.

1. **Permiso en la API:** `@PlatformRoles(...)` con el rol mínimo. La UI oculta el botón a quien no tiene el rol, pero la API rechaza igual (test de 403).
2. **Confirmación proporcional al daño:**
   - Reversible (cancelar una reserva, resetear contraseña): diálogo con resumen + **motivo obligatorio** (select con motivos frecuentes + texto libre).
   - Grave (suspender club, borrar datos de un jugador): además, **escribir el nombre o slug del club** para habilitar el botón.
   - El botón dice exactamente qué hace ("Suspender Club Los Aromos"), nunca "Aceptar".
3. **Auditoría:** la API guarda en `admin_audit_log` quién, cuándo, club, acción, antes/después y motivo, **en la misma transacción** que el cambio. Si la auditoría falla, la acción falla.
4. **Aviso al afectado** cuando corresponde: si se cancela la reserva de un jugador, se le avisa; si se suspende un club, el dueño recibe un email con el motivo y cómo regularizar.
5. **Feedback y deshacer:** toast con el resultado ("Club Los Aromos suspendido") y, si es reversible, acción "Deshacer" o el camino inverso visible (Reactivar).

## Impersonación ("entrar como el club")

- La API emite una sesión especial de duración corta (30 min) con `impersonatedBy` y la registra al iniciar y al terminar.
- **Solo lectura por defecto.** Escribir como el club requiere un permiso explícito y un motivo aparte.
- El panel del club muestra un banner fijo: "Estás viendo el panel como Club Los Aromos · Salir".
- Nunca permite ver ni cambiar la contraseña del encargado.

## Tests mínimos

Rol sin permiso → 403 · sin motivo → 400 · registro de auditoría creado con antes/después · acción revertible por el camino inverso.
