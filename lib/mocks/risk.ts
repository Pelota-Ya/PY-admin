import { calendarDaysSince } from '@/lib/format';
import type { ClubLifecycle } from '@/lib/types/admin';

/**
 * Réplica para los mocks de la regla que implementa la API (AdminClubSummary.atRisk).
 * Al implementarla en cancha-ya-api, copiar estos casos de test a su spec.
 */
export function isAtRisk(lifecycle: ClubLifecycle, lastActivityIso: string | null, now: Date = new Date()): boolean {
  if (lifecycle !== 'pilot' && lifecycle !== 'active') return false;
  if (!lastActivityIso) return true;
  const days = calendarDaysSince(lastActivityIso, now);
  return days === null || days >= 7;
}
