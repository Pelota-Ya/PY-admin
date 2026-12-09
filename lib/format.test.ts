import { describe, expect, it } from 'vitest';
import { formatDayTime, formatLastActivity, percentChange } from './format';

// 30/11/2026 21:00 en Argentina = 01/12/2026 00:00 UTC: sirve para detectar errores de zona horaria.
const NOW = new Date('2026-12-01T00:00:00Z');

describe('formatLastActivity', () => {
  it.each([
    ['nunca entró', null, 'nunca'],
    ['entró hoy a la tarde (hora argentina)', '2026-11-30T15:00:00-03:00', 'hoy'],
    ['entró ayer', '2026-11-29T23:30:00-03:00', 'ayer'],
    ['entró hace más de una semana', '2026-11-21T10:00:00-03:00', 'hace 9 días'],
    ['la API mandó una fecha rota', 'no-es-fecha', 'fecha inválida'],
  ])('%s', (_, iso, expected) => {
    expect(formatLastActivity(iso, NOW)).toBe(expected);
  });
});

describe('percentChange', () => {
  it('calcula la variación redondeada', () => expect(percentChange(103, 81)).toBe(27));
  it('sin semana anterior no inventa un porcentaje', () => expect(percentChange(10, 0)).toBeNull());
});

describe('formatDayTime', () => {
  it('muestra día y hora en Argentina, aunque la fecha venga en UTC', () => {
    expect(formatDayTime('2026-12-12T00:30:00Z')).toBe('vie 11/12 · 21:30');
  });
});
