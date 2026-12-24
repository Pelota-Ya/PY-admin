import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDayTimeYear } from '@/lib/format';
import { bookingStatus, SOURCE_LABEL } from '@/lib/players';
import type { PlayerDetail } from '@/lib/types/players';
import { cn } from '@/lib/utils';

export function PlayerBookings({ player }: { player: PlayerDetail }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Turnos</CardTitle>
        {player.total > player.bookings.length && player.bookings.length > 0 && (
          <CardDescription>Los {player.bookings.length} más nuevos.</CardDescription>
        )}
      </CardHeader>
      <CardContent>
        {player.bookings.length === 0 ? (
          <p className="text-muted-foreground">Sus turnos eran de canchas que ya se borraron: solo queda la cuenta.</p>
        ) : (
          <ul className="flex flex-col divide-y tabular-nums">
            {player.bookings.map((b) => (
              <li key={b.id} className="flex items-start justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="font-medium">{formatDayTimeYear(b.startsAt)}</p>
                  <p className="text-muted-foreground [overflow-wrap:anywhere]">
                    {b.clubName} · {b.courtName} · {SOURCE_LABEL[b.source]}
                  </p>
                </div>
                <span
                  className={cn(
                    'shrink-0 text-right',
                    b.status === 'no_show' ? 'font-medium text-destructive' : 'text-muted-foreground',
                  )}
                >
                  {bookingStatus(b)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
