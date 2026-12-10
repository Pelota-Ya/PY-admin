'use client';

import { useMutation, useQuery } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { FormError } from '@/components/common/field';
import { QueryState } from '@/components/common/query-state';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { ApiError } from '@/lib/api-client';
import { adminAuthService } from '@/lib/services/admin.service';
import { CodeField, readCode } from './code-field';

/**
 * Primera vez: configurar la app de autenticación. En la compu se escanea el QR; en el celular (donde se usa el admin
 * en las visitas) no se puede escanear la propia pantalla: el enlace abre la app y si no, se copia la clave.
 */
export function SetupStep({
  onCodes,
  onExpired,
}: {
  onCodes: (codes: string[]) => void;
  onExpired: (message: string) => void;
}) {
  // Una sola llamada (cada una genera un secreto nuevo): useQuery no la repite aunque el componente se monte dos veces.
  const setup = useQuery({
    queryKey: ['admin', '2fa-setup'],
    queryFn: adminAuthService.setup2fa,
    staleTime: Infinity,
    gcTime: 0, // otra persona en el mismo navegador no ve un secreto ajeno
    retry: false,
    refetchOnWindowFocus: false,
  });
  const [missing, setMissing] = useState<string>();
  const [copied, setCopied] = useState(false);
  const sending = useRef(false);
  const confirm = useMutation({
    mutationFn: adminAuthService.confirm2fa,
    onSuccess: (r) => onCodes(r.backupCodes),
    onError: (e) => e instanceof ApiError && e.code === 'TWO_FACTOR_EXPIRED' && onExpired(e.message),
    onSettled: () => {
      sending.current = false;
    },
  });
  useEffect(() => {
    if (setup.error instanceof ApiError && setup.error.code === 'TWO_FACTOR_EXPIRED') onExpired(setup.error.message);
  }, [setup.error, onExpired]);
  const s = setup.data;
  // Al llegar al paso, el foco va al título (no al código: en el celular el teclado taparía el QR y la clave).
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => title.current?.focus(), []);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending.current) return;
    const { code, error } = readCode(e.currentTarget, false);
    setMissing(error);
    if (error) return e.currentTarget.querySelector<HTMLInputElement>('[name=code]')?.focus();
    sending.current = true;
    confirm.mutate(code);
  }

  return (
    <form className="flex flex-col gap-4" noValidate onSubmit={submit}>
      <div>
        <h2 ref={title} tabIndex={-1} className="text-lg font-semibold outline-none">
          Activá la verificación en dos pasos
        </h2>
        <p className="text-sm text-muted-foreground">
          Es obligatoria: el admin ve los datos de todos los clubes. Se hace una sola vez.
        </p>
      </div>
      <ol className="flex list-decimal flex-col gap-3 pl-5 text-sm">
        <li>
          Instalá en tu celular una app de autenticación: Google Authenticator, Microsoft Authenticator o la que uses.
        </li>
        <li>
          Agregá Pelota Ya Admin a la app:
          <QueryState
            isLoading={setup.isLoading}
            error={setup.error}
            onRetry={() => void setup.refetch()}
            loading={
              <div className="mt-2 flex flex-col items-start gap-2">
                <Skeleton className="size-48 rounded-lg" />
                <Skeleton className="h-11 w-56" />
                <Skeleton className="h-5 w-48" />
                <Skeleton className="h-11 w-full" />
              </div>
            }
          />
          {s && (
            <div className="mt-2 flex flex-col items-start gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element -- SVG generado por la API, no hay nada que optimizar */}
              <img
                src={`data:image/svg+xml;utf8,${encodeURIComponent(s.qrSvg)}`}
                alt="Código QR para escanear con la app de autenticación"
                className="size-48 rounded-lg border bg-white p-2"
              />
              <a href={s.otpauthUrl} className="min-h-11 content-center font-medium underline">
                Estoy en el celular: abrir la app
              </a>
              <p className="text-muted-foreground">O escribí esta clave en la app:</p>
              <div className="flex w-full items-center gap-2">
                <code className="min-w-0 flex-1 rounded-md bg-muted px-2 py-2 font-mono text-sm break-words select-all">
                  {s.secret.match(/.{1,4}/g)?.join(' ')}
                </code>
                <Button
                  type="button"
                  variant="outline"
                  className="h-11"
                  onClick={() =>
                    navigator.clipboard.writeText(s.secret).then(
                      () => setCopied(true),
                      () => setCopied(false),
                    )
                  }
                >
                  {copied ? 'Copiada' : 'Copiar'}
                </Button>
              </div>
            </div>
          )}
        </li>
        <li>Escribí el código de 6 números que muestra la app.</li>
      </ol>
      <CodeField error={missing} />
      <FormError error={confirm.error} />
      <Button type="submit" className="h-11" disabled={!setup.data || confirm.isPending || confirm.isSuccess}>
        {confirm.isPending ? 'Activando…' : 'Activar'}
      </Button>
    </form>
  );
}
