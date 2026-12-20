import type { AccountOfferWeek } from '@/lib/types/funnel';

/** "14/12": la semana empieza el lunes. La última es la actual. */
export function weekLabel(week: string, isCurrent: boolean) {
  if (isCurrent) return 'Esta semana';
  const [, month, day] = week.split('-');
  return `Semana del ${Number(day)}/${Number(month)}`;
}

export function totalOf(weeks: AccountOfferWeek[]) {
  return weeks.reduce((t, w) => ({ views: t.views + w.views, tapped: t.tapped + w.tapped, ready: t.ready + w.ready }), {
    views: 0,
    tapped: 0,
    ready: 0,
  });
}
