import { ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { BillingBadge } from '@/components/billing/billing-badge';
import { LifecycleBadge } from '@/components/common/lifecycle-badge';
import { billingSummary, formatPesos } from '@/lib/billing';
import { amountDue } from '@/lib/charge';
import { clubIncome, courtsLine } from '@/lib/earnings';
import { monthName, planLine } from '@/lib/revenue';
import type { BillingRow, RevenueList } from '@/lib/types/admin';
import { FeeBreakdown } from './fee-breakdown';

function Item({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right whitespace-nowrap">{value}</dd>
    </div>
  );
}

/** Un club en el celular: los mismos datos que la fila de la tabla. */
export function BillingCard({ row, revenue }: { row: BillingRow; revenue?: RevenueList }) {
  const club = clubIncome(revenue, row.id);
  const due = amountDue(row);
  const share = club && planLine(club.planShare);
  return (
    <li className="flex flex-col gap-2 rounded-lg border p-4 text-sm">
      <Link
        href={`/clubes/${row.id}`}
        className="flex min-h-11 flex-wrap items-center gap-2 text-base font-medium [overflow-wrap:anywhere] hover:underline"
      >
        {row.name}
        <LifecycleBadge lifecycle={row.lifecycle} />
        <BillingBadge billing={row} />
      </Link>
      <p className="text-muted-foreground tabular-nums">{billingSummary(row)}</p>
      <dl className="flex flex-col gap-1.5 tabular-nums">
        <Item label="Cuota por mes" value={row.fee.monthly ? formatPesos(row.fee.monthly) : '—'} />
        {due !== null && due !== row.fee.monthly && <Item label="A cobrar" value={formatPesos(due)} />}
        <Item label="Nos pagó este mes" value={formatPesos(row.paid.thisMonth)} />
        <Item label="Nos pagó en total" value={formatPesos(row.paid.total)} />
        {club && <Item label={`Cobró el club en ${monthName(club.month)}`} value={formatPesos(club.income)} />}
      </dl>
      {share && <p className="text-muted-foreground">{share}</p>}
      <details className="group">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 [&::-webkit-details-marker]:hidden">
          {courtsLine(row.fee)} · cómo se calcula
          <ChevronDown className="size-4 text-muted-foreground group-open:rotate-180" aria-hidden />
        </summary>
        <FeeBreakdown fee={row.fee} />
      </details>
    </li>
  );
}
