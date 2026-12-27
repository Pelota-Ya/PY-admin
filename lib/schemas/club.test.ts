import { describe, expect, it } from 'vitest';
import type { AdminCourt } from '@/lib/types/admin';
import { safeNext } from '../safe-next';
import { clubSchema, EMPTY_OWNER, ownerSchema, slugify } from './club';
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
  it('la contraseña del dueño es opcional y tiene el tope de la API: 72 bytes (la ñ ocupa 2)', () => {
    const owner = (ownerPassword: string) =>
      ownerSchema.safeParse({ ...EMPTY_OWNER, ownerName: 'Ramiro', ownerEmail: 'r@x.com', ownerPassword }).success;
    expect(owner('')).toBe(true);
    expect(owner('ñ'.repeat(36))).toBe(true);
    expect(owner('ñ'.repeat(37))).toBe(false);
  });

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
  const at = (next: string | null) => safeNext(next, 'https://admin.pelotaya.com.ar');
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

describe('clubSchema: topes y links reservados', () => {
  const base = {
    name: 'Club',
    slug: 'club-x',
    address: 'Calle 1',
    city: 'Pueblo',
    province: 'B',
    phone: '',
    cancellationHours: '3',
    notes: '',
  };
  const first = (v: object) => clubSchema.safeParse({ ...base, ...v }).error?.issues[0].message;
  it('un nombre largo dice el tope, no "Ingresá el nombre"', () => {
    expect(first({ name: 'x'.repeat(93) })).toBe('Hasta 80 letras.');
    expect(first({ address: 'x'.repeat(130) })).toBe('Hasta 120 letras.');
  });
  it('rechaza los links que usa la web pública', () => {
    expect(first({ slug: 'admin' })).toBe('Ese link está reservado. Elegí otro.');
  });
  it('la provincia es obligatoria y de la lista', () => {
    expect(first({ province: '' })).toBe('Elegí la provincia.');
    expect(first({ province: 'I' })).toBe('Elegí la provincia.');
  });
  it('más de 72 horas dice el tope', () => {
    expect(first({ cancellationHours: '100' })).toBe('Hasta 72 horas.');
  });
});
