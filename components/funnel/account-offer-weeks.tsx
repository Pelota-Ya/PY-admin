'use client';

import { QueryState } from '@/components/common/query-state';
import { RowsSkeleton } from '@/components/common/skeletons';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useAccountOffer } from '@/hooks/use-admin-data';
import { totalOf } from '@/lib/account-offer';
import { formatCount } from '@/lib/format';
import { percent, share } from '@/lib/funnel';
import { weekLabel } from '@/lib/weeks';
import type { AccountOfferWeek } from '@/lib/types/funnel';

/** Si la oferta de cuenta que aparece con el turno listo sirve: cuántos la ven, la tocan y vuelven con la cuenta. */
export function AccountOfferWeeks() {
  const offer = useAccountOffer();
  return (
    <section aria-labelledby="cuenta-titulo" className="flex flex-col gap-3">
      <header>
        <h2 id="cuenta-titulo" className="text-lg font-semibold">
          Cuenta después de reservar
        </h2>
        <p className="text-sm text-muted-foreground">
          A quien reserva sin cuenta se le ofrece guardar sus datos. Últimas 8 semanas, todos los clubes: no cambia con
          el período de arriba.
        </p>
      </header>
      <QueryState
        isLoading={offer.isLoading}
        error={offer.error}
        onRetry={() => offer.refetch()}
        loading={<RowsSkeleton count={3} />}
      />
      {offer.data && <Weeks weeks={offer.data.weeks} />}
    </section>
  );
}

function Weeks({ weeks }: { weeks: AccountOfferWeek[] }) {
  const total = totalOf(weeks);
  if (total.views === 0)
    return <p className="py-4 text-sm text-muted-foreground">Todavía nadie vio la oferta en estas semanas.</p>;
  // La más nueva arriba: es la que se mira.
  const rows = weeks.map((w, i) => ({ ...w, label: weekLabel(w.week, i === weeks.length - 1) })).reverse();
  return (
    <>
      <p className="text-sm tabular-nums">
        Quedaron con cuenta {share(total.ready, total.views)} de los que vieron la oferta.{' '}
        <span className="text-muted-foreground">Incluye a quien entró a una cuenta que ya tenía.</span>
      </p>

      <ul className="flex flex-col divide-y rounded-lg border md:hidden">
        {rows.map((w) => (
          <li key={w.week} className="flex flex-col gap-1 p-4">
            <span className="font-medium">{w.label}</span>
            {w.views === 0 ? (
              <span className="text-sm text-muted-foreground">Nadie vio la oferta</span>
            ) : (
              <span className="text-sm tabular-nums">
                Vieron {formatCount(w.views)} · Tocaron {formatCount(w.tapped)} · Con cuenta {formatCount(w.ready)} (
                {percent(w.ready, w.views)}%)
              </span>
            )}
          </li>
        ))}
      </ul>

      <div className="hidden overflow-x-auto rounded-lg border md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Semana</TableHead>
              <TableHead className="text-right">Vieron la oferta</TableHead>
              <TableHead className="text-right">Tocaron «Guardar mis datos»</TableHead>
              <TableHead className="text-right">Volvieron con cuenta</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((w) => (
              <TableRow key={w.week}>
                <TableCell>{w.label}</TableCell>
                <TableCell className="text-right tabular-nums">{formatCount(w.views)}</TableCell>
                <TableCell className="text-right tabular-nums">{w.views === 0 ? '—' : formatCount(w.tapped)}</TableCell>
                <TableCell className="text-right tabular-nums">
                  {w.views === 0 ? '—' : `${percent(w.ready, w.views)}% (${formatCount(w.ready)})`}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
