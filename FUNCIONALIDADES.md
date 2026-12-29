# Pelota Ya Admin — funcionalidades

El panel interno del equipo de Pelota Ya. Desde acá se dan de alta los clubes, se les da soporte, se cobra y se controla que la plataforma funcione. **No lo usan los clubes ni los jugadores.**

Prioridad pensada para la etapa actual: salir con 2 o 3 clubes piloto, después cobrar y después crecer.

- **MVP:** lo necesario para atender a los pilotos sin entrar a la base de datos a mano.
- **Fase 2:** cobrar y vender.
- **Fase 3:** escalar a muchos clubes y al buscador entre clubes.

Estado: `[ ]` pendiente · `[~]` maqueta con datos de ejemplo · `[x]` hecho y conectado a la API.

---

## 1. Acceso y seguridad del equipo · MVP

Es el sistema con más poder de toda la plataforma: puede ver los datos de todos los clubes y jugadores. Se protege más que nada.

- [x] Login con email y contraseña **+ segundo factor obligatorio** (app de autenticación, TOTP). La primera vez se configura con un QR (o la clave, o el enlace que abre la app en el celular) y se reciben 10 códigos de respaldo de un solo uso. Si alguien pierde el celular y los códigos: `npm run admin:reset-2fa -- email` en la API.
- [~] Sesión en cookie httpOnly emitida por la API, de 8 h. Falta el cierre por inactividad.
- [x] Roles de plataforma, separados de los roles de club:
  - `superadmin`: todo (los socios).
  - `support`: clubes, soporte y comunicaciones. No ve cobros ni configuración.
  - `sales`: ventas y la lista de clubes en solo lectura.
- [x] Cerrar todas mis sesiones (en la barra de sesión). Que un superadmin cierre las de otra persona va con el módulo Equipo.
- [ ] Opcional: limitar el acceso a IPs conocidas.

## 2. Inicio · MVP

- [x] Números del momento: clubes activos y en piloto, reservas de los últimos 7 días contra la semana anterior, % de reservas online y clubes en riesgo.
- [x] **Clubes en riesgo de abandono:** pilotos o activos que llevan 7 días o más sin usar el panel. Es la alerta más importante al principio: un club que deja de usarlo vuelve al WhatsApp.
- [x] Estado del sistema resumido.
- [x] **Turnos por semana:** los turnos jugados de las últimas 12 semanas, por origen (web, a mano, turno fijo), de todos los clubes o de uno, con la semana pasada contra el promedio de las anteriores.
- [x] **Ocupación de los clubes:** turnos vendidos sobre turnos ofrecidos de cada club en piloto o activo, en las últimas 4 semanas, este mes o el mes pasado, contra el período anterior. Al tocar un club se ven sus canchas y las horas más llenas y más flojas. Mismo cálculo que el resumen del panel del club.
- [x] **Reservas para aprobar:** por club en piloto o activo, las aprobadas y las que dejó vencer en los últimos 30 días (con la plata sin cobrar), cuánto tarda en aprobar y las que esperan ahora con su vencimiento. Marca "Deja vencer reservas" con 2 o más vencidas y al menos el 20%. Las rechazadas no se cuentan: la base no las distingue de una cancelación del club.
- [x] **Demanda no atendida:** por club en piloto o activo, las visitas que encontraron el día lleno, los turnos que se ocuparon al confirmar y las que vieron horarios y se fueron sin reservar. Al tocar un club: qué días estaban llenos y qué horarios se ocuparon al confirmar y cuáles eligieron sin terminar reservando (día de la semana y hora, nunca la fecha). El día y la hora se miden desde la versión de diciembre de 2026 de la web.
- [x] **Cancelaciones y faltazos:** por club en piloto o activo, el % de turnos cancelados y el de faltazos con la plata perdida. Al tocar un club: quién canceló (jugador, club o sistema), las cancelaciones con menos anticipación que la política del club y los clientes frenados por faltazos o bloqueados a mano.
- [ ] Actividad reciente: clubes nuevos, primera reserva online de un club, cancelaciones de suscripción.

## 3. Clubes · MVP

- [x] Lista con buscador y filtros por estado: Contacto · Configurando · Piloto · Activo · Suspendido · Dio de baja.
- [x] Por club: reservas de 7 días, % online, último uso del panel y alerta si está en riesgo.
- [x] Ficha del club: datos, dueño, plan, uso y **checklist de onboarding** (datos y slug → canchas → horarios y precios → usuario del dueño → link en WhatsApp Business → primera reserva online).
- [x] **Alta asistida de un club** (por partes, en el celular): datos, slug (verificando que esté libre), canchas, franjas de precio y usuario del dueño. Pensado para hacerlo sentado con el encargado en la primera visita.
- [~] Editar datos, slug, canchas, horarios y precios. Falta la zona horaria.
- [ ] Generar el **material de lanzamiento**: link, QR para imprimir en el club y el texto para la respuesta automática de WhatsApp Business.
- [~] Usuarios del club: sumar dueños, con o sin contraseña, y mandarles por WhatsApp un link de un solo uso para que la elijan o la cambien (vence a las 72 h, con motivo y auditado; el club figura "Incompleto" hasta que la eligen). Falta encargados, cambiar el rol y desactivar.
- [x] Suspender, dar de baja o reactivar un club, **siempre con motivo**. Un club suspendido no recibe reservas nuevas y su link muestra un aviso.
- [~] Notas internas por club. Falta el historial.
- [x] Ver el logo, el banner y las fotos que subió el club (solo lectura; abren a tamaño completo). Falta poder sacar una foto inapropiada, con motivo.
- [x] Cambiar de estado: contacto → configurando → piloto → activo.

## 4. Soporte · MVP

Lo que más se va a usar en el día a día con los pilotos.

- [ ] Buscar una reserva por código (LA-4F2K), teléfono del jugador o club.
- [ ] Ver la agenda de un club en solo lectura.
- [ ] Cancelar o mover una reserva a pedido del club, con motivo.
- [~] Resetear la contraseña (envía un link, nunca muestra la contraseña): hecho para dueños, desde la ficha del club. Falta para encargados, cuando existan.
- [ ] **"Entrar como el club"** (impersonación): ver el panel tal como lo ve el encargado, para guiarlo por teléfono. Solo lectura por defecto, siempre auditado y con un banner visible.
- [ ] Ver y resolver conflictos de turnos fijos de cualquier club.
- [ ] Reenviar la confirmación de una reserva al jugador.

## 5. Auditoría · MVP

- [ ] Registro de **toda** acción que cambia datos desde el admin: quién, cuándo, qué club, qué cambió (antes y después) y el motivo.
- [ ] Registro de impersonaciones (inicio, fin y qué se hizo).
- [ ] Filtros por persona del equipo, club, tipo de acción y fecha.
- [ ] Exportar a CSV.
- Regla: los registros no se editan ni se borran.

## 6. Sistema · MVP

- [~] Estado de la API y de la base de datos.
- [~] Última corrida del job que agenda los turnos fijos, con conflictos pendientes.
- [~] Avisos a clubes fallidos (email o WhatsApp).
- [ ] Errores recientes de la API (últimas 24 h, agrupados).
- [ ] Versión desplegada de cada repo y fecha del deploy.
- [ ] Botones de mantenimiento: volver a correr el job de turnos fijos o reenviar avisos fallidos.

## 7. Configuración · MVP

- [ ] Equipo de Pelota Ya: alta, rol, baja y su segundo factor.
- [ ] Catálogo de deportes (fútbol 5/7/11, pádel, tenis, vóley, handball, básquet…).
- [ ] Valores por defecto para clubes nuevos: ventana de reserva (14 días), anticipación mínima (30 min), horas para cancelar (3 h) y máximo de reservas futuras por teléfono (3).
- [ ] **Funciones por club (feature flags)**: activar algo nuevo solo en un piloto antes de abrirlo a todos.

---

## 8. Suscripciones y cobros

- [ ] Planes: nombre, precio mensual, límite de canchas y qué funciones incluye.
- [x] Período de prueba y fecha de fin del piloto (ficha del club → Plan). El aviso 7 días antes lo ve el club en "Mi plan" del panel.
- [x] Registrar y anular pagos manuales (transferencia, Mercado Pago o efectivo) con auditoría. Pantalla Suscripciones: todos los clubes, los que vencen antes primero.
- [x] **A cobrar** (lista de clubes, ficha → Plan y Suscripciones; solo superadmin y sales): la cuota más alta del último mes, así borrar una cancha o bajar un precio antes de pagar recién baja la cuota del mes siguiente. Se puede cambiar el monto de un mes, con motivo y auditoría, y volver al calculado.
- [ ] Cobro automático con Checkout Pro / suscripciones de Mercado Pago.
- [ ] Clubes con pago vencido: recordatorio, días de gracia y suspensión automática con aviso.
- [ ] **Facturación electrónica con ARCA** (ya resuelta en Juanita Deco: reutilizar ese conocimiento).
- [x] **Plata que pasa por Pelota Ya** (Suscripciones): lo que cobró cada club en piloto o activo por sus turnos jugados en los últimos 6 meses, la parte que entró por el link y cuánto es la cuota sobre lo que cobró el último mes completo. Los faltazos y los turnos sin precio no suman.
- [x] **Lo que ganamos con cada club** (Suscripciones): canchas, cuota por mes y cómo se calcula (100/60/40/20 % del turno más caro de cada cancha, con los precios de hoy), lo que nos pagó este mes y en total, lo que cobró el club y su vencimiento. Arriba: cobrado este mes, suma de cuotas, vencido sin cobrar y lo que vence en 7 días.
- [x] **Calculadora** (solo superadmin y sales): cuánto pagaría por mes un club con tantas canchas por deporte y su turno más caro, el precio por 6 meses y por año, con cuántos turnos se paga y el mensaje listo para copiar o mandar por WhatsApp. La cuenta la hace la API con la misma fórmula de la cuota.
- [ ] Altas, bajas y proyección de ingresos.

## 9. Ventas · Fase 2

- [ ] Pipeline de clubes: contacto → visita → demo → piloto → cliente → baja, con motivo de pérdida.
- [ ] Notas de cada visita (se conecta con la skill `/investigacion-ux`): qué usan hoy, qué les duele y cuántas canchas tienen.
- [ ] Próximo paso con fecha y responsable, más recordatorios.
- [ ] Convertir un contacto en club con un clic (arranca el wizard de alta con los datos ya cargados).
- [ ] Mapa de clubes de la zona: clientes y prospectos.

## 10. Comunicaciones · Fase 2

- [ ] Anuncios que aparecen dentro del panel de los clubes (por ejemplo, "Nueva función: turnos fijos").
- [ ] Novedades (changelog) visibles para los clubes.
- [ ] Plantillas de WhatsApp para onboarding, recordatorio de pago y reactivación.
- [ ] Encuesta de satisfacción (NPS) a los encargados cada 3 meses.

## 11. Pagos de los clubes (señas) · Fase 2

Cuando las señas con Mercado Pago estén activas:

- [ ] Clubes con su cuenta de Mercado Pago conectada y su estado.
- [ ] Webhooks fallidos y reintentos.
- [ ] Buscar un pago y ver su estado real en Mercado Pago.
- [ ] Asistir en reembolsos (el club cobra a su cuenta; Pelota Ya no toca la plata).

---

## 12. Escalar · Fase 3

- [ ] **Buscador entre clubes (marketplace):** moderar qué clubes aparecen, sus fotos, ubicación y horarios.
- [ ] Reseñas: moderación y denuncias.
- [x] **Jugadores:** todas las personas que reservaron alguna vez, juntadas por celular entre clubes, con sus turnos en total, jugados, próximos, faltazos y cancelados. Se busca por nombre o celular, se filtra por club y se ordena. En la ficha: celular completo, cuenta, números por club y últimos turnos. No lo ve ventas.
- [ ] Jugadores: bloquear abusos (reservas falsas o no-shows repetidos).
- [ ] **Datos personales (Ley 25.326):** exportar o borrar los datos de un jugador a pedido.
- [x] Métricas de producto: embudo de reserva (vio el club → eligió horario → confirmó), por club y con la lista de todos los clubes.
- [x] Desde dónde reservan: porcentaje de reservas web hechas desde el celular y desde la computadora, sumando todos los clubes (pantalla Embudo).
- [x] Cuenta después de reservar: por semana (últimas 8), cuántos vieron la oferta de guardar sus datos, cuántos la tocaron y cuántos volvieron con la cuenta lista, sumando todos los clubes (pantalla Embudo).
- [ ] Exportes y reportes programados por email.
- [ ] Clubes con varias sedes y franquicias.

---

## Qué necesita la API (pelota-ya-api)

Todo vive bajo `/admin/**`, con un guard propio (`PlatformRoleGuard`) **separado** del de los clubes:

- `users.platform_role` (null para los encargados de club) + 2FA (`totp_secret` cifrado).
- Tablas nuevas: `admin_audit_log`, `club_notes`, `club_lifecycle` (o columna `lifecycle` en `clubs`), `feature_flags`. En Fase 2: `plans`, `subscriptions`, `invoices`, `leads`.
- Endpoints del MVP: `GET /admin/stats/overview`, `GET /admin/clubs`, `GET /admin/clubs/:id`, `POST /admin/clubs` (wizard), `PATCH /admin/clubs/:id`, `POST /admin/clubs/:id/suspend`, `GET /admin/bookings/search`, `POST /admin/impersonate/:clubId`, `GET /admin/audit`, `GET /admin/system/checks`.
- Toda escritura pasa por un `AdminAuditInterceptor` que guarda el registro de auditoría en la misma transacción.
