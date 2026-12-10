import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';

/*
 * Formas de carga del admin: copian las medidas de lo que va a aparecer (tarjetas de números, listas, la tabla de
 * clubes, la ficha), así la pantalla no salta cuando llegan los datos. Se pasan a QueryState en `loading`.
 */

/** Un renglón de texto: el contenedor tiene el alto del renglón real, la barra es más baja. */
function Line({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn('flex h-5 items-center', className)}>
      <Skeleton className="h-3/5 w-full" />
    </div>
  );
}

/**
 * Tarjetas de números (StatCard) con sus títulos reales: en dos columnas los títulos y las aclaraciones se parten en
 * dos renglones, y solo con el texto de verdad el alto coincide en cualquier ancho.
 */
export function StatCardsSkeleton({ cards }: { cards: { label: string; hint?: string }[] }) {
  return (
    <>
      {cards.map((c) => (
        <Card key={c.label} aria-hidden>
          <CardHeader>
            <CardTitle className="text-sm font-normal text-muted-foreground">{c.label}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-1">
            <Line className="h-9 w-16" />
            {c.hint && <TextBar className="text-xs">{c.hint}</TextBar>}
          </CardContent>
        </Card>
      ))}
    </>
  );
}

/** Texto invisible sobre una barra: ocupa los mismos renglones que el texto que va a aparecer. */
function TextBar({ className, children }: { className?: string; children: string }) {
  return (
    <p className={className}>
      {/* opacity-0 y no text-transparent: axe toma el texto transparente como falta de contraste. */}
      <span className="rounded-sm bg-muted box-decoration-clone motion-safe:animate-pulse">
        <span className="opacity-0">{children}</span>
      </span>
    </p>
  );
}

/** Renglones de una lista dentro de una tarjeta (clubes en riesgo, estado del sistema). */
export function RowsSkeleton({ count, tall = false }: { count: number; tall?: boolean }) {
  // Gap propio: dentro del div de QueryState no llega el gap-2 de la tarjeta.
  return (
    <div className="flex flex-col gap-2">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className={cn('flex items-center justify-between gap-3 px-2', tall ? 'min-h-11' : 'min-h-5')}>
          <Line className="w-40" />
          <Line className="w-24" />
        </div>
      ))}
    </div>
  );
}

/** La lista de clubes: tarjetas en el celular y la tabla desde md, como ClubsTable. */
export function ClubsTableSkeleton({ rows = 6 }: { rows?: number }) {
  const list = Array.from({ length: rows }, (_, i) => i);
  return (
    <>
      <ul aria-hidden className="flex flex-col gap-3 md:hidden">
        {list.map((i) => (
          <li key={i} className="flex items-center gap-3 rounded-lg border p-4">
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <div className="flex items-center gap-2">
                <Line className="h-6 w-36" />
                <Skeleton className="h-5 w-16 rounded-4xl" />
              </div>
              <Line className="w-44" />
              <Line className="w-56 max-w-full" />
            </div>
            <Skeleton className="size-5 shrink-0" />
          </li>
        ))}
      </ul>
      <div aria-hidden className="hidden overflow-x-auto rounded-lg border md:block">
        <Table>
          <TableHeader>
            <TableRow>
              {['Club', 'Estado', 'Deportes', 'Reservas 7 d', 'Online 30 d', 'Último uso del panel'].map((h) => (
                <TableHead key={h}>{h}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {list.map((i) => (
              <TableRow key={i}>
                <TableCell>
                  <Line className="w-36" />
                  <Line className="h-4 w-28" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-5 w-16 rounded-4xl" />
                </TableCell>
                <TableCell>
                  <Line className="w-24" />
                </TableCell>
                <TableCell>
                  <Line className="ml-auto w-8" />
                </TableCell>
                <TableCell>
                  <Line className="ml-auto w-10" />
                </TableCell>
                <TableCell>
                  <Line className="w-20" />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}

/** Una sección de la ficha (canchas, dueños, datos): título y tarjetas con borde. */
function SectionSkeleton({ cards, lines }: { cards: number; lines: number }) {
  return (
    <section className="flex flex-col gap-3">
      <Line className="h-7 w-32" />
      {Array.from({ length: cards }, (_, i) => (
        <div key={i} className="flex flex-col gap-1 rounded-lg border p-4">
          <Line className="h-6 w-40" />
          {Array.from({ length: lines }, (_, j) => (
            <Line key={j} className={j % 2 ? 'w-48' : 'w-64 max-w-full'} />
          ))}
        </div>
      ))}
    </section>
  );
}

/** La ficha de un club: encabezado, secciones a la izquierda y la columna de puesta en marcha y uso. */
export function ClubDetailSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-6">
      <header className="flex flex-wrap items-center gap-3">
        <Line className="h-8 w-56" />
        <Skeleton className="h-5 w-16 rounded-4xl" />
        <Line className="h-11 w-44" />
      </header>
      <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
        <div className="flex min-w-0 flex-col gap-8">
          <SectionSkeleton cards={2} lines={3} />
          <SectionSkeleton cards={1} lines={2} />
          <SectionSkeleton cards={1} lines={4} />
        </div>
        <aside className="flex flex-col gap-8">
          <Card>
            <CardHeader>
              <Line className="w-36" />
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <Line className="w-40" />
              <div className="flex flex-col gap-2">
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="flex items-center gap-2">
                    <Skeleton className="size-4 shrink-0 rounded-full" />
                    <Line className="w-48" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          {/* Turnos 7 días y Online 30 días; abajo, a lo ancho, Último uso del panel. */}
          <div className="grid grid-cols-2 gap-4 *:last:col-span-2">
            <StatCardsSkeleton
              cards={[{ label: 'Turnos 7 días' }, { label: 'Online 30 días' }, { label: 'Último uso del panel' }]}
            />
          </div>
        </aside>
      </div>
    </div>
  );
}
