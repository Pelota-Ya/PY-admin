'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import { FilterPills } from '@/components/funnel/filter-pills';
import { LifecycleBadge } from '@/components/common/lifecycle-badge';
import { QueryState } from '@/components/common/query-state';
import { RowsSkeleton } from '@/components/common/skeletons';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useCancellations } from '@/hooks/use-admin-data';
import { cancelledLine, detailLines, noShowLine } from '@/lib/cancellations';
import { PERIOD_LABEL, PERIODS } from '@/lib/funnel';
import type { ClubCancellations } from '@/lib/types/admin';
import type { FunnelPeriod } from '@/lib/types/funnel';
import { cn } from '@/lib/utils';

/** Cancelaciones y faltazos por club: si la política de cancelación y los strikes andan. */
export function CancellationsCard() {
  const [period, setPeriod] = useState<FunnelPeriod>('last_4_weeks');
  const query = useCancellations(period);
  const data = query.data;

  return (
    <Card>
      <CardHeader className="gap-3">
        <div className="flex flex-col gap-1.5">
          <CardTitle>Cancelaciones y faltazos</CardTitle>
          <CardDescription>
            De los turnos del período que ya empezaron. Tocá un club para ver quién canceló y los clientes frenados.
          </CardDescription>
        </div>
        <FilterPills
          label="Período"
          options={PERIODS.map((p) => ({ value: p, label: PERIOD_LABEL[p] }))}
          value={period}
          onChange={setPeriod}
        />
      </CardHeader>
      <CardContent>
        <QueryState
          isLoading={query.isLoading}
          error={query.error}
          onRetry={() => query.refetch()}
          loading={<RowsSkeleton count={3} tall />}
        />
        {data && (
          <div className={cn('flex flex-col divide-y', query.isPlaceholderData && 'opacity-60')}>
            {data.clubs.length === 0 ? (
              <p className="py-8 text-sm text-muted-foreground">Todavía no hay clubes en piloto ni activos.</p>
            ) : (
              data.clubs.map((c) => <CancellationsRow key={c.id} club={c} strikesToBlock={data.strikesToBlock} />)
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function CancellationsRow({ club, strikesToBlock }: { club: ClubCancellations; strikesToBlock: number }) {
  const lines = detailLines(club, strikesToBlock);
  const name = (
    <span className="flex min-w-0 flex-wrap items-center gap-2">
      <span className="min-w-0 font-medium [overflow-wrap:anywhere]">{club.name}</span>
      <LifecycleBadge lifecycle={club.lifecycle} />
    </span>
  );

  if (club.taken + club.noShows === 0) {
    return (
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-3 gap-y-1 px-2 py-3 text-sm">
        {name}
        <span className="text-muted-foreground">Sin turnos en este período</span>
      </div>
    );
  }

  const summary = (
    <span className="flex flex-col gap-0.5 tabular-nums">
      <span>{cancelledLine(club)}</span>
      <span className="text-muted-foreground">{noShowLine(club)}</span>
    </span>
  );
  if (lines.length === 0) {
    return (
      <div className="flex flex-col gap-1 px-2 py-3 text-sm">
        {name}
        {summary}
      </div>
    );
  }

  return (
    <details className="group py-3 text-sm">
      <summary className="flex min-h-11 cursor-pointer list-none flex-col gap-1 rounded-md px-2 py-1.5 hover:bg-muted/50 [&::-webkit-details-marker]:hidden">
        <span className="flex items-center justify-between gap-3">
          {name}
          <ChevronDown
            className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
            aria-hidden
          />
        </span>
        {summary}
      </summary>
      <div className="flex flex-col gap-2 px-2 pt-3">
        <ul className="flex flex-col gap-1 text-muted-foreground tabular-nums">
          {lines.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
        <Link href={`/clubes/${club.id}`} className="flex min-h-11 items-center text-muted-foreground hover:underline">
          Ver la ficha del club
        </Link>
      </div>
    </details>
  );
}
