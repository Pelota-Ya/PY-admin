'use client';

import { ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { BillingBadge } from '@/components/billing/billing-badge';
import { LifecycleBadge } from '@/components/common/lifecycle-badge';
import { TableCell, TableRow } from '@/components/ui/table';
import { billingSummary, formatPesos } from '@/lib/billing';
import { amountDue } from '@/lib/charge';
import { clubIncome, courtsLine } from '@/lib/earnings';
import { monthName, planLine } from '@/lib/revenue';
import type { BillingRow, RevenueList } from '@/lib/types/admin';
import { cn } from '@/lib/utils';
import { FeeBreakdown } from './fee-breakdown';

const Sub = ({ children }: { children: React.ReactNode }) => (
  <p className="text-xs text-muted-foreground">{children}</p>
);

/** Un club en la tabla. Al tocar sus canchas se abre abajo cómo se calcula la cuota. */
export function BillingTableRow({ row, revenue }: { row: BillingRow; revenue?: RevenueList }) {
  const [open, setOpen] = useState(false);
  const club = clubIncome(revenue, row.id);
  const due = amountDue(row);
  const detailId = `cuota-${row.id}`;
  return (
    <>
      <TableRow>
        <TableCell className="max-w-56 whitespace-normal [overflow-wrap:anywhere]">
          <div className="flex flex-wrap items-center gap-2">
            <Link href={`/clubes/${row.id}`} className="font-medium hover:underline">
              {row.name}
            </Link>
            <LifecycleBadge lifecycle={row.lifecycle} />
          </div>
          <Sub>/{row.slug}</Sub>
        </TableCell>
        <TableCell>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={open ? detailId : undefined}
            aria-label={`${courtsLine(row.fee)}. Ver cómo se calcula la cuota de ${row.name}`}
            onClick={() => setOpen(!open)}
            className="inline-flex min-h-11 items-center gap-1 rounded-md px-2 hover:bg-muted"
          >
            {courtsLine(row.fee)}
            <ChevronDown className={cn('size-4 text-muted-foreground', open && 'rotate-180')} aria-hidden />
          </button>
        </TableCell>
        <TableCell className="text-right font-medium tabular-nums">
          {row.fee.monthly ? formatPesos(row.fee.monthly) : '—'}
          {due !== null && due !== row.fee.monthly && <Sub>A cobrar: {formatPesos(due)}</Sub>}
        </TableCell>
        <TableCell className="text-right tabular-nums">
          {formatPesos(row.paid.thisMonth)} este mes
          <Sub>{formatPesos(row.paid.total)} en total</Sub>
        </TableCell>
        <TableCell className="text-right tabular-nums">
          {club ? `${formatPesos(club.income)} en ${monthName(club.month)}` : '—'}
          {club && planLine(club.planShare) && <Sub>{planLine(club.planShare)}</Sub>}
        </TableCell>
        <TableCell className="whitespace-normal tabular-nums">
          <BillingBadge billing={row} />
          <Sub>{billingSummary(row)}</Sub>
        </TableCell>
      </TableRow>
      {open && (
        <TableRow id={detailId} className="bg-muted/30">
          <TableCell colSpan={6} className="p-4">
            <FeeBreakdown fee={row.fee} />
          </TableCell>
        </TableRow>
      )}
    </>
  );
}
