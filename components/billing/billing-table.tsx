import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { BillingBadge } from '@/components/billing/billing-badge';
import { LifecycleBadge } from '@/components/common/lifecycle-badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { billingSummary } from '@/lib/billing';
import type { BillingRow } from '@/lib/types/admin';

/** Los que vencen antes primero (así llega de la API). En el celular, tarjetas; desde md, tabla. */
export function BillingTable({ rows }: { rows: BillingRow[] }) {
  if (rows.length === 0) return <p className="py-8 text-sm text-muted-foreground">Todavía no hay clubes.</p>;
  return (
    <>
      <ul className="flex flex-col gap-3 md:hidden">
        {rows.map((r) => (
          <li key={r.id}>
            <Link href={`/clubes/${r.id}`} className="flex items-center gap-3 rounded-lg border p-4 active:bg-muted">
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium">{r.name}</span>
                  <BillingBadge billing={r} />
                </div>
                <p className="text-sm text-muted-foreground tabular-nums">{billingSummary(r)}</p>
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
              <TableHead>Club</TableHead>
              <TableHead>Estado del club</TableHead>
              <TableHead>Cobro</TableHead>
              <TableHead>Vencimiento</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.id}>
                <TableCell>
                  <Link href={`/clubes/${r.id}`} className="font-medium hover:underline">
                    {r.name}
                  </Link>
                  <p className="text-xs text-muted-foreground">/{r.slug}</p>
                </TableCell>
                <TableCell>
                  <LifecycleBadge lifecycle={r.lifecycle} />
                </TableCell>
                <TableCell>
                  <BillingBadge billing={r} />
                </TableCell>
                <TableCell className="text-sm tabular-nums">{billingSummary(r)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
