import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { LifecycleBadge } from '@/components/common/lifecycle-badge';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatPesos } from '@/lib/billing';
import { amountDue } from '@/lib/charge';
import { formatLastActivity, SPORT_LABEL, plural } from '@/lib/format';
import type { AdminClubSummary, BillingRow } from '@/lib/types/admin';
import { cn } from '@/lib/utils';

/** Algún dueño no eligió su contraseña: todavía no puede entrar a su panel. */
const Incomplete = ({ club }: { club: AdminClubSummary }) =>
  club.ownerWithoutPassword ? <Badge variant="outline">Incompleto</Badge> : null;

const sports = (c: AdminClubSummary) => c.sports.map((s) => SPORT_LABEL[s]).join(', ') || 'Sin canchas';

/** Los cobros de todos los clubes; `rows` llega aparte de la lista. Sin esto (soporte), no se muestra plata. */
export type ClubsBilling = { rows?: BillingRow[] };

/** "$ 76.000", "—" si no hay nada que cobrar, o "…" mientras no llegó. */
function due({ rows }: ClubsBilling, clubId: string) {
  if (!rows) return '…';
  const amount = amountDue(rows.find((r) => r.id === clubId));
  return amount === null ? '—' : formatPesos(amount);
}

/** En el celular, una tarjeta por club que se toca entera. Desde md, la tabla completa. */
export function ClubsTable({ clubs, billing }: { clubs: AdminClubSummary[]; billing?: ClubsBilling }) {
  if (clubs.length === 0) return <p className="py-8 text-sm text-muted-foreground">No hay clubes con esos filtros.</p>;
  return (
    <>
      <ul className="flex flex-col gap-3 md:hidden">
        {clubs.map((c) => (
          <li key={c.id}>
            <Link href={`/clubes/${c.id}`} className="flex items-center gap-3 rounded-lg border p-4 active:bg-muted">
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium">{c.name}</span>
                  <LifecycleBadge lifecycle={c.lifecycle} />
                  <Incomplete club={c} />
                </div>
                <p className="truncate text-sm text-muted-foreground">
                  {c.city} · {sports(c)}
                </p>
                <p className="text-sm text-muted-foreground tabular-nums">
                  {plural(c.bookingsLast7d, 'reserva', 'reservas')} en 7 días ·{' '}
                  <span className={cn(c.atRisk && 'font-medium text-destructive')}>
                    panel: {formatLastActivity(c.lastPanelActivityAt)}
                  </span>
                </p>
                {billing && (
                  <p className="text-sm tabular-nums">
                    A cobrar: <span className="font-medium">{due(billing, c.id)}</span>
                  </p>
                )}
              </div>
              <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>

      <div className="hidden overflow-x-auto rounded-lg border md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Club</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Deportes</TableHead>
              {billing && <TableHead className="text-right">A cobrar</TableHead>}
              <TableHead className="text-right">Reservas 7 d</TableHead>
              <TableHead className="text-right">Online 30 d</TableHead>
              <TableHead>Último uso del panel</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {clubs.map((c) => (
              <TableRow key={c.id}>
                <TableCell className="min-w-44 whitespace-normal">
                  <Link href={`/clubes/${c.id}`} className="font-medium hover:underline">
                    {c.name}
                  </Link>
                  <p className="text-xs text-muted-foreground">
                    /{c.slug} · {c.city}
                  </p>
                </TableCell>
                <TableCell>
                  <span className="flex flex-wrap gap-1.5">
                    <LifecycleBadge lifecycle={c.lifecycle} />
                    <Incomplete club={c} />
                  </span>
                </TableCell>
                <TableCell className="min-w-28 text-sm whitespace-normal">{sports(c)}</TableCell>
                {billing && <TableCell className="text-right font-medium tabular-nums">{due(billing, c.id)}</TableCell>}
                <TableCell className="text-right tabular-nums">{c.bookingsLast7d}</TableCell>
                <TableCell className="text-right tabular-nums">{c.onlineShare30d}%</TableCell>
                <TableCell className={c.atRisk ? 'font-medium text-destructive' : 'text-muted-foreground'}>
                  {formatLastActivity(c.lastPanelActivityAt)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
