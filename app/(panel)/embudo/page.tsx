'use client';

import { Suspense } from 'react';
import { QueryState } from '@/components/common/query-state';
import { RowsSkeleton } from '@/components/common/skeletons';
import { FilterPills } from '@/components/funnel/filter-pills';
import { AccountOfferWeeks } from '@/components/funnel/account-offer-weeks';
import { FunnelClubs } from '@/components/funnel/funnel-clubs';
import { FunnelDevices } from '@/components/funnel/funnel-devices';
import { useFunnelFilters } from '@/components/funnel/use-funnel-filters';
import { useFunnel } from '@/hooks/use-admin-data';
import { PERIOD_LABEL, PERIODS } from '@/lib/funnel';
import { cn } from '@/lib/utils';

// useSearchParams necesita un Suspense para que Next pueda armar la página.
export default function FunnelPage() {
  return (
    <Suspense fallback={<RowsSkeleton count={4} tall />}>
      <FunnelList />
    </Suspense>
  );
}

function FunnelList() {
  const { period, setPeriod } = useFunnelFilters();
  const funnel = useFunnel(period);
  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-semibold">Embudo</h1>
        <p className="text-muted-foreground">Cuántos entran al link de cada club, cuántos reservan y dónde se van.</p>
      </header>
      <FilterPills
        label="Período"
        options={PERIODS.map((p) => ({ value: p, label: PERIOD_LABEL[p] }))}
        value={period}
        onChange={setPeriod}
      />
      <QueryState
        isLoading={funnel.isLoading}
        error={funnel.error}
        onRetry={() => funnel.refetch()}
        loading={<RowsSkeleton count={4} tall />}
      />
      {funnel.data && (
        <div className={cn('flex flex-col gap-6', funnel.isPlaceholderData && 'opacity-60')}>
          <FunnelDevices devices={funnel.data.devices} />
          <FunnelClubs clubs={funnel.data.clubs} period={period} />
        </div>
      )}
      <AccountOfferWeeks />
    </div>
  );
}
