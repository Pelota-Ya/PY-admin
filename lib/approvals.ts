import { formatPesos } from '@/lib/billing';
import { formatCount, formatDayTime, plural } from '@/lib/format';
import { percent } from '@/lib/funnel';
import type { ClubApprovals } from '@/lib/types/admin';

/** 42 → "42 min", 90 → "1 h 30 min", 600 → "10 h", 2000 → "1 día y 9 h". */
export function formatDuration(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    const rest = minutes % 60;
    return rest ? `${hours} h ${rest} min` : `${hours} h`;
  }
  const days = Math.floor(hours / 24);
  const restHours = hours % 24;
  const dayText = plural(days, 'día', 'días');
  return restHours ? `${dayText} y ${restHours} h` : dayText;
}

/** "2 vencidas de 5 (40%) · $ 60.000 sin cobrar", o null si no venció ninguna. */
export function expiredLine(c: ClubApprovals) {
  if (c.expired === 0) return null;
  const total = c.approved + c.expired;
  const share = percent(c.expired, total);
  const money = c.lostIncome ? ` · ${formatPesos(c.lostIncome)} sin cobrar` : '';
  return `${plural(c.expired, 'vencida', 'vencidas')} de ${total} (${share}%)${money}`;
}

/** "Aprueba en 1 h 30 min (mediana de 3)" o "No aprobó ninguna". */
export function responseLine(c: ClubApprovals) {
  if (c.medianMinutesToApprove === null) return 'No aprobó ninguna';
  return `Aprueba en ${formatDuration(c.medianMinutesToApprove)} (mediana de ${c.approved})`;
}

/** "2 esperando · la próxima vence vie 11/12 · 19:00", o null si no hay pendientes. */
export function pendingLine(c: ClubApprovals) {
  if (c.pending === 0) return null;
  const next = c.nextDeadline ? ` · la próxima vence ${formatDayTime(c.nextDeadline)}` : '';
  return `${formatCount(c.pending)} esperando${next}`;
}
