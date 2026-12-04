'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ClubsTable } from '@/components/clubs/clubs-table';
import { QueryState } from '@/components/common/query-state';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useClubs, useDebouncedValue } from '@/hooks/use-admin-data';
import { LIFECYCLE_LABEL } from '@/lib/format';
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

export default function ClubsPage() {
  const [q, setQ] = useState('');
  const [lifecycle, setLifecycle] = useState<ClubLifecycle | undefined>();
  const [page, setPage] = useState(1);
  const debouncedQ = useDebouncedValue(q);
  const clubs = useClubs({ q: debouncedQ, lifecycle, page });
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
          <p className="text-muted-foreground" aria-live="polite">
            {d
              ? d.total > d.items.length
                ? `Mostrando ${d.items.length} de ${d.total} clubes`
                : `${d.total} clubes`
              : ' '}
          </p>
        </div>
        <label className="flex w-full flex-col gap-1 text-sm md:max-w-xs">
          <span className="sr-only">Buscar club</span>
          <Input
            id="club-search"
            type="search"
            className="h-11 md:h-9"
            placeholder="Buscar por nombre, link o localidad"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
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
            onClick={() => {
              setLifecycle(f);
              setPage(1);
            }}
            className={cn(
              'min-h-11 shrink-0 rounded-full border px-4 text-sm md:min-h-8 md:px-3',
              lifecycle === f ? 'border-foreground bg-foreground text-background' : 'text-muted-foreground',
            )}
          >
            {f ? LIFECYCLE_LABEL[f] : 'Todos'}
          </button>
        ))}
      </div>

      <QueryState isLoading={clubs.isLoading} error={clubs.error} onRetry={() => clubs.refetch()} />
      {d && (
        <div className={cn('flex flex-col gap-4', clubs.isPlaceholderData && 'opacity-60')}>
          <ClubsTable clubs={d.items} />
          {pages > 1 && (
            <nav className="flex items-center justify-between gap-3 text-sm md:justify-start" aria-label="Páginas">
              <Button variant="outline" className="h-11 px-4" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                Anterior
              </Button>
              <span className="tabular-nums">
                Página {page} de {pages}
              </span>
              <Button
                variant="outline"
                className="h-11 px-4"
                disabled={page >= pages}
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
