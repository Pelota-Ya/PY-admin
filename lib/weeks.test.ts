import { describe, expect, it } from 'vitest';
import { weekDay, weekLabel } from './weeks';

describe('semanas', () => {
  it('nombra la semana por su lunes, y la actual como "Esta semana"', () => {
    expect(weekDay('2026-12-07')).toBe('7/12');
    expect(weekLabel('2026-12-07', false)).toBe('Semana del 7/12');
    expect(weekLabel('2026-12-14', true)).toBe('Esta semana');
  });
});
