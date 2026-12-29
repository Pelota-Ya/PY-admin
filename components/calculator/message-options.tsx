import { control, Field } from '@/components/common/field';
import type { MessageOptions as Options } from '@/lib/quote';
import { cn } from '@/lib/utils';

const CHECKS = [
  ['prepaid', 'Incluir 6 meses y 1 año'],
  ['explain', 'Explicar cómo se calcula'],
  ['trial', 'Mencionar la prueba gratis'],
] as const;

/** Qué lleva el mensaje para el club y cómo queda. `message` null: todavía no hay cuota. */
export function MessageOptions({
  options,
  onChange,
  message,
  updating,
}: {
  options: Options;
  onChange: (options: Options) => void;
  message: string | null;
  updating: boolean;
}) {
  return (
    <section className="flex flex-col gap-3" aria-labelledby="message-title">
      <h2 id="message-title" className="text-lg font-semibold">
        Mensaje para el club
      </h2>
      <Field label="Nombre del club (opcional)">
        <input
          value={options.clubName}
          onChange={(e) => onChange({ ...options, clubName: e.target.value })}
          maxLength={60}
          autoComplete="off"
          className={control}
        />
      </Field>
      <div>
        {CHECKS.map(([key, label]) => (
          <label key={key} className="flex min-h-11 items-center gap-3">
            <input
              type="checkbox"
              checked={options[key]}
              onChange={(e) => onChange({ ...options, [key]: e.target.checked })}
              className="size-5"
            />
            {label}
          </label>
        ))}
      </div>
      {message ? (
        <p
          data-testid="message"
          className={cn(
            'rounded-lg bg-muted p-3 text-sm whitespace-pre-wrap [overflow-wrap:anywhere]',
            updating && 'opacity-60',
          )}
        >
          {message}
        </p>
      ) : (
        <p className="text-sm text-muted-foreground">Cuando esté la cuota, acá ves el mensaje.</p>
      )}
    </section>
  );
}
