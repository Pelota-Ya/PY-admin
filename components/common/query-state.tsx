import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ApiError } from '@/lib/api-client';

/**
 * Estados de carga y error comunes a todas las pantallas que leen de la API. "Reintentar" solo cuando puede servir
 * (red, servidor, demasiados intentos): un 400/404 no cambia reintentando, ahí se ofrece `back`.
 */
export function QueryState({
  isLoading,
  error,
  onRetry,
  notFound,
  back,
  loading,
}: {
  isLoading: boolean;
  error: Error | null;
  onRetry: () => void;
  /** Texto para un 400/404 (por ejemplo, un link viejo a un club borrado). */
  notFound?: string;
  back?: { href: string; label: string };
  /** Skeleton con la forma de lo que va a aparecer, en lugar del texto "Cargando…". */
  loading?: React.ReactNode;
}) {
  if (isLoading && loading)
    return (
      <div>
        <p role="status" className="sr-only">
          Cargando…
        </p>
        {loading}
      </div>
    );
  if (isLoading)
    return (
      <p className="py-8 text-sm text-muted-foreground" aria-live="polite">
        Cargando…
      </p>
    );
  if (!error) return null;
  const status = error instanceof ApiError ? error.status : 0;
  const missing = status === 404 || status === 400;
  const retryable = !(status >= 400 && status < 500) || status === 408 || status === 429;
  return (
    <div role="alert" className="flex flex-col items-start gap-2 rounded-lg border border-destructive/30 p-4 text-sm">
      <p>{missing && notFound ? notFound : error.message}</p>
      {retryable ? (
        <Button variant="outline" className="h-11" onClick={onRetry}>
          Reintentar
        </Button>
      ) : (
        back && (
          <Link href={back.href} className="inline-flex min-h-11 items-center font-medium underline">
            {back.label}
          </Link>
        )
      )}
    </div>
  );
}
