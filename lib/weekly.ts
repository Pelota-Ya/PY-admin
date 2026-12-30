import { formatCount, percentChange, plural } from '@/lib/format';
import { percent } from '@/lib/funnel';
import type { BookingOrigin, WeeklyBookings } from '@/lib/types/admin';

/** De abajo hacia arriba en la barra, y en ese orden en la leyenda. */
export const ORIGINS: BookingOrigin[] = ['web', 'manual', 'recurring'];

export const ORIGIN_LABEL: Record<BookingOrigin, string> = {
  web: 'Web',
  manual: 'A mano',
  recurring: 'Turno fijo',
};

/** "26 web", "9 a mano", "1 turno fijo" / "6 turnos fijos". */
export function originCount(origin: BookingOrigin, n: number) {
  if (origin === 'recurring') return plural(n, 'turno fijo', 'turnos fijos');
  return `${formatCount(n)} ${ORIGIN_LABEL[origin].toLowerCase()}`;
}

/** Con menos turnos en la semana, un par de reservas mueve mucho la comparación. */
export const FEW_BOOKINGS = 20;

export const totalOf = (w: WeeklyBookings) => w.web + w.manual + w.recurring;

/**
 * La semana pasada (la última completa) contra el promedio de las anteriores. La actual queda afuera: está en curso y
 * siempre parecería una caída.
 */
export function lastWeekSummary(weeks: WeeklyBookings[]) {
  const last = weeks.at(-2);
  if (!last) return null;
  const before = weeks.slice(0, -2);
  const total = totalOf(last);
  const average = before.length ? before.reduce((sum, w) => sum + totalOf(w), 0) / before.length : 0;
  return {
    week: last.week,
    total,
    webShare: percent(last.web, total),
    /** % contra el promedio de las anteriores; `null` si antes hubo menos de uno por semana (daría "+3650%"). */
    change: average < 1 ? null : percentChange(total, average),
    /** Antes no hubo ningún turno (con `change` en null, puede haber habido alguno suelto). */
    noneBefore: average === 0,
    average: Math.round(average),
    few: total < FEW_BOOKINGS,
  };
}
