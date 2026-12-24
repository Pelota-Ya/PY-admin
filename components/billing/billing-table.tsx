import { Table, TableBody, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { BillingRow, RevenueList } from '@/lib/types/admin';
import { BillingCard } from './billing-card';
import { BillingTableRow } from './billing-table-row';

/**
 * Lo que ganamos con cada club. Los que vencen antes primero (así llega de la API). Tarjetas hasta xl; desde ahí,
 * tabla (más angosta no entran las seis columnas). `revenue` llega aparte: hasta entonces la columna de ingresos queda en "—".
 */
export function BillingTable({ rows, revenue }: { rows: BillingRow[]; revenue?: RevenueList }) {
  if (rows.length === 0) return <p className="py-8 text-sm text-muted-foreground">Todavía no hay clubes.</p>;
  return (
    <>
      <ul className="grid gap-3 md:grid-cols-2 md:items-start xl:hidden">
        {rows.map((r) => (
          <BillingCard key={r.id} row={r} revenue={revenue} />
        ))}
      </ul>

      <div className="hidden rounded-lg border xl:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Club</TableHead>
              <TableHead>Canchas</TableHead>
              <TableHead className="text-right">Cuota por mes</TableHead>
              <TableHead className="text-right">Nos pagó</TableHead>
              <TableHead className="text-right">Cobró el club</TableHead>
              <TableHead>Vencimiento</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              <BillingTableRow key={r.id} row={r} revenue={revenue} />
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
