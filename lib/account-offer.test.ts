import { describe, expect, it } from 'vitest';
import { totalOf, weekLabel } from './account-offer';

describe('oferta de cuenta', () => {
  it('nombra la semana por su lunes, y la actual como "Esta semana"', () => {
    expect(weekLabel('2026-12-07', false)).toBe('Semana del 7/12');
    expect(weekLabel('2026-12-14', true)).toBe('Esta semana');
  });

  it('suma las semanas', () => {
    const w = (views: number, tapped: number, ready: number) => ({ week: '2026-12-07', views, tapped, ready });
    expect(totalOf([w(10, 4, 2), w(5, 1, 1)])).toEqual({ views: 15, tapped: 5, ready: 3 });
    expect(totalOf([])).toEqual({ views: 0, tapped: 0, ready: 0 });
  });
});
