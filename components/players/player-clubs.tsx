import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { plural } from '@/lib/format';
import { countsLine } from '@/lib/players';
import type { PlayerDetail } from '@/lib/types/players';

/** Sus turnos en cada club, con el nombre con el que lo anotaron ahí si es otro. */
export function PlayerClubs({ player }: { player: PlayerDetail }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Por club</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="flex flex-col divide-y">
          {player.clubs.map((c) => (
            <li key={c.id} className="flex flex-col gap-0.5 py-2 tabular-nums">
              <div className="flex items-center justify-between gap-3">
                <Link
                  href={`/clubes/${c.id}`}
                  className="flex min-h-11 min-w-0 items-center font-medium [overflow-wrap:anywhere] underline"
                >
                  {c.name}
                </Link>
                <span className="shrink-0 font-medium">{plural(c.total, 'turno', 'turnos')}</span>
              </div>
              <p className="text-muted-foreground">{countsLine(c)}</p>
              {c.customerName !== player.name && (
                <p className="text-muted-foreground [overflow-wrap:anywhere]">Anotado como {c.customerName}</p>
              )}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
