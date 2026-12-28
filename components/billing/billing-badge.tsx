import { Badge } from '@/components/ui/badge';
import { needsAttention } from '@/lib/billing';
import type { Billing, BillingState } from '@/lib/types/admin';
import { cn } from '@/lib/utils';

const LABEL: Record<BillingState, string> = {
  none: 'Sin plan',
  trial: 'Prueba',
  active: 'Al día',
  overdue: 'Vencido',
};

/** El estado del cobro, en rojo si está vencido y con borde si vence en 7 días o menos. */
export function BillingBadge({ billing }: { billing: Billing }) {
  const soon = needsAttention(billing) && billing.state !== 'overdue';
  return (
    <Badge
      className={cn(
        'border',
        billing.state === 'overdue' && 'border-transparent bg-destructive text-destructive-foreground',
        billing.state === 'active' && !soon && 'border-transparent bg-primary text-primary-foreground',
        billing.state === 'trial' && !soon && 'border-primary bg-transparent text-foreground',
        billing.state === 'none' && 'border-dashed border-foreground/40 bg-transparent text-foreground',
        soon && 'border-destructive bg-transparent text-destructive',
      )}
    >
      {LABEL[billing.state]}
      {soon && ' · por vencer'}
    </Badge>
  );
}
