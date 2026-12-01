import { describe, expect, it } from 'vitest';
import { formatLastActivity, percentChange } from './format';
import { isAtRisk } from './mocks/risk';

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

describe('isAtRisk (regla de la API, replicada en mocks)', () => {
  it('un piloto sin actividad hace 7 días está en riesgo', () => {
    expect(isAtRisk('pilot', '2026-11-23T20:00:00-03:00', NOW)).toBe(true);
  });
  it('un piloto que entró hace 6 días no está en riesgo', () => {
    expect(isAtRisk('pilot', '2026-11-24T20:00:00-03:00', NOW)).toBe(false);
  });
  it('un contacto (lead) nunca cuenta como riesgo de abandono', () => {
    expect(isAtRisk('lead', null, NOW)).toBe(false);
  });
  it('una fecha inválida de un piloto se trata como riesgo (mejor revisar de más)', () => {
    expect(isAtRisk('pilot', 'no-es-fecha', NOW)).toBe(true);
  });
});

describe('percentChange', () => {
  it('calcula la variación redondeada', () => expect(percentChange(103, 81)).toBe(27));
  it('sin semana anterior no inventa un porcentaje', () => expect(percentChange(10, 0)).toBeNull());
});
