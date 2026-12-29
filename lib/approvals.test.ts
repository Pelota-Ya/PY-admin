import { describe, expect, it } from 'vitest';
import { expiredLine, formatDuration, pendingLine, responseLine } from './approvals';
import type { ClubApprovals } from './types/admin';

const club = (over: Partial<ClubApprovals> = {}): ClubApprovals => ({
  id: 'c1',
  name: 'Club',
  slug: 'club',
  lifecycle: 'pilot',
  approved: 3,
  expired: 2,
  expiredShare: 0.4,
  lostIncome: 60000,
  medianMinutesToApprove: 90,
  pending: 0,
  nextDeadline: null,
  needsAttention: true,
  ...over,
});

describe('aprobaciones', () => {
  it('duraciones cortas y largas', () => {
    expect(formatDuration(42)).toBe('42 min');
    expect(formatDuration(90)).toBe('1 h 30 min');
    expect(formatDuration(600)).toBe('10 h');
    expect(formatDuration(2000)).toBe('1 día y 9 h');
    expect(formatDuration(2880)).toBe('2 días');
  });

  it('vencidas con su proporción y la plata, y nada si no venció ninguna', () => {
    expect(expiredLine(club())).toBe('2 vencidas de 5 (40%) · $\u00a060.000 sin cobrar');
    expect(expiredLine(club({ expired: 1, approved: 0, lostIncome: 0 }))).toBe('1 vencida de 1 (100%)');
    expect(expiredLine(club({ expired: 0 }))).toBeNull();
  });

  it('tiempo de respuesta', () => {
    expect(responseLine(club())).toBe('Aprueba en 1 h 30 min (mediana de 3)');
    expect(responseLine(club({ medianMinutesToApprove: null, approved: 0 }))).toBe('No aprobó ninguna');
  });

  it('pendientes con su vencimiento en hora argentina', () => {
    expect(pendingLine(club())).toBeNull();
    expect(pendingLine(club({ pending: 2, nextDeadline: '2026-12-11T22:00:00.000Z' }))).toBe(
      '2 esperando · la próxima vence vie 11/12 · 19:00',
    );
  });
});
