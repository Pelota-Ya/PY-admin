'use client';

import { useState } from 'react';
import { formatCount, plural } from '@/lib/format';
import type { BookingOrigin, WeeklyBookings } from '@/lib/types/admin';
import { cn } from '@/lib/utils';
import { ORIGIN_LABEL, ORIGINS, originCount, totalOf } from '@/lib/weekly';
import { weekDay, weekLabel } from '@/lib/weeks';

const COLOR: Record<BookingOrigin, string> = {
  web: 'bg-source-web',
  manual: 'bg-source-manual',
  recurring: 'bg-source-recurring',
};

const detail = (w: WeeklyBookings, isCurrent: boolean) =>
  `${weekLabel(w.week, isCurrent)}${isCurrent ? ' (en curso)' : ''}: ${plural(totalOf(w), 'turno', 'turnos')} · ` +
  ORIGINS.map((o) => originCount(o, w[o])).join(', ');

/** Barras apiladas por semana. Cada barra se toca (o se enfoca) para ver el detalle; la tabla es para lectores de pantalla. */
export function WeeklyChart({ weeks }: { weeks: WeeklyBookings[] }) {
  const [picked, setPicked] = useState<number | null>(null);
  const max = Math.max(1, ...weeks.map(totalOf));
  const last = weeks.length - 1;

  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm" aria-label="Referencias">
        {ORIGINS.map((o) => (
          <li key={o} className="inline-flex items-center gap-1.5">
            <span aria-hidden className={cn('size-2.5 rounded-[3px]', COLOR[o])} />
            {ORIGIN_LABEL[o]}
          </li>
        ))}
      </ul>

      <div aria-hidden className="flex h-48 items-stretch gap-1 border-b sm:gap-2">
        {weeks.map((w, i) => {
          const total = totalOf(w);
          return (
            <button
              key={w.week}
              type="button"
              tabIndex={-1}
              onClick={() => setPicked(picked === i ? null : i)}
              onMouseEnter={() => setPicked(i)}
              className={cn(
                'flex min-w-0 flex-1 flex-col items-center justify-end gap-1 rounded-t-md pt-1 hover:bg-muted',
                picked === i && 'bg-muted',
              )}
            >
              <span className="text-xs font-semibold tabular-nums">{total > 0 ? formatCount(total) : ''}</span>
              {/* La semana en curso, más clara: todavía no terminó y no es una caída. */}
              <span
                className={cn(
                  'flex w-[min(40px,80%)] flex-col-reverse gap-0.5',
                  i === last && 'opacity-45 dark:opacity-60',
                )}
                style={{ height: `${(total / max) * 80}%` }}
              >
                {ORIGINS.map(
                  (o) =>
                    w[o] > 0 && (
                      <span key={o} className={cn(COLOR[o], 'min-h-0.5 last:rounded-t')} style={{ flex: w[o] }} />
                    ),
                )}
              </span>
            </button>
          );
        })}
      </div>
      <div aria-hidden className="-mt-1.5 flex gap-1 text-[11px] text-muted-foreground sm:gap-2">
        {weeks.map((w, i) => (
          // En el celular no entran 12 fechas: una cada tres, contando desde la actual, centradas bajo su barra.
          <span
            key={w.week}
            className={cn(
              'flex min-w-0 flex-1 justify-center whitespace-nowrap',
              (last - i) % 3 !== 0 && 'max-sm:invisible',
            )}
          >
            {i === last ? 'Actual' : weekDay(w.week)}
          </span>
        ))}
      </div>

      <p aria-hidden className="min-h-5 text-sm text-muted-foreground">
        {picked === null ? 'Tocá una semana para ver el detalle.' : detail(weeks[picked], picked === last)}
      </p>

      {/* sr-only va en la caja y no en la tabla: una tabla no se achica a 1 px y ensanchaba la página en el celular. */}
      <div className="sr-only">
        <table>
          <caption>Turnos jugados por semana y por origen</caption>
          <thead>
            <tr>
              <th scope="col">Semana</th>
              {ORIGINS.map((o) => (
                <th key={o} scope="col">
                  {ORIGIN_LABEL[o]}
                </th>
              ))}
              <th scope="col">Total</th>
            </tr>
          </thead>
          <tbody>
            {weeks.map((w, i) => (
              <tr key={w.week}>
                <th scope="row">{`${weekLabel(w.week, i === last)}${i === last ? ' (en curso)' : ''}`}</th>
                {ORIGINS.map((o) => (
                  <td key={o}>{w[o]}</td>
                ))}
                <td>{totalOf(w)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
