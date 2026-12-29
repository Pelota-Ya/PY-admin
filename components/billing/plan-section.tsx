'use client';

import { useState } from 'react';
import { BillingBadge } from '@/components/billing/billing-badge';
import { ChargeCard } from '@/components/billing/charge-card';
import { PaymentForm } from '@/components/billing/payment-form';
import { PaymentsList } from '@/components/billing/payments-list';
import { TrialForm } from '@/components/billing/trial-form';
import { QueryState } from '@/components/common/query-state';
import { Button } from '@/components/ui/button';
import { useClubBilling } from '@/hooks/use-admin-data';
import { billingSummary } from '@/lib/billing';

/** Lo que hay que cobrar, prueba gratis y pagos del club. Solo superadmin y sales (la API rechaza al resto). */
export function PlanSection({ clubId }: { clubId: string }) {
  const billing = useClubBilling(clubId);
  const [adding, setAdding] = useState(false);
  const b = billing.data;

  return (
    <section className="flex flex-col gap-3" aria-labelledby="plan-title">
      <h2 id="plan-title" className="text-lg font-semibold">
        Plan
      </h2>
      <QueryState isLoading={billing.isLoading} error={billing.error} onRetry={() => billing.refetch()} />
      {b && (
        <div className="flex flex-col gap-5 rounded-lg border p-4">
          <div className="flex flex-col gap-1.5">
            <BillingBadge billing={b} />
            <p className="text-sm" aria-live="polite">
              {billingSummary(b)}
            </p>
          </div>
          <ChargeCard clubId={clubId} billing={b} />
          <TrialForm key={b.trialEndsOn ?? 'none'} clubId={clubId} trialEndsOn={b.trialEndsOn} />
          <div className="flex flex-col gap-3">
            <h3 className="font-medium">Pagos</h3>
            {adding ? (
              <PaymentForm clubId={clubId} due={b.charge.amount} onDone={() => setAdding(false)} />
            ) : (
              <Button className="h-11" onClick={() => setAdding(true)}>
                Cargar un pago
              </Button>
            )}
            <PaymentsList clubId={clubId} payments={b.payments} />
          </div>
        </div>
      )}
    </section>
  );
}
