'use client';

import { useState } from 'react';
import { MessageOptions } from '@/components/calculator/message-options';
import { QuoteResult } from '@/components/calculator/quote-result';
import { SportRows } from '@/components/calculator/sport-rows';
import { QueryState } from '@/components/common/query-state';
import { useDebouncedValue, useQuote } from '@/hooks/use-admin-data';
import { formatPesos } from '@/lib/billing';
import { quoteMessage, readRows, type SportRow, turnsToPay } from '@/lib/quote';
import { cn } from '@/lib/utils';

/** Cuánto pagaría por mes un club que pregunta, con el mensaje listo para mandarle. La cuenta la hace la API. */
export default function CalculatorPage() {
  const [rows, setRows] = useState<SportRow[]>([{ sportCode: 'futbol5', count: 1, price: '' }]);
  const [options, setOptions] = useState({ clubName: '', prepaid: true, explain: true, trial: false });

  const read = readRows(rows);
  const groups = typeof read === 'string' ? [] : read;
  const key = JSON.stringify(groups);
  const settledKey = useDebouncedValue(key);
  const query = useQuote(JSON.parse(settledKey));

  const quote = groups.length > 0 && !query.error ? query.data : undefined;
  const shown = quote?.fee.monthly ? quote : undefined;
  // Mientras llega la cuota nueva se ve la anterior atenuada, y no se puede mandar.
  const updating = key !== settledKey || query.isPlaceholderData;
  const message = shown ? quoteMessage(shown.groups, shown.fee, options) : null;

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-semibold">Calculadora</h1>
        <p className="text-muted-foreground">Cuánto pagaría por mes un club, según sus canchas y precios.</p>
      </header>
      {/* flex y no grid en el celular: en una grilla, el resultado no quedaría fijo abajo. */}
      <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        {/* scroll-mb: lo que toma el foco no queda tapado por el resultado fijo. */}
        <div className="flex min-w-0 flex-col gap-6 max-lg:[&_:is(input,select,button)]:scroll-mb-44">
          <SportRows rows={rows} onChange={setRows} />
          {groups.length > 0 && <QueryState isLoading={false} error={query.error} onRetry={() => query.refetch()} />}
          {shown && (
            <section className={cn('flex flex-col gap-3', updating && 'opacity-60')} aria-label="Por adelantado">
              <p className="rounded-lg bg-muted p-3 text-sm">
                Se paga con <b>{turnsToPay(shown.groups, shown.fee)}</b> al mes.
              </p>
              <dl className="grid grid-cols-2 gap-3">
                <Prepaid
                  label="6 meses"
                  amount={shown.fee.semester}
                  saving={shown.fee.monthly * 6 - shown.fee.semester}
                />
                <Prepaid label="1 año" amount={shown.fee.annual} saving={shown.fee.monthly * 12 - shown.fee.annual} />
              </dl>
            </section>
          )}
          <MessageOptions options={options} onChange={setOptions} message={message} updating={updating} />
        </div>
        <QuoteResult
          quote={shown?.fee}
          note={
            typeof read === 'string'
              ? read
              : query.error
                ? 'No se pudo calcular la cuota.'
                : quote
                  ? 'Con esos precios la cuota da $ 0. Revisalos.'
                  : 'Calculando…'
          }
          updating={updating}
          message={updating ? null : message}
        />
      </div>
    </div>
  );
}

function Prepaid({ label, amount, saving }: { label: string; amount: number; saving: number }) {
  return (
    <div className="rounded-lg border p-3">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-lg font-semibold tabular-nums">{formatPesos(amount)}</dd>
      <dd className="text-sm text-muted-foreground">Ahorra {formatPesos(saving)}</dd>
    </div>
  );
}
