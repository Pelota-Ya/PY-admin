'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { control, Field, FormError } from '@/components/common/field';
import { Button } from '@/components/ui/button';
import { useSaveBilling } from '@/hooks/use-admin-data';
import { formatPesos, parseAmount } from '@/lib/billing';
import { inputRule } from '@/lib/input-rules';
import { adminBillingService } from '@/lib/services/admin.service';
import type { Charge } from '@/lib/types/admin';

/** Cambiar lo que se cobra ese mes, o (con `reset`) volver al monto calculado. El mes siguiente se calcula solo. */
export function ChargeForm({
  clubId,
  charge,
  reset,
  onDone,
}: {
  clubId: string;
  charge: Charge;
  reset: boolean;
  onDone: () => void;
}) {
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [touched, setTouched] = useState(false);
  const parsed = reset ? charge.calculated : parseAmount(amount);
  const { periodFrom } = charge;
  const save = useSaveBilling(
    clubId,
    () =>
      reset
        ? adminBillingService.resetCharge(clubId, { periodFrom, reason: reason.trim() })
        : adminBillingService.adjustCharge(clubId, { periodFrom, amount: parsed as number, reason: reason.trim() }),
    () => {
      toast.success(`Listo: ese mes se le cobran ${formatPesos(parsed as number)}`);
      onDone();
    },
  );
  const ready = typeof parsed === 'number' && reason.trim().length >= 3;

  return (
    <form
      className="flex flex-col gap-4 rounded-lg border p-4"
      onSubmit={(e) => {
        e.preventDefault();
        setTouched(true);
        if (ready) save.mutate(undefined);
      }}
    >
      {reset && <p className="font-medium">Volver al monto calculado</p>}
      {!reset && (
        <Field
          label="Monto nuevo"
          hint="Vale solo para ese mes. El siguiente se calcula solo."
          error={touched && typeof parsed === 'string' ? parsed : undefined}
        >
          <input
            autoFocus
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            onBlur={() => amount && setTouched(true)}
            placeholder={charge.amount.toLocaleString('es-AR')}
            {...inputRule('precio', 14)}
            className={control}
          />
        </Field>
      )}
      <Field
        label="Motivo"
        hint="Queda en la auditoría."
        error={touched && reason.trim().length < 3 ? 'Escribí el motivo.' : undefined}
      >
        <input
          autoFocus={reset}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          maxLength={200}
          className={control}
        />
      </Field>
      <FormError error={save.error} />
      <div className="flex flex-col gap-2">
        <Button type="submit" className="h-11" disabled={save.isPending}>
          {typeof parsed === 'number' ? `Cobrar ${formatPesos(parsed)} ese mes` : 'Cambiar monto'}
        </Button>
        <Button type="button" variant="outline" className="h-11" onClick={onDone}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
