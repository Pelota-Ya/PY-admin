'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { deviceFrom, funnelQuery, periodFrom } from '@/lib/funnel';
import type { Device, FunnelPeriod } from '@/lib/types/funnel';

/** Los filtros viven en la URL: al recargar o volver se sigue mirando lo mismo. */
export function useFunnelFilters() {
  const pathname = usePathname();
  const params = useSearchParams();
  const period = periodFrom(params.get('periodo'));
  const device = deviceFrom(params.get('dispositivo'));
  const go = (p: FunnelPeriod, d?: Device) => window.history.replaceState(null, '', pathname + funnelQuery(p, d));
  return {
    period,
    device,
    setPeriod: (p: FunnelPeriod) => go(p, device),
    setDevice: (d?: Device) => go(period, d),
  };
}
