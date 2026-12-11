import { CheckCircle2, Circle } from 'lucide-react';
import type { OnboardingStep } from '@/lib/types/admin';

export function OnboardingChecklist({ steps }: { steps: OnboardingStep[] }) {
  const done = steps.filter((s) => s.done).length;
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted-foreground">
        {/* plural-ok: la lista siempre tiene varios pasos */}
        {done} de {steps.length} pasos completos
      </p>
      <ol className="flex flex-col gap-2 text-sm">
        {steps.map((s) => (
          <li key={s.key} className="flex items-center gap-2">
            {s.done ? (
              <CheckCircle2 className="size-4 text-emerald-600" aria-label="Hecho" />
            ) : (
              <Circle className="size-4 text-muted-foreground" aria-label="Pendiente" />
            )}
            <span className={s.done ? '' : 'text-muted-foreground'}>{s.label}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
