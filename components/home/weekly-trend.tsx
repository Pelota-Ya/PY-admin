'use client';

import { useState } from 'react';
import { control } from '@/components/common/field';
import { QueryState } from '@/components/common/query-state';
import { RowsSkeleton } from '@/components/common/skeletons';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useClubs, useWeekly } from '@/hooks/use-admin-data';
import { formatCount } from '@/lib/format';
import type { WeeklyBookings } from '@/lib/types/admin';
import { cn } from '@/lib/utils';
import { lastWeekSummary, totalOf } from '@/lib/weekly';
import { WeeklyChart } from './weekly-chart';

/** Turnos jugados de las últimas 12 semanas, por origen: si los clubes lo usan más y si pasan del WhatsApp al link. */
export function WeeklyTrend() {
  const [clubId, setClubId] = useState('');
  const weekly = useWeekly(clubId || undefined);
  // shortcut: la primera página de la lista (20 clubes). Con más clubes, cambiar por un buscador.
  const clubs = useClubs({});

  return (
    <Card>
      <CardHeader className="gap-3 sm:flex sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1.5">
          <CardTitle>Turnos por semana</CardTitle>
          <CardDescription>Turnos jugados en las últimas 12 semanas, según cómo entraron.</CardDescription>
        </div>
        <label className="flex flex-col gap-1 text-sm sm:w-56">
          <span className="text-muted-foreground">Club</span>
          <select value={clubId} onChange={(e) => setClubId(e.target.value)} className={control}>
            <option value="">Todos los clubes</option>
            {clubs.data?.items
              .filter((c) => c.lifecycle !== 'lead')
              .map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
          </select>
        </label>
      </CardHeader>
      <CardContent>
        <QueryState
          isLoading={weekly.isLoading}
          error={weekly.error}
          onRetry={() => weekly.refetch()}
          loading={<RowsSkeleton count={4} tall />}
        />
        {weekly.data && (
          <div className={cn('flex flex-col gap-4', weekly.isPlaceholderData && 'opacity-60')}>
            {weekly.data.weeks.every((w) => totalOf(w) === 0) ? (
              <p className="py-8 text-sm text-muted-foreground">
                {weekly.data.club
                  ? `${weekly.data.club.name} no tuvo turnos en estas 12 semanas.`
                  : 'Todavía no hubo turnos en estas 12 semanas.'}
              </p>
            ) : (
              <>
                <Summary weeks={weekly.data.weeks} />
                <WeeklyChart weeks={weekly.data.weeks} />
              </>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function Summary({ weeks }: { weeks: WeeklyBookings[] }) {
  const s = lastWeekSummary(weeks);
  if (!s) return null;
  const change =
    s.change === null
      ? `Las semanas anteriores ${s.noneBefore ? 'no' : 'casi no'} tuvieron turnos: todavía no hay con qué comparar.`
      : s.change === 0
        ? `Igual que el promedio de las semanas anteriores (${formatCount(s.average)}).`
        : `${s.change > 0 ? '+' : ''}${s.change}% contra el promedio de las semanas anteriores (${formatCount(s.average)}).`;
  return (
    <div className="flex flex-col gap-1 text-sm">
      <p>
        <span className="text-2xl font-semibold tabular-nums">{formatCount(s.total)}</span>{' '}
        {s.total === 1 ? 'turno' : 'turnos'} la semana pasada · <b className="tabular-nums">{s.webShare}%</b> por la web
      </p>
      <p className="text-muted-foreground tabular-nums">
        {change}
        {s.few && s.change !== null && ' Con pocos turnos, la diferencia se mueve mucho.'}
      </p>
    </div>
  );
}
