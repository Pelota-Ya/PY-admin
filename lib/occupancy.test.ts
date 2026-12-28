import { describe, expect, it } from 'vitest';
import { changeLabel, formatSlot, occupancyPercent, pointsChange } from './occupancy';

const p = (bookedSlots: number, openSlots: number) => ({
  from: '2026-11-23',
  to: '2026-12-20',
  bookedSlots,
  openSlots,
  occupancy: openSlots ? bookedSlots / openSlots : 0,
});

describe('ocupación', () => {
  it('nombra la hora con el día, y la madrugada con su noche', () => {
    expect(formatSlot({ dayOfWeek: 4, hour: 21 })).toBe('jue 21 h');
    expect(formatSlot({ dayOfWeek: 5, hour: 25 })).toBe('vie 1 h (de madrugada)');
  });

  it('porcentaje entero, sin redondear a 0% ni a 100% por error', () => {
    expect(occupancyPercent(p(1, 300))).toBe(1);
    expect(occupancyPercent(p(299, 300))).toBe(99);
    expect(occupancyPercent(p(0, 0))).toBe(0);
  });

  it('compara en puntos, y sin período anterior no compara', () => {
    expect(pointsChange(p(20, 100), p(10, 100))).toBe(10);
    expect(pointsChange(p(5, 100), p(0, 0))).toBeNull();
    expect(changeLabel(10)).toBe('+10 pts contra el período anterior');
    expect(changeLabel(1)).toBe('+1 pt contra el período anterior');
    expect(changeLabel(-4)).toBe('−4 pts contra el período anterior');
    expect(changeLabel(0)).toBe('Igual que el período anterior');
  });
});
