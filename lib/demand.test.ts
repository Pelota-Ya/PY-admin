import { describe, expect, it } from 'vitest';
import { cellLabel, fullDayLabel, leftLine, lostLine, measuredNote } from './demand';
import type { ClubDemand } from './types/admin';

const club = (over: Partial<ClubDemand> = {}): ClubDemand => ({
  id: 'c1',
  name: 'Club',
  slug: 'club',
  lifecycle: 'active',
  from: '2026-11-23',
  to: '2026-12-20',
  timesVisits: 30,
  leftWithoutBooking: 12,
  fullDayVisits: 8,
  slotTaken: 2,
  measuredSince: '2026-11-23',
  fullDays: [],
  takenSlots: [],
  wantedSlots: [],
  ...over,
});

describe('demanda no atendida', () => {
  it('lo que perdió, con plurales', () => {
    expect(lostLine(club())).toBe('8 visitas encontraron el día lleno · 2 turnos se ocuparon al confirmar');
    expect(lostLine(club({ fullDayVisits: 1, slotTaken: 0 }))).toBe('1 visita encontró el día lleno');
    expect(lostLine(club({ fullDayVisits: 0, slotTaken: 1 }))).toBe('1 turno se ocupó al confirmar');
    expect(lostLine(club({ fullDayVisits: 0, slotTaken: 0 }))).toBe('No perdió reservas por falta de lugar');
  });

  it('los que se fueron sin reservar', () => {
    expect(leftLine(club())).toBe('12 de 30 visitas a los horarios se fueron sin reservar');
    expect(leftLine(club({ timesVisits: 0, leftWithoutBooking: 0 }))).toBeNull();
  });

  it('días y horas', () => {
    expect(fullDayLabel({ dayOfWeek: 4, visits: 8 })).toBe('jue · 8 visitas');
    expect(cellLabel({ dayOfWeek: 4, hour: 21, visits: 1 })).toBe('jue 21 h · 1 visita');
  });

  it('avisa si el día y la hora no se midieron todo el período', () => {
    expect(measuredNote(club())).toBeNull();
    expect(measuredNote(club({ measuredSince: '2026-12-18' }))).toBe(
      'El día y la hora se miden desde el 18/12: las listas no cubren todo el período.',
    );
    expect(measuredNote(club({ measuredSince: null }))).toBe('Todavía no hay datos de qué día y hora buscaban.');
    expect(measuredNote(club({ timesVisits: 0 }))).toBeNull();
  });
});
