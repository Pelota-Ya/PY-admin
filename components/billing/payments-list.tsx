'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { control, Field, FormError } from '@/components/common/field';
import { Button } from '@/components/ui/button';
import { useSaveBilling } from '@/hooks/use-admin-data';
import { formatLocalDate, formatPesos, lastCoveredDay, METHOD_LABEL } from '@/lib/billing';
import { adminBillingService } from '@/lib/services/admin.service';
import type { ClubPayment } from '@/lib/types/admin';
import { cn } from '@/lib/utils';

/** Pagos del más nuevo al más viejo, también los anulados (tachados, con el motivo). */
export function PaymentsList({ clubId, payments }: { clubId: string; payments: ClubPayment[] }) {
  if (payments.length === 0) return <p className="text-sm text-muted-foreground">Todavía no hay pagos cargados.</p>;
  return (
    <ul className="flex flex-col gap-3">
      {payments.map((p) => (
        <PaymentItem key={p.id} clubId={clubId} payment={p} />
      ))}
    </ul>
  );
}

function PaymentItem({ clubId, payment: p }: { clubId: string; payment: ClubPayment }) {
  const [voiding, setVoiding] = useState(false);
  const [reason, setReason] = useState('');
  const amount = formatPesos(p.amount);
  const voidIt = useSaveBilling(
    clubId,
    () => adminBillingService.voidPayment(clubId, p.id, reason.trim()),
    () => toast.success(`Pago de ${amount} anulado`),
  );

  return (
    <li className="flex flex-col gap-2 rounded-lg border p-3 text-sm">
      <div className={cn('flex flex-col gap-0.5', p.voidedAt && 'text-muted-foreground')}>
        <p className={cn('font-medium tabular-nums', p.voidedAt && 'line-through')}>
          {amount} · {METHOD_LABEL[p.method]}
        </p>
        <p className="tabular-nums">
          Cubre del {formatLocalDate(p.periodFrom)} al {formatLocalDate(lastCoveredDay(p.periodTo))}
        </p>
        <p className="text-muted-foreground">Pagó el {formatLocalDate(p.paidOn)}</p>
        {p.note && <p className="text-muted-foreground">Nota: {p.note}</p>}
        {p.voidedAt && <p className="font-medium text-foreground">Anulado: {p.voidReason}</p>}
      </div>
      {!p.voidedAt &&
        (voiding ? (
          <form
            className="flex flex-col gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (reason.trim().length >= 3) voidIt.mutate(undefined);
            }}
          >
            <Field label="Motivo" hint="Ese mes vuelve a quedar sin pagar. Queda en la auditoría.">
              <input value={reason} onChange={(e) => setReason(e.target.value)} maxLength={200} className={control} />
            </Field>
            <FormError error={voidIt.error} />
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button
                type="submit"
                variant="destructive"
                className="h-11"
                disabled={reason.trim().length < 3 || voidIt.isPending}
              >
                Anular pago de {amount}
              </Button>
              <Button type="button" variant="outline" className="h-11" onClick={() => setVoiding(false)}>
                No anular
              </Button>
            </div>
          </form>
        ) : (
          <Button variant="outline" className="h-11 self-start" onClick={() => setVoiding(true)}>
            Anular
          </Button>
        ))}
    </li>
  );
}
