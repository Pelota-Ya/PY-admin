import { formatPesos } from '@/lib/billing';
import { plural } from '@/lib/format';
import { percent } from '@/lib/funnel';
import type { ClubCancellations } from '@/lib/types/admin';

/** "8 de 40 turnos cancelados (20%)". */
export function cancelledLine(c: ClubCancellations) {
  if (c.cancelled === 0) return `Ninguna cancelación en ${plural(c.taken, 'turno', 'turnos')}`;
  return `${c.cancelled} de ${plural(c.taken, 'turno', 'turnos')} ${c.cancelled === 1 ? 'cancelado' : 'cancelados'} (${percent(c.cancelled, c.taken)}%)`;
}

/** "3 faltazos (10%) · $ 90.000 perdidos". */
export function noShowLine(c: ClubCancellations) {
  if (c.noShows === 0) return 'Ningún faltazo marcado';
  const share = `(${percent(c.noShows, c.noShows + c.played)}%)`;
  // plural-ok: es plata, nunca vale $ 1
  const money = c.lostIncome ? ` · ${formatPesos(c.lostIncome)} perdidos` : '';
  return `${plural(c.noShows, 'faltazo', 'faltazos')} ${share}${money}`;
}

/** Quién canceló, con los que tienen al menos uno: "el jugador 4 · el club 3 · el sistema 1". */
export function whoCancelled(c: ClubCancellations) {
  return [
    [c.byCustomer, 'el jugador'],
    [c.byClub, 'el club'],
    [c.bySystem, 'el sistema'],
  ]
    .filter(([n]) => Number(n) > 0)
    .map(([n, who]) => `${who} ${n}`)
    .join(' · ');
}

/** Detalle de un club: tardías y clientes frenados, solo lo que hay. */
export function detailLines(c: ClubCancellations, strikesToBlock: number) {
  return [
    c.cancelled > 0 && `Canceló: ${whoCancelled(c)}`,
    c.late > 0 &&
      `${plural(c.late, 'cancelación', 'cancelaciones')} con menos de ${c.cancellationHours} h de anticipación (la política del club)`,
    c.repeatNoShowCustomers > 0 &&
      `${plural(c.repeatNoShowCustomers, 'cliente llegó', 'clientes llegaron')} a ${strikesToBlock} faltazos: ${
        c.repeatNoShowCustomers === 1 ? 'queda frenado' : 'quedan frenados'
      } para reservar por la web`,
    c.blockedCustomers > 0 &&
      `${plural(c.blockedCustomers, 'cliente bloqueado', 'clientes bloqueados')} a mano por el club`,
  ].filter((l): l is string => Boolean(l));
}
