import { formatPesos } from '@/lib/billing';
import { percentChange, plural } from '@/lib/format';
import { percent } from '@/lib/funnel';
import type { MonthRevenue } from '@/lib/types/admin';

const MONTHS = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

/** "2026-11" → "noviembre". */
export const monthName = (month: string) => MONTHS[Number(month.slice(5, 7)) - 1];

/** "2026-11" → "nov". */
export const monthShort = (month: string) => monthName(month).slice(0, 3);

/** El último mes completo: el actual está en curso y siempre parecería una caída. */
export const lastFull = (months: MonthRevenue[]) => months.at(-2);

/** "$ 1.250.000 en noviembre · 40% por el link", o que no hubo plata ese mes. */
export function incomeLine(m: MonthRevenue | undefined) {
  if (!m || m.income === 0) return m ? `Sin turnos jugados con precio en ${monthName(m.month)}` : 'Sin datos';
  return `${formatPesos(m.income)} en ${monthName(m.month)} · ${percent(m.webIncome, m.income)}% por el link`;
}

/** "+12% contra octubre", o null si el mes anterior no tuvo plata. */
export function changeLine(months: MonthRevenue[]) {
  const cur = months.at(-2);
  const prev = months.at(-3);
  if (!cur || !prev) return null;
  const change = percentChange(cur.income, prev.income);
  if (change === null) return null;
  if (change === 0) return `Igual que ${monthName(prev.month)}`;
  return `${change > 0 ? '+' : '−'}${Math.abs(change)}% contra ${monthName(prev.month)}`;
}

/** "El plan es el 2% de lo que cobró" (con un decimal si es menos del 1%; si pasa el 100%, que cuesta más), o null. */
export function planLine(share: number | null) {
  if (share === null) return null;
  const pct = share * 100;
  // Un club que casi no cobró: "el 208%" no se entiende en una visita de venta.
  if (pct >= 100) return 'El plan cuesta más de lo que cobró';
  const text = pct < 1 ? pct.toFixed(1).replace('.', ',') : String(Math.round(pct));
  return `El plan es el ${text}% de lo que cobró`;
}

/** "3 turnos sin precio no suman", o null. */
export function unpricedLine(m: MonthRevenue | undefined) {
  if (!m?.unpriced) return null;
  return `${plural(m.unpriced, 'turno sin precio no suma', 'turnos sin precio no suman')}`;
}
