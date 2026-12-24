# CLAUDE.md — pelota-ya-admin

Backoffice **interno** del equipo de Pelota Ya (los devs y socios). Desde acá se gestionan los clubes clientes, el soporte, los cobros y la salud de la plataforma. Leer también el `CLAUDE.md` de la raíz.

**Qué tiene y qué falta:** ver `FUNCIONALIDADES.md` (lista priorizada MVP / Fase 2 / Fase 3 con estado). Actualizar los checkboxes al terminar cada funcionalidad.

## Stack

Next.js 15.5 (App Router, **webpack**) + React 19 + TypeScript estricto · Tailwind 4 + shadcn/ui (estilo base-nova, Base UI) · TanStack Query · react-hook-form + zod · date-fns + @date-fns/tz · lucide-react · sonner · Vitest. Node 24 (`.nvmrc`). Puerto local **3003**.

**Turbopack está desactivado a propósito:** con Next 15.5.4 + Tailwind 4.3 el build falla al evaluar PostCSS (`require() of ES Module magic-string`). Volver a probarlo al actualizar Next.

## Estructura

```
app/
├── layout.tsx            raíz (fuentes en <html>, Providers)
├── providers.tsx         QueryClient + Toaster
├── login/                login del equipo: contraseña → código de la app (2FA obligatorio; components/auth/)
└── (panel)/              todo lo autenticado: sidebar + contenido
    ├── page.tsx          Inicio
    ├── clubes/           lista y ficha [id]
    └── <módulo>/         módulos planificados con ModulePlaceholder
components/
├── ui/                   shadcn (no editar a mano)
├── layout/               sidebar, mobile-nav
├── common/               stat-card, lifecycle-badge, query-state, module-placeholder
└── clubs/                componentes del módulo Clubes
hooks/use-admin-data.ts   hooks de TanStack Query
lib/
├── api-client.ts         ÚNICO fetch del repo
├── services/             funciones por endpoint /admin/**
├── types/admin.ts        tipos del contrato
├── navigation.ts         módulos del menú (fase, roles, funcionalidades)
├── format.ts (+ .test)   fechas en hora argentina, etiquetas, riesgo de abandono
└── schemas/              formularios (zod) y su conversión a lo que espera la API
middleware.ts             redirige a /login sin la cookie de aviso py_admin (el token queda en la API)
```

## Comandos

```bash
npm run dev        # http://localhost:3003 (necesita la API en 3001 y un usuario: `npm run admin:create` en pelota-ya-api)
npm run build
npm run lint && npm run typecheck && npm test
npm run e2e        # Playwright contra la API real (login con 2FA, clubes); skill e2e-playwright
```

## Reglas específicas (además de las de la raíz)

- **Es la herramienta más poderosa del sistema:** ve y cambia datos de todos los clubes y jugadores. Todo cambio de auth, roles o impersonación se revisa con el subagente `security-reviewer`.
- **La API autoriza; la UI solo oculta.** Cada ruta `/admin/**` de la API verifica el rol de plataforma. `navigation.ts` filtra el menú por rol, pero eso no es seguridad.
- **Toda acción que cambia o saca datos que ya existen pide motivo** (editar datos o una cancha, cambiar el estado, suspender) y queda en la auditoría (la API la guarda; la UI pide el motivo en el formulario de confirmación). Las altas (club, cancha o dueño nuevos) no piden motivo: quedan en la auditoría con lo que se creó, y en la visita de venta un motivo más es fricción sin información (decidido el 2026-12-04).
- **Errores del servidor que tienen campo** (link tomado, teléfono del club o del dueño, contraseña del dueño) se muestran en ese campo con el foco ahí; el resto, en el aviso al pie con el foco en el aviso. Los topes de los formularios (zod + `maxLength`) son los mismos que los de la API.
- **Acciones destructivas** (suspender club, cancelar reserva, impersonar): diálogo de confirmación con el nombre del club escrito o un motivo obligatorio. Nunca un clic directo.
- **Datos personales:** mostrar teléfonos de jugadores solo donde hace falta (soporte), nunca en listados masivos ni exportes sin necesidad. En la lista de Jugadores van solo los últimos 4 números; el celular completo, en la ficha.
- **Reglas de negocio en la API, no acá:** por ejemplo, "club en riesgo" (`atRisk`) lo calcula la API.
- **Sesión vencida:** un 401 de la API redirige a `/login?next=…`. El login, al conectarlo, solo redirige a `next` si es una ruta interna (open redirect).
- **Clubes (lista, alta y ficha) es mobile-first** (decidido el 2026-12-03): los clubes se cargan y se manejan desde el celular, en la visita de venta. Campos de `components/common/field.tsx`, áreas táctiles de 44px (`min-h-11`), listas como tarjetas en el celular y tabla desde `md`, guardado por partes y nada que se pierda si se corta la señal. Probar a 375px antes de dar algo por terminado.
- El resto de los módulos (soporte, auditoría, sistema…) puede pensarse primero para la compu, pero tiene que poder usarse en el celular: navegación en fila horizontal, tablas con scroll propio.
- Al implementar un módulo planificado: reemplazar su `ModulePlaceholder`, sacar sus `features` de `navigation.ts` y marcar el checkbox en `FUNCIONALIDADES.md`.
- **Modo oscuro:** sigue el tema del sistema, sin selector (bloque `prefers-color-scheme` de `app/globals.css`). Colores por token; sobre `bg-destructive` va `text-destructive-foreground`, nunca `text-white`. Logo con `components/common/logo.tsx`.

## Skills de este repo

`/admin-modulo` · `/accion-sensible`. Compartidas en la raíz: `ui-shadcn`, `nextjs-buenas-practicas`, `cliente-api`, `contrato-api`, `e2e-playwright`, `dominio-reservas`.
