import { describe, expect, it } from 'vitest';
import { bookingStatus, cancelledHint, countsLine, looksLikePhone } from './players';
import type { PlayerBooking } from './types/players';

const counts = {
  total: 10,
  played: 4,
  upcoming: 2,
  noShows: 1,
  cancelled: 3,
  cancelledByPlayer: 1,
  lastPlayedAt: null,
};

describe('countsLine', () => {
  it('nombra solo lo que no es cero, en singular o plural', () => {
    expect(countsLine(counts)).toBe('4 jugados · 2 próximos · 1 faltazo · 3 cancelados (1 por el jugador)');
    expect(countsLine({ ...counts, played: 1, upcoming: 0, noShows: 0, cancelled: 0 })).toBe('1 jugado');
  });
});

describe('looksLikePhone', () => {
  it('distingue un celular de un nombre', () => {
    for (const q of ['11 5566-7701', '+54 9 11', '7701']) expect(looksLikePhone(q)).toBe(true);
    for (const q of ['', ' ', 'Juan', 'Juan 2']) expect(looksLikePhone(q)).toBe(false);
  });
});

describe('cancelledHint', () => {
  it('separa los que canceló el jugador', () => {
    expect(cancelledHint(counts)).toBe('1 lo canceló el jugador');
    expect(cancelledHint({ ...counts, cancelledByPlayer: 2 })).toBe('2 los canceló el jugador');
    expect(cancelledHint({ ...counts, cancelledByPlayer: 3 })).toBe('Por el jugador');
    expect(cancelledHint({ ...counts, cancelledByPlayer: 0 })).toBe('Ninguno lo canceló el jugador');
    expect(cancelledHint({ ...counts, cancelled: 0, cancelledByPlayer: 0 })).toBeUndefined();
  });
});

describe('bookingStatus', () => {
  const now = new Date('2026-12-24T12:00:00Z');
  const b = (over: Partial<PlayerBooking>) =>
    bookingStatus({ status: 'confirmed', startsAt: '2026-12-24T20:00:00Z', ...over } as PlayerBooking, now);

  it('un confirmado es próximo o jugado según la hora', () => {
    expect(b({})).toBe('Próximo');
    expect(b({ startsAt: '2026-12-23T20:00:00Z' })).toBe('Jugado');
  });

  it('dice quién canceló', () => {
    expect(b({ status: 'cancelled', cancelledBy: 'customer' })).toBe('Canceló el jugador');
    expect(b({ status: 'cancelled', cancelledBy: 'club' })).toBe('Canceló el club');
    expect(b({ status: 'cancelled', cancelledBy: null })).toBe('Cancelado');
  });
});
