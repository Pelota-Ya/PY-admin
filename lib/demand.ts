import { plural } from '@/lib/format';
import { DAY, formatSlot } from '@/lib/occupancy';
import type { ClubDemand, DemandCell } from '@/lib/types/admin';

/** "jue · 8 visitas" */
export const fullDayLabel = (d: { dayOfWeek: number; visits: number }) =>
  `${DAY[d.dayOfWeek]} · ${plural(d.visits, 'visita', 'visitas')}`;

/** "jue 21 h · 2 visitas" */
export const cellLabel = (c: DemandCell) => `${formatSlot(c)} · ${plural(c.visits, 'visita', 'visitas')}`;

/** Lo que el club no atendió, en una línea: "8 encontraron el día lleno · 2 turnos se ocuparon al confirmar". */
export function lostLine(c: ClubDemand) {
  const parts = [
    c.fullDayVisits > 0 && `${plural(c.fullDayVisits, 'visita encontró', 'visitas encontraron')} el día lleno`,
    c.slotTaken > 0 && `${plural(c.slotTaken, 'turno se ocupó', 'turnos se ocuparon')} al confirmar`,
  ].filter(Boolean);
  return parts.length ? parts.join(' · ') : 'No perdió reservas por falta de lugar';
}

/** "12 de 30 se fueron sin reservar", o null si nadie vio los horarios. */
export function leftLine(c: ClubDemand) {
  if (c.timesVisits === 0) return null;
  return `${c.leftWithoutBooking} de ${plural(c.timesVisits, 'visita', 'visitas')} a los horarios se fueron sin reservar`;
}

/**
 * Desde cuándo hay día y hora: la web los manda desde esta versión. Antes de eso los totales cuentan pero las listas
 * no. null si se midió todo el período o si no hubo visitas.
 */
export function measuredNote(c: ClubDemand) {
  if (c.timesVisits === 0) return null;
  if (!c.measuredSince) return 'Todavía no hay datos de qué día y hora buscaban.';
  if (c.measuredSince <= c.from) return null;
  const [, month, day] = c.measuredSince.split('-').map(Number);
  return `El día y la hora se miden desde el ${day}/${month}: las listas no cubren todo el período.`;
}
