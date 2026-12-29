import type { Billing, PaymentMethod } from '@/lib/types/admin';
import { plural } from '@/lib/format';

export const METHOD_LABEL: Record<PaymentMethod, string> = {
  transfer: 'Transferencia',
  mercadopago: 'Mercado Pago',
  cash: 'Efectivo',
};

/** '2026-12-17' → '17/12/2026'. Es un día del club, no un instante: no pasa por Date (no se corre de día). */
export const formatLocalDate = (date: string) => date.split('-').reverse().join('/');

/** 25000 → '$ 25.000'. */
/** Con espacio duro: el $ no queda en otro renglón que el número. */
export const formatPesos = (n: number) => `$\u00a0${n.toLocaleString('es-AR')}`;

/** El día anterior a periodTo, que no está incluido. */
export function lastCoveredDay(periodTo: string): string {
  const d = new Date(`${periodTo}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

/** Avisar a partir de 7 días antes, igual que el panel del club. */
export const needsAttention = (b: Billing) => b.state === 'overdue' || (b.daysLeft !== null && b.daysLeft <= 7);

const left = (days: number) => (days === 0 ? 'vence hoy' : days === 1 ? 'falta 1 día' : `faltan ${days} días`);

/** "Prueba gratis hasta 31/12/2026 · faltan 14 días", "Venció el 10/12/2026 · hace 7 días". */
export function billingSummary(b: Billing): string {
  if (b.state === 'none' || !b.dueOn || b.daysLeft === null) return 'Sin prueba ni pagos cargados';
  const due = formatLocalDate(b.dueOn);
  // En prueba con un mes ya pagado, dueOn es el fin de lo pagado, no de la prueba.
  if (b.state === 'trial' && b.trialEndsOn && b.trialEndsOn !== b.dueOn)
    return `Prueba gratis hasta ${formatLocalDate(b.trialEndsOn)} · pagado hasta ${due}`;
  if (b.state === 'trial') return `Prueba gratis hasta ${due} · ${left(b.daysLeft)}`;
  if (b.state === 'active') return `Pagado hasta ${due} · ${left(b.daysLeft)}`;
  return `Venció el ${due} · hace ${plural(-b.daysLeft, 'día', 'días')}`;
}

/** "25.000" o "$ 25000" → 25000. Devuelve el mensaje de error si no es un monto válido (pesos enteros, como la API). */
export function parseAmount(text: string): number | string {
  if (text.includes(',')) return 'Sin centavos: el monto va en pesos enteros.';
  const digits = text.replace(/[.$\s]/g, '');
  if (!/^\d+$/.test(digits)) return 'Ingresá el monto.';
  if (Number(digits) < 1) return 'El monto tiene que ser mayor a $ 0.';
  if (Number(digits) > 10_000_000) return 'Hasta $ 10.000.000.';
  return Number(digits);
}
