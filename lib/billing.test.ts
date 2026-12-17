import { describe, expect, it } from 'vitest';
import { billingSummary, formatLocalDate, formatPesos, lastCoveredDay, needsAttention, parseAmount } from './billing';

const b = (state: 'none' | 'trial' | 'active' | 'overdue', dueOn: string | null, daysLeft: number | null) => ({
  trialEndsOn: null,
  state,
  dueOn,
  daysLeft,
});

describe('billingSummary', () => {
  it.each([
    ['sin nada', b('none', null, null), 'Sin prueba ni pagos cargados'],
    ['en prueba', b('trial', '2026-12-31', 14), 'Prueba gratis hasta 31/12/2026 · faltan 14 días'],
    ['pagado, vence hoy', b('active', '2026-12-17', 0), 'Pagado hasta 17/12/2026 · vence hoy'],
    ['pagado, falta un día', b('active', '2026-12-18', 1), 'Pagado hasta 18/12/2026 · falta 1 día'],
    ['vencido', b('overdue', '2026-12-10', -7), 'Venció el 10/12/2026 · hace 7 días'],
    [
      'en prueba con un mes ya pagado',
      { ...b('trial', '2027-02-15', 60), trialEndsOn: '2027-01-15' },
      'Prueba gratis hasta 15/01/2027 · pagado hasta 15/02/2027',
    ],
  ])('%s', (_, billing, expected) => expect(billingSummary(billing)).toBe(expected));
});

describe('needsAttention', () => {
  it('avisa desde 7 días antes y con el pago vencido', () => {
    expect(needsAttention(b('active', '2026-12-24', 7))).toBe(true);
    expect(needsAttention(b('active', '2026-12-25', 8))).toBe(false);
    expect(needsAttention(b('overdue', '2026-12-10', -7))).toBe(true);
    expect(needsAttention(b('none', null, null))).toBe(false);
  });
});

describe('fechas y plata', () => {
  it('muestra el día tal cual, sin correrlo por la zona horaria', () =>
    expect(formatLocalDate('2026-03-01')).toBe('01/03/2026'));
  it('el último día cubierto es el anterior a periodTo, también al cambiar de mes', () =>
    expect(lastCoveredDay('2026-03-01')).toBe('2026-02-28'));
  it('pesos con punto de miles', () => expect(formatPesos(25000)).toBe('$ 25.000'));
});

describe('parseAmount', () => {
  it.each([
    ['25.000', 25000],
    ['$ 25000', 25000],
    ['25000,50', 'Sin centavos: el monto va en pesos enteros.'],
    ['0', 'El monto tiene que ser mayor a $ 0.'],
    ['', 'Ingresá el monto que pagó.'],
    ['10.000.001', 'Hasta $ 10.000.000.'],
  ])('%s', (text, expected) => expect(parseAmount(text)).toBe(expected));
});
