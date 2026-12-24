import { Button } from '@/components/ui/button';

export function Pagination({
  page,
  pages,
  disabled,
  onChange,
}: {
  page: number;
  pages: number;
  /** Mientras la búsqueda espera, la paginación todavía es la de la búsqueda anterior: no sirve tocarla. */
  disabled?: boolean;
  onChange: (page: number) => void;
}) {
  if (pages <= 1) return null;
  return (
    <nav className="flex items-center justify-between gap-3 text-sm md:justify-start" aria-label="Páginas">
      <Button
        variant="outline"
        className="h-11 px-4"
        disabled={disabled || page <= 1}
        onClick={() => onChange(page - 1)}
      >
        Anterior
      </Button>
      <span className="whitespace-nowrap tabular-nums">
        Página {page} de {pages}
      </span>
      <Button
        variant="outline"
        className="h-11 px-4"
        disabled={disabled || page >= pages}
        onClick={() => onChange(page + 1)}
      >
        Siguiente
      </Button>
    </nav>
  );
}
