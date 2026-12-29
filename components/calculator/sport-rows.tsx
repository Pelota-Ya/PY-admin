import { Minus, Plus } from 'lucide-react';
import { useRef } from 'react';
import { control, Field } from '@/components/common/field';
import { Button } from '@/components/ui/button';
import { formatPesos, parseAmount } from '@/lib/billing';
import { SPORT_LABEL } from '@/lib/format';
import { inputRule } from '@/lib/input-rules';
import { MAX_COURTS, type SportRow } from '@/lib/quote';
import type { Sport } from '@/lib/types/admin';

/** Cuántas canchas hay de cada deporte y cuánto sale su turno más caro. */
export function SportRows({ rows, onChange }: { rows: SportRow[]; onChange: (rows: SportRow[]) => void }) {
  const section = useRef<HTMLElement>(null);
  const set = (sportCode: Sport, change: Partial<SportRow>) =>
    onChange(rows.map((r) => (r.sportCode === sportCode ? { ...r, ...change } : r)));
  const missing = (Object.keys(SPORT_LABEL) as Sport[]).filter((s) => !rows.some((r) => r.sportCode === s));

  return (
    <section ref={section} tabIndex={-1} className="flex flex-col gap-3 outline-none" aria-label="Canchas">
      <ul className="divide-y rounded-lg border">
        {rows.map((row, i) => (
          <SportItem
            key={row.sportCode}
            row={row}
            // Los que se agregan van al precio, que es lo que falta; el primero no, para no abrir el teclado al entrar.
            autoFocus={i > 0}
            onChange={(change) => set(row.sportCode, change)}
            onRemove={
              rows.length > 1
                ? () => {
                    section.current?.focus();
                    onChange(rows.filter((r) => r !== row));
                  }
                : undefined
            }
          />
        ))}
      </ul>
      {missing.length > 0 && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Agregar otro deporte">
          {missing.map((s) => (
            <Button
              key={s}
              variant="outline"
              className="h-11"
              aria-label={`Agregar ${SPORT_LABEL[s]}`}
              onClick={() => onChange([...rows, { sportCode: s, count: 1, price: '' }])}
            >
              <Plus aria-hidden /> {SPORT_LABEL[s]}
            </Button>
          ))}
        </div>
      )}
      <p className="text-sm text-muted-foreground">Precio: el del turno más caro (en general, la noche).</p>
    </section>
  );
}

function SportItem({
  row,
  autoFocus,
  onChange,
  onRemove,
}: {
  row: SportRow;
  autoFocus: boolean;
  onChange: (change: Partial<SportRow>) => void;
  onRemove?: () => void;
}) {
  const { count, price } = row;
  const label = SPORT_LABEL[row.sportCode];
  const amount = parseAmount(price);
  return (
    <li className="flex flex-col gap-2 p-3">
      <div className="flex min-h-11 items-center justify-between">
        <h2 className="font-medium">{label}</h2>
        {onRemove && (
          <Button variant="ghost" className="h-11" aria-label={`Quitar ${label}`} onClick={onRemove}>
            Quitar
          </Button>
        )}
      </div>
      <div className="flex items-start gap-3">
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium" aria-hidden>
            Canchas
          </span>
          <div className="flex items-center" role="group" aria-label={`Canchas de ${label}`}>
            <Button
              variant="outline"
              className="size-11 aria-disabled:opacity-50"
              aria-label={`Una cancha menos de ${label}`}
              focusableWhenDisabled
              disabled={count === 0}
              onClick={() => onChange({ count: count - 1 })}
            >
              <Minus aria-hidden />
            </Button>
            <span className="w-10 text-center text-base font-medium tabular-nums" aria-live="polite">
              {count}
            </span>
            <Button
              variant="outline"
              className="size-11 aria-disabled:opacity-50"
              aria-label={`Una cancha más de ${label}`}
              focusableWhenDisabled
              disabled={count === MAX_COURTS}
              onClick={() => onChange({ count: count + 1 })}
            >
              <Plus aria-hidden />
            </Button>
          </div>
        </div>
        <Field
          label="Turno más caro"
          className="min-w-0 flex-1"
          error={price.trim() && typeof amount === 'string' ? amount : undefined}
        >
          <input
            {...inputRule('precio', 14)}
            aria-label={`Turno más caro de ${label}`}
            autoFocus={autoFocus}
            value={price}
            placeholder="$ 0"
            autoComplete="off"
            onChange={(e) => onChange({ price: e.target.value })}
            onBlur={() => typeof amount === 'number' && onChange({ price: formatPesos(amount) })}
            className={control}
          />
        </Field>
      </div>
    </li>
  );
}
