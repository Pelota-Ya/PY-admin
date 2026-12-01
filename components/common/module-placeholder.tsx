import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { findModule } from '@/lib/navigation';

/** Pantalla de un módulo planificado: muestra qué va a tener según FUNCIONALIDADES.md. Se reemplaza al implementarlo. */
export function ModulePlaceholder({ href }: { href: string }) {
  const m = findModule(href);
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-semibold">{m.label}</h1>
          <Badge variant="outline">{m.phase}</Badge>
        </div>
        <p className="text-muted-foreground">{m.summary}</p>
      </header>
      <Card>
        <CardHeader>
          <CardTitle>Planificado</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm">
            {m.features.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-muted-foreground">Detalle y orden en FUNCIONALIDADES.md.</p>
        </CardContent>
      </Card>
    </div>
  );
}
