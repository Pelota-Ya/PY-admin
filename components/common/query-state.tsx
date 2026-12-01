import { Button } from '@/components/ui/button';

/** Estados de carga y error comunes a todas las pantallas que leen de la API. */
export function QueryState({
  isLoading,
  error,
  onRetry,
}: {
  isLoading: boolean;
  error: Error | null;
  onRetry: () => void;
}) {
  if (isLoading)
    return (
      <p className="py-8 text-sm text-muted-foreground" aria-live="polite">
        Cargando…
      </p>
    );
  if (error)
    return (
      <div role="alert" className="flex flex-col items-start gap-2 rounded-lg border border-destructive/30 p-4 text-sm">
        <p>{error.message}</p>
        <Button variant="outline" size="sm" onClick={onRetry}>
          Reintentar
        </Button>
      </div>
    );
  return null;
}
