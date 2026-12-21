'use client';

import { LifecycleBadge } from '@/components/common/lifecycle-badge';
import { QueryState } from '@/components/common/query-state';
import { RowsSkeleton } from '@/components/common/skeletons';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useRevenue } from '@/hooks/use-admin-data';
import { formatPesos } from '@/lib/billing';
import { changeLine, incomeLine, lastFull, planLine, unpricedLine } from '@/lib/revenue';
import { MonthBars } from './month-bars';

/**
 * Plata que pasa por Pelota Ya: lo que cobró cada club por sus turnos jugados, mes a mes. Es el argumento para el
 * precio del plan ("por acá pasaron $2,1M y nos pagás $25.000").
 */
export function RevenueSection() {
  const revenue = useRevenue();
  const data = revenue.data;
  const total = data?.total;
  const empty = total?.every((m) => m.income === 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Plata que pasa por Pelota Ya</CardTitle>
        <CardDescription>
          Lo que cobró cada club por sus turnos jugados, en los últimos 6 meses. Los faltazos no suman.
          {data?.planPrice ? ` El plan cuesta ${formatPesos(data.planPrice)} por mes.` : ''}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 text-sm">
        <QueryState
          isLoading={revenue.isLoading}
          error={revenue.error}
          onRetry={() => revenue.refetch()}
          loading={<RowsSkeleton count={3} tall />}
        />
        {total && empty && (
          <p className="text-muted-foreground">Todavía no hay turnos jugados con precio en estos 6 meses.</p>
        )}
        {total && !empty && (
          <div className="flex flex-col gap-2">
            <p>
              <span className="text-xl font-semibold tabular-nums">{incomeLine(lastFull(total))}</span>
            </p>
            {changeLine(total) && <p className="text-muted-foreground tabular-nums">{changeLine(total)}</p>}
            <ul className="flex flex-wrap gap-x-4 gap-y-1" aria-label="Referencias">
              <li className="inline-flex items-center gap-1.5">
                <span aria-hidden className="size-2.5 rounded-[3px] bg-source-web" />
                Por el link
              </li>
              <li className="inline-flex items-center gap-1.5">
                <span aria-hidden className="size-2.5 rounded-[3px] bg-source-manual/40" />A mano y turnos fijos
              </li>
            </ul>
            <MonthBars months={total} label="Plata de todos los clubes por mes" />
          </div>
        )}
        {data && !empty && (
          <ul className="flex flex-col divide-y">
            {data.clubs.map((c) => {
              const month = lastFull(c.months);
              const extra = [planLine(c.planShare), unpricedLine(month)].filter(Boolean);
              return (
                <li key={c.id} className="grid gap-3 py-3 sm:grid-cols-[1fr_10rem] sm:items-center">
                  <div className="flex min-w-0 flex-col gap-1">
                    <span className="flex min-w-0 flex-wrap items-center gap-2">
                      <span className="min-w-0 font-medium [overflow-wrap:anywhere]">{c.name}</span>
                      <LifecycleBadge lifecycle={c.lifecycle} />
                    </span>
                    <span className="tabular-nums">{incomeLine(month)}</span>
                    {extra.map((l) => (
                      <span key={l} className="text-muted-foreground tabular-nums">
                        {l}
                      </span>
                    ))}
                  </div>
                  <MonthBars months={c.months} size="sm" label={`Plata de ${c.name} por mes`} />
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
