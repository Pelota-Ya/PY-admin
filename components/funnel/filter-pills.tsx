import { cn } from '@/lib/utils';

/** Una fila de opciones que se desliza en el celular, como los filtros de Clubes. */
export function FilterPills<T extends string | undefined>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="-mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0" role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.label}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            'min-h-11 shrink-0 rounded-full border px-4 text-sm md:min-h-8 md:px-3',
            value === o.value ? 'border-foreground bg-foreground text-background' : 'text-muted-foreground',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
