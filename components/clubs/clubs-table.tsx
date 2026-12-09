import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { LifecycleBadge } from '@/components/common/lifecycle-badge';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatLastActivity, SPORT_LABEL, plural } from '@/lib/format';
import type { AdminClubSummary } from '@/lib/types/admin';
import { cn } from '@/lib/utils';

/** Algún dueño no eligió su contraseña: todavía no puede entrar a su panel. */
const Incomplete = ({ club }: { club: AdminClubSummary }) =>
  club.ownerWithoutPassword ? <Badge variant="outline">Incompleto</Badge> : null;

const sports = (c: AdminClubSummary) => c.sports.map((s) => SPORT_LABEL[s]).join(', ') || 'Sin canchas';

/** En el celular, una tarjeta por club que se toca entera. Desde md, la tabla completa. */
export function ClubsTable({ clubs }: { clubs: AdminClubSummary[] }) {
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
              <TableHead className="text-right">Reservas 7 d</TableHead>
              <TableHead className="text-right">Online 30 d</TableHead>
              <TableHead>Último uso del panel</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {clubs.map((c) => (
              <TableRow key={c.id}>
                <TableCell>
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
                <TableCell className="text-sm">{sports(c)}</TableCell>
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
