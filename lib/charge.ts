import { TZDate } from '@date-fns/tz';
import { format } from 'date-fns';
import { formatPesos } from '@/lib/billing';
import { ARG_TZ, plural } from '@/lib/format';
import type { BillingRow, Charge, ClubFee } from '@/lib/types/admin';

/** De dónde sale el monto calculado: la cuota de hoy, o una anterior que rigió durante el mes que se cobra. */
export function chargeReason(fee: ClubFee, { calculated, peak, adjustment }: Charge): string {
  if (!peak) return calculated ? 'Es su cuota de hoy.' : 'No tiene canchas activas con horarios y precios cargados.';
  // Con un monto a mano, lo calculado no es lo que se cobra.
  const verb = adjustment ? 'sin el cambio se cobraría' : 'se cobra';
  const today = `Hoy su cuota es ${formatPesos(fee.monthly)}.`;
  const until = format(new TZDate(peak.until, ARG_TZ), 'dd/MM/yyyy');
  if (fee.monthly > calculated)
    return `${today} Subió el ${until}, después de que empezó ese mes: ${verb} ${formatPesos(calculated)} y la suba va en el próximo.`;
  const courts = peak.fee.courts.length;
  const why = courts > fee.courts.length ? `tuvo ${plural(courts, 'cancha', 'canchas')}` : 'tuvo precios más altos';
  return `${today} ${verb[0].toUpperCase()}${verb.slice(1)} ${formatPesos(calculated)} porque ${why} hasta el ${until}.`;
}

/** Lo que hay que cobrarle a un club de la lista, o null si no corresponde (sin cuota o dado de baja). */
export const amountDue = (row: BillingRow | undefined) =>
  row && row.lifecycle !== 'churned' && row.charge.amount > 0 ? row.charge.amount : null;
