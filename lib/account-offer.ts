import type { AccountOfferWeek } from '@/lib/types/funnel';

export function totalOf(weeks: AccountOfferWeek[]) {
  return weeks.reduce((t, w) => ({ views: t.views + w.views, tapped: t.tapped + w.tapped, ready: t.ready + w.ready }), {
    views: 0,
    tapped: 0,
    ready: 0,
  });
}
