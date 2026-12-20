import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { plural } from '@/lib/format';
import { DEVICE_LABEL, percent, visitsLabel } from '@/lib/funnel';
import type { Device, FunnelDevice } from '@/lib/types/funnel';

const BAR: Record<Device, string> = { mobile: 'bg-primary', desktop: 'bg-primary/40' };

/** Desde qué dispositivo se reserva, sumando todos los clubes. Sin visitas no se muestra: lo dice la lista de abajo. */
export function FunnelDevices({ devices }: { devices: FunnelDevice[] }) {
  const visits = devices.reduce((sum, d) => sum + d.visits, 0);
  if (visits === 0) return null;
  const bookings = devices.reduce((sum, d) => sum + d.bookings, 0);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Desde dónde reservan</CardTitle>
        <CardDescription>
          Reservas hechas en la web, de todos los clubes. Las que carga el club a mano no tienen dispositivo.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {bookings > 0 && (
          <div aria-hidden className="flex h-2.5 overflow-hidden rounded-full bg-muted">
            {devices.map((d) => (
              <div key={d.device} className={BAR[d.device]} style={{ width: `${(d.bookings / bookings) * 100}%` }} />
            ))}
          </div>
        )}
        <dl className="grid gap-4 sm:grid-cols-2">
          {devices.map((d) => (
            <div key={d.device} className="flex flex-col gap-1">
              <dt className="flex items-center gap-2 text-sm text-muted-foreground">
                <span aria-hidden className={`size-2.5 rounded-full ${BAR[d.device]}`} />
                {DEVICE_LABEL[d.device]}
              </dt>
              <dd className="flex flex-col gap-1">
                {bookings > 0 && (
                  <span className="text-3xl font-semibold tabular-nums">
                    {percent(d.bookings, bookings)}%<span className="sr-only"> de las reservas</span>
                  </span>
                )}
                <span className="text-sm tabular-nums">
                  {plural(d.bookings, 'reserva', 'reservas')} · {visitsLabel(d.visits)}
                </span>
                {d.visits > 0 && (
                  <span className="text-xs text-muted-foreground tabular-nums">
                    Reservó el {percent(d.booked, d.visits)}% de las visitas
                  </span>
                )}
              </dd>
            </div>
          ))}
        </dl>
        {bookings === 0 && <p className="text-sm text-muted-foreground">Todavía no hubo reservas en este período.</p>}
      </CardContent>
    </Card>
  );
}
