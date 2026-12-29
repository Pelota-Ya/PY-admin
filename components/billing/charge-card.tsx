'use client';

import { useState } from 'react';
import { ChargeForm } from '@/components/billing/charge-form';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatLocalDate, formatPesos } from '@/lib/billing';
import { chargeReason } from '@/lib/charge';
import type { ClubBilling } from '@/lib/types/admin';

/** Cuánto hay que cobrarle al club por su próximo mes, de dónde sale y el cambio a mano. */
export function ChargeCard({ clubId, billing }: { clubId: string; billing: ClubBilling }) {
  const { charge, fee } = billing;
  const [form, setForm] = useState<'adjust' | 'reset' | null>(null);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1 text-sm" aria-live="polite">
        <h3 className="text-base font-medium">A cobrar</h3>
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-2xl font-semibold tabular-nums">
            {charge.amount ? formatPesos(charge.amount) : 'Sin cuota'}
          </p>
          {charge.adjustment && <Badge variant="outline">Ajustado a mano</Badge>}
        </div>
        {charge.periodFrom && (
          <p className="text-muted-foreground">Por el mes que empieza el {formatLocalDate(charge.periodFrom)}.</p>
        )}
        {charge.adjustment ? (
          <>
            <p className="[overflow-wrap:anywhere]">Motivo: {charge.adjustment.reason}</p>
            <p className="text-muted-foreground">
              {!charge.peak && `Calculado: ${formatPesos(charge.calculated)}. `}
              {chargeReason(fee, charge)}
            </p>
          </>
        ) : (
          <p className="text-muted-foreground">{chargeReason(fee, charge)}</p>
        )}
      </div>
      {form ? (
        <ChargeForm clubId={clubId} charge={charge} reset={form === 'reset'} onDone={() => setForm(null)} />
      ) : (
        <div className="flex flex-col gap-2">
          <Button variant="outline" className="h-11" onClick={() => setForm('adjust')}>
            Cambiar monto
          </Button>
          {charge.adjustment && (
            <Button variant="outline" className="h-11" onClick={() => setForm('reset')}>
              Volver al calculado
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
