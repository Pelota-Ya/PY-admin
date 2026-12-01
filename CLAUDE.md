# CLAUDE.md — cancha-ya-admin

Backoffice **interno** del equipo de Cancha Ya (los devs y socios). Desde acá se gestionan los clubes clientes, el soporte, los cobros y la salud de la plataforma. Leer también el `CLAUDE.md` de la raíz.

**Qué tiene y qué falta:** ver `FUNCIONALIDADES.md` (lista priorizada MVP / Fase 2 / Fase 3 con estado). Actualizar los checkboxes al terminar cada funcionalidad.

## Stack

Next.js 15.5 (App Router, **webpack**) + React 19 + TypeScript estricto · Tailwind 4 + shadcn/ui (estilo base-nova, Base UI) · TanStack Query · react-hook-form + zod · date-fns + @date-fns/tz · lucide-react · sonner · Vitest. Node 24 (`.nvmrc`). Puerto local **3003**.

**Turbopack está desactivado a propósito:** con Next 15.5.4 + Tailwind 4.3 el build falla al evaluar PostCSS (`require() of ES Module magic-string`). Volver a probarlo al actualizar Next.

## Estructura

```
app/
├── layout.tsx            raíz (fuentes en <html>, Providers)
├── providers.tsx         QueryClient + Toaster
├── login/                login del equipo (email + contraseña + código 2FA)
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
└── mocks/                datos de EJEMPLO (solo con NEXT_PUBLIC_API_MOCKS=true)
middleware.ts             redirige a /login sin cookie cy_admin_session
```

## Comandos

```bash
npm run dev        # http://localhost:3003  (con .env.local: NEXT_PUBLIC_API_MOCKS=true para ver datos de ejemplo)
npm run build
npm run lint && npm run typecheck && npm test
```

## Reglas específicas (además de las de la raíz)

- **Es la herramienta más poderosa del sistema:** ve y cambia datos de todos los clubes y jugadores. Todo cambio de auth, roles o impersonación se revisa con el subagente `security-reviewer`.
- **La API autoriza; la UI solo oculta.** Cada ruta `/admin/**` de la API verifica el rol de plataforma. `navigation.ts` filtra el menú por rol, pero eso no es seguridad.
- **Toda acción que modifica datos pide motivo** y queda en la auditoría (la API la guarda; la UI pide el motivo en el formulario de confirmación).
- **Acciones destructivas** (suspender club, cancelar reserva, impersonar): diálogo de confirmación con el nombre del club escrito o un motivo obligatorio. Nunca un clic directo.
- **Datos personales:** mostrar teléfonos de jugadores solo donde hace falta (soporte), nunca en listados masivos ni exportes sin necesidad.
- **Mocks:** `lib/mocks/` existe solo hasta que la API tenga `/admin/**`. Al conectar un módulo, borrar su mock. Se activan solo con `NEXT_PUBLIC_API_MOCKS=true` **y** en `npm run dev` (`lib/mocks/is-mock-mode.ts`); en un build de producción quedan apagados y `next.config.ts` corta el build si la variable aparece en Vercel.
- **Reglas de negocio en la API, no acá:** por ejemplo, "club en riesgo" (`atRisk`) lo calcula la API; `lib/mocks/risk.ts` es solo la réplica para los mocks, con sus tests, para copiar al spec de la API.
- **Sesión vencida:** un 401 de la API redirige a `/login?next=…`. El login, al conectarlo, solo redirige a `next` si es una ruta interna (open redirect).
- **Desktop primero** (es la excepción a la regla mobile-first de la raíz: se usa en la compu), pero tiene que poder usarse en el celular para urgencias: navegación en fila horizontal, tablas con scroll propio.
- Al implementar un módulo planificado: reemplazar su `ModulePlaceholder`, sacar sus `features` de `navigation.ts` y marcar el checkbox en `FUNCIONALIDADES.md`.

## Skills de este repo

`/admin-modulo` · `/accion-sensible`. Compartidas en la raíz: `ui-shadcn`, `nextjs-buenas-practicas`, `cliente-api`, `contrato-api`, `e2e-playwright`, `dominio-reservas`.
