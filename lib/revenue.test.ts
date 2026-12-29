import { describe, expect, it } from 'vitest';
import { changeLine, incomeLine, monthName, monthShort, planLine, unpricedLine } from './revenue';

const m = (month: string, income: number, webIncome = 0, unpriced = 0) => ({
  month,
  income,
  webIncome,
  bookings: 1,
  unpriced,
});

describe('plata que pasa por Pelota Ya', () => {
  it('nombres de los meses', () => {
    expect(monthName('2026-11')).toBe('noviembre');
    expect(monthShort('2026-01')).toBe('ene');
  });

  it('plata del mes con la parte del link', () => {
    expect(incomeLine(m('2026-11', 1_250_000, 500_000))).toBe('$\u00a01.250.000 en noviembre · 40% por el link');
    expect(incomeLine(m('2026-11', 0))).toBe('Sin turnos jugados con precio en noviembre');
  });

  it('compara el último mes completo con el anterior, sin el actual', () => {
    expect(changeLine([m('2026-10', 100), m('2026-11', 112), m('2026-12', 1)])).toBe('+12% contra octubre');
    expect(changeLine([m('2026-10', 100), m('2026-11', 90), m('2026-12', 1)])).toBe('−10% contra octubre');
    expect(changeLine([m('2026-10', 0), m('2026-11', 90), m('2026-12', 1)])).toBeNull();
  });

  it('la cuota en proporción, con decimal si es chico', () => {
    expect(planLine(0.02)).toBe('La cuota es el 2% de lo que cobró');
    expect(planLine(0.004)).toBe('La cuota es el 0,4% de lo que cobró');
    expect(planLine(2.08)).toBe('La cuota es más de lo que cobró');
    expect(planLine(1)).toBe('La cuota es más de lo que cobró');
    expect(planLine(null)).toBeNull();
  });

  it('turnos sin precio', () => {
    expect(unpricedLine(m('2026-11', 0, 0, 1))).toBe('1 turno sin precio no suma');
    expect(unpricedLine(m('2026-11', 0, 0, 3))).toBe('3 turnos sin precio no suman');
    expect(unpricedLine(m('2026-11', 0))).toBeNull();
  });
});
