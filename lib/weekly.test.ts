import { describe, expect, it } from 'vitest';
import { lastWeekSummary, originCount, totalOf } from './weekly';

const w = (week: string, web: number, manual = 0, recurring = 0) => ({ week, web, manual, recurring });

describe('tendencia semanal', () => {
  it('compara la semana pasada contra el promedio de las anteriores, sin la actual', () => {
    const weeks = [w('2026-11-23', 10, 10), w('2026-11-30', 20, 20), w('2026-12-07', 30, 15, 15), w('2026-12-14', 1)];
    expect(lastWeekSummary(weeks)).toEqual({
      week: '2026-12-07',
      total: 60,
      webShare: 50,
      change: 100, // promedio 30
      noneBefore: false,
      average: 30,
      few: false,
    });
  });

  it('sin turnos antes no hay comparación; con pocos, lo avisa', () => {
    const s = lastWeekSummary([w('2026-11-30', 0), w('2026-12-07', 3, 1), w('2026-12-14', 0)]);
    expect(s).toMatchObject({ total: 4, webShare: 75, change: null, noneBefore: true, few: true });
  });

  it('con menos de un turno por semana antes, no muestra un porcentaje disparatado', () => {
    const before = [w('2026-11-16', 1), w('2026-11-23', 0), w('2026-11-30', 0)];
    const s = lastWeekSummary([...before, w('2026-12-07', 12), w('2026-12-14', 0)]);
    expect(s).toMatchObject({ change: null, noneBefore: false });
    // Con uno por semana ya se compara.
    const one = lastWeekSummary([w('2026-11-30', 1), w('2026-12-07', 2), w('2026-12-14', 0)]);
    expect(one).toMatchObject({ change: 100 });
  });

  it('nombra cada origen con su cantidad', () => {
    expect(originCount('web', 26)).toBe('26 web');
    expect(originCount('manual', 1)).toBe('1 a mano');
    expect(originCount('recurring', 1)).toBe('1 turno fijo');
    expect(originCount('recurring', 6)).toBe('6 turnos fijos');
  });

  it('suma los tres orígenes', () => {
    expect(totalOf(w('2026-12-07', 1, 2, 3))).toBe(6);
  });
});
