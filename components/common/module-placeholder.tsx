import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { findModule } from '@/lib/navigation';

/**
 * Pantalla de un módulo que todavía no existe: lo dice primero y claro, y después qué va a tener (según
 * FUNCIONALIDADES.md). Se reemplaza al implementarlo.
 */
export function ModulePlaceholder({ href }: { href: string }) {
  const m = findModule(href);
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-semibold">{m.label}</h1>
          <Badge variant="outline">Todavía no disponible</Badge>
        </div>
        <p className="text-muted-foreground">{m.summary}</p>
      </header>
      <p role="status" className="rounded-lg border border-dashed p-4 text-sm">
        Esta sección todavía no está hecha{m.phase === 'MVP' ? ': entra en el MVP.' : `: llega en la ${m.phase}.`}{' '}
        Mientras tanto, lo que necesites hacer acá pedíselo al equipo de desarrollo.
      </p>
      <Card>
        <CardHeader>
          <CardTitle>Lo que va a tener</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm">
            {m.features.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
