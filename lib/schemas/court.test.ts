import { describe, expect, it } from 'vitest';
import { courtSchema, overlappingBlock } from './court';

const ALL = [0, 1, 2, 3, 4, 5, 6];
const court = (schedule: { days: number[]; from: string; to: string; price: string }[]) => ({
  name: 'Cancha 1',
  description: '',
  sportCode: 'futbol5',
  slotMinutes: 60,
  active: true,
  schedule,
});

describe('overlappingBlock', () => {
  it('horarios pegados no se pisan (9 a 18 y 18 a 00)', () => {
    expect(
      overlappingBlock([
        { days: ALL, from: '09:00', to: '18:00' },
        { days: ALL, from: '18:00', to: '00:00' },
      ]),
    ).toBeNull();
  });
  it('marca el segundo horario y el día en que choca', () => {
    expect(
      overlappingBlock([
        { days: [1, 2], from: '09:00', to: '18:00' },
        { days: [2], from: '17:00', to: '20:00' },
      ]),
    ).toEqual({ index: 1, day: 'martes' });
  });
  it('el de madrugada del sábado choca con el domingo a la mañana', () => {
    expect(
      overlappingBlock([
        { days: [6], from: '20:00', to: '02:00' },
        { days: [0], from: '01:00', to: '05:00' },
      ]),
    ).toEqual({ index: 1, day: 'domingo' });
  });
});

describe('courtSchema: precios', () => {
  const price = (p: string) => courtSchema.safeParse(court([{ days: ALL, from: '09:00', to: '18:00', price: p }]));
  it('acepta "$ 30.000"', () => {
    expect(price('$ 30.000').data?.schedule[0].price).toBe(30000);
  });
  it('con centavos dice que van pesos enteros', () => {
    expect(price('30.000,50').error?.issues[0].message).toContain('Sin centavos');
  });
  it('tiene tope', () => {
    expect(price('999.999.999').error?.issues[0].message).toBe('Hasta $100.000.000.');
  });
  it('dos horarios que se pisan marcan el segundo', () => {
    const r = courtSchema.safeParse(
      court([
        { days: ALL, from: '09:00', to: '18:00', price: '1' },
        { days: ALL, from: '17:00', to: '20:00', price: '1' },
      ]),
    );
    expect(r.error?.issues[0].path).toEqual(['schedule', 1, 'days']);
  });
});
