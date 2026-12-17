'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { control, Field, FormError } from '@/components/common/field';
import { Button } from '@/components/ui/button';
import { useSaveBilling } from '@/hooks/use-admin-data';
import { formatLocalDate } from '@/lib/billing';
import { adminBillingService } from '@/lib/services/admin.service';

/** Fin de la prueba gratis. Vacío = sin prueba. Montar con key={trialEndsOn} para que arranque en el valor guardado. */
export function TrialForm({ clubId, trialEndsOn }: { clubId: string; trialEndsOn: string | null }) {
  const [date, setDate] = useState(trialEndsOn ?? '');
  const [reason, setReason] = useState('');
  const next = date || null;
  const save = useSaveBilling(
    clubId,
    () => adminBillingService.setTrial(clubId, next, reason.trim()),
    () => toast.success(next ? `Prueba hasta el ${formatLocalDate(next)}` : 'Prueba sacada'),
  );
  const changed = next !== trialEndsOn;

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (changed && reason.trim().length >= 3) save.mutate(undefined);
      }}
    >
      <Field label="Prueba gratis hasta" hint="Último día sin pagar. Dejalo vacío si el club no tiene prueba.">
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={control} />
      </Field>
      {changed && (
        <>
          <Field label="Motivo" hint="Queda en la auditoría.">
            <input value={reason} onChange={(e) => setReason(e.target.value)} maxLength={200} className={control} />
          </Field>
          <FormError error={save.error} />
          <Button type="submit" className="h-11" disabled={reason.trim().length < 3 || save.isPending}>
            {next ? `Guardar prueba hasta el ${formatLocalDate(next)}` : 'Sacar la prueba gratis'}
          </Button>
        </>
      )}
    </form>
  );
}
