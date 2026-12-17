import { formatCount } from '@/lib/format';
import { percent, share, stepLabel } from '@/lib/funnel';
import type { ClubFunnel } from '@/lib/types/funnel';

/** Una barra por paso, sobre el total de visitas. Los números van escritos: la barra es solo apoyo visual. */
export function FunnelSteps({ steps, visits }: Pick<ClubFunnel, 'steps' | 'visits'>) {
  return (
    <ol className="flex flex-col gap-4">
      {steps.map((s, i) => {
        const lost = i === 0 ? 0 : steps[i - 1].visits - s.visits;
        return (
          <li key={s.step} className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
              <span className="font-medium">
                {i + 1}. {stepLabel(s.step)}
              </span>
              <span className="tabular-nums">{share(s.visits, visits)}</span>
            </div>
            <div aria-hidden className="h-3 rounded-sm bg-muted">
              <div className="h-full rounded-sm bg-primary" style={{ width: `${percent(s.visits, visits)}%` }} />
            </div>
            {lost > 0 && (
              <p className="text-xs text-muted-foreground tabular-nums">
                {lost === 1 ? 'Se fue 1' : `Se fueron ${formatCount(lost)}`} antes de este paso
              </p>
            )}
          </li>
        );
      })}
    </ol>
  );
}
