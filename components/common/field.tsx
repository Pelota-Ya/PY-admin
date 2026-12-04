import { cloneElement, isValidElement, useId } from 'react';
import { cn } from '@/lib/utils';

/** Campos cómodos para el dedo: estos formularios se completan en el celular, durante la visita al club. */
export const control =
  'h-11 w-full min-w-0 rounded-lg border border-input bg-background px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive';

/**
 * Etiqueta, campo, pista y error. La pista y el error van fuera del <label> (si no, el lector de pantalla los lee
 * como parte del nombre) y se asocian con aria-describedby; con error, el campo queda aria-invalid (borde rojo).
 */
export function Field({
  label,
  hint,
  error,
  className,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  className?: string;
  children: React.ReactElement<React.InputHTMLAttributes<HTMLElement>>;
}) {
  const id = useId();
  const noteId = `${id}-note`;
  const note = error ?? hint;
  const input = isValidElement(children)
    ? cloneElement(children, {
        id: children.props.id ?? id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': note ? noteId : undefined,
      })
    : children;
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={children.props.id ?? id} className="text-sm font-medium">
        {label}
      </label>
      {input}
      {error ? (
        <span id={noteId} role="alert" className="text-sm text-destructive">
          {error}
        </span>
      ) : (
        hint && (
          <span id={noteId} className="text-sm text-muted-foreground">
            {hint}
          </span>
        )
      )}
    </div>
  );
}

export function FormError({ error }: { error: Error | null }) {
  if (!error) return null;
  return (
    <p role="alert" className="rounded-lg border border-destructive/30 p-3 text-sm text-destructive">
      {error.message}
    </p>
  );
}
