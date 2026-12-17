import { FunnelPaths } from '@/components/funnel/funnel-paths';
import { FunnelSteps } from '@/components/funnel/funnel-steps';
import { FunnelTallyList } from '@/components/funnel/funnel-tally';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { plural } from '@/lib/format';
import { CONTACT_LABEL, FEW_VISITS, LEFT_AT, REASON_LABEL } from '@/lib/funnel';
import type { ClubFunnel } from '@/lib/types/funnel';

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2>{title}</h2>
        </CardTitle>
        {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

export function FunnelDetail({ funnel: f }: { funnel: ClubFunnel }) {
  // Las reservas reales no guardan el dispositivo: con ese filtro no se pueden comparar.
  const control = !f.device && (
    <p className="text-sm text-muted-foreground tabular-nums">
      Control de la medición: {plural(f.measuredBookings, 'reserva medida', 'reservas medidas')} y{' '}
      {plural(f.webBookings, 'reserva web real', 'reservas web reales')} desde que se mide. Si la diferencia es grande,
      la medición está fallando.
    </p>
  );
  if (f.visits === 0)
    return (
      <div className="flex flex-col gap-2 py-8">
        <p className="text-sm text-muted-foreground">No hay visitas medidas con esos filtros.</p>
        {/* Reservas reales sin ninguna visita: se cortó la medición, no es que no entró nadie. */}
        {f.webBookings > 0 && control}
      </div>
    );
  return (
    <div className="flex flex-col gap-6">
      {f.visits < FEW_VISITS && (
        <p className="rounded-lg border bg-muted p-4 text-sm">Todavía hay pocas visitas para sacar conclusiones.</p>
      )}
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Section
          title="Pasos hasta reservar"
          hint={f.biggestLoss ? `Donde más gente se va: ${LEFT_AT[f.biggestLoss.step].toLowerCase()}.` : undefined}
        >
          <FunnelSteps steps={f.steps} visits={f.visits} />
        </Section>
        <div className="flex min-w-0 flex-col gap-6">
          <Section title="Qué los frenó">
            <FunnelTallyList items={f.reasons} labels={REASON_LABEL} empty="Nadie se encontró con un problema." />
          </Section>
          <Section title="Contactos con el club" hint="Puede que hayan reservado igual, por teléfono o WhatsApp.">
            <FunnelTallyList items={f.contacts} labels={CONTACT_LABEL} empty="Nadie tocó los botones de contacto." />
          </Section>
        </div>
        <Section title="Qué hicieron los que se fueron" hint="Los 10 recorridos más repetidos.">
          <FunnelPaths paths={f.paths.left} left empty="Todos los que entraron reservaron." />
        </Section>
        <Section title="Qué hicieron los que reservaron" hint="Los 10 recorridos más repetidos.">
          <FunnelPaths paths={f.paths.booked} empty="Todavía nadie reservó." />
        </Section>
      </div>
      {control}
    </div>
  );
}
