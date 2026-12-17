import { formatCount } from '@/lib/format';
import { visitsLabel } from '@/lib/funnel';
import type { FunnelTally } from '@/lib/types/funnel';

/** Cosas que pasaron en las visitas (motivos o contactos), de la más repetida a la menos. */
export function FunnelTallyList<K extends string>({
  items,
  labels,
  empty,
}: {
  items: FunnelTally<K>[];
  labels: Record<K, string>;
  empty: string;
}) {
  if (items.length === 0) return <p className="text-sm text-muted-foreground">{empty}</p>;
  return (
    <ul className="flex flex-col divide-y text-sm">
      {items.map((t) => (
        <li key={t.name} className="flex flex-wrap items-baseline justify-between gap-x-3 py-2.5 first:pt-0 last:pb-0">
          <span>{labels[t.name]}</span>
          <span className="text-muted-foreground tabular-nums">
            {visitsLabel(t.visits)} · {formatCount(t.lost)} sin reservar
          </span>
        </li>
      ))}
    </ul>
  );
}
