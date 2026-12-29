import { describe, expect, it } from 'vitest';
import { quoteMessage, readRows, turnsToPay } from './quote';
import type { QuoteGroup } from './types/admin';

const groups: QuoteGroup[] = [
  { sportCode: 'futbol5', count: 2, topPrice: 38000 },
  { sportCode: 'padel', count: 2, topPrice: 24000 },
  { sportCode: 'tenis', count: 1, topPrice: 18000 },
];
const quote = { monthly: 78000, semester: 421000, annual: 780000, activeCourts: 5 };
// formatPesos usa espacio duro.
const plain = (s: string) => s.replace(/\u00a0/g, ' ');

describe('readRows', () => {
  it('saltea los deportes en 0 y lee el precio escrito con puntos', () => {
    expect(
      readRows([
        { sportCode: 'futbol5', count: 2, price: '$ 38.000' },
        { sportCode: 'padel', count: 0, price: '' },
      ]),
    ).toEqual([{ sportCode: 'futbol5', count: 2, topPrice: 38000 }]);
  });

  it('avisa qué falta en vez de calcular de menos', () => {
    expect(readRows([{ sportCode: 'padel', count: 0, price: '100' }])).toBe('Agregá al menos una cancha.');
    expect(
      readRows([
        { sportCode: 'futbol5', count: 2, price: '38000' },
        { sportCode: 'padel', count: 1, price: '' },
      ]),
    ).toBe('Poné el precio del turno más caro de pádel.');
  });
});

describe('turnsToPay', () => {
  it('redondea para arriba y usa el turno más caro', () => {
    expect(plain(turnsToPay(groups, quote))).toBe('3 turnos de $ 38.000');
    expect(plain(turnsToPay([groups[1]], { ...quote, monthly: 24000 }))).toBe('1 turno de $ 24.000');
  });
});

describe('quoteMessage', () => {
  it('arma el mensaje completo', () => {
    const options = { clubName: ' Club Los Aromos ', prepaid: true, explain: true, trial: true };
    expect(plain(quoteMessage(groups, quote, options))).toBe(
      [
        '¡Hola! Te paso lo que sale Pelota Ya para Club Los Aromos:',
        '*$ 78.000 por mes* con 5 canchas (2 de fútbol 5, 2 de pádel y 1 de tenis).',
        'Si pagás por adelantado:\n• 6 meses: $ 421.000\n• 1 año: $ 780.000 (pagás 10 meses y usás 12)',
        'La cuenta sale del turno más caro de cada cancha, de la más cara a la más barata: la primera paga el 100%, la segunda el 60%, la tercera el 40% y las demás el 20%.',
        'Con 3 turnos de $ 38.000 al mes ya está paga.',
        'Antes de pagar, la probás gratis.',
      ].join('\n\n'),
    );
  });

  it('sin nombre, con un solo deporte y sin opciones queda corto', () => {
    const options = { clubName: '', prepaid: false, explain: false, trial: false };
    const one = [{ sportCode: 'futbol5' as const, count: 1, topPrice: 38000 }];
    expect(plain(quoteMessage(one, { ...quote, monthly: 38000, activeCourts: 1 }, options))).toBe(
      '¡Hola! Te paso lo que sale Pelota Ya:\n\n*$ 38.000 por mes* con 1 cancha de fútbol 5.\n\n' +
        'Con 1 turno de $ 38.000 al mes ya está paga.',
    );
  });
});
