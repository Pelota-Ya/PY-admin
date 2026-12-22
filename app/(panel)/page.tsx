'use client';

import Link from 'next/link';
import { QueryState } from '@/components/common/query-state';
import { RowsSkeleton, StatCardsSkeleton } from '@/components/common/skeletons';
import { StatCard } from '@/components/common/stat-card';
import { ApprovalsAlert } from '@/components/home/approvals-alert';
import { CancellationsCard } from '@/components/home/cancellations-card';
import { ClubOccupancy } from '@/components/home/club-occupancy';
import { UnmetDemand } from '@/components/home/unmet-demand';
import { WeeklyTrend } from '@/components/home/weekly-trend';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useClubs, useOverview, useSystemChecks } from '@/hooks/use-admin-data';
import { formatLastActivity, percentChange } from '@/lib/format';

const STATUS = {
  ok: { dot: 'bg-emerald-500', label: 'OK' },
  warning: { dot: 'bg-amber-500', label: 'Advertencia' },
  error: { dot: 'bg-red-500', label: 'Error' },
} as const;

export default function HomePage() {
  const overview = useOverview();
  const atRisk = useClubs({ atRisk: true });
  const checks = useSystemChecks();
  const s = overview.data;
  const change = s ? percentChange(s.bookingsLast7d, s.bookingsPrev7d) : null;

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-2xl font-semibold">Inicio</h1>

      <QueryState
        isLoading={overview.isLoading}
        error={overview.error}
        onRetry={() => overview.refetch()}
        loading={
          <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCardsSkeleton
              cards={[
                { label: 'Clubes activos + pilotos', hint: '0 en piloto' },
                { label: 'Reservas últimos 7 días', hint: '+0% vs semana anterior' },
                { label: 'Reservas online (30 días)', hint: 'El resto se cargó a mano' },
                { label: 'Clubes en riesgo', hint: '7+ días sin usar el panel' },
              ]}
            />
          </section>
        }
      />
      {s && (
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4" aria-label="Resumen">
          <StatCard
            label="Clubes activos + pilotos"
            value={String(s.activeClubs + s.pilotClubs)}
            hint={`${s.pilotClubs} en piloto`}
          />
          <StatCard
            label="Reservas últimos 7 días"
            value={String(s.bookingsLast7d)}
            hint={change === null ? 'Sin semana anterior' : `${change > 0 ? '+' : ''}${change}% vs semana anterior`}
          />
          <StatCard label="Reservas online (30 días)" value={`${s.onlineShare30d}%`} hint="El resto se cargó a mano" />
          <StatCard label="Clubes en riesgo" value={String(s.atRiskClubs)} hint="7+ días sin usar el panel" />
        </section>
      )}

      <WeeklyTrend />

      <ClubOccupancy />

      <UnmetDemand />

      <CancellationsCard />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Clubes en riesgo de abandono</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2 text-sm">
            <QueryState
              isLoading={atRisk.isLoading}
              error={atRisk.error}
              onRetry={() => atRisk.refetch()}
              loading={<RowsSkeleton count={3} tall />}
            />
            {atRisk.data?.items.length === 0 && (
              <p className="text-muted-foreground">Todos los clubes usaron el panel en los últimos 7 días.</p>
            )}
            {atRisk.data?.items.map((c) => (
              <Link
                key={c.id}
                href={`/clubes/${c.id}`}
                className="flex min-h-11 flex-wrap items-center justify-between gap-x-3 rounded-md px-2 py-1.5 hover:bg-muted"
              >
                <span className="font-medium">{c.name}</span>
                <span className="text-muted-foreground">último uso {formatLastActivity(c.lastPanelActivityAt)}</span>
              </Link>
            ))}
            {atRisk.data && atRisk.data.total > atRisk.data.items.length && (
              <Link href="/clubes" className="flex min-h-11 items-center px-2 text-muted-foreground hover:underline">
                {/* plural-ok: solo aparece si hay más de los que ya se listan */}
                Ver los {atRisk.data.total} clubes en riesgo
              </Link>
            )}
          </CardContent>
        </Card>

        <ApprovalsAlert />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Estado del sistema</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2 text-sm">
          <QueryState
            isLoading={checks.isLoading}
            error={checks.error}
            onRetry={() => checks.refetch()}
            loading={<RowsSkeleton count={2} />}
          />
          {checks.data?.map((c) => (
            <div key={c.key} className="flex items-start gap-2">
              <span className={`mt-1.5 size-2 shrink-0 rounded-full ${STATUS[c.status].dot}`} aria-hidden />
              <span className="w-32 shrink-0 font-medium sm:w-40">
                {c.label}
                <span className="sr-only"> — {STATUS[c.status].label}</span>
              </span>
              <span className="text-muted-foreground">{c.detail}</span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
