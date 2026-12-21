'use client';

import { useState } from 'react';
import { FilterPills } from '@/components/funnel/filter-pills';
import { QueryState } from '@/components/common/query-state';
import { RowsSkeleton } from '@/components/common/skeletons';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useOccupancy } from '@/hooks/use-admin-data';
import { PERIOD_LABEL, PERIODS } from '@/lib/funnel';
import type { FunnelPeriod } from '@/lib/types/funnel';
import { cn } from '@/lib/utils';
import { OccupancyRow } from './occupancy-row';

/**
 * Ocupación de cada club en piloto o activo: el número que más le importa al dueño ("el jueves llenás, el martes no")
 * y el argumento de venta. Mismo cálculo que el resumen del panel del club.
 */
export function ClubOccupancy() {
  const [period, setPeriod] = useState<FunnelPeriod>('last_4_weeks');
  const occupancy = useOccupancy(period);

  return (
    <Card>
      <CardHeader className="gap-3">
        <div className="flex flex-col gap-1.5">
          <CardTitle>Ocupación de los clubes</CardTitle>
          <CardDescription>
            Turnos vendidos sobre los que ofrecieron las canchas según sus horarios. Tocá un club para ver sus canchas y
            sus horas.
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
          isLoading={occupancy.isLoading}
          error={occupancy.error}
          onRetry={() => occupancy.refetch()}
          loading={<RowsSkeleton count={3} tall />}
        />
        {occupancy.data && (
          <div className={cn('flex flex-col divide-y', occupancy.isPlaceholderData && 'opacity-60')}>
            {occupancy.data.clubs.length === 0 ? (
              <p className="py-8 text-sm text-muted-foreground">Todavía no hay clubes en piloto ni activos.</p>
            ) : (
              occupancy.data.clubs.map((c) => <OccupancyRow key={c.id} club={c} />)
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
