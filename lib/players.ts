import { formatCount, plural } from '@/lib/format';
import type { PlayerBooking, PlayerCounts, PlayerSort } from '@/lib/types/players';

/** Parece un celular (o parte): no se guarda en la URL ni en el historial del navegador. */
export const looksLikePhone = (q: string) => /^[\d\s()+-]*\d[\d\s()+-]*$/.test(q);

export const PLAYER_SORTS: PlayerSort[] = ['bookings', 'cancelled', 'noShows', 'recent'];

export const PLAYER_SORT_LABEL: Record<PlayerSort, string> = {
  bookings: 'Más turnos',
  cancelled: 'Más cancelados',
  noShows: 'Más faltazos',
  recent: 'Jugaron hace poco',
};

/** "4 jugados · 2 próximos · 1 faltazo · 3 cancelados": solo lo que no es cero. */
export function countsLine(c: PlayerCounts): string {
  return [
    c.played && plural(c.played, 'jugado', 'jugados'),
    c.upcoming && plural(c.upcoming, 'próximo', 'próximos'),
    c.noShows && plural(c.noShows, 'faltazo', 'faltazos'),
    c.cancelled &&
      plural(c.cancelled, 'cancelado', 'cancelados') +
        (c.cancelledByPlayer ? ` (${formatCount(c.cancelledByPlayer)} por el jugador)` : ''),
  ]
    .filter(Boolean)
    .join(' · ');
}

/** De los cancelados, cuántos canceló la persona: los del club o el sistema no son culpa suya. */
export function cancelledHint(c: PlayerCounts): string | undefined {
  if (!c.cancelled) return undefined;
  if (!c.cancelledByPlayer) return 'Ninguno lo canceló el jugador';
  return c.cancelledByPlayer === c.cancelled
    ? 'Por el jugador'
    : `${plural(c.cancelledByPlayer, 'lo canceló', 'los canceló')} el jugador`;
}

const CANCELLED_BY = {
  customer: 'Canceló el jugador',
  club: 'Canceló el club',
  system: 'Se canceló solo',
} as const;

export function bookingStatus(b: PlayerBooking, now: Date = new Date()): string {
  if (b.status === 'cancelled') return b.cancelledBy ? CANCELLED_BY[b.cancelledBy] : 'Cancelado';
  if (b.status === 'no_show') return 'No vino';
  if (b.status === 'pending_approval') return 'Por aprobar';
  return b.status === 'completed' || new Date(b.startsAt) < now ? 'Jugado' : 'Próximo';
}

export const SOURCE_LABEL: Record<PlayerBooking['source'], string> = {
  web: 'Por el link',
  manual: 'Lo cargó el club',
  recurring: 'Turno fijo',
};
