'use client';

import { useState } from 'react';
import { FilterPills } from '@/components/funnel/filter-pills';
import { QueryState } from '@/components/common/query-state';
import { RowsSkeleton } from '@/components/common/skeletons';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useDemand } from '@/hooks/use-admin-data';
import { PERIOD_LABEL, PERIODS } from '@/lib/funnel';
import type { FunnelPeriod } from '@/lib/types/funnel';
import { cn } from '@/lib/utils';
import { DemandRow } from './demand-row';

/**
 * Demanda que los clubes no atendieron: días llenos y turnos que se ocuparon al confirmar, con el día y la hora que se
 * buscaban. El argumento para que el club suba el precio de esa franja o sume una cancha.
 */
export function UnmetDemand() {
  const [period, setPeriod] = useState<FunnelPeriod>('last_4_weeks');
  const demand = useDemand(period);

  return (
    <Card>
      <CardHeader className="gap-3">
        <div className="flex flex-col gap-1.5">
          <CardTitle>Demanda no atendida</CardTitle>
          <CardDescription>
            Gente que buscó turno por el link y no encontró lugar. Tocá un club para ver qué día y a qué hora.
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
          isLoading={demand.isLoading}
          error={demand.error}
          onRetry={() => demand.refetch()}
          loading={<RowsSkeleton count={3} tall />}
        />
        {demand.data && (
          <div className={cn('flex flex-col divide-y', demand.isPlaceholderData && 'opacity-60')}>
            {demand.data.clubs.length === 0 ? (
              <p className="py-8 text-sm text-muted-foreground">Todavía no hay clubes en piloto ni activos.</p>
            ) : (
              demand.data.clubs.map((c) => <DemandRow key={c.id} club={c} />)
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
