'use client';

import Image from 'next/image';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Eye, EyeOff } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BackupCodesStep } from '@/components/auth/backup-codes-step';
import { SetupStep } from '@/components/auth/setup-step';
import { VerifyStep } from '@/components/auth/verify-step';
import { control, Field, FormError } from '@/components/common/field';
import { Button } from '@/components/ui/button';
import { useHydrated } from '@/hooks/use-hydrated';
import { safeNext } from '@/lib/safe-next';
import { adminAuthService } from '@/lib/services/admin.service';
import type { LoginNext } from '@/lib/types/admin';

const goNext = () => {
  const next = new URLSearchParams(window.location.search).get('next');
  // Navegación completa: no queda nada en memoria de una sesión anterior.
  window.location.assign(safeNext(next, window.location.origin));
};

type Step = 'password' | LoginNext | { codes: string[] };

/** Login del equipo en dos pasos: contraseña → código de la app (2FA obligatorio). La primera vez, configurar la app. */
export default function LoginPage() {
  const [step, setStep] = useState<Step>('password');
  const hydrated = useHydrated();
  // Pase vencido (más de 5 min en el segundo paso): vuelve a la contraseña con el motivo.
  const [notice, setNotice] = useState<string>();
  // El email sobrevive al ir y volver del segundo paso: en el celular, en plena visita, no hay que escribirlo de nuevo.
  const [email, setEmail] = useState('');
  const noticeBox = useRef<HTMLParagraphElement>(null);
  const backToPassword = useCallback((message?: string) => {
    setNotice(message);
    setStep('password');
  }, []);
  useEffect(() => {
    if (step === 'password' && notice) noticeBox.current?.focus();
  }, [step, notice]);
  const [show, setShow] = useState(false);
  const [missing, setMissing] = useState<{ email?: string; password?: string }>({});
  const [expired, setExpired] = useState(false);
  const errorBox = useRef<HTMLDivElement>(null);
  // isPending recién cambia en el próximo render: un doble toque alcanzaba a mandar dos intentos (y hay límite).
  const sending = useRef(false);

  // Con la sesión todavía activa (otra pestaña, el botón atrás), no tiene sentido pedir los datos de nuevo.
  const me = useQuery({ queryKey: ['admin', 'me', 'login'], queryFn: adminAuthService.me, retry: false });
  useEffect(() => {
    if (me.isSuccess) goNext();
  }, [me.isSuccess]);
  useEffect(() => {
    setExpired(new URLSearchParams(window.location.search).has('vencida'));
  }, []);

  const login = useMutation({
    mutationFn: (f: { email: string; password: string }) => adminAuthService.login(f.email, f.password),
    onSuccess: (r) => {
      setNotice(undefined);
      setStep(r.next);
    },
    onError: () => requestAnimationFrame(() => errorBox.current?.focus()),
    onSettled: () => {
      sending.current = false;
    },
  });

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending.current) return;
    const f = new FormData(e.currentTarget);
    const email = String(f.get('email') ?? '').trim();
    setEmail(email);
    const password = String(f.get('password') ?? '');
    const errors = {
      email: email ? undefined : 'Ingresá tu email.',
      password: password ? undefined : 'Ingresá tu contraseña.',
    };
    setMissing(errors);
    if (errors.email || errors.password) {
      e.currentTarget.querySelector<HTMLInputElement>(errors.email ? '[name=email]' : '[name=password]')?.focus();
      return;
    }
    sending.current = true;
    login.mutate({ email, password });
  }

  if (step !== 'password') {
    return (
      <main className="flex min-h-dvh items-center justify-center p-4">
        <div className="flex w-full max-w-sm flex-col gap-4">
          <h1 className="flex items-center gap-2.5 text-2xl font-semibold">
            <Image
              src="/brand/logo-claro.svg"
              alt="Pelota Ya"
              width={969}
              height={209}
              priority
              unoptimized
              className="h-8 w-auto"
            />{' '}
            <span>Admin</span>
          </h1>
          {step === 'totp' && <VerifyStep onDone={goNext} onExpired={backToPassword} />}
          {step === 'setup' && <SetupStep onCodes={(codes) => setStep({ codes })} onExpired={backToPassword} />}
          {typeof step !== 'object' && (
            <button type="button" className="min-h-11 text-sm underline" onClick={() => backToPassword()}>
              Volver: entrar con otra cuenta
            </button>
          )}
          {typeof step === 'object' && <BackupCodesStep codes={step.codes} onDone={goNext} />}
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-dvh items-center justify-center p-4">
      <form className="flex w-full max-w-sm flex-col gap-4" method="post" noValidate onSubmit={submit}>
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-semibold">
            <Image
              src="/brand/logo-claro.svg"
              alt="Pelota Ya"
              width={969}
              height={209}
              priority
              unoptimized
              className="h-8 w-auto"
            />{' '}
            <span>Admin</span>
          </h1>
          <p className="text-sm text-muted-foreground">Acceso solo para el equipo.</p>
        </div>
        {notice && !login.error && (
          <p ref={noticeBox} tabIndex={-1} role="status" className="rounded-lg border p-3 text-sm outline-none">
            {notice}
          </p>
        )}
        {expired && !notice && !login.error && (
          <p role="status" className="rounded-lg border p-3 text-sm">
            Tu sesión venció. Entrá de nuevo y seguís donde estabas.
          </p>
        )}
        <Field label="Email" error={missing.email}>
          <input
            name="email"
            type="email"
            autoComplete="username"
            autoCapitalize="none"
            defaultValue={email}
            className={control}
          />
        </Field>
        <div className="relative">
          <Field label="Contraseña" error={missing.password}>
            <input
              name="password"
              type={show ? 'text' : 'password'}
              autoComplete="current-password"
              className={`${control} pr-12`}
            />
          </Field>
          <button
            type="button"
            onClick={() => setShow(!show)}
            aria-label={show ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            aria-pressed={show}
            className="absolute top-7 right-0 grid size-11 place-items-center text-muted-foreground"
          >
            {show ? <EyeOff className="size-5" aria-hidden /> : <Eye className="size-5" aria-hidden />}
          </button>
        </div>
        <div ref={errorBox} tabIndex={-1} className="outline-none">
          <FormError error={login.error} />
        </div>
        <Button type="submit" className="h-11" disabled={login.isPending || !hydrated}>
          {login.isPending ? 'Entrando…' : 'Continuar'}
        </Button>
      </form>
    </main>
  );
}
