'use client';

import { useMutation } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { FormError } from '@/components/common/field';
import { Button } from '@/components/ui/button';
import { ApiError } from '@/lib/api-client';
import { adminAuthService } from '@/lib/services/admin.service';
import { CodeField, readCode } from './code-field';

/** Segundo paso de siempre: el código de la app, o uno de respaldo si no está el celular. */
export function VerifyStep({ onDone, onExpired }: { onDone: () => void; onExpired: (message: string) => void }) {
  const [backup, setBackup] = useState(false);
  const [missing, setMissing] = useState<string>();
  const sending = useRef(false);
  const verify = useMutation({
    mutationFn: adminAuthService.verify2fa,
    onSuccess: onDone,
    onError: (e) => e instanceof ApiError && e.code === 'TWO_FACTOR_EXPIRED' && onExpired(e.message),
    onSettled: () => {
      sending.current = false;
    },
  });

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending.current) return;
    const { code, error } = readCode(e.currentTarget, backup);
    setMissing(error);
    if (error) return e.currentTarget.querySelector<HTMLInputElement>('[name=code]')?.focus();
    sending.current = true;
    verify.mutate(code);
  }

  return (
    <form className="flex flex-col gap-4" noValidate onSubmit={submit}>
      <div>
        <h2 className="text-lg font-semibold">Verificación en dos pasos</h2>
        <p className="text-sm text-muted-foreground">
          {backup
            ? 'Escribí uno de tus códigos de respaldo.'
            : 'Abrí tu app de autenticación y escribí el código de Pelota Ya Admin.'}
        </p>
      </div>
      <CodeField key={String(backup)} backup={backup} error={missing} autoFocus />
      <FormError error={verify.error} />
      <Button type="submit" className="h-11" disabled={verify.isPending || verify.isSuccess}>
        {verify.isPending || verify.isSuccess ? 'Entrando…' : 'Entrar'}
      </Button>
      <button
        type="button"
        className="min-h-11 text-sm underline"
        onClick={() => {
          setBackup(!backup);
          setMissing(undefined);
          verify.reset();
        }}
      >
        {backup ? 'Usar el código de la app' : 'No tengo el celular: usar un código de respaldo'}
      </button>
    </form>
  );
}
