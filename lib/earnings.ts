import { formatPesos, needsAttention } from '@/lib/billing';
import { plural } from '@/lib/format';
import { lastFull } from '@/lib/revenue';
import type { BillingRow, ClubFee, RevenueList } from '@/lib/types/admin';

const sum = (rows: BillingRow[], value: (r: BillingRow) => number) => rows.reduce((acc, r) => acc + value(r), 0);
const due = (r: BillingRow) => r.charge.amount;

/** Los números de arriba de Suscripciones. */
export function earningsSummary(rows: BillingRow[]) {
  const billable = rows.filter((r) => r.lifecycle === 'pilot' || r.lifecycle === 'active');
  // Un club suspendido por no pagar sigue debiendo; uno que se dio de baja, no.
  const current = rows.filter((r) => r.lifecycle !== 'churned');
  const overdue = current.filter((r) => r.state === 'overdue');
  const dueSoon = current.filter((r) => r.state !== 'overdue' && needsAttention(r));
  return {
    paidThisMonth: sum(rows, (r) => r.paid.thisMonth),
    paidLastMonth: sum(rows, (r) => r.paid.lastMonth),
    billable: billable.length,
    monthlyFees: sum(billable, (r) => r.fee.monthly),
    trials: billable.filter((r) => r.state === 'trial').length,
    overdue: overdue.length,
    overdueFees: sum(overdue, due),
    dueSoon: dueSoon.length,
    dueSoonFees: sum(dueSoon, due),
  };
}

/** "3 canchas", "3 canchas · 1 sin horarios", "Sin canchas". */
export function courtsLine({ activeCourts, courts }: ClubFee) {
  if (activeCourts === 0) return 'Sin canchas';
  const missing = activeCourts - courts.length;
  return plural(activeCourts, 'cancha', 'canchas') + (missing ? ` · ${missing} sin horarios` : '');
}

/** Lo que cobró el club el último mes completo y la cuota sobre eso, o null si no hay dato (solo piloto y activos). */
export function clubIncome(revenue: RevenueList | undefined, clubId: string) {
  const club = revenue?.clubs.find((c) => c.id === clubId);
  const month = club && lastFull(club.months);
  return month ? { income: month.income, month: month.month, planShare: club.planShare } : null;
}

/** 14400.4 → '$ 14.400': la parte de una cancha puede tener centavos; se redondea la suma, no cada una. */
export const formatPart = (amount: number) => formatPesos(Math.round(amount));
