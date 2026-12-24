import { TZDate } from '@date-fns/tz';
import { differenceInCalendarDays, format, isValid } from 'date-fns';
import { es } from 'date-fns/locale';
import type { ClubLifecycle, Sport } from '@/lib/types/admin';

export const ARG_TZ = 'America/Argentina/Buenos_Aires';

/** Días calendario entre dos instantes, contados en hora argentina. null si la fecha es inválida. */
export function calendarDaysSince(iso: string, now: Date = new Date()): number | null {
  const date = new Date(iso);
  if (!isValid(date)) return null;
  return differenceInCalendarDays(new TZDate(now, ARG_TZ), new TZDate(date, ARG_TZ));
}

/** "hoy", "ayer", "hace 9 días", "nunca" o "fecha inválida". */
export function formatLastActivity(iso: string | null, now: Date = new Date()): string {
  if (!iso) return 'nunca';
  const days = calendarDaysSince(iso, now);
  if (days === null) return 'fecha inválida';
  if (days <= 0) return 'hoy';
  if (days === 1) return 'ayer';
  return `hace ${days} días`;
}

/** "vie 11/12 · 21:30" en hora argentina. */
export const formatDayTime = (iso: string) => format(new TZDate(iso, ARG_TZ), 'EEE d/M · HH:mm', { locale: es });

/** Como formatDayTime, con el año si no es el actual: "sáb 4/9/2025 · 21:00". Para historiales largos. */
export function formatDayTimeYear(iso: string, now: Date = new Date()): string {
  const date = new TZDate(iso, ARG_TZ);
  const sameYear = date.getFullYear() === new TZDate(now, ARG_TZ).getFullYear();
  return format(date, sameYear ? 'EEE d/M · HH:mm' : 'EEE d/M/yyyy · HH:mm', { locale: es });
}

export function percentChange(current: number, previous: number): number | null {
  if (previous === 0) return null;
  return Math.round(((current - previous) / previous) * 100);
}

export const LIFECYCLE_LABEL: Record<ClubLifecycle, string> = {
  lead: 'Contacto',
  onboarding: 'Configurando',
  pilot: 'Piloto',
  active: 'Activo',
  suspended: 'Suspendido',
  churned: 'Dio de baja',
};

export const SPORT_LABEL: Record<Sport, string> = {
  futbol5: 'Fútbol 5',
  futbol7: 'Fútbol 7',
  futbol11: 'Fútbol 11',
  padel: 'Pádel',
  tenis: 'Tenis',
  voley: 'Vóley',
  handball: 'Handball',
  basquet: 'Básquet',
  otro: 'Otro',
};

/** "1 club", "3 clubes", "1 reserva", "0 reservas". */
/** 12345 → "12.345". */
export const formatCount = (n: number) => n.toLocaleString('es-AR');

export const plural = (n: number, one: string, many: string) => `${formatCount(n)} ${n === 1 ? one : many}`;
