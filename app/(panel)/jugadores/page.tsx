'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { Field, control } from '@/components/common/field';
import { Pagination } from '@/components/common/pagination';
import { QueryState } from '@/components/common/query-state';
import { RowsSkeleton } from '@/components/common/skeletons';
import { FilterPills } from '@/components/funnel/filter-pills';
import { PlayersTable } from '@/components/players/players-table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useDebouncedValue, usePlayers } from '@/hooks/use-admin-data';
import { plural } from '@/lib/format';
import { rememberList } from '@/lib/last-list';
import { looksLikePhone, PLAYER_SORT_LABEL, PLAYER_SORTS } from '@/lib/players';
import type { PlayerFilters } from '@/lib/types/players';
import { cn } from '@/lib/utils';

// useSearchParams necesita un Suspense para que Next pueda armar la página.
export default function PlayersPage() {
  return (
    <Suspense fallback={<RowsSkeleton count={8} tall />}>
      <PlayersList />
    </Suspense>
  );
}

/**
 * Búsqueda, club, orden y página viven en la URL, como en Clubes: al volver de una ficha se sigue donde estaba.
 * Un celular buscado no va a la URL (queda en el historial y en los logs): esa búsqueda no se conserva.
 */
function PlayersList() {
  const pathname = usePathname();
  const params = useSearchParams();
  const clubId = params.get('club') ?? undefined;
  const sort = PLAYER_SORTS.find((s) => s === params.get('orden')) ?? 'bookings';
  const page = Math.max(1, Number(params.get('pagina')) || 1);
  const [q, setQ] = useState(params.get('q') ?? '');
  const debouncedQ = useDebouncedValue(q);

  useEffect(() => {
    rememberList('/jugadores', params.size ? `${pathname}?${params}` : pathname);
  }, [pathname, params]);

  /** Cambiar un filtro vuelve a la página 1. */
  const go = (change: Partial<PlayerFilters>) => {
    const next = { q, clubId, sort, page: 1, ...change };
    const p = new URLSearchParams();
    if (next.q && !looksLikePhone(next.q)) p.set('q', next.q);
    if (next.clubId) p.set('club', next.clubId);
    if (next.sort !== 'bookings') p.set('orden', next.sort);
    if (next.page > 1) p.set('pagina', String(next.page));
    window.history.replaceState(null, '', p.size ? `${pathname}?${p}` : pathname);
  };

  const players = usePlayers({ q: debouncedQ, clubId, sort, page });
  const d = players.data;
  const pages = d ? Math.max(1, Math.ceil(d.total / d.pageSize)) : 1;

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-semibold">Jugadores</h1>
        <p className="text-muted-foreground">
          Todos los que reservaron alguna vez y cuántos turnos sacaron. Se juntan por celular, aunque jueguen en varios
          clubes.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2 lg:max-w-3xl">
        <Field label="Buscar">
          <Input
            type="search"
            className="h-11 text-base md:text-base"
            maxLength={80}
            placeholder="Nombre o celular"
            autoComplete="off"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              go({ q: e.target.value });
            }}
          />
        </Field>
        <Field label="Club">
          <select
            value={clubId ?? ''}
            onChange={(e) => go({ clubId: e.target.value || undefined })}
            className={control}
          >
            <option value="">Todos los clubes</option>
            {/* Hasta que llega la lista, el club de la URL no tiene nombre: sin esta opción se vería "Todos". */}
            {clubId && !d?.clubs.some((c) => c.id === clubId) && (
              <option value={clubId}>{d ? 'Club sin jugadores' : players.error ? 'Club elegido' : 'Cargando…'}</option>
            )}
            {d?.clubs.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <FilterPills
        label="Ordenar por"
        options={PLAYER_SORTS.map((s) => ({ value: s, label: PLAYER_SORT_LABEL[s] }))}
        value={sort}
        onChange={(s) => go({ sort: s })}
      />

      <QueryState
        isLoading={players.isLoading}
        error={players.error}
        onRetry={() => players.refetch()}
        loading={<RowsSkeleton count={8} tall />}
      />
      {d && (
        <div className={cn('flex flex-col gap-4', players.isPlaceholderData && 'opacity-60')}>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {plural(d.total, 'persona', 'personas')}
            {clubId && ' · contando solo los turnos de este club'}
          </p>
          {d.items.length > 0 ? (
            <PlayersTable players={d.items} />
          ) : (
            <div className="flex flex-col items-start gap-3 py-8 text-sm text-muted-foreground">
              <p>
                {d.total > 0
                  ? 'Esta página ya no existe.'
                  : debouncedQ
                    ? 'No encontramos a nadie con ese nombre o celular.'
                    : 'Todavía no reservó nadie.'}
              </p>
              {d.total > 0 && (
                <Button variant="outline" className="h-11" onClick={() => go({ page: 1 })}>
                  Volver a la primera
                </Button>
              )}
            </div>
          )}
          {d.items.length > 0 && (
            <Pagination
              page={page}
              pages={pages}
              disabled={q !== debouncedQ}
              onChange={(p) => {
                go({ page: p });
                // La página nueva arranca arriba: si no, el celular queda mirando el final de la lista.
                window.scrollTo({ top: 0 });
              }}
            />
          )}
        </div>
      )}
    </div>
  );
}
