import { describe, expect, it } from 'vitest';
import { cancelledLine, detailLines, noShowLine, whoCancelled } from './cancellations';
import type { ClubCancellations } from './types/admin';

const club = (over: Partial<ClubCancellations> = {}): ClubCancellations => ({
  id: 'c1',
  name: 'Club',
  slug: 'club',
  lifecycle: 'active',
  cancellationHours: 3,
  taken: 40,
  cancelled: 8,
  cancelledShare: 0.2,
  byCustomer: 4,
  byClub: 3,
  bySystem: 1,
  late: 2,
  played: 27,
  noShows: 3,
  noShowShare: 0.1,
  lostIncome: 90000,
  repeatNoShowCustomers: 1,
  blockedCustomers: 0,
  ...over,
});

describe('cancelaciones y faltazos', () => {
  it('cancelados y faltazos, con plurales y cuando no hay', () => {
    expect(cancelledLine(club())).toBe('8 de 40 turnos cancelados (20%)');
    expect(cancelledLine(club({ cancelled: 1, taken: 1 }))).toBe('1 de 1 turno cancelado (100%)');
    expect(cancelledLine(club({ cancelled: 0 }))).toBe('Ninguna cancelación en 40 turnos');
    expect(noShowLine(club())).toBe('3 faltazos (10%) · $\u00a090.000 perdidos');
    expect(noShowLine(club({ noShows: 1, played: 0, lostIncome: 0 }))).toBe('1 faltazo (100%)');
    expect(noShowLine(club({ noShows: 0 }))).toBe('Ningún faltazo marcado');
  });

  it('quién canceló, solo los que cancelaron', () => {
    expect(whoCancelled(club())).toBe('el jugador 4 · el club 3 · el sistema 1');
    expect(whoCancelled(club({ byClub: 0, bySystem: 0 }))).toBe('el jugador 4');
  });

  it('detalle: solo lo que hay', () => {
    expect(detailLines(club({ blockedCustomers: 2 }), 2)).toEqual([
      'Canceló: el jugador 4 · el club 3 · el sistema 1',
      '2 cancelaciones con menos de 3 h de anticipación (la política del club)',
      '1 cliente llegó a 2 faltazos: queda frenado para reservar por la web',
      '2 clientes bloqueados a mano por el club',
    ]);
    expect(detailLines(club({ cancelled: 0, late: 0, repeatNoShowCustomers: 0 }), 2)).toEqual([]);
  });
});
