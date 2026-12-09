'use client';

import { Copy } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';

/** Sin variable de entorno se usa el dominio de producción: es solo para mostrar y copiar, no un secreto. */
const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://pelotaya.com.ar';

/** El link del club: se abre para ver cómo queda y se copia para pegarlo en el WhatsApp del club. */
export function PublicLink({ slug }: { slug: string }) {
  const url = `${SITE}/${slug}`;
  const shown = url.replace(/^https?:\/\//, '');
  return (
    <span className="flex min-w-0 items-center gap-1">
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        className="inline-flex min-h-11 min-w-0 items-center text-sm underline"
      >
        <span className="truncate">{shown}</span>
      </a>
      <Button
        type="button"
        variant="ghost"
        className="size-11"
        aria-label="Copiar el link del club"
        onClick={() =>
          navigator.clipboard
            .writeText(url)
            .then(() => toast.success('Link copiado'))
            .catch(() => toast.error('No se pudo copiar. Mantené apretado el link para copiarlo.'))
        }
      >
        <Copy aria-hidden />
      </Button>
    </span>
  );
}
