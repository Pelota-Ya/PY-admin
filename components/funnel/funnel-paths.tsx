import { pathStepLabel, visitsLabel } from '@/lib/funnel';
import type { FunnelPath } from '@/lib/types/funnel';

/** Los recorridos más repetidos, paso por paso. */
export function FunnelPaths({ paths, left = false, empty }: { paths: FunnelPath[]; left?: boolean; empty: string }) {
  if (paths.length === 0) return <p className="text-sm text-muted-foreground">{empty}</p>;
  return (
    <ul className="flex flex-col divide-y text-sm">
      {paths.map((p) => {
        const labels = [...p.steps.map(pathStepLabel), ...(left ? ['Se fue'] : [])];
        return (
          <li key={labels.join()} className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0">
            <span className="font-medium tabular-nums">{visitsLabel(p.visits)}</span>
            <ol className="flex flex-wrap gap-x-1.5 gap-y-0.5 text-muted-foreground">
              {labels.map((label, i) => (
                <li key={i}>
                  {label}
                  {i < labels.length - 1 && <span aria-hidden> →</span>}
                </li>
              ))}
            </ol>
          </li>
        );
      })}
    </ul>
  );
}
