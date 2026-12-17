'use client';

import Link from 'next/link';
import { Suspense, use } from 'react';
import { QueryState } from '@/components/common/query-state';
import { RowsSkeleton } from '@/components/common/skeletons';
import { FilterPills } from '@/components/funnel/filter-pills';
import { FunnelDetail } from '@/components/funnel/funnel-detail';
import { useFunnelFilters } from '@/components/funnel/use-funnel-filters';
import { useClubFunnel } from '@/hooks/use-admin-data';
import { ApiError } from '@/lib/api-client';
import { DEVICE_LABEL, DEVICES, funnelQuery, PERIOD_LABEL, PERIODS } from '@/lib/funnel';
import { cn } from '@/lib/utils';

const BACK = 'inline-flex min-h-11 items-center text-sm text-muted-foreground underline-offset-4 hover:underline';

// useSearchParams necesita un Suspense para que Next pueda armar la página.
export default function ClubFunnelPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
    <Suspense fallback={<RowsSkeleton count={6} tall />}>
      <ClubFunnelView id={id} />
    </Suspense>
  );
}

function ClubFunnelView({ id }: { id: string }) {
  const { period, device, setPeriod, setDevice } = useFunnelFilters();
  const funnel = useClubFunnel(id, period, device);
  const f = funnel.data;
  const notFound = funnel.error instanceof ApiError && funnel.error.status === 404;
  return (
    <div className="flex flex-col gap-6">
      <nav className="flex flex-wrap gap-x-6" aria-label="Volver">
        <Link href={`/embudo${funnelQuery(period)}`} className={BACK}>
          ← Embudo
        </Link>
        <Link href={`/clubes/${id}`} className={BACK}>
          Ficha del club
        </Link>
      </nav>
      <h1 className="text-2xl font-semibold">{f ? `Embudo de ${f.club.name}` : 'Embudo del club'}</h1>
      {!notFound && (
        <div className="flex flex-col gap-3">
          <FilterPills
            label="Período"
            options={PERIODS.map((p) => ({ value: p, label: PERIOD_LABEL[p] }))}
            value={period}
            onChange={setPeriod}
          />
          <FilterPills
            label="Dispositivo"
            options={[
              { value: undefined, label: 'Todos' },
              ...DEVICES.map((d) => ({ value: d, label: DEVICE_LABEL[d] })),
            ]}
            value={device}
            onChange={setDevice}
          />
        </div>
      )}
      <QueryState
        isLoading={funnel.isLoading}
        error={funnel.error}
        onRetry={() => funnel.refetch()}
        notFound="No encontramos ese club. Puede que el link esté mal o que se haya borrado."
        back={{ href: '/embudo', label: 'Ver todos los clubes' }}
        loading={<RowsSkeleton count={6} tall />}
      />
      {f && (
        <div className={cn(funnel.isPlaceholderData && 'opacity-60')}>
          <FunnelDetail funnel={f} />
        </div>
      )}
    </div>
  );
}
