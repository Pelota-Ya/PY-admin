import { describe, expect, it } from 'vitest';
import type { BillingRow, Charge, ClubFee } from '@/lib/types/admin';
import { amountDue, chargeReason } from './charge';

const fee = (monthly: number, courts: number): ClubFee => ({
  monthly,
  semester: 0,
  annual: 0,
  activeCourts: courts,
  courts: Array.from({ length: courts }, () => ({
    name: 'C',
    sportCode: 'padel',
    topPrice: 1,
    percent: 100,
    amount: 1,
  })),
});
const charge = (calculated: number, peak: ClubFee | null): Charge => ({
  periodFrom: '2027-01-01',
  amount: calculated,
  calculated,
  // 01:00 UTC del 30 = 22:00 del 29 en Argentina.
  peak: peak && { fee: peak, until: '2026-12-30T01:00:00.000Z' },
  adjustment: null,
});

describe('chargeReason', () => {
  it.each([
    ['la de hoy', fee(64_000, 2), charge(64_000, null), 'Es su cuota de hoy.'],
    ['sin canchas', fee(0, 0), charge(0, null), 'No tiene canchas activas con horarios y precios cargados.'],
    [
      'sacó una cancha',
      fee(64_000, 2),
      charge(76_000, fee(76_000, 3)),
      'Hoy su cuota es $ 64.000. Se cobra $ 76.000 porque tuvo 3 canchas hasta el 29/12/2026.',
    ],
    [
      'bajó un precio',
      fee(64_000, 3),
      charge(76_000, fee(76_000, 3)),
      'Hoy su cuota es $ 64.000. Se cobra $ 76.000 porque tuvo precios más altos hasta el 29/12/2026.',
    ],
    [
      'subió después de vencer',
      fee(90_000, 3),
      charge(76_000, fee(76_000, 3)),
      'Hoy su cuota es $ 90.000. Subió el 29/12/2026, después de que empezó ese mes: se cobra $ 76.000 y la suba va en el próximo.',
    ],
    [
      'con un monto a mano no dice que se cobra lo calculado',
      fee(64_000, 2),
      { ...charge(76_000, fee(76_000, 3)), amount: 70_000, adjustment: { amount: 70_000, reason: 'Arreglo' } },
      'Hoy su cuota es $ 64.000. Sin el cambio se cobraría $ 76.000 porque tuvo 3 canchas hasta el 29/12/2026.',
    ],
  ])('%s', (_, today, c, expected) => expect(chargeReason(today, c).replaceAll('\u00a0', ' ')).toBe(expected));
});

describe('amountDue', () => {
  const row = (over: Partial<BillingRow>) =>
    ({ lifecycle: 'active', charge: charge(76_000, null), ...over }) as BillingRow;
  it('el monto, o null si no hay nada que cobrar', () => {
    expect(amountDue(row({}))).toBe(76_000);
    expect(amountDue(row({ lifecycle: 'churned' }))).toBeNull();
    expect(amountDue(row({ charge: charge(0, null) }))).toBeNull();
    expect(amountDue(undefined)).toBeNull();
  });
});
