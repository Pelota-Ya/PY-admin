import Link from 'next/link';
import { LifecycleBadge } from '@/components/common/lifecycle-badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatLastActivity, SPORT_LABEL } from '@/lib/format';
import type { AdminClubSummary } from '@/lib/types/admin';

export function ClubsTable({ clubs }: { clubs: AdminClubSummary[] }) {
  if (clubs.length === 0) return <p className="py-8 text-sm text-muted-foreground">No hay clubes con esos filtros.</p>;
  return (
    <div className="overflow-x-auto rounded-lg border">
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
                <LifecycleBadge lifecycle={c.lifecycle} />
              </TableCell>
              <TableCell className="text-sm">{c.sports.map((s) => SPORT_LABEL[s]).join(', ')}</TableCell>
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
  );
}
