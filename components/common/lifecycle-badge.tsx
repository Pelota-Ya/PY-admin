import { Badge } from '@/components/ui/badge';
import { LIFECYCLE_LABEL } from '@/lib/format';
import type { ClubLifecycle } from '@/lib/types/admin';

const VARIANT: Record<ClubLifecycle, 'default' | 'secondary' | 'outline' | 'destructive'> = {
  lead: 'outline',
  onboarding: 'secondary',
  pilot: 'default',
  active: 'default',
  suspended: 'destructive',
  churned: 'outline',
};

export function LifecycleBadge({ lifecycle }: { lifecycle: ClubLifecycle }) {
  return <Badge variant={VARIANT[lifecycle]}>{LIFECYCLE_LABEL[lifecycle]}</Badge>;
}
