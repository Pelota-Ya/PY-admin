import { describe, expect, it } from 'vitest';
import type { BillingRow, ClubFee } from '@/lib/types/admin';
import { clubIncome, courtsLine, earningsSummary, formatPart } from './earnings';

const fee = (monthly: number, activeCourts = 1, paying = activeCourts): ClubFee => ({
  monthly,
  semester: 0,
  annual: 0,
  activeCourts,
  courts: Array.from({ length: paying }, () => ({
    name: 'C',
    sportCode: 'padel',
    topPrice: 1,
    percent: 100,
    amount: 1,
  })),
});

const charge = (amount: number) => ({
  periodFrom: '2027-01-21',
  amount,
  calculated: amount,
  peak: null,
  adjustment: null,
});

const row = (over: Partial<BillingRow>): BillingRow => ({
  id: 'a',
  name: 'Club',
  slug: 'club',
  lifecycle: 'active',
  trialEndsOn: null,
  state: 'active',
  dueOn: '2027-01-20',
  daysLeft: 28,
  fee: fee(10_000),
  charge: charge(10_000),
  paid: { thisMonth: 0, lastMonth: 0, total: 0 },
  ...over,
});

describe('resumen de lo que ganamos', () => {
  it('suma cuotas de hoy, pagos y lo que falta cobrar (el monto a cobrar, no la cuota de hoy)', () => {
    const s = earningsSummary([
      row({ paid: { thisMonth: 9_000, lastMonth: 8_000, total: 17_000 } }),
      row({ lifecycle: 'pilot', state: 'trial', daysLeft: 5, fee: fee(20_000), charge: charge(25_000) }),
      row({ lifecycle: 'suspended', state: 'overdue', daysLeft: -3, fee: fee(40_000), charge: charge(50_000) }),
      row({ lifecycle: 'churned', state: 'overdue', daysLeft: -90, fee: fee(80_000) }),
      row({ lifecycle: 'lead', state: 'none', dueOn: null, daysLeft: null, fee: fee(0, 0) }),
    ]);
    expect(s).toEqual({
      paidThisMonth: 9_000,
      paidLastMonth: 8_000,
      billable: 2,
      monthlyFees: 30_000,
      trials: 1,
      overdue: 1,
      overdueFees: 50_000,
      dueSoon: 1,
      dueSoonFees: 25_000,
    });
  });
});

describe('fila de un club', () => {
  it('canchas', () => {
    expect(courtsLine(fee(0, 0))).toBe('Sin canchas');
    expect(courtsLine(fee(1, 1))).toBe('1 cancha');
    expect(courtsLine(fee(1, 3, 2))).toBe('3 canchas · 1 sin horarios');
  });

  it('ingresos del último mes completo; null si el club no está en la lista', () => {
    const m = (month: string, income: number) => ({ month, income, webIncome: 0, bookings: 1, unpriced: 0 });
    const months = [m('2026-11', 500_000), m('2026-12', 9)];
    const revenue = {
      months: ['2026-11', '2026-12'],
      total: months,
      clubs: [{ id: 'a', name: 'Club', slug: 'club', lifecycle: 'active' as const, months, planShare: 0.02 }],
    };
    expect(clubIncome(revenue, 'a')).toEqual({ income: 500_000, month: '2026-11', planShare: 0.02 });
    expect(clubIncome(revenue, 'b')).toBeNull();
    expect(clubIncome(undefined, 'a')).toBeNull();
  });

  it('la parte de una cancha, sin centavos', () => expect(formatPart(14_400.4)).toBe('$\u00a014.400'));
});
