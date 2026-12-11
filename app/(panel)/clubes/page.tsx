'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { ClubsTable } from '@/components/clubs/clubs-table';
import { QueryState } from '@/components/common/query-state';
import { ClubsTableSkeleton } from '@/components/common/skeletons';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useClubs, useDebouncedValue } from '@/hooks/use-admin-data';
import { LIFECYCLE_LABEL, plural } from '@/lib/format';
import { rememberList } from '@/lib/last-list';
import type { ClubLifecycle } from '@/lib/types/admin';
import { cn } from '@/lib/utils';

const FILTERS: (ClubLifecycle | undefined)[] = [
  undefined,
  'lead',
  'onboarding',
  'pilot',
  'active',
  'suspended',
  'churned',
];

// useSearchParams necesita un Suspense para que Next pueda armar la página.
export default function ClubsPage() {
  return (
    <Suspense fallback={<ClubsTableSkeleton />}>
      <ClubsList />
    </Suspense>
  );
}

/**
 * Búsqueda, filtro y página viven en la URL: al volver de la ficha de un club (o recargar) se sigue donde estaba.
 */
function ClubsList() {
  const pathname = usePathname();
  const params = useSearchParams();
  const lifecycle = (FILTERS.find((f) => f && f === params.get('estado')) ?? undefined) as ClubLifecycle | undefined;
  const page = Math.max(1, Number(params.get('pagina')) || 1);
  const [q, setQ] = useState(params.get('q') ?? '');
  const debouncedQ = useDebouncedValue(q);

  const go = (next: { q?: string; estado?: ClubLifecycle; pagina?: number }) => {
    const p = new URLSearchParams();
    if (next.q) p.set('q', next.q);
    if (next.estado) p.set('estado', next.estado);
    if (next.pagina && next.pagina > 1) p.set('pagina', String(next.pagina));
    // Historial nativo, no router.replace: no espera al server (~600 ms con señal mala) y Next mantiene
    // useSearchParams al día con replaceState.
    window.history.replaceState(null, '', p.size ? `${pathname}?${p}` : pathname);
  };
  // Para que "← Clubes" desde un club vuelva a esta misma vista.
  useEffect(() => {
    rememberList(params.size ? `${pathname}?${params}` : pathname);
  }, [pathname, params]);
  const setLifecycle = (estado?: ClubLifecycle) => go({ q, estado });
  const setPage = (pagina: number) => {
    go({ q, estado: lifecycle, pagina });
    // La página nueva arranca arriba: si no, el celular queda mirando el final de la lista.
    window.scrollTo({ top: 0 });
  };
  // Lo escrito pasa a la URL al tipear (y vuelve a la página 1), no al dejar de tipear: una escritura tardía
  // cancelaba la navegación si la persona tocaba un club enseguida. La búsqueda en la API sí espera.
  const search = (value: string) => {
    setQ(value);
    go({ q: value, estado: lifecycle });
  };
  const clubs = useClubs({ q: debouncedQ, lifecycle, page });
  // Mientras la búsqueda espera, la paginación todavía es la de la búsqueda anterior: no sirve tocarla.
  const searching = q !== debouncedQ;
  const d = clubs.data;
  const pages = d ? Math.max(1, Math.ceil(d.total / d.pageSize)) : 1;

  return (
    <div className="flex flex-col gap-6">
      <Link href="/clubes/nuevo" className={cn(buttonVariants(), 'h-12 text-base md:self-start md:px-6')}>
        Nuevo club
      </Link>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Clubes</h1>
          <p className="min-h-6 text-muted-foreground" aria-live="polite">
            {d ? (
              d.total > d.items.length ? (
                `Mostrando ${d.items.length} de ${plural(d.total, 'club', 'clubes')}`
              ) : (
                plural(d.total, 'club', 'clubes')
              )
            ) : (
              <span
                aria-hidden
                className="inline-block h-4 w-48 rounded-md bg-muted align-middle motion-safe:animate-pulse"
              />
            )}
          </p>
        </div>
        <label className="flex w-full flex-col gap-1 text-sm md:max-w-xs">
          <span className="sr-only">Buscar club</span>
          <Input
            id="club-search"
            type="search"
            className="h-11 text-base md:h-10 md:text-base"
            maxLength={80}
            placeholder="Buscar por nombre, link o localidad"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
        </label>
      </header>

      {/* En el celular, una sola fila que se desliza: siete filtros en varias filas empujan la lista para abajo. */}
      <div
        className="-mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0"
        role="group"
        aria-label="Filtrar por estado"
      >
        {FILTERS.map((f) => (
          <button
            key={f ?? 'all'}
            type="button"
            aria-pressed={lifecycle === f}
            onClick={() => setLifecycle(f)}
            className={cn(
              'min-h-11 shrink-0 rounded-full border px-4 text-sm md:min-h-8 md:px-3',
              lifecycle === f ? 'border-foreground bg-foreground text-background' : 'text-muted-foreground',
            )}
          >
            {f ? LIFECYCLE_LABEL[f] : 'Todos'}
          </button>
        ))}
      </div>

      <QueryState
        isLoading={clubs.isLoading}
        error={clubs.error}
        onRetry={() => clubs.refetch()}
        loading={<ClubsTableSkeleton />}
      />
      {d && (
        <div className={cn('flex flex-col gap-4', clubs.isPlaceholderData && 'opacity-60')}>
          <ClubsTable clubs={d.items} />
          {pages > 1 && (
            <nav className="flex items-center justify-between gap-3 text-sm md:justify-start" aria-label="Páginas">
              <Button
                variant="outline"
                className="h-11 px-4"
                disabled={searching || page <= 1}
                onClick={() => setPage(page - 1)}
              >
                Anterior
              </Button>
              <span className="whitespace-nowrap tabular-nums">
                Página {page} de {pages}
              </span>
              <Button
                variant="outline"
                className="h-11 px-4"
                disabled={searching || page >= pages}
                onClick={() => setPage(page + 1)}
              >
                Siguiente
              </Button>
            </nav>
          )}
        </div>
      )}
    </div>
  );
}
