import { Copy, MessageCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Button, buttonVariants } from '@/components/ui/button';
import { formatPesos } from '@/lib/billing';
import { plural } from '@/lib/format';
import type { FeeQuote } from '@/lib/types/admin';
import { cn } from '@/lib/utils';

/** La cuota y los botones para pasarla: fija abajo en el celular, a la derecha en la compu. `message` null: no se puede mandar. */
export function QuoteResult({
  quote,
  note,
  updating,
  message,
}: {
  quote?: FeeQuote;
  /** Qué falta para calcular. */
  note: string;
  updating: boolean;
  message: string | null;
}) {
  return (
    <section
      aria-label="Cuota"
      className="sticky bottom-0 z-10 -mx-4 -mb-4 flex flex-col gap-3 border-t bg-background p-4 md:-mx-8 md:-mb-8 md:px-8 lg:top-8 lg:bottom-auto lg:m-0 lg:rounded-lg lg:border"
    >
      <div role="status" className={cn(updating && 'opacity-60')}>
        {quote ? (
          <>
            <p className="text-sm text-muted-foreground">{plural(quote.activeCourts, 'cancha', 'canchas')}</p>
            <p className="text-3xl font-semibold tabular-nums">
              {formatPesos(quote.monthly)} <span className="text-base font-normal text-muted-foreground">por mes</span>
            </p>
          </>
        ) : (
          <p className="text-muted-foreground">{note}</p>
        )}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Button
          variant="outline"
          className="h-11"
          disabled={!message}
          onClick={() =>
            navigator.clipboard
              .writeText(message!)
              .then(() => toast.success('Mensaje copiado'))
              .catch(() => toast.error('No se pudo copiar. Mandalo por WhatsApp.'))
          }
        >
          <Copy aria-hidden /> Copiar
        </Button>
        {message ? (
          <a
            href={`https://wa.me/?text=${encodeURIComponent(message)}`}
            target="_blank"
            rel="noreferrer"
            className={buttonVariants({ className: 'h-11' })}
          >
            <MessageCircle aria-hidden /> WhatsApp
          </a>
        ) : (
          <Button className="h-11" disabled>
            <MessageCircle aria-hidden /> WhatsApp
          </Button>
        )}
      </div>
    </section>
  );
}
