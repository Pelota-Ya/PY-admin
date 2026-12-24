'use client';

import { BillingSkeleton, STAT_GRID } from '@/components/billing/billing-skeleton';
import { BillingTable } from '@/components/billing/billing-table';
import { RevenueSection } from '@/components/billing/revenue-section';
import { QueryState } from '@/components/common/query-state';
import { StatCard } from '@/components/common/stat-card';
import { useBillingOverview, useRevenue } from '@/hooks/use-admin-data';
import { formatPesos } from '@/lib/billing';
import { earningsSummary } from '@/lib/earnings';
import { plural } from '@/lib/format';

/** Lo que ganamos con cada club y a quién hay que cobrarle: todos los clubes, los que vencen antes primero. */
export default function SubscriptionsPage() {
  const overview = useBillingOverview();
  const revenue = useRevenue();
  const rows = overview.data;
  const summary = rows && earningsSummary(rows);

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-semibold">Suscripciones</h1>
        <p className="text-muted-foreground">
          Cuánto le cobramos a cada club, qué pagó y cuándo vence. Los pagos se cargan desde la ficha del club.
        </p>
      </header>
      <QueryState
        isLoading={overview.isLoading}
        error={overview.error}
        onRetry={() => overview.refetch()}
        loading={<BillingSkeleton />}
      />
      {rows && summary && (
        <>
          <section className={STAT_GRID} aria-label="Resumen">
            <StatCard
              label="Cobrado este mes"
              value={formatPesos(summary.paidThisMonth)}
              hint={`El mes pasado: ${formatPesos(summary.paidLastMonth)}`}
            />
            <StatCard
              label="Cuotas por mes"
              value={formatPesos(summary.monthlyFees)}
              hint={`${plural(summary.billable, 'club', 'clubes')} en piloto o activos · ${summary.trials} en prueba gratis`}
            />
            <StatCard
              label="Vencido sin cobrar"
              value={formatPesos(summary.overdueFees)}
              hint={`${plural(summary.overdue, 'club', 'clubes')} · una cuota de cada uno`}
            />
            <StatCard
              label="Vence en 7 días"
              value={formatPesos(summary.dueSoonFees)}
              hint={plural(summary.dueSoon, 'club', 'clubes')}
            />
          </section>
          <BillingTable rows={rows} revenue={revenue.data} />
        </>
      )}
      <RevenueSection />
    </div>
  );
}
