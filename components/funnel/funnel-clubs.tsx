import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatCount } from '@/lib/format';
import { FEW_VISITS, funnelQuery, LEFT_AT, percent, share, visitsLabel } from '@/lib/funnel';
import type { FunnelClub, FunnelPeriod } from '@/lib/types/funnel';

const leftAt = ({ biggestLoss }: FunnelClub) =>
  biggestLoss ? `${LEFT_AT[biggestLoss.step]} (${biggestLoss.lost})` : '—';

/** En el celular, una tarjeta por club que se toca entera. Desde md, la tabla. */
export function FunnelClubs({ clubs, period }: { clubs: FunnelClub[]; period: FunnelPeriod }) {
  if (clubs.every((c) => c.visits === 0))
    return <p className="py-8 text-sm text-muted-foreground">Todavía no hay visitas medidas en este período.</p>;
  const href = (c: FunnelClub) => `/clubes/${c.id}/embudo${funnelQuery(period)}`;
  return (
    <>
      <ul className="flex flex-col gap-3 md:hidden">
        {clubs.map((c) => (
          <li key={c.id}>
            <Link href={href(c)} className="flex items-center gap-3 rounded-lg border p-4 active:bg-muted">
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <span className="font-medium">{c.name}</span>
                {c.visits === 0 ? (
                  <p className="text-sm text-muted-foreground">Sin visitas</p>
                ) : (
                  <>
                    <p className="text-sm tabular-nums">
                      {visitsLabel(c.visits)} · Reservó el {share(c.booked, c.visits)}
                    </p>
                    {c.biggestLoss && (
                      <p className="text-sm text-muted-foreground tabular-nums">Más se van: {leftAt(c)}</p>
                    )}
                    {c.visits < FEW_VISITS && <p className="text-xs text-muted-foreground">Pocas visitas todavía</p>}
                  </>
                )}
              </div>
              <ChevronRight aria-hidden className="size-5 shrink-0 text-muted-foreground" />
            </Link>
          </li>
        ))}
      </ul>

      <div className="hidden overflow-x-auto rounded-lg border md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Club</TableHead>
              <TableHead className="text-right">Visitas</TableHead>
              <TableHead className="text-right">Reservaron</TableHead>
              <TableHead>Dónde se va más gente</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {clubs.map((c) => (
              <TableRow key={c.id}>
                <TableCell>
                  <Link href={href(c)} className="font-medium underline-offset-4 hover:underline">
                    {c.name}
                  </Link>
                  <p className="text-xs text-muted-foreground">{c.city}</p>
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatCount(c.visits)}
                  {c.visits > 0 && c.visits < FEW_VISITS && (
                    <p className="text-xs text-muted-foreground">Pocas todavía</p>
                  )}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {c.visits === 0 ? '—' : `${percent(c.booked, c.visits)}% (${formatCount(c.booked)})`}
                </TableCell>
                <TableCell className="tabular-nums">{leftAt(c)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
