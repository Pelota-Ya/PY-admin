'use client';

import { TZDate } from '@date-fns/tz';
import { format } from 'date-fns';
import { useState } from 'react';
import { toast } from 'sonner';
import { control, Field, FormError } from '@/components/common/field';
import { Button } from '@/components/ui/button';
import { useSaveBilling } from '@/hooks/use-admin-data';
import { formatPesos, METHOD_LABEL, parseAmount } from '@/lib/billing';
import { ARG_TZ } from '@/lib/format';
import { inputRule } from '@/lib/input-rules';
import { adminBillingService } from '@/lib/services/admin.service';
import type { PaymentMethod } from '@/lib/types/admin';

const today = () => format(new TZDate(new Date(), ARG_TZ), 'yyyy-MM-dd');

/** Cargar un pago que ya llegó. La API decide qué mes cubre: el primero sin cubrir. */
export function PaymentForm({ clubId, due, onDone }: { clubId: string; due: number; onDone: () => void }) {
  const [typed, setAmount] = useState<string | null>(null);
  // Hasta que se escriba otro, el monto a cobrar (también si cambia con el formulario abierto).
  const amount = typed ?? (due ? due.toLocaleString('es-AR') : '');
  const [method, setMethod] = useState<PaymentMethod>('transfer');
  const [paidOn, setPaidOn] = useState(today);
  const [note, setNote] = useState('');
  const [touched, setTouched] = useState(false);
  const parsed = parseAmount(amount);
  const save = useSaveBilling(
    clubId,
    () =>
      adminBillingService.addPayment(clubId, {
        amount: parsed as number,
        method,
        paidOn,
        ...(note.trim() && { note: note.trim() }),
      }),
    () => {
      toast.success(`Pago de ${formatPesos(parsed as number)} cargado`);
      onDone();
    },
  );

  return (
    <form
      className="flex flex-col gap-4 rounded-lg border p-4"
      onSubmit={(e) => {
        e.preventDefault();
        setTouched(true);
        if (typeof parsed === 'number' && paidOn) save.mutate(undefined);
      }}
    >
      <Field label="Monto" error={touched && typeof parsed === 'string' ? parsed : undefined}>
        <input
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          onBlur={() => amount && setTouched(true)}
          placeholder="25.000"
          {...inputRule('precio', 14)}
          className={control}
        />
      </Field>
      <Field label="Cómo pagó">
        <select value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)} className={control}>
          {Object.entries(METHOD_LABEL).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Fecha del pago" error={touched && !paidOn ? 'Elegí la fecha.' : undefined}>
        <input
          type="date"
          value={paidOn}
          max={today()}
          onChange={(e) => setPaidOn(e.target.value)}
          className={control}
        />
      </Field>
      <Field label="Nota (opcional)" hint="Solo la ve el equipo. Por ejemplo, el número de operación.">
        <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} className={control} />
      </Field>
      <FormError error={save.error} />
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button type="submit" className="h-11" disabled={save.isPending}>
          {typeof parsed === 'number' ? `Cargar pago de ${formatPesos(parsed)}` : 'Cargar pago'}
        </Button>
        <Button type="button" variant="outline" className="h-11" onClick={onDone}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
