'use client';

import { BillingTable } from '@/components/billing/billing-table';
import { RevenueSection } from '@/components/billing/revenue-section';
import { QueryState } from '@/components/common/query-state';
import { ClubsTableSkeleton } from '@/components/common/skeletons';
import { StatCard } from '@/components/common/stat-card';
import { useBillingOverview } from '@/hooks/use-admin-data';
import { needsAttention } from '@/lib/billing';

/** A quién hay que cobrarle: todos los clubes, los que vencen antes primero. */
export default function SubscriptionsPage() {
  const overview = useBillingOverview();
  const rows = overview.data;

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-semibold">Suscripciones</h1>
        <p className="text-muted-foreground">
          Prueba gratis y pagos de cada club. Los pagos se cargan desde la ficha del club.
        </p>
      </header>
      <QueryState
        isLoading={overview.isLoading}
        error={overview.error}
        onRetry={() => overview.refetch()}
        loading={<ClubsTableSkeleton />}
      />
      {rows && (
        <>
          <section className="grid grid-cols-2 gap-4 md:grid-cols-4" aria-label="Resumen">
            <StatCard label="Vencidos" value={String(rows.filter((r) => r.state === 'overdue').length)} />
            <StatCard
              label="Vencen en 7 días"
              value={String(rows.filter((r) => r.state !== 'overdue' && needsAttention(r)).length)}
            />
            <StatCard label="En prueba" value={String(rows.filter((r) => r.state === 'trial').length)} />
            <StatCard label="Al día" value={String(rows.filter((r) => r.state === 'active').length)} />
          </section>
          <BillingTable rows={rows} />
        </>
      )}
      <RevenueSection />
    </div>
  );
}
