// Contrato de /admin/players (superadmin y soporte). Una persona = un celular, aunque reserve en varios clubes.

import type { Paginated } from './admin';

/** Turnos de una persona, con los de cualquier origen: `total` = played + upcoming + noShows + cancelled. */
export interface PlayerCounts {
  total: number;
  played: number;
  upcoming: number;
  noShows: number;
  cancelled: number;
  /** De los cancelados, los que canceló el jugador (el resto, el club o el sistema). */
  cancelledByPlayer: number;
  /** ISO 8601. */
  lastPlayedAt: string | null;
}

export interface PlayerSummary extends PlayerCounts {
  id: string;
  name: string;
  /** Últimos 4 números: la lista nunca trae el celular completo. */
  phoneEnding: string;
  clubsCount: number;
  /** Reservó alguna vez con su cuenta. */
  hasAccount: boolean;
}

export type PlayerSort = 'bookings' | 'cancelled' | 'noShows' | 'recent';

export interface PlayerFilters {
  q?: string;
  clubId?: string;
  sort: PlayerSort;
  page: number;
}

/** GET /admin/players. `clubs`: los que tienen clientes, para el filtro. */
export type PlayerList = Paginated<PlayerSummary> & { clubs: { id: string; name: string }[] };

export interface PlayerBooking {
  id: string;
  startsAt: string;
  status: 'confirmed' | 'pending_approval' | 'cancelled' | 'no_show' | 'completed';
  source: 'web' | 'manual' | 'recurring';
  cancelledBy: 'customer' | 'club' | 'system' | null;
  clubName: string;
  courtName: string;
}

/** GET /admin/players/:id. */
export interface PlayerDetail extends PlayerCounts {
  id: string;
  name: string;
  /** E.164. */
  phone: string;
  accounts: { name: string; email: string }[];
  /** `customerName`: cómo está anotado en ese club. */
  clubs: (PlayerCounts & { id: string; name: string; customerName: string })[];
  /** Los últimos 30, el más nuevo primero (los próximos van arriba). */
  bookings: PlayerBooking[];
}
