import { formatPesos } from '@/lib/billing';
import { formatPart } from '@/lib/earnings';
import { SPORT_LABEL } from '@/lib/format';
import type { ClubFee } from '@/lib/types/admin';

/** Un monto dentro de una frase: el "$" no se separa del número al cortar el renglón. */
const Pesos = ({ n }: { n: number }) => <span className="whitespace-nowrap">{formatPesos(n)}</span>;

/** De dónde sale la cuota: el turno más caro de cada cancha y qué parte paga, más lo que costaría por adelantado. */
export function FeeBreakdown({ fee }: { fee: ClubFee }) {
  if (fee.courts.length === 0)
    return (
      <p className="text-sm text-muted-foreground">
        Sin cuota: no tiene canchas activas con horarios y precios cargados.
      </p>
    );
  return (
    <div className="flex max-w-xl flex-col gap-3 text-sm whitespace-normal">
      <ul className="flex flex-col gap-2">
        {fee.courts.map((c, i) => (
          <li key={i} className="flex items-start justify-between gap-3">
            <span className="min-w-0 [overflow-wrap:anywhere]">
              {c.name} <span className="text-muted-foreground">· {SPORT_LABEL[c.sportCode]}</span>
              <span className="block text-muted-foreground tabular-nums">
                {c.percent}% de {formatPesos(c.topPrice)}
              </span>
            </span>
            <span className="shrink-0 tabular-nums">{formatPart(c.amount)}</span>
          </li>
        ))}
      </ul>
      <p className="border-t pt-3 text-muted-foreground tabular-nums">
        Cuota: <Pesos n={fee.monthly} /> por mes, redondeada hacia abajo a los <Pesos n={1000} />. Por adelantado:{' '}
        <Pesos n={fee.semester} /> el semestre o <Pesos n={fee.annual} /> el año.
      </p>
    </div>
  );
}
