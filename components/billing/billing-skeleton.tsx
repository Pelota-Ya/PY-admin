import { StatCardsSkeleton } from '@/components/common/skeletons';
import { Skeleton } from '@/components/ui/skeleton';

export const STAT_GRID = 'grid gap-4 sm:grid-cols-2 xl:grid-cols-4';

const ROWS = [0, 1, 2, 3];

/** La carga de Suscripciones: las tarjetas de números y los clubes, en tarjetas hasta xl y en filas desde ahí. */
export function BillingSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div className={STAT_GRID}>
        <StatCardsSkeleton
          cards={[
            { label: 'Cobrado este mes', hint: 'El mes pasado' },
            { label: 'Cuotas por mes', hint: 'Clubes en piloto o activos' },
            { label: 'Vencido sin cobrar', hint: 'Una cuota de cada uno' },
            { label: 'Vence en 7 días', hint: 'Clubes' },
          ]}
        />
      </div>
      <div aria-hidden className="grid gap-3 md:grid-cols-2 xl:hidden">
        {ROWS.map((i) => (
          <Skeleton key={i} className="h-64 rounded-lg" />
        ))}
      </div>
      <div aria-hidden className="hidden divide-y rounded-lg border xl:block">
        <div className="h-10" />
        {ROWS.map((i) => (
          <div key={i} className="flex h-[70px] items-center justify-between gap-6 px-2">
            <Skeleton className="h-4 w-44" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-36" />
          </div>
        ))}
      </div>
    </div>
  );
}
