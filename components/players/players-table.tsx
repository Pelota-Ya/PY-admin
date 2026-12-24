import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatCount, formatLastActivity, plural } from '@/lib/format';
import { countsLine } from '@/lib/players';
import type { PlayerSummary } from '@/lib/types/players';
import { cn } from '@/lib/utils';

/** Los puntos son decoración: el lector de pantalla lee "Celular terminado en 7701". */
const Phone = ({ ending }: { ending: string }) => (
  <>
    <span className="sr-only">Celular terminado en {ending}</span>
    <span aria-hidden>•••• {ending}</span>
  </>
);

const COLUMNS = ['Clubes', 'Turnos', 'Jugados', 'Próximos', 'Faltazos', 'Cancelados'];

/** En el celular, una tarjeta por persona que se toca entera. Desde md, la tabla completa. */
export function PlayersTable({ players }: { players: PlayerSummary[] }) {
  return (
    <>
      <ul className="flex flex-col gap-3 md:hidden">
        {players.map((p) => (
          <li key={p.id}>
            <Link href={`/jugadores/${p.id}`} className="flex items-center gap-3 rounded-lg border p-4 active:bg-muted">
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="min-w-0 font-medium [overflow-wrap:anywhere]">{p.name}</span>
                  {p.hasAccount && <Badge variant="outline">Con cuenta</Badge>}
                </div>
                <p className="text-sm text-muted-foreground tabular-nums">
                  <Phone ending={p.phoneEnding} /> · {plural(p.clubsCount, 'club', 'clubes')}
                </p>
                <p className="text-sm tabular-nums">
                  <span className="font-medium">{plural(p.total, 'turno', 'turnos')}</span>
                  <span className="text-muted-foreground">: {countsLine(p)}</span>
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
              <TableHead>Persona</TableHead>
              {COLUMNS.map((c) => (
                <TableHead key={c} className="text-right">
                  {c}
                </TableHead>
              ))}
              <TableHead>Jugó por última vez</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {players.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="max-w-72 whitespace-normal">
                  <span className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/jugadores/${p.id}`}
                      className="min-w-0 font-medium [overflow-wrap:anywhere] hover:underline"
                    >
                      {p.name}
                    </Link>
                    {p.hasAccount && <Badge variant="outline">Con cuenta</Badge>}
                  </span>
                  <p className="text-xs text-muted-foreground tabular-nums">
                    <Phone ending={p.phoneEnding} />
                  </p>
                </TableCell>
                {[p.clubsCount, p.total, p.played, p.upcoming, p.noShows].map((n, i) => (
                  <TableCell key={COLUMNS[i]} className={cn('text-right tabular-nums', i === 1 && 'font-medium')}>
                    {formatCount(n)}
                  </TableCell>
                ))}
                <TableCell className="text-right tabular-nums">
                  {formatCount(p.cancelled)}
                  {/* Cambiar o dar de baja un turno fijo cancela varias fechas: no las canceló la persona. */}
                  {p.cancelled > 0 && (
                    <p className="text-xs text-muted-foreground">{formatCount(p.cancelledByPlayer)} por el jugador</p>
                  )}
                </TableCell>
                <TableCell className="text-muted-foreground">{formatLastActivity(p.lastPlayedAt)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
