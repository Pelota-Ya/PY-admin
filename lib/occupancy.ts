import { percent } from '@/lib/funnel';
import type { OccupancyPeriod, SlotOccupancy } from '@/lib/types/admin';

/** Día de la semana abreviado: 0 = domingo, como la API. */
export const DAY = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];

/** "jue 21 h"; la madrugada de una franja nocturna queda con su noche: "vie 1 h (de madrugada)". */
export function formatSlot({ dayOfWeek, hour }: Pick<SlotOccupancy, 'dayOfWeek' | 'hour'>) {
  return hour >= 24 ? `${DAY[dayOfWeek]} ${hour - 24} h (de madrugada)` : `${DAY[dayOfWeek]} ${hour} h`;
}

/** Porcentaje entero de 0 a 1: nunca muestra "0%" si hubo algo ni "100%" si faltó algo. */
export const occupancyPercent = (o: Pick<OccupancyPeriod, 'bookedSlots' | 'openSlots'>) =>
  percent(o.bookedSlots, o.openSlots);

/**
 * Diferencia en puntos contra el período anterior ("+6 pts"), no en %: pasar de 10% a 20% es "+10 pts", no "+100%".
 * null si el período anterior no ofreció turnos (no hay con qué comparar).
 */
export function pointsChange(current: OccupancyPeriod, previous: OccupancyPeriod): number | null {
  if (previous.openSlots === 0) return null;
  return occupancyPercent(current) - occupancyPercent(previous);
}

export function changeLabel(points: number | null) {
  if (points === null) return 'Sin período anterior para comparar';
  if (points === 0) return 'Igual que el período anterior';
  const size = Math.abs(points);
  return `${points > 0 ? '+' : '−'}${size === 1 ? '1 pt' : `${size} pts`} contra el período anterior`;
}
