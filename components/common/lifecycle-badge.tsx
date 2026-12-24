import { Badge } from '@/components/ui/badge';
import { LIFECYCLE_LABEL } from '@/lib/format';
import type { ClubLifecycle } from '@/lib/types/admin';
import { cn } from '@/lib/utils';

/** Un estilo por estado (además del texto) y todos con contraste AA. */
const STYLE: Record<ClubLifecycle, string> = {
  lead: 'border-dashed border-foreground/40 bg-transparent text-foreground',
  onboarding: 'border-transparent bg-secondary text-secondary-foreground',
  pilot: 'border-primary bg-transparent text-foreground',
  active: 'border-transparent bg-primary text-primary-foreground',
  suspended: 'border-transparent bg-destructive text-destructive-foreground',
  churned: 'border-transparent bg-muted text-foreground line-through decoration-foreground/40',
};

export function LifecycleBadge({ lifecycle }: { lifecycle: ClubLifecycle }) {
  return <Badge className={cn('border', STYLE[lifecycle])}>{LIFECYCLE_LABEL[lifecycle]}</Badge>;
}
