import { formatPesos } from '@/lib/billing';
import { monthName, monthShort } from '@/lib/revenue';
import type { MonthRevenue } from '@/lib/types/admin';
import { cn } from '@/lib/utils';

/**
 * Barras de plata por mes: la parte del link en azul y el resto (a mano y turnos fijos) más clara. El mes actual va
 * más tenue: está en curso. Para lectores de pantalla, una lista oculta (no una tabla: una tabla sr-only desborda la
 * pantalla en el celular).
 */
export function MonthBars({
  months,
  size = 'lg',
  label,
}: {
  months: MonthRevenue[];
  size?: 'lg' | 'sm';
  label: string;
}) {
  const max = Math.max(1, ...months.map((m) => m.income));
  const last = months.length - 1;
  const big = size === 'lg';

  return (
    <div className="flex flex-col gap-1">
      <div aria-hidden className={cn('flex items-end gap-1 border-b', big ? 'h-32 sm:gap-2' : 'h-10')}>
        {months.map((m, i) => (
          <div
            key={m.month}
            className={cn('flex min-w-0 flex-1 flex-col justify-end', i === last && 'opacity-45 dark:opacity-60')}
            style={{ height: `${(m.income / max) * 100}%` }}
          >
            {m.income > 0 && (
              <>
                <span
                  className="min-h-0.5 rounded-t bg-source-manual/40 dark:bg-source-manual/60"
                  style={{ flex: m.income - m.webIncome }}
                />
                <span className="min-h-0.5 bg-source-web" style={{ flex: m.webIncome }} />
              </>
            )}
          </div>
        ))}
      </div>
      {big && (
        <div aria-hidden className="flex gap-1 text-[11px] text-muted-foreground sm:gap-2">
          {months.map((m, i) => (
            <span key={m.month} className="flex min-w-0 flex-1 justify-center">
              {i === last ? 'Actual' : monthShort(m.month)}
            </span>
          ))}
        </div>
      )}
      <ul className="sr-only" aria-label={label}>
        {months.map((m, i) => (
          <li key={m.month}>
            {monthName(m.month)}
            {i === last ? ' (en curso)' : ''}: {formatPesos(m.income)}, {formatPesos(m.webIncome)} por el link
          </li>
        ))}
      </ul>
    </div>
  );
}
