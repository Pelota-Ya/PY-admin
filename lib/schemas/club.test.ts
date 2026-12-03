import { describe, expect, it } from 'vitest';
import type { AdminCourt } from '@/lib/types/admin';
import { safeNext } from '../safe-next';
import { slugify } from './club';
import { courtSchema, lastSlotEnd, toCourtForm, toCourtInput } from './court';

const court: AdminCourt = {
  id: 'c1',
  name: 'Techada',
  description: null,
  sportCode: 'padel',
  slotMinutes: 90,
  active: true,
  schedule: [
    { days: [1, 2], startMinute: 540, endMinute: 1440, price: 24000 },
    { days: [6], startMinute: 1080, endMinute: 60, price: 30000 },
  ],
};

describe('alta de un club', () => {
  it('el link sale del nombre, sin acentos ni símbolos', () => {
    expect(slugify('  Club Ñandú "5 de Mayo" ')).toBe('club-nandu-5-de-mayo');
  });

  it('editar una cancha sin tocar nada manda lo mismo que había (medianoche incluida)', () => {
    const same = toCourtInput(courtSchema.parse(toCourtForm(court, undefined, 1)));
    expect(same).toEqual({ name: 'Techada', sportCode: 'padel', slotMinutes: 90, schedule: court.schedule });
  });

  it('una cancha nueva copia los horarios de la anterior, con su propio nombre', () => {
    const next = toCourtForm(undefined, court, 1);
    expect(next).toMatchObject({ name: 'Cancha 2', sportCode: 'padel', slotMinutes: 90 });
    expect(next.schedule).toHaveLength(2);
  });

  it('el precio se puede escribir como se lee: $38.000', () => {
    const form = toCourtForm(court, undefined, 1);
    form.schedule[0].price = '$ 38.000';
    expect(courtSchema.parse(form).schedule[0].price).toBe(38000);
    form.schedule[0].price = '';
    expect(courtSchema.safeParse(form).success).toBe(false);
  });
});

it('avisa si al final del horario sobra tiempo que no se puede reservar', () => {
  expect(lastSlotEnd('08:00', '18:00', 90)).toBe('17:00');
  expect(lastSlotEnd('09:00', '00:00', 60)).toBeNull();
  expect(lastSlotEnd('22:00', '00:30', 60)).toBe('00:00');
});

describe('después del login', () => {
  const at = (next: string | null) => safeNext(next, 'https://admin.canchaya.com.ar');
  it('vuelve a la pantalla interna que se pidió, nunca a otro sitio', () => {
    expect(at('/clubes/123?x=1')).toBe('/clubes/123?x=1');
    for (const bad of [
      null,
      '//otro.com',
      'https://otro.com',
      '/\\otro.com',
      '/.//otro.com',
      '/a/..//otro.com',
      'javascript:alert(1)',
    ])
      expect(at(bad)).toBe('/clubes');
  });
});
